# Inngest Assessment Workflow Implementation

## Overview
This document describes the Inngest workflow implementation for ISO 27001 compliance assessment. The workflow evaluates all controls against an organization's evidence stored in Pinecone.

## Architecture

### Event Flow
```
POST /api/assessments (create assessment)
  ↓
Create Assessment + Job records
  ↓
Send "assessment/run" event to Inngest
  ↓
Inngest processes assessment/run event
  ↓
assessmentJob workflow executes
```

### Components

#### 1. **src/inngest/assessmentjob.js**
The main Inngest workflow function that orchestrates the assessment process.

**Function**: `assessmentJob = inngest.createFunction(...)`
- **Trigger**: `{ event: 'assessment/run' }`
- **Input**: `{ jobId, assessmentId, orgId }`

#### 2. **Workflow Steps**

##### Step 1: Fetch Assessment & Organization
- Loads Assessment document from MongoDB
- Loads Organization document
- Loads Job document
- Validates all records exist

##### Step 2: Mark Job as Running
- Sets Job.status = "running"
- Sets Job.total = number of controls (93 ISO 27001 controls)
- Sets Job.progress = 0

##### Step 3: Evaluate Each Control (93 total)
For each control, the workflow:

a. **Query Pinecone for Evidence**
   - Uses Ollama nomic-embed-text model for embeddings
   - Searches for top 5 relevant document chunks
   - Returns text chunks with metadata

b. **Call OpenAI for Compliance Assessment**
   - Uses gpt-4o model
   - Sends control requirement + evidence to AI
   - Gets JSON response with:
     - status: "compliant" | "partially_compliant" | "non_compliant" | "insufficient_evidence"
     - confidence: 0-100
     - rationale: 2-3 sentence explanation
     - evidence_used: specific quote supporting decision

c. **Create Evaluation Record**
   - Stores assessment result in Evaluation collection
   - Maps status to compliance field
   - Stores control_id and control_title for reference
   - Links confidence score

d. **Update Job Progress**
   - Increments Job.progress after each control

