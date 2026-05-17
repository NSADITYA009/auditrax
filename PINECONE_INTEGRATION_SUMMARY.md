# Pinecone Document Processing Integration - Implementation Summary

## ✅ Completed Tasks

### 1. Created Inngest Document Processing Function
**File**: `src/inngest/documentprocessing.js`
**Status**: ✅ Complete

**Features Implemented**:
- Document processing workflow triggered on upload
- 7-step Inngest workflow with individual step tracking
- Text extraction from PDF, DOCX, and TXT files
- Document chunking (512-token chunks with 50-token overlap)
- Embedding generation via Ollama (local)
- Pinecone vector storage with org_id namespace isolation
- MongoDB DocumentChunk record creation
- Document status updates (pending → processing → ready/failed)
- Comprehensive error handling and retries (up to 3 attempts)

**Workflow Steps**:
1. **Fetch Document**: Retrieve document metadata from MongoDB
2. **Mark Processing**: Set document status to 'processing'
3. **Extract Text**: Extract text from uploaded file (PDF/DOCX/TXT)
4. **Chunk Text**: Split text into ~512-token chunks with overlap
5. **Generate Embeddings**: Create vector embeddings for each chunk via Ollama
6. **Store in Pinecone**: Upsert vectors with org_id namespace and metadata
7. **Create MongoDB Records**: Store DocumentChunk entries for reference
8. **Mark Ready**: Update document status to 'ready'

### 2. Updated Document Upload API
**File**: `src/app/api/documents/route.js`
**Status**: ✅ Complete

**Changes**:
- Added Inngest client import
- After creating Document record with status='pending', trigger document/process event
- Pass document ID, org ID, and base64-encoded file buffer to Inngest
- Returns created document immediately (async processing)

**Workflow**:
```
User uploads file → POST /api/documents 
  → Create Document record (status: 'pending') 
  → Send 'document/process' event to Inngest
  → Return document metadata
  → Inngest processes in background
```

### 3. Registered Inngest Function
**File**: `src/app/api/inngest/route.js`
**Status**: ✅ Complete

**Changes**:
- Added import for `processDocument` function
- Registered function in `serve()` configuration
- Now serves both `runAssessment` and `processDocument` functions

### 4. Data Models Already In Place
**File**: `src/lib/models.js`
**Status**: ✅ Already exists

**Models Used**:
- **Document**: File metadata, status, chunk_count
- **DocumentChunk**: Text chunks with pinecone_vector_id references
- **Organization**: For namespace isolation in Pinecone
- **DataSource**: Links documents to upload source

**Indexes**:
- `documents`: org_id + status (for filtering)
- `document_chunks`: document_id + chunk_index (unique)

## Technical Details

### Text Extraction
- **PDF**: Uses `unpdf` library with page merging
- **DOCX**: Uses `mammoth` library for raw text extraction
- **TXT**: Direct UTF-8 decoding

### Chunking Strategy
- **Chunk Size**: ~512 tokens (approximate word count)
- **Overlap**: 50 tokens overlap between chunks
- **Method**: Word-based splitting for simplicity
- **Implementation**: Splits words, batches into ~512 word chunks

### Embedding Generation
- **Model**: Ollama's `nomic-embed-text`
- **Endpoint**: `http://localhost:11434/api/embeddings`
- **Embedding Size**: 768 dimensions
- **Error Handling**: Retries up to 3 times with Inngest

### Pinecone Storage
- **Namespace**: `orgId` (for data isolation per organization)
- **Vector ID**: `${documentId}_chunk_${index}`
- **Metadata Stored**:
  - `org_id`: Organization ID (for filtering)
  - `document_id`: Document ID (for traceability)
  - `chunk_index`: Chunk sequence number
  - `text`: Full chunk text (for assessment review)
  - `fileName`: Source document name

### MongoDB Storage
- **DocumentChunk Collection**: Stores chunk references
- **Fields**: document_id, chunk_index, text, pinecone_vector_id, token_count
- **Purpose**: Audit trail and reference for assessment evaluation

### Document Status Flow
```
pending (initial)
  ↓
processing (Inngest processing)
  ↓
ready (success) or failed (error)
```

## Dependencies Used
- `@pinecone-database/pinecone@^3.0.0` - Vector database
- `inngest@^4.2.4` - Workflow orchestration
- `mammoth@^1.12.0` - DOCX extraction
- `unpdf@^1.6.0` - PDF extraction
- `mongoose@^7.3.4` - MongoDB ORM

## API Endpoints

