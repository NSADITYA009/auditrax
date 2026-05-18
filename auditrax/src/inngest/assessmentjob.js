import { inngest } from "./client";
import { Pinecone } from "@pinecone-database/pinecone";
import { Assessment, AssessmentSummary, Evaluation, Job, Organization, IsoRequirement } from "../lib/models.js";
import ensureDb from "../lib/db.js";
import controls from "../data/iso27001-controls.json";

const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
const THEME_KEYS = ["organizational", "people", "physical", "technological"];

async function queryPinecone(orgId, queryText) {
  const res = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({ model: "text-embedding-3-small", input: queryText }),
  });
  
  if (!res.ok) {
    console.error(`OpenAI embeddings error: ${res.status} ${res.statusText}`);
    return null;
  }

  const data = await res.json();

  if (!data.data || !data.data[0] || !data.data[0].embedding) {
    console.error("Invalid embeddings response:", data);
    return null;
  }

  const queryEmbedding = data.data[0].embedding;

  const index = pinecone.index(process.env.PINECONE_INDEX_NAME).namespace(orgId);
  const results = await index.query({
    vector: queryEmbedding,
    topK: 3,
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

  let retries = 3;
  let lastError;

  while (retries > 0) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: "You are an ISO/IEC 27001:2022 compliance auditor. Respond only with valid JSON.",
            },
            {
              role: "user",
              content: `Assess this ISO 27001 control:

CONTROL: ${control.id} - ${control.title}
REQUIREMENT: ${control.description}

EVIDENCE: ${evidence || "No relevant evidence found."}

Determine compliance status:
- "compliant": Fully implemented with documented procedures
- "partially_compliant": Some implementation but incomplete/inconsistent
- "non_compliant": Evidence shows control NOT implemented
- "insufficient_evidence": No information in evidence

JSON response:
{
  "status": "compliant" | "partially_compliant" | "non_compliant" | "insufficient_evidence",
  "confidence": 0-100,
  "rationale": "1-2 sentences with evidence reference",
  "evidence_used": "Key quote or 'No relevant evidence'"
}`,
            },
          ],
          response_format: { type: "json_object" },
          temperature: 0.7,
          max_tokens: 250,
        }),
      });

      if (res.status === 429) {
        const waitTime = Math.pow(2, 3 - retries) * 1000; // Exponential backoff: 1s, 2s, 4s
        console.log(`[${control.id}] Rate limited. Waiting ${waitTime}ms before retry...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
        retries--;
        continue;
      }

      if (!res.ok) {
        throw new Error(`OpenAI API error: ${res.status} ${res.statusText}`);
      }

      const data = await res.json();
      
      if (!data.choices || !data.choices[0] || !data.choices[0].message) {
        throw new Error(`Invalid OpenAI response: ${JSON.stringify(data)}`);
      }

      return JSON.parse(data.choices[0].message.content);
    } catch (err) {
      lastError = err;
      if (retries === 1) throw err;
      retries--;
      const waitTime = Math.pow(2, 4 - retries) * 1000;
      console.log(`[${control.id}] Error, retrying in ${waitTime}ms...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }

  throw lastError;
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
    let requirementMap = new Map();
    let canceled = false;

    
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

        const requirements = await IsoRequirement.find({
          code: { $in: controls.map((control) => control.id) },
        })
          .select("_id code theme")
          .lean();

        requirementMap = new Map(requirements.map((requirement) => [requirement.code, requirement]));
      });
    } catch (err) {
      console.error("Failed to fetch assessment/org:", err.message);
      throw err;
    }

    async function isCanceled() {
      const latestJob = await Job.findOne({ jobId }).select("status").lean();
      return latestJob?.status === "canceled";
    }
    
    // Step 2: Initialize job with total control count
    try {
      await step.run("mark-running", async () => {
        if (await isCanceled()) {
          canceled = true;
          return;
        }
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
      if (await isCanceled()) {
        canceled = true;
        break;
      }

      // Add small delay between assessments to avoid rate limiting
      if (i > 0) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      const control = controls[i];
      const requirement = requirementMap.get(control.id);

      const result = await step.run(`assess-control-${control.id}`, async () => {
        try {
          console.log(`[${control.id}] Querying Pinecone...`);
          const evidenceChunks = await queryPinecone(orgId, `${control.title}: ${control.description}`);
          console.log(`[${control.id}] Evidence chunks:`, evidenceChunks?.length || 0);
          
          console.log(`[${control.id}] Assessing with OpenAI...`);
          const assessment = await assessControl(control, evidenceChunks);
          console.log(`[${control.id}] Assessment complete:`, assessment.status);

          const evaluation = await Evaluation.findOneAndUpdate(
            { assessment_id: assessmentId, control_id: control.id },
            {
              $set: {
                assessment_id: assessmentId,
                org_id: orgId,
                requirement_id: requirement?._id ?? null,
                control_id: control.id,
                control_title: control.title,
                compliance: mapStatusToCompliance(assessment.status),
                confidence_score: assessment.confidence / 100,
                rationale: assessment.rationale,
                suggested_action: getSuggestedAction(assessment.status),
              },
              $setOnInsert: {},
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
          );

          await Job.updateOne({ jobId }, { $set: { progress: i + 1, currentControl: `${control.id} - ${control.title}` } });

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
          console.error(`Error assessing control ${control.id}:`, err.message, err.stack);

          const evaluation = await Evaluation.findOneAndUpdate(
            { assessment_id: assessmentId, control_id: control.id },
            {
              $set: {
                assessment_id: assessmentId,
                org_id: orgId,
                requirement_id: requirement?._id ?? null,
                control_id: control.id,
                control_title: control.title,
                compliance: "insufficient_evidence",
                confidence_score: 0,
                rationale: `Error during assessment: ${err.message}`,
                suggested_action: "Review assessment",
              },
              $setOnInsert: {},
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
          );

          await Job.updateOne({ jobId }, { $set: { progress: i + 1 } });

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

    if (!canceled && (await isCanceled())) {
      canceled = true;
    }

    if (canceled) {
      await step.run("cancel-assessment", async () => {
        await Job.updateOne(
          { jobId },
          {
            $set: {
              status: "canceled",
              completedAt: new Date(),
            },
          }
        );

        await Assessment.updateOne(
          { _id: assessmentId },
          {
            $set: {
              status: "failed",
              completed_at: new Date(),
            },
          }
        );
      });

      return {
        success: false,
        canceled: true,
        jobId,
        assessmentId,
        orgId,
        controlsEvaluated: results.length,
      };
    }

    // Step 4: Calculate counters and finalize assessment
    try {
      await step.run("finalize-assessment", async () => {
        const totalControls = results.length;
        const compliant_count = results.filter(r => r.status === "compliant").length;
        const partial_count = results.filter(r => r.status === "partially_compliant").length;
        const non_compliant_count = results.filter(r => r.status === "non_compliant").length;
        const insufficient_count = results.filter(r => r.status === "insufficient_evidence").length;
        const high_risk_gaps = non_compliant_count + insufficient_count;
        const evidence_coverage = totalControls ? Math.round(((totalControls - insufficient_count) / totalControls) * 100) : 0;
        const confidence_floor = results.length ? Math.round(Math.min(...results.map((result) => Number(result.confidence) || 0))) : 0;
        const overall_score = totalControls ? ((compliant_count + partial_count * 0.5) / totalControls) * 100 : 0;
        const by_theme = THEME_KEYS.reduce((acc, key) => {
          acc[key] = { compliant: 0, partial: 0, non_compliant: 0, insufficient: 0, total: 0 };
          return acc;
        }, {});

        for (const result of results) {
          const requirement = requirementMap.get(result.controlId);
          const theme = requirement?.theme;
          if (!theme || !by_theme[theme]) continue;
          by_theme[theme].total += 1;
          if (result.status === "compliant") by_theme[theme].compliant += 1;
          else if (result.status === "partially_compliant") by_theme[theme].partial += 1;
          else if (result.status === "non_compliant") by_theme[theme].non_compliant += 1;
          else by_theme[theme].insufficient += 1;
        }

        await Assessment.updateOne(
          { _id: assessmentId },
          {
            $set: {
              status: "completed",
              total_controls: totalControls,
              compliant_count,
              partial_count,
              non_compliant_count,
              insufficient_count,
              overall_score: Math.round(overall_score),
              evidence_coverage,
              confidence_floor,
              high_risk_gaps,
              completed_at: new Date(),
            }
          }
        );

        await AssessmentSummary.findOneAndUpdate(
          { assessment_id: assessmentId, org_id: orgId },
          {
            $set: {
              assessment_id: assessmentId,
              org_id: orgId,
              jobId,
              status: "completed",
              total_controls: totalControls,
              compliant_count,
              partial_count,
              non_compliant_count,
              insufficient_count,
              overall_score: Math.round(overall_score),
              evidence_coverage,
              confidence_floor,
              high_risk_gaps,
              by_theme,
              completed_at: new Date(),
            }
          },
          { upsert: true, new: true, setDefaultsOnInsert: true }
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
      await AssessmentSummary.findOneAndUpdate(
        { assessment_id: assessmentId, org_id: orgId },
        {
          $set: {
            assessment_id: assessmentId,
            org_id: orgId,
            jobId,
            status: "failed",
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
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
