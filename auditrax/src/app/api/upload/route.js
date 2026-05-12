import { NextRequest, NextResponse } from "next/server";
import { Pinecone } from "@pinecone-database/pinecone";
import OpenAI from "openai";
import mammoth from "mammoth";

import { extractText } from "unpdf";

const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const CHUNK_SIZE = 512;
const CHUNK_OVERLAP = 50;

// --- Text Extraction ---
async function extractTextFromFile(file){
   const buffer = Buffer.from(await file.arrayBuffer());

  if (file.type === "application/pdf") {
    const { text } = await extractText(buffer, { mergePages: true });
    return text.join(" ");
  }

  if (file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  if (file.type === "text/plain") {
    return buffer.toString("utf-8");
  }

  throw new Error(`Unsupported file type: ${file.type}`);
}

// --- Chunking ---
function chunkText(text) {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks = [];
  let i = 0;

  while (i < words.length) {
    const chunk = words.slice(i, i + CHUNK_SIZE).join(" ");
    chunks.push(chunk);
    i += CHUNK_SIZE - CHUNK_OVERLAP;
  }

  return chunks;
}

// --- Embedding with open ai text embeddings ---
async function embedChunks(chunks) {
  const response = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: chunks,
  });
  return response.data.map((d) => d.embedding);
}

// --- Local Embedding ---
// async function embedChunks(chunks) {
//   const embeddings = [];
//   for (const chunk of chunks) {
//     const res = await fetch("http://localhost:11434/api/embeddings", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ model: "nomic-embed-text", prompt: chunk }),
//     });
//     const data = await res.json();
//     console.log("Ollama response:", data.embedding?.length);
//     embeddings.push(data.embedding);
//   }
//   return embeddings;
// }

// --- Main Route ---
export async function POST(req) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("file[]");

    // org id determines the namespace in pinecone, thus each org have 1 name space 
    const orgId = formData.get("orgId"); 

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    let totalChunks = 0;

    for (const file of files) {
      const text = await extractTextFromFile(file);
      if (!text.trim()) continue;

      const chunks = chunkText(text);
      const embeddings = await embedChunks(chunks);

      const index = pinecone
        .index(process.env.PINECONE_INDEX_NAME)
        .namespace(orgId);

      const vectors = chunks.map((chunk, i) => ({
        id: `${file.name}_chunk_${i}`,
        values: Array.from(embeddings[i]).map(Number),
        metadata: {
          docName: file.name,
          chunkIndex: i,
          text: chunk,
        },
      }));

      await index.upsert(vectors);
      totalChunks += chunks.length;
    }

    return NextResponse.json({
      success: true,
      filesProcessed: files.length,
      totalChunks,
    });

  } catch (err) {
    console.error("Ingest error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}