e. **Error Handling**
   - Catches errors per control
   - Creates evaluation with "insufficient_evidence" status
   - Continues to next control (doesn't fail entire workflow)

##### Step 4: Finalize Assessment
- Counts compliant, partial, non-compliant, insufficient evaluations
- Calculates overall_score = (compliant + partial*0.5) / total * 100
- Updates Assessment with final counts and score
- Sets Assessment.status = "completed"
- Sets Assessment.completed_at
- Updates Job.status = "completed"
- Logs completion summary

### Error Handling
- Individual control failures don't stop the workflow
- On OpenAI/Pinecone failures: evaluation marked as "insufficient_evidence"
- On workflow-level failure: Job.status = "failed", error message stored
- Retries configured: 3 attempts per Inngest step

## Data Models

### Assessment (Updated)
```javascript
{
  _id: ObjectId,
  org_id: ObjectId,
  created_by: ObjectId,
  name: String,
  status: 'running' | 'completed' | 'failed',
  compliant_count: Number,
  partial_count: Number,
  non_compliant_count: Number,
  insufficient_count: Number,
  overall_score: Number (0-100),
  completed_at: Date,
  created_at: Date,
  updated_at: Date
}
```

### Evaluation (Updated)
```javascript
{
  _id: ObjectId,
  assessment_id: ObjectId,
  control_id: String,           // ISO control ID (e.g., "5.1")
  control_title: String,         // ISO control title
  compliance: 'compliant' | 'partial' | 'non_compliant' | 'insufficient_evidence',
  confidence_score: Number (0-1),
  rationale: String,
  suggested_action: String,
  created_at: Date,
  updated_at: Date
}
```

### Job (Existing)
```javascript
{
  _id: ObjectId,
  jobId: String (UUID),
  org_id: ObjectId,
  assessment_id: ObjectId,
  status: 'running' | 'completed' | 'failed',
  progress: Number (current control count),
  total: Number (total controls = 93),
  error: String (optional, on failure),
  completedAt: Date,
  created_at: Date,
  updated_at: Date
}
```

## API Endpoints

### Create Assessment (Triggers Workflow)
```
POST /api/assessments
Authorization: Required

Response:
{
  assessment: { _id, org_id, created_by, name, status, ... },
  jobId: UUID,
  assessmentId: ObjectId
}
```

### Check Job Status
```
GET /api/assess/status?jobId=<UUID>
Authorization: Required

Response:
{
  jobId: UUID,
  status: 'running' | 'completed' | 'failed',
  progress: Number,
  total: Number,
  completionPercent: Number,
  createdAt: Date,
  completedAt: Date (optional),
  error: String (optional)
}
```

### Get Assessment Details
```
GET /api/assessments/{id}
Authorization: Required

Response:
{
  assessment: { _id, org_id, name, status, compliant_count, ... }
}
```

### Get Evaluations for Assessment
```
GET /api/assessments/{id}/evaluations
Authorization: Required

Response:
{
  assessment_id: ObjectId,
  evaluations: [
    {
      _id: ObjectId,
      control_id: String,
      control_title: String,
      compliance: String,
      confidence_score: Number,
      rationale: String,
      suggested_action: String,
      created_at: Date
    },
    ...
  ],
  total: Number,
  summary: {
    compliant: Number,
    partial: Number,
    non_compliant: Number,
    insufficient_evidence: Number
  }
}
```

## Usage Flow

### 1. Start Assessment from UI
```javascript
// POST /api/assessments
const response = await fetch('/api/assessments', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ 
    standard_name: 'ISO 27001:2022 Assessment' 
  })
});
const { assessment, jobId, assessmentId } = await response.json();
```

### 2. Monitor Progress
```javascript
// Poll GET /api/assess/status
const pollStatus = async (jobId) => {
  while (true) {
    const response = await fetch(`/api/assess/status?jobId=${jobId}`);
    const job = await response.json();
    
    console.log(`Progress: ${job.progress}/${job.total} (${job.completionPercent}%)`);
    
    if (job.status === 'completed' || job.status === 'failed') {
      return job;
    }
    
    await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds
  }
};
```

### 3. View Results
```javascript
// GET /api/assessments/{id}/evaluations
const response = await fetch(`/api/assessments/${assessmentId}/evaluations`);
const { evaluations, summary } = await response.json();

console.log(`Summary: ${summary.compliant}/${total} Compliant`);
evaluations.forEach(e => {
  console.log(`${e.control_id}: ${e.compliance} (${e.confidence_score * 100}%)`);
  console.log(`  ${e.rationale}`);
});
```

## Configuration

### Environment Variables Required
```
OPENAI_API_KEY=sk-...
PINECONE_API_KEY=...
PINECONE_INDEX_NAME=...
INNGEST_SIGNING_KEY=...
MONGODB_URI=...
```

### Ollama Setup
- Ollama must be running locally on `http://localhost:11434`
- Model: `nomic-embed-text` (for embeddings)
- Used for generating vector embeddings for Pinecone queries

### OpenAI Model
- Model: `gpt-4o`
- Temperature: 0.7
- Max tokens: 500
- Response format: JSON

## Inngest Integration

### Inngest Client
```javascript
// src/inngest/client.js
export const inngest = new Inngest({ 
  id: "auditrax",
  isDev: process.env.NODE_ENV === "development",
});
```

### Inngest Handler
```javascript
// src/app/api/inngest/route.js
export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [assessmentJob, processDocument],
  signingKey: process.env.INNGEST_SIGNING_KEY,
});
```

## Performance

- **Total Controls**: 93 ISO 27001 controls
- **Parallel Steps**: Each control evaluated in separate Inngest step
- **OpenAI API Calls**: 93 calls per assessment
- **Pinecone Queries**: 93 queries per assessment
- **Estimated Time**: 3-5 minutes (depends on API latency)

## Monitoring & Debugging

### Inngest Dashboard
- Monitor workflow executions at https://app.inngest.com
- View run history, step status, and logs
- Replay failed executions

### MongoDB Collections
```javascript
// Assessment results
db.assessments.find({ _id: assessmentId })

// Individual evaluations
db.evaluations.find({ assessment_id: assessmentId })

// Job tracking
db.jobs.find({ jobId: jobId })
```

### Local Testing
Run the test script:
```bash
node test-assessment.js
```

This verifies:
- Database connectivity
- Model creation
- Evaluation model with new fields
- Job and Assessment updates

## Limitations & Future Improvements

### Current
- Sequential control evaluation (could be parallelized with Inngest batching)
- Single assessment context (no multi-org aggregation)
- No evidence linking to document chunks

### Future
- Store evidence_ids linking to DocumentChunk records
- Implement evidence linking for audit trail
- Add caching for control queries
- Batch parallel control evaluation
- Support for different ISO standards
- Custom control definitions per organization

## Troubleshooting

### Issue: Job status stuck in "running"
- Check Inngest logs for errors
- Verify OpenAI API key and rate limits
- Check Ollama connectivity
- Verify Pinecone namespace exists for org

### Issue: Low confidence scores
- May indicate missing or unclear evidence
- User should upload more relevant documents
- Check control query relevance

### Issue: Assessment takes too long
- Normal for first run (93 controls × API latency)
- Consider implementing parallel batch processing
- Check API rate limits

## References
- [Inngest Documentation](https://www.inngest.com/docs)
- [ISO 27001:2022 Standard](https://www.iso.org/standard/27001)
- [Pinecone Vector Database](https://www.pinecone.io)
- [OpenAI API Reference](https://platform.openai.com/docs/api-reference)
