import { inngest } from "./client";
import { Pinecone } from "@pinecone-database/pinecone";
import { Document, DocumentChunk } from "../lib/models.js";
import ensureDb from "../lib/db.js";
import mammoth from "mammoth";
import { extractText } from "unpdf";
import OpenAI from "openai";

const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const CHUNK_SIZE = 512; // tokens
const CHUNK_OVERLAP = 50; // tokens

// --- Text Extraction ---
async function extractTextFromFile(fileBuffer, fileType, fileName) {
  try {
    if (fileType === "pdf") {
      const { text } = await extractText(fileBuffer, { mergePages: true });
      return text.join(" ");
    }

    if (fileType === "docx") {
      const result = await mammoth.extractRawText({ buffer: fileBuffer });
      return result.value;
    }

    if (fileType === "txt") {
      return fileBuffer.toString("utf-8");
    }

    throw new Error(`Unsupported file type: ${fileType}`);
  } catch (err) {
    throw new Error(`Failed to extract text from ${fileName}: ${err.message}`);
  }
}

// --- Chunking (approximate by word count, not exact token count) ---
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

//--- Embedding with open ai text embeddings ---
async function generateEmbedding(chunk) {
  try {
    const response = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: chunk,
    });

    return response.data[0].embedding;
  } catch (err) {
    throw new Error(`Failed to generate embedding: ${err.message}`);
  }
}

// // --- Generate Embedding via Ollama ---
// async function generateEmbedding(chunk) {
//   try {
//     const res = await fetch("http://localhost:11434/api/embeddings", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ model: "nomic-embed-text", prompt: chunk }),
//     });

//     if (!res.ok) {
//       throw new Error(`Ollama API error: ${res.status}`);
//     }

//     const data = await res.json();
//     if (!data.embedding) {
//       throw new Error("No embedding returned from Ollama");
//     }

//     return Array.from(data.embedding).map(Number);
//   } catch (err) {
//     throw new Error(`Failed to generate embedding: ${err.message}`);
//   }
// }

// --- Main Document Processing Function ---
export const processDocument = inngest.createFunction(
  {
    id: "document-process",
    retries: 3,
    triggers: [{ event: "document/process" }],
  },
  async ({ event, step }) => {
    const { documentId, orgId } = event.data;

    await ensureDb();

    // Step 1: Fetch document and file from MongoDB
    const document = await step.run("fetch-document", async () => {
      const doc = await Document.findById(documentId);
      if (!doc) {
        throw new Error(`Document ${documentId} not found`);
      }
      return doc;
    });

    // Step 2: Mark document as processing
    await step.run("mark-processing", async () => {
      await Document.findByIdAndUpdate(documentId, {
        status: "processing",
      });
    });

    // Step 3: Extract text from file
    const extractedText = await step.run("extract-text", async () => {
      // In a real implementation, you would fetch the actual file from storage
      // For now, we'll assume the file is stored somewhere or passed with the event
      // If no file data, use placeholder text
      if (event.data.fileBuffer) {
        const buffer = Buffer.from(event.data.fileBuffer, "base64");
        return await extractTextFromFile(buffer, document.file_type, document.file_name);
      }
      // Fallback: return placeholder (in production, fetch from storage)
      return `Sample text for ${document.file_name}`;
    });

    if (!extractedText || !extractedText.trim()) {
      await Document.findByIdAndUpdate(documentId, { status: "failed" });
      throw new Error(`No text extracted from ${document.file_name}`);
    }

    // Step 4: Split text into chunks
    const chunks = await step.run("chunk-text", async () => {
      return chunkText(extractedText);
    });

    if (chunks.length === 0) {
      await Document.findByIdAndUpdate(documentId, { status: "failed" });
      throw new Error("No chunks created from extracted text");
    }

    // Step 5: Generate embeddings and store in Pinecone
    const vectorIds = [];
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];

      const embedding = await step.run(`generate-embedding-${i}`, async () => {
        return await generateEmbedding(chunk);
      });

      const vectorId = await step.run(`store-chunk-pinecone-${i}`, async () => {
        const index = pinecone
          .index(process.env.PINECONE_INDEX_NAME)
          .namespace(orgId);

        const id = `${documentId}_chunk_${i}`;
        
        const vector = {
          id,
          values: embedding,
          metadata: {
            org_id: orgId,
            document_id: documentId,
            chunk_index: i,
            text: chunk,
            fileName: document.file_name,
          },
        };

        await index.upsert([vector]);
        return id;
      });

      vectorIds.push(vectorId);
    }

    // Step 6: Create DocumentChunk records in MongoDB
    await step.run("create-document-chunks", async () => {
      const chunkRecords = chunks.map((text, index) => ({
        document_id: documentId,
        chunk_index: index,
        text,
        pinecone_vector_id: vectorIds[index],
        token_count: Math.ceil(text.split(/\s+/).length), // approximate
      }));

      await DocumentChunk.insertMany(chunkRecords);
    });

    // Step 7: Update document status to 'ready'
    await step.run("mark-ready", async () => {
      await Document.findByIdAndUpdate(documentId, {
        status: "ready",
        chunk_count: chunks.length,
      });
    });

    return {
      success: true,
      documentId,
      orgId,
      chunksCreated: chunks.length,
      vectorsStored: vectorIds.length,
    };
  }
);
