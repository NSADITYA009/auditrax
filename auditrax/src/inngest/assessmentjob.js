import { inngest } from "./client";
import { Pinecone } from "@pinecone-database/pinecone";
import { Assessment, Evaluation, Job, DocumentChunk, Organization } from "../lib/models.js";
import ensureDb from "../lib/db.js";
import controls from "../data/iso27001-controls.json";

const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });

async function queryPinecone(orgId, queryText) {
  const res = await fetch("http://localhost:11434/api/embeddings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "nomic-embed-text", prompt: queryText }),
  });
  const data = await res.json();

  if (!data.embedding) {
    return null;
  }

  const queryEmbedding = Array.from(data.embedding).map(Number);

  const index = pinecone.index(process.env.PINECONE_INDEX_NAME).namespace(orgId);
  const results = await index.query({
    vector: queryEmbedding,
    topK: 5,
    includeMetadata: true,
  });

  return results.matches.map((m) => ({
    text: m.metadata.text,
    vectorId: m.id,
  })).filter(m => m.text);
}

async function assessControl(control, evidenceChunks) {
  let evidence = "";
  if (!evidenceChunks || evidenceChunks.length === 0) {
    evidence = "No relevant evidence found.";
  } else {
    evidence = evidenceChunks.map(e => e.text).join("\n\n---\n\n");
  }

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an ISO/IEC 27001:2022 compliance auditor. You respond only with valid JSON, no extra text.",
        },
        {
          role: "user",
          content: `You are an ISO/IEC 27001:2022 compliance auditor assessing a single control.

CONTROL ID: ${control.id}
CONTROL TITLE: ${control.title}
CONTROL REQUIREMENT: ${control.description}

EVIDENCE FROM ORGANIZATION'S DOCUMENTS:
${evidence || "No relevant evidence found."}

---

CRITICAL DISTINCTION — read carefully before deciding:

- "insufficient_evidence": The documents provided contain NO relevant information about this control topic. The topic is simply not addressed anywhere in the retrieved evidence. Use this when you cannot make any assessment because the evidence is silent on the matter.

- "non_compliant": The evidence DOES address this control topic, but clearly shows the control is NOT implemented (e.g. a policy explicitly states something is not done, a log shows a procedure being bypassed, or an internal message confirms absence of a control).

- "partially_compliant": The evidence addresses this control and shows SOME implementation, but aspects are missing, informal, inconsistent, or not fully verified.

- "compliant": The evidence clearly and consistently shows the control is fully implemented with documented procedures, assigned ownership, and verification.

RULE: If the retrieved evidence chunks do not mention the topic of this control at all, you MUST return "insufficient_evidence" — do not infer non-compliance from silence.

Respond ONLY with this JSON object, no other text:
{
  "status": "compliant" | "partially_compliant" | "non_compliant" | "insufficient_evidence",
  "confidence": 0-100,
  "rationale": "2-3 sentences explaining your decision referencing specific evidence",
  "evidence_used": "Exact quote or phrase from the evidence that most supports your decision, or 'No relevant evidence found' if insufficient"
}`,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 500,
    }),
  });

  const data = await res.json();
  return JSON.parse(data.choices[0].message.content);
}

