# Assessment Workflow - Quick Start Guide

## Prerequisites
✓ Pinecone vector database populated with document chunks
✓ MongoDB connected with Assessment, Evaluation, Job collections
✓ Ollama running with nomic-embed-text model
✓ OpenAI API key configured
✓ Inngest signing key configured

## Implementation Summary

### Files Modified/Created
1. **src/inngest/assessmentjob.js** - Main workflow implementation
2. **src/lib/models.js** - Updated Evaluation schema (added control_id, control_title, made requirement_id optional)
3. **src/app/api/inngest/route.js** - Updated import to use assessmentJob instead of runAssessment
4. **src/app/api/assessments/route.js** - Already sends correct event data
5. **test-assessment.js** - Test file for local verification

### Workflow Overview

```
┌─────────────────────────────────────────────────────────┐
│ POST /api/assessments (Create Assessment)              │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│ 1. Fetch Assessment & Organization (validate records)  │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│ 2. Mark Job as Running (total=93, progress=0)          │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│ 3. For each of 93 controls:                             │
│    a. Query Pinecone for evidence                      │
│    b. Call OpenAI gpt-4o for assessment               │
│    c. Create Evaluation record                         │
│    d. Update Job.progress                              │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│ 4. Finalize Assessment                                  │
│    - Calculate counts & overall_score                  │
│    - Set Assessment.status = 'completed'               │
│    - Set Job.status = 'completed'                      │
└─────────────────────────────────────────────────────────┘
```

## Quick Testing

### 1. Test Database Models
```bash
node test-assessment.js
```

Expected output:
```
✓ Connected to database
✓ Created organization: ...
✓ Created user: ...
✓ Created assessment: ...
✓ Created job: ...
✓ Created evaluation: ...
✓ All tests passed!
```

### 2. Create Assessment via API
```bash
curl -X POST http://localhost:3000/api/assessments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>"
```

Response:
```json
{
  "assessment": { "_id": "...", "name": "...", "status": "running" },
  "jobId": "...",
  "assessmentId": "..."
}
```

### 3. Monitor Job Status
```bash
curl http://localhost:3000/api/assess/status?jobId=<jobId> \
  -H "Authorization: Bearer <token>"
```

Response:
```json
{
  "jobId": "...",
  "status": "running",
  "progress": 15,
  "total": 93,
  "completionPercent": 16.1
}
```

### 4. View Results (when completed)
```bash
curl http://localhost:3000/api/assessments/<assessmentId>/evaluations \
  -H "Authorization: Bearer <token>"
```

Response:
```json
{
  "assessment_id": "...",
  "evaluations": [
    {
      "_id": "...",
      "control_id": "5.1",
      "control_title": "Policies for information security",
      "compliance": "compliant",
      "confidence_score": 0.95,
      "rationale": "Evidence shows...",
      "suggested_action": "Continue monitoring..."
    },
    ...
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

## Expected Behavior

### Control Evaluation Status Values
- **compliant**: Evidence clearly shows control is fully implemented
- **partially_compliant** (partial): Some aspects implemented but not complete
- **non_compliant**: Evidence shows control is not implemented
- **insufficient_evidence**: No relevant evidence found in documents

### Confidence Scores
- Range: 0-100 (stored as 0-1 in DB)
- Indicates AI confidence in assessment
- Based on evidence quality and relevance

### Overall Score Calculation
```
overall_score = (compliant + partial*0.5) / total * 100
```

Example:
- 45 compliant + 20 partial + 15 non-compliant + 13 insufficient
- = (45 + 20*0.5) / 93 * 100
- = (45 + 10) / 93 * 100
- = 59.1%

## Error Handling

### Individual Control Failure
- Caught in try-catch per control
- Creates evaluation with "insufficient_evidence" status
- Workflow continues to next control
- Error logged in console

### Workflow Failure
- Job.status = "failed"
- Job.error contains error message
- Assessment remains in "running" state
- View error in job status endpoint

### Common Issues & Solutions

**Issue**: "No relevant evidence found"
- Status will be "insufficient_evidence"
- User needs to upload more documents
- Consider more specific search queries

**Issue**: Low confidence scores
- May indicate unclear or tangential evidence
- Normal for complex controls
- More specific documents help

**Issue**: Workflow takes long time
- 93 controls × API latency = 3-5 minutes typical
- Check API rate limits
- Verify Inngest worker is running

## Monitoring

### Inngest Dashboard
- https://app.inngest.com
- View real-time execution status
- See step-by-step logs
- Replay failed runs

### MongoDB
```javascript
// View assessment
db.assessments.findOne({ _id: ObjectId("...") })

// View evaluations
db.evaluations.find({ assessment_id: ObjectId("...") }).limit(5)

// View job status
db.jobs.findOne({ jobId: "..." })
```

### Console Logs
```
Assessment completed successfully!
Compliant: 45, Partial: 20, Non-Compliant: 15, Insufficient: 13
Overall Score: 59.1%
```

## Next Steps

1. ✓ Implementation complete
2. ✓ Models updated
3. ✓ API endpoints ready
4. ✓ Error handling in place
5. Deploy and test with real data
6. Monitor first few assessments
7. Adjust model/prompt as needed

## Support

For issues or questions:
1. Check Inngest logs
2. Verify all environment variables
3. Ensure Ollama and APIs are accessible
4. Review error messages in job.error field
