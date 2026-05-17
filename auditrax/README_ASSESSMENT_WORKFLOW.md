# Inngest Assessment Workflow Implementation - README

## Overview

This implementation provides a complete Inngest workflow for ISO 27001 compliance assessment. The workflow evaluates an organization's compliance against all 93 ISO 27001 controls by analyzing their evidence documents using AI-powered assessment.

## What's Included

### Core Implementation Files

1. **`src/inngest/assessmentjob.js`** (313 lines)
   - Main Inngest workflow function
   - Handles event: `assessment/run` with `{ jobId, assessmentId, orgId }`
   - Implements 4-step assessment process:
     1. Fetch and validate assessment/org
     2. Initialize job tracking
     3. Evaluate 93 ISO controls
     4. Finalize and calculate scores

2. **`src/lib/models.js`** (Updated)
   - Enhanced Evaluation schema with:
     - `control_id`: ISO control identifier
     - `control_title`: ISO control name
     - Made `requirement_id` optional

3. **`src/app/api/inngest/route.js`** (Updated)
   - Registered `assessmentJob` with Inngest
   - Ready to handle webhook events

### Documentation

1. **`ASSESSMENT_WORKFLOW_IMPLEMENTATION.md`**
   - Comprehensive technical documentation
   - Architecture, components, data models
   - API endpoint reference
   - Performance metrics

2. **`ASSESSMENT_QUICK_START.md`**
   - Quick reference guide
   - Testing instructions
   - Expected behavior
   - Troubleshooting

3. **`ASSESSMENT_WORKFLOW_CHECKLIST.md`**
   - Implementation checklist
   - Verification points
   - Deployment readiness

4. **`INNGEST_ASSESSMENT_SUMMARY.md`**
   - Executive summary
   - Architecture overview
   - Key features

### Testing

- **`test-assessment.js`**
  - Local verification script
  - Tests database models
  - Validates relationships

## Workflow Architecture

```
┌─────────────────────────────────────────┐
│  POST /api/assessments                  │
│  Create Assessment & Job                │
└────────────────┬────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────┐
│  Send "assessment/run" event to Inngest │
└────────────────┬────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────┐
│  Inngest Webhook receives event         │
└────────────────┬────────────────────────┘
                 │
                 ▼
        ┌────────────────┐
        │ assessmentJob  │
        │ Workflow Runs  │
        └────────────────┘
                 │
        ┌────────┼────────┐
        │        │        │
        ▼        ▼        ▼
    ┌──────┐┌───────┐┌──────┐
    │Fetch ││Evaluate   │Finalize
    │ Org  ││ Controls  │Results
    └──────┘└───────┘└──────┘
        │        │        │
        └────────┼────────┘
                 │
                 ▼
     ┌──────────────────────┐
     │ Results Available    │
     │ via API Endpoints    │
     └──────────────────────┘
```

## Data Flow

### 1. Assessment Creation
```javascript
POST /api/assessments
→ Create Assessment record (status: 'running')
→ Create Job record (status: 'running', total: 0, progress: 0)
→ Send event to Inngest: { jobId, assessmentId, orgId }
→ Return: { assessment, jobId, assessmentId }
```

### 2. Workflow Execution
```javascript
assessmentJob receives event
→ Fetch Assessment, Organization, Job
→ Set Job.total = 93, Job.progress = 0
→ For each of 93 controls:
   - Query Pinecone for evidence
   - Call OpenAI to assess
   - Create Evaluation
   - Increment Job.progress
→ Calculate counts and score
→ Update Assessment.status = 'completed'
→ Update Job.status = 'completed'
```

### 3. Result Retrieval
```javascript
GET /api/assess/status?jobId={jobId}
→ Return job progress and status

GET /api/assessments/{id}/evaluations
→ Return all evaluations and summary
```

## Configuration

### Environment Variables Required
```
OPENAI_API_KEY=sk-...
PINECONE_API_KEY=...
PINECONE_INDEX_NAME=documents
INNGEST_SIGNING_KEY=...
MONGODB_URI=mongodb://...
```

### External Services
- **Ollama** running on `http://localhost:11434`
  - Model: `nomic-embed-text`
  - Used for generating embeddings
- **Pinecone** Vector database
  - Stores document chunks
  - Namespaced by organization ID
- **OpenAI** API
  - Model: `gpt-4o`
  - Temperature: 0.7
  - Max tokens: 500

## Evaluation Process

### For Each Control:

1. **Evidence Retrieval**
   ```javascript
   Query Pinecone with control title + description
   Returns: Top 5 relevant document chunks (with text)
   ```

2. **AI Assessment**
   ```javascript
   Send to OpenAI:
   - System prompt: ISO compliance auditor
   - Control requirement + evidence
   
   Receive JSON:
   - status: compliant | partially_compliant | non_compliant | insufficient_evidence
   - confidence: 0-100
   - rationale: explanation
   - evidence_used: supporting quote
   ```

3. **Record Creation**
   ```javascript
   Create Evaluation:
   - control_id, control_title
   - compliance status (mapped)
   - confidence_score (0-1)
   - rationale, suggested_action
   ```

## Status Mapping

| AI Response | DB Value | Meaning |
|---|---|---|
| compliant | compliant | Control fully implemented |
| partially_compliant | partial | Partial implementation |
| non_compliant | non_compliant | Control not implemented |
| insufficient_evidence | insufficient_evidence | No evidence found |

## Scoring Calculation

```javascript
Overall Score = (Compliant + Partial*0.5) / Total Controls * 100

Example:
- Compliant: 60
- Partial: 20  
- Non-Compliant: 10
- Insufficient: 3
- Total: 93

Score = (60 + 20*0.5) / 93 * 100 = 75.3%
```