### Upload Document
```
POST /api/documents
Headers: Authorization (required)
Body: multipart/form-data
  - file: binary file
  - file_name: string (optional)
  - file_type: 'pdf' | 'docx' | 'txt' (optional)

Response (201):
{
  "document": {
    "_id": "ObjectId",
    "org_id": "ObjectId",
    "file_name": "example.pdf",
    "file_type": "pdf",
    "status": "pending",
    "chunk_count": 0,
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

### Get Document Chunks
```
GET /api/documents/:id/chunks
Headers: Authorization (required)

Response (200):
{
  "chunks": [
    {
      "_id": "ObjectId",
      "document_id": "ObjectId",
      "chunk_index": 0,
      "text": "...",
      "pinecone_vector_id": "doc_chunk_0",
      "token_count": 512
    }
  ],
  "total": 42
}
```

### List Documents
```
GET /api/documents?status=ready
Headers: Authorization (required)

Response (200):
{
  "items": [...],
  "total": 5
}
```

## Inngest Integration

### Event Flow
```
POST /api/documents (file uploaded)
  ↓
inngest.send({ name: 'document/process', data: {...} })
  ↓
Inngest Cloud receives event
  ↓
Calls /api/inngest/POST with function execution
  ↓
processDocument function executes 7 steps
  ↓
Document status updated to 'ready' + vectors in Pinecone
```

### Function Configuration
- **Function ID**: `document-process`
- **Trigger Event**: `document/process`
- **Retries**: 3 attempts on failure
- **Concurrency**: Handled by Inngest (default: unlimited)
- **Timeout**: Inngest default (varies by step)

## Environment Variables Required
```
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX_NAME=your_index_name
INNGEST_SIGNING_KEY=your_signing_key  # From Inngest Cloud
INNGEST_EVENT_KEY=your_event_key      # From Inngest Cloud
```

## Ollama Setup
- Must be running at `http://localhost:11434`
- Model: `nomic-embed-text` (768 dimensions)
- Pull model: `ollama pull nomic-embed-text`

## Usage Example

### Frontend
```javascript
// Upload a document
const formData = new FormData();
formData.append('file', fileInput.files[0]);

const response = await fetch('/api/documents', {
  method: 'POST',
  body: formData,
});

const { document } = await response.json();
console.log('Document ID:', document._id); // Async processing started
```

### Polling Document Status
```javascript
// Poll until ready
let doc = await fetch(`/api/documents/${docId}`).then(r => r.json());
while (doc.status !== 'ready' && doc.status !== 'failed') {
  await new Promise(r => setTimeout(r, 1000)); // Wait 1s
  doc = await fetch(`/api/documents/${docId}`).then(r => r.json());
}

if (doc.status === 'ready') {
  // Get chunks
  const { chunks } = await fetch(`/api/documents/${docId}/chunks`)
    .then(r => r.json());
  console.log('Document has', chunks.length, 'chunks in Pinecone');
}
```

## Testing Checklist

- [ ] Ollama running at http://localhost:11434
- [ ] PINECONE_API_KEY set in .env
- [ ] PINECONE_INDEX_NAME set in .env
- [ ] MongoDB connection working
- [ ] Inngest webhook configured (if using Inngest Cloud)
- [ ] Upload a TXT file via POST /api/documents
- [ ] Monitor document status change from 'pending' → 'ready'
- [ ] Verify chunks appear in MongoDB documents_chunks collection
- [ ] Verify vectors appear in Pinecone with org_id namespace
- [ ] Query Pinecone vectors to verify metadata is stored correctly

## Next Steps

1. **Integration with Assessment**: Update `assessmentjob.js` to query Pinecone vectors for evidence
2. **Frontend UI**: Show document processing status in Evidence Hub
3. **Error Recovery**: Add retry UI for failed documents
4. **S3 Storage**: Move large file storage to S3 instead of passing via event
5. **Batch Processing**: Optimize for multiple concurrent document uploads
6. **Progress Tracking**: Add step-by-step progress reporting to frontend

## Files Modified

1. ✅ `src/inngest/documentprocessing.js` - **NEW** (Created)
2. ✅ `src/app/api/documents/route.js` - **MODIFIED** (Added Inngest trigger)
3. ✅ `src/app/api/inngest/route.js` - **MODIFIED** (Registered function)

## Files Unchanged (Already Complete)
- `src/lib/models.js` - DocumentChunk model already defined
- `src/app/api/documents/[id]/chunks/route.js` - GET chunks already working
- `.env.local` - Configuration should already be set