export const assessmentJob = inngest.createFunction(
  { 
    id: "assessment-job",
    retries: 3,
    triggers: [{ event: "assessment/run" }],
  },
  async ({ event, step }) => {
    const { jobId, assessmentId, orgId } = event.data;

    await ensureDb();

    const results = [];
    let assessment = null;
    let job = null;

    // Step 1: Fetch assessment and organization
    try {
      await step.run("fetch-assessment-org", async () => {
        assessment = await Assessment.findById(assessmentId);
        if (!assessment) {
          throw new Error(`Assessment ${assessmentId} not found`);
        }

        const org = await Organization.findById(orgId);
        if (!org) {
          throw new Error(`Organization ${orgId} not found`);
        }

        job = await Job.findOne({ jobId });
        if (!job) {
          throw new Error(`Job ${jobId} not found`);
        }
      });
    } catch (err) {
      console.error("Failed to fetch assessment/org:", err.message);
      throw err;
    }

    // Step 2: Initialize job with total control count
    try {
      await step.run("mark-running", async () => {
        await Job.updateOne(
          { jobId },
          { 
            $set: { 
              status: "running", 
              total: controls.length,
              progress: 0,
            } 
          }
        );
      });
    } catch (err) {
      console.error("Failed to mark job as running:", err.message);
      throw err;
    }

    // Step 3: Assess each control
    for (let i = 0; i < controls.length; i++) {
      const control = controls[i];

      const result = await step.run(`assess-control-${control.id}`, async () => {
        try {
          const evidenceChunks = await queryPinecone(
            orgId,
            `${control.title}: ${control.description}`
          );

          const assessment = await assessControl(control, evidenceChunks);

          const evaluation = await Evaluation.create({
            assessment_id: assessmentId,
            org_id: orgId,
            control_id: control.id,
            control_title: control.title,
            compliance: mapStatusToCompliance(assessment.status),
            confidence_score: assessment.confidence / 100,
            rationale: assessment.rationale,
            suggested_action: getSuggestedAction(assessment.status),
          });

          await Job.updateOne(
            { jobId },
            { $set: { progress: i + 1 } }
          );

          return {
            controlId: control.id,
            controlTitle: control.title,
            clause: control.clause,
            status: assessment.status,
            confidence: assessment.confidence,
            rationale: assessment.rationale,
            evidenceUsed: assessment.evidence_used,
            evaluationId: evaluation._id,
            assessedAt: new Date(),
          };
        } catch (err) {
          console.error(`Error assessing control ${control.id}:`, err.message);
          
          const evaluation = await Evaluation.create({
            assessment_id: assessmentId,
            org_id: orgId,
            control_id: control.id,
            control_title: control.title,
            compliance: "insufficient_evidence",
            confidence_score: 0,
            rationale: `Error during assessment: ${err.message}`,
            suggested_action: "Review assessment",
          });

          await Job.updateOne(
            { jobId },
            { $set: { progress: i + 1 } }
          );

          return {
            controlId: control.id,
            controlTitle: control.title,
            clause: control.clause,
            status: "insufficient_evidence",
            confidence: 0,
            rationale: `Error during assessment: ${err.message}`,
            evidenceUsed: "N/A",
            evaluationId: evaluation._id,
            assessedAt: new Date(),
          };
        }
      });

      results.push(result);
    }

    // Step 4: Calculate counters and finalize assessment
    try {
      await step.run("finalize-assessment", async () => {
        const compliant_count = results.filter(r => r.status === "compliant").length;
        const partial_count = results.filter(r => r.status === "partially_compliant").length;
        const non_compliant_count = results.filter(r => r.status === "non_compliant").length;
        const insufficient_count = results.filter(r => r.status === "insufficient_evidence").length;

        const overall_score = ((compliant_count + partial_count * 0.5) / results.length) * 100;

        await Assessment.updateOne(
          { _id: assessmentId },
          {
            $set: {
              status: "completed",
              compliant_count,
              partial_count,
              non_compliant_count,
              insufficient_count,
              overall_score: Math.round(overall_score),
              completed_at: new Date(),
            }
          }
        );

        await Job.updateOne(
          { jobId },
          {
            $set: {
              status: "completed",
              completedAt: new Date(),
            }
          }
        );

        console.log("Assessment completed successfully!");
        console.log(`Compliant: ${compliant_count}, Partial: ${partial_count}, Non-Compliant: ${non_compliant_count}, Insufficient: ${insufficient_count}`);
        console.log(`Overall Score: ${overall_score.toFixed(1)}%`);
      });
    } catch (err) {
      console.error("Failed to finalize assessment:", err.message);
      await Job.updateOne(
        { jobId },
        {
          $set: {
            status: "failed",
            error: err.message,
          }
        }
      );
      throw err;
    }

    return {
      success: true,
      jobId,
      assessmentId,
      orgId,
      controlsEvaluated: results.length,
    };
  }
);

function mapStatusToCompliance(status) {
  const mapping = {
    "compliant": "compliant",
    "partially_compliant": "partial",
    "non_compliant": "non_compliant",
    "insufficient_evidence": "insufficient_evidence",
  };
  return mapping[status] || "insufficient_evidence";
}

function getSuggestedAction(status) {
  const suggestions = {
    "compliant": "Continue monitoring and maintain current practices.",
    "partially_compliant": "Implement missing aspects of this control.",
    "non_compliant": "Implement this control immediately.",
    "insufficient_evidence": "Provide evidence or documentation of this control.",
  };
  return suggestions[status] || "Review and assess";
}