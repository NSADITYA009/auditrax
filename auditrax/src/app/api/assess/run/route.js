import { NextResponse } from "next/server";
import { Pinecone } from "@pinecone-database/pinecone";
import { getDb } from "@/lib/mongodb";
import controls from "../../../data/iso27001-controls.json";

const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });

async function queryPinecone(orgId, queryText) {
  const res = await fetch("http://localhost:11434/api/embeddings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "nomic-embed-text", prompt: queryText }),
  });
  const data = await res.json();
  const queryEmbedding = Array.from(data.embedding).map(Number);

  const index = pinecone.index(process.env.PINECONE_INDEX_NAME).namespace(orgId);
  const results = await index.query({
    vector: queryEmbedding,
    topK: 5,
    includeMetadata: true,
  });

  return results.matches.map((m) => m.metadata.text).filter(Boolean);
}

async function assessControl(control, evidenceChunks) {
  const evidence = evidenceChunks.join("\n\n---\n\n");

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
          content: `Assess whether the organization meets the following control requirement based solely on the evidence provided.

CONTROL ID: ${control.id}
CONTROL TITLE: ${control.title}
CONTROL REQUIREMENT: ${control.description}

EVIDENCE FROM ORGANIZATION'S DOCUMENTS:
${evidence || "No relevant evidence found."}

Respond ONLY with a JSON object in this exact format:
{
  "status": "compliant" | "partially_compliant" | "non_compliant" | "insufficient_evidence",
  "rationale": "Brief explanation of your decision based on the evidence",
  "evidence_used": "Direct quote or reference from the evidence that supports your decision"
}`,
        },
      ],
      response_format: { type: "json_object" },
    }),
  });

  const data = await res.json();
  return JSON.parse(data.choices[0].message.content);
}

export async function POST(req) {
  const { jobId, orgId } = await req.json();
  // const db = await getDb();

  try {
    // // Update job to running
    // await db.collection("jobs").updateOne(
    //   { jobId },
    //   { $set: { status: "running", total: controls.length, startedAt: new Date() } }
    // );

    const results = [];

    for (let i = 0; i < controls.length; i++) {
      const control = controls[i];

      try {
        const evidenceChunks = await queryPinecone(orgId, `${control.title}: ${control.description}`);
        const result = await assessControl(control, evidenceChunks);

        results.push({
          controlId: control.id,
          controlTitle: control.title,
          clause: control.clause,
          ...result,
          assessedAt: new Date(),
        });

      } catch (err) {
        results.push({
          controlId: control.id,
          controlTitle: control.title,
          clause: control.clause,
          status: "error",
          rationale: err.message,
          evidence_used: null,
          assessedAt: new Date(),
        });
      }

      // // Update progress after each control
      // await db.collection("jobs").updateOne(
      //   { jobId },
      //   { $set: { progress: i + 1 } }
      // );
    }

    // // Save all results and mark job complete
    // await db.collection("assessments").insertOne({
    //   jobId,
    //   orgId,
    //   results,
    //   completedAt: new Date(),
    // });

    // await db.collection("jobs").updateOne(
    //   { jobId },
    //   { $set: { status: "completed", completedAt: new Date() } }
    // );

  } catch (err) {
    // await db.collection("jobs").updateOne(
    //   { jobId },
    //   { $set: { status: "failed", error: err.message } }
    // );
  }

  return NextResponse.json({ ok: true });
}