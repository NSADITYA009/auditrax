import { NextResponse } from "next/server";
import { Pinecone } from "@pinecone-database/pinecone";
import controls from "../../../data/iso27001-controls.json";

const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });

// --- Query Pinecone ---
async function queryPinecone(orgId, queryText) {
  // Embed the query using Ollama
  const res = await fetch("http://localhost:11434/api/embeddings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "nomic-embed-text", prompt: queryText }),
  });
  const data = await res.json();
  const queryEmbedding = Array.from(data.embedding).map(Number);

  // Query Pinecone in the org's namespace
  const index = pinecone.index(process.env.PINECONE_INDEX_NAME).namespace(orgId);
  const results = await index.query({
    vector: queryEmbedding,
    topK: 5,
    includeMetadata: true,
  });

  return results.matches.map((m) => m.metadata.text).filter(Boolean);
}

// --- Call LLM (Local model) ---
async function assessControl(control, evidenceChunks) {
  const evidence = evidenceChunks.join("\n\n---\n\n");

  const prompt = `
You are an ISO/IEC 27001:2022 compliance auditor.

Your task is to assess whether the organization meets the following control requirement based solely on the evidence provided.

CONTROL ID: ${control.id}
CONTROL TITLE: ${control.title}
CONTROL REQUIREMENT: ${control.description}

EVIDENCE FROM ORGANIZATION'S DOCUMENTS:
${evidence || "No relevant evidence found."}

Based on the evidence above, determine compliance status. Respond ONLY with a JSON object in this exact format:
{
  "status": "compliant" | "partially_compliant" | "non_compliant" | "insufficient_evidence",
  "rationale": "Brief explanation of your decision based on the evidence",
  "evidence_used": "Direct quote or reference from the evidence that supports your decision"
}

Rules:
- Use "insufficient_evidence" if the documents don't address this control at all
- Use "partially_compliant" if some but not all aspects of the control are addressed
- Base your assessment ONLY on the provided evidence, not assumptions
- Keep rationale concise (2-3 sentences max)
`;

  const res = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "llama3.2",
      prompt,
      stream: false,
      format: "json",
    }),
  });

  const data = await res.json();
  return JSON.parse(data.response);
}

// --- Call LLM (Open AI model) ---
// async function assessControl(control, evidenceChunks) {
//   const evidence = evidenceChunks.join("\n\n---\n\n");

//   const res = await fetch("https://api.openai.com/v1/chat/completions", {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//       "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
//     },
//     body: JSON.stringify({
//       model: "gpt-4o-mini",
//       messages: [
//         {
//           role: "system",
//           content: "You are an ISO/IEC 27001:2022 compliance auditor. You respond only with valid JSON, no extra text.",
//         },
//         {
//           role: "user",
//           content: `Assess whether the organization meets the following control requirement based solely on the evidence provided.

// CONTROL ID: ${control.id}
// CONTROL TITLE: ${control.title}
// CONTROL REQUIREMENT: ${control.description}

// EVIDENCE FROM ORGANIZATION'S DOCUMENTS:
// ${evidence || "No relevant evidence found."}

// Respond ONLY with a JSON object in this exact format:
// {
//   "status": "compliant" | "partially_compliant" | "non_compliant" | "insufficient_evidence",
//   "rationale": "Brief explanation of your decision based on the evidence",
//   "evidence_used": "Direct quote or reference from the evidence that supports your decision"
// }`,
//         },
//       ],
//       response_format: { type: "json_object" },
//     }),
//   });

//   const data = await res.json();
//   return JSON.parse(data.choices[0].message.content);
// }

// --- Main Route ---
export async function POST(req) {
  try {
    const { orgId, controlId } = await req.json();

    if (!orgId || !controlId) {
      return NextResponse.json({ error: "orgId and controlId are required" }, { status: 400 });
    }

    // Find control
    const control = controls.find((c) => c.id === controlId);
    if (!control) {
      return NextResponse.json({ error: `Control ${controlId} not found` }, { status: 404 });
    }

    // Query Pinecone for relevant evidence
    const evidenceChunks = await queryPinecone(orgId, `${control.title}: ${control.description}`);
    console.log(`Found ${evidenceChunks.length} evidence chunks for control ${controlId}`);

    // Assess with LLM
    const result = await assessControl(control, evidenceChunks);

    return NextResponse.json({
      controlId: control.id,
      controlTitle: control.title,
      ...result,
    });

  } catch (err) {
    console.error("Assessment error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}