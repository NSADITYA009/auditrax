import { inngest } from "./client";
import { Pinecone } from "@pinecone-database/pinecone";
// import { getDb } from "../lib/mongodb";
import controls from "../data/iso27001-controls.json";

const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });

async function queryPinecone(orgId, queryText) {
  const res = await fetch("http://localhost:11434/api/embeddings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "nomic-embed-text", prompt: queryText }),
  });
  const data = await res.json();

  // return null if no result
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

  return results.matches.map((m) => m.metadata.text).filter(Boolean);
}
// Open ai embedding
// async function queryPinecone(orgId, queryText) {
//   const res = await fetch("https://api.openai.com/v1/embeddings", {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//       "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
//     },
//     body: JSON.stringify({ 
//       model: "text-embedding-3-small",
//       input: queryText,
//     }),
//   });
//   const data = await res.json();
//   const queryEmbedding = data.data[0].embedding;

//   const index = pinecone.index(process.env.PINECONE_INDEX_NAME).namespace(orgId);
//   const results = await index.query({
//     vector: queryEmbedding,
//     topK: 5,
//     includeMetadata: true,
//   });

//   return results.matches.map((m) => m.metadata.text).filter(Boolean);
// }

async function assessControl(control, evidenceChunks) {
  // if evidence is null
  let evidence = "";
  if (!evidenceChunks || evidenceChunks.length === 0) {
    evidence = "No relevant evidence found.";
  } else {
    evidence = evidenceChunks.join("\n\n---\n\n");
  }

  // Open ai 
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
  "rationale": "2-3 sentences explaining your decision referencing specific evidence",
  "evidence_used": "Exact quote or phrase from the evidence that most supports your decision, or 'No relevant evidence found' if insufficient"
}`,
        },
      ],
      response_format: { type: "json_object" },
    }),
  });

  const data = await res.json();
  return JSON.parse(data.choices[0].message.content);

// const prompt = `
// You are an ISO/IEC 27001:2022 compliance auditor.

// Your task is to assess whether the organization meets the following control requirement based solely on the evidence provided.

// CONTROL ID: ${control.id}
// CONTROL TITLE: ${control.title}
// CONTROL REQUIREMENT: ${control.description}

// EVIDENCE FROM ORGANIZATION'S DOCUMENTS:
// ${evidence || "No relevant evidence found."}

// Based on the evidence above, determine compliance status. Respond ONLY with a JSON object in this exact format:
// {
//   "status": "compliant" | "partially_compliant" | "non_compliant",
//   "rationale": "Brief explanation of your decision based on the evidence",
//   "evidence_used": "Direct quote or reference from the evidence that supports your decision"
// }

// Rules:
// - Use "insufficient_evidence" if the documents don't address this control at all
// - Use "partially_compliant" if some but not all aspects of the control are addressed
// - Base your assessment ONLY on the provided evidence, not assumptions
// - Keep rationale concise (2-3 sentences max)
// `;

//   const res = await fetch("http://localhost:11434/api/generate", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({
//       model: "llama3.2",
//       prompt,
//       stream: false,
//       format: "json",
//     }),
//   });

//     const data = await res.json();
//     return JSON.parse(data.response); // Ollama returns data.response, not data.choices

}

export const runAssessment = inngest.createFunction(
  { 
    id: "run-assessment",
    retries: 3,
    triggers: [{ event: "assessment/run" }],
  },
  async ({ event, step }) => {
    const { jobId, orgId } = event.data;

    // Mongodb
    // const db = await getDb();

    // // Mark job as running
    // await step.run("mark-running", async () => {
    //   await db.collection("jobs").updateOne(
    //     { jobId },
    //     { $set: { status: "running", total: controls.length, startedAt: new Date() } }
    //   );
    // });

    const results = [];

    // Assess each control as a separate step (survives failures)
    for (let i = 0; i < controls.length; i++) {
      const control = controls[i];

      const result = await step.run(`assess-control-${control.id}`, async () => {
        const evidenceChunks = await queryPinecone(orgId, `${control.title}: ${control.description}`);
        const assessment = await assessControl(control, evidenceChunks);

        // await db.collection("jobs").updateOne(
        //   { jobId },
        //   { $set: { progress: i + 1 } }
        // );

        return {
          controlId: control.id,
          controlTitle: control.title,
          clause: control.clause,
          ...assessment,
          assessedAt: new Date(),
        };
      });

      results.push(result);
    }

    // save json locally 
    await step.run("save-results", async () => {
      const fs = require("fs");
      const path = require("path");
      
      const output = {
        jobId,
        orgId,
        assessedAt: new Date().toISOString(),
        results,
      };

      const filePath = path.join(process.cwd(), "assessment-results", `${orgId}_${jobId}.json`);
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, JSON.stringify(output, null, 2));
      console.log(`Saved to ${filePath}`);
    });

    // Save results and mark complete
    await step.run("save-results", async () => {
        // Mongo
    //   await db.collection("assessments").insertOne({
    //     jobId,
    //     orgId,
    //     results,
    //     completedAt: new Date(),
    //   });

    //   await db.collection("jobs").updateOne(
    //     { jobId },
    //     { $set: { status: "completed", completedAt: new Date() } }
    //   );

      // save assessment to mongo db

    console.log("Assessment complete!");
  console.log("Total results:", results.length);
  console.log(JSON.stringify(results, null, 2));
    });
  }
);