## Error Handling

### Per-Control Error
- Caught in try-catch
- Creates evaluation with "insufficient_evidence" status
- Workflow continues
- Doesn't break assessment

### Workflow-Level Error
- Caught at step level
- Job.status = "failed"
- Job.error = error message
- User notified via status endpoint

### Retry Policy
- 3 retries per Inngest step
- Automatic with exponential backoff

## API Endpoints

### Create Assessment
```
POST /api/assessments
Headers: Authorization required

Request:
{
  "standard_name": "ISO 27001:2022 Assessment"  (optional)
}

Response:
{
  "assessment": { /* Assessment object */ },
  "jobId": "uuid",
  "assessmentId": "objectid"
}
```

### Check Status
```
GET /api/assess/status?jobId={jobId}
Headers: Authorization required

Response:
{
  "jobId": "uuid",
  "status": "running" | "completed" | "failed",
  "progress": 45,
  "total": 93,
  "completionPercent": 48.4,
  "createdAt": "2024-01-15T10:30:00Z",
  "completedAt": "2024-01-15T10:35:00Z"  (if completed)
}
```

### Get Assessment
```
GET /api/assessments/{id}
Headers: Authorization required

Response:
{
  "assessment": {
    "_id": "objectid",
    "org_id": "objectid",
    "name": "Assessment name",
    "status": "completed",
    "compliant_count": 45,
    "partial_count": 20,
    "non_compliant_count": 15,
    "insufficient_count": 13,
    "overall_score": 75,
    "completed_at": "2024-01-15T10:35:00Z"
  }
}
```

### Get Evaluations
```
GET /api/assessments/{id}/evaluations
Headers: Authorization required

Response:
{
  "assessment_id": "objectid",
  "evaluations": [
    {
      "_id": "objectid",
      "control_id": "5.1",
      "control_title": "Policies for information security",
      "compliance": "compliant",
      "confidence_score": 0.95,
      "rationale": "Organization has documented...",
      "suggested_action": "Continue monitoring..."
    }
    // ... 92 more evaluations
  ],
  "total": 93,
  "summary": {
    "compliant": 45,
    "partial": 20,
    "non_compliant": 15,
    "insufficient_evidence": 13
  }
}
```

## Usage Example

```javascript
// 1. Create Assessment
const createResponse = await fetch('/api/assessments', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({})
});
const { jobId, assessmentId } = await createResponse.json();

// 2. Monitor Progress
const pollStatus = async () => {
  while (true) {
    const statusResponse = await fetch(`/api/assess/status?jobId=${jobId}`);
    const status = await statusResponse.json();
    
    console.log(`Progress: ${status.progress}/${status.total} (${status.completionPercent}%)`);
    
    if (status.status === 'completed') {
      return status;
    }
    
    await new Promise(r => setTimeout(r, 2000)); // Wait 2 seconds
  }
};

// 3. Get Results
const resultsResponse = await fetch(`/api/assessments/${assessmentId}/evaluations`);
const { evaluations, summary } = await resultsResponse.json();

console.log(`Summary: ${summary.compliant}/${93} compliant`);
evaluations.forEach(e => {
  console.log(`${e.control_id}: ${e.compliance} (${(e.confidence_score * 100).toFixed(0)}%)`);
});
```

## Performance

- **Controls Evaluated**: 93 (ISO 27001)
- **API Calls**: 93 OpenAI + 93 Pinecone queries
- **Database Operations**: 1 Assessment + 93 Evaluations + Job updates
- **Estimated Duration**: 3-5 minutes
- **Parallelization**: Sequential (can be parallelized in future)

## Testing

### Run Local Test
```bash
cd auditrax
node test-assessment.js
```

Expected output:
```
✓ Connected to database
✓ Created organization: [id]
✓ Created user: [id]
✓ Created assessment: [id]
✓ Created job: [id]
✓ Created evaluation: [id]
✓ All tests passed!

Assessment workflow is properly configured and ready for use.
```

## Troubleshooting

### Issue: "Assessment not found"
- Verify assessmentId is correct
- Check assessment status
- Verify org_id matches

### Issue: Job stuck in "running"
- Check Inngest logs
- Verify Ollama is running
- Check OpenAI API availability
- Verify Pinecone connectivity

### Issue: Low confidence scores
- May indicate missing evidence
- User should upload more documents
- Consider control-specific queries

### Issue: Long assessment time
- Normal for first run (93 controls)
- Check API rate limits
- Verify network connectivity
- Consider implementing batching

## Deployment Checklist

- [ ] Environment variables configured
- [ ] Ollama running and accessible
- [ ] Pinecone index created
- [ ] MongoDB connected
- [ ] Inngest signing key configured
- [ ] OpenAI API key valid
- [ ] Test assessment created successfully
- [ ] Results retrieved and verified
- [ ] Monitoring/alerting configured
- [ ] Documentation reviewed

## Future Enhancements

- Parallel batch evaluation
- Evidence chunk linking
- Custom control definitions
- Query result caching
- Multiple ISO standards
- Advanced analytics

## Support & Documentation

- **Technical Guide**: `ASSESSMENT_WORKFLOW_IMPLEMENTATION.md`
- **Quick Start**: `ASSESSMENT_QUICK_START.md`
- **Checklist**: `ASSESSMENT_WORKFLOW_CHECKLIST.md`
- **Summary**: `INNGEST_ASSESSMENT_SUMMARY.md`

## License & Notes

This implementation is part of the Auditrax platform for ISO 27001 compliance assessment.

For questions or issues, refer to the troubleshooting section or check Inngest dashboard logs.
