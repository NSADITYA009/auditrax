# End-to-End Testing Report - Auditrax

**Date**: $(date)
**Application**: Auditrax - ISO 27001 Compliance Assessment Platform
**Test Environment**: Local Development (http://localhost:3000)
**Test Status**: READY TO EXECUTE

---

## Executive Summary

This document outlines the comprehensive end-to-end testing approach for the Auditrax application, covering the complete workflow from user authentication through assessment result persistence and display.

### Test Scope
- ✅ User Authentication & Session Management
- ✅ Organisation Creation with Invite Codes
- ✅ Multi-User Organisation Joining
- ✅ Document Upload & Processing
- ✅ Assessment Creation & Execution
- ✅ Results Display & Data Persistence
- ✅ Data Isolation & Security

---

## Architecture Overview

### Tech Stack
- **Frontend**: Next.js 16.2.6, React 19.2.4
- **Backend**: Next.js API Routes
- **Database**: MongoDB Atlas (Cloud)
- **Session Management**: NextAuth 4.24.14
- **Vector DB**: Pinecone (for document embeddings)
- **Job Queue**: Inngest (for async processing)
- **LLM**: OpenAI GPT-4o-mini

### Critical Components
1. **Authentication Layer** (`/lib/auth.js`)
   - Password hashing with PBKDF2
   - NextAuth integration
   - User & Account models

2. **Organisation Management**
   - Organisation creation with auto-generated invite codes
   - User linking to organisations
   - Data isolation by org_id

3. **Document Processing**
   - PDF/DOCX/TXT upload support
   - Automatic status tracking (pending → processing → ready)
   - Integration with Inngest for async processing

4. **Assessment Engine**
   - ISO 27001:2022 controls assessment
   - Pinecone vector search for evidence matching
   - Results stored in MongoDB

---

## Test Plan

### 1. Authentication & Session Setup

**Objective**: Verify user can authenticate and session is properly initialized

**Prerequisites**:
- MongoDB is accessible with valid credentials
- Server is running on http://localhost:3000

**Test Steps**:
```
1. POST /api/auth/login
   - Input: email, name, password, organisationName
   - Expected: User created with org_id and password hash
   
2. Verify User Record
   - Check MongoDB: users collection
   - Verify: email (unique), org_id (non-null), passwordHash, role (admin)
   
3. Verify Session
   - GET /api/auth/me
   - Expected: User data with org_id
```

**Expected Results**:
- ✅ User document created in MongoDB
- ✅ Unique org_id assigned to user
- ✅ Password securely hashed (PBKDF2)
- ✅ Session accessible via /me endpoint

**Database Verification**:
```javascript
// Should find user with password hash and org_id
db.users.findOne({ email: "test@example.com" })
// Should show: { email, name, org_id, passwordHash, role, created_at, updated_at }
```

---

### 2. Organisation Creation

**Objective**: Verify organisation is created with invite code generation

**Test Steps**:
```
1. During signup, organisation automatically created
   - Name: User-provided or domain-based
   - Invite code: Auto-generated (8-char hex)
   
2. Verify Organisation Record
   - Check MongoDB: organisations collection
   - Verify: name, invite_code (unique), created_by
   
3. Verify User-Org Link
   - User.org_id matches Organisation._id
```

**Expected Results**:
- ✅ Organisation document created
- ✅ Unique invite code generated
- ✅ User linked via org_id
- ✅ created_by user ID stored

**Database Verification**:
```javascript
// Get the organisation
db.organisations.findOne({ _id: ObjectId("...") })
// Should show: { name, invite_code, created_by, created_at, updated_at }

// Verify unique constraint
db.organisations.find({ invite_code: "ABC123EF" }).count()
// Should be: 1
```

---

### 3. User Joining Organisation

**Objective**: Verify second user can join first user's organisation via invite code

**Test Steps**:
```
1. Create User 2 with different email
   - Same process as Test 1
   - User 2 initially has their own org

2. User 2 Joins User 1's Org
   - POST /api/organisations/join
   - Input: inviteCode from User 1's org
   - Expected: User 2 linked to User 1's org

3. Verify Data Isolation
   - User 1 should NOT see User 2's original org
   - User 2 should NOT see User 1's data in different org
   - Both should see same org_id after join
```

**Expected Results**:
- ✅ User 2 successfully linked to User 1's organisation
- ✅ User 2 can see organisation's data (documents, assessments)
- ✅ User 2 cannot see other organisations' data
- ✅ Both users have same org_id in session

**Database Verification**:
```javascript
// Both users should have same org_id
db.users.find({ email: { $in: ["user1@test.com", "user2@test.com"] } })
// Should show both with org_id: "507f1f77bcf86cd799439011"
```

---

### 4. Document Upload & Processing

**Objective**: Verify documents upload and processing workflow

**Test Steps**:
```
1. Upload Document
   - POST /api/documents
   - FormData with file, file_name, file_type
   - Expected: Document created with status: "pending"

2. Monitor Status Change
   - GET /api/documents (with status filter)
   - Initial: pending
   - After Inngest processing: processing → ready
   - Timeline: ~5-10 seconds total

3. Verify Document Chunks
   - GET /api/documents/{id}/chunks
   - Expected: Chunks created with text and Pinecone vector IDs

4. Verify Pinecone Integration
   - Check Pinecone namespace: {orgId}
   - Should contain vectors for document chunks
```

**Expected Results**:
- ✅ Document appears in evidence hub
- ✅ Status transitions: pending → processing → ready
- ✅ Document chunks created in MongoDB
- ✅ Vectors indexed in Pinecone
- ✅ Only accessible to users in same org

**Database Verification**:
```javascript
// Document should exist with org_id
db.documents.findOne({ file_name: "test.pdf" })
// Should show: { file_name, file_type, status: "ready", org_id, chunk_count }

// Chunks should be created
db.documentchunks.find({ document_id: ObjectId("...") }).count()
// Should be > 0

// Source data
db.datasources.findOne({ org_id: ObjectId("..."), type: "upload" })
// Should exist
```

---

### 5. Assessment Creation & Execution

**Objective**: Verify assessment runs and produces results

**Test Steps**:
```
1. Create Assessment
   - POST /api/assessments or start from dashboard
   - Assessment created with status: "running"
   - Inngest job queued

2. Monitor Progress
   - GET /api/assess/status?jobId={jobId}
   - Should show: progress percentage, total controls
   - Timeline: ~30-60 seconds for full assessment

3. Verify Results
   - GET /api/assessments/{id}
   - After completion, status should be "completed"
   - Should have: compliant_count, partial_count, non_compliant_count
   - Overall score calculated

4. Verify Evaluations Created
   - GET /api/assessments/{id}/evaluations
   - Each ISO requirement should have evaluation
   - Evaluation has: status, rationale, evidence_used, confidence_score
```

**Expected Results**:
- ✅ Assessment job created and tracked
- ✅ Inngest processes requirements
- ✅ Each requirement evaluated with OpenAI
- ✅ Results stored with org_id isolation
- ✅ Overall compliance score calculated

**Database Verification**:
```javascript
// Assessment record
db.assessments.findOne({ _id: ObjectId("...") })
// Should show: { status: "completed", compliant_count, partial_count, non_compliant_count, overall_score }

// Evaluations
db.evaluations.find({ assessment_id: ObjectId("...") }).count()
// Should be >= 1 (number of requirements evaluated)

// Check isolation
db.assessments.find({ org_id: ObjectId("...") }).count()
// Should only see assessments for this org
```

---

### 6. Results Display & Data Persistence

**Objective**: Verify results display on frontend and persist across sessions

**Test Steps**:
```
1. Dashboard Display
   - Navigate to /dashboard
   - Should show: Assessment results, compliance score, charts
   - Data loaded from API calls, not hardcoded

2. Evidence Hub Display
   - Navigate to /evidence-hub
   - Should show: Uploaded documents with status
   - Documents filtered by org_id

3. Page Reload Test
   - Reload dashboard (Ctrl+R)
   - All data should persist and reload correctly
   - No data loss

4. Multi-Tab Test
   - Open assessment in two tabs
   - Update in one tab (e.g., add document)
   - Other tab should reflect changes on refresh

5. Cross-User Test
   - User 1 sees their data
   - Login as User 2
   - User 2 sees their data (same org)
   - User 2 cannot see User 1's private data
```

**Expected Results**:
- ✅ Results displayed with real data from API
- ✅ Data persists across page reloads
- ✅ No data visible across organisations
- ✅ UI responsive and professional
- ✅ API response times < 1s

**Performance Benchmarks**:
```
GET /api/documents: < 500ms
GET /api/assessments: < 500ms  
GET /api/assessments/{id}/evaluations: < 500ms
POST /api/documents (upload): < 2s
```

---

## Verification Checklist

### Browser Testing
- [ ] **Console Check**
  - F12 → Console tab
  - ❌ No red error messages
  - ❌ No unhandled promise rejections
  - ❌ No CORS errors

- [ ] **Network Check**
  - F12 → Network tab
  - ✅ All API calls successful (status 200/201)
  - ✅ No 401/403 auth errors
  - ✅ No failed requests
  - ✅ Response times acceptable

- [ ] **UI/UX Check**
  - ✅ Forms submittable
  - ✅ Buttons responsive
  - ✅ Data displays correctly
  - ✅ No layout breaks

### MongoDB Verification

```javascript
// 1. Users exist with org_id
db.users.find({})
// Should show: [email, name, org_id, role, passwordHash]

// 2. Organisations created
db.organisations.find({})
// Should show: [name, invite_code, created_by, created_at]

// 3. Documents uploaded
db.documents.find({})
// Should show: [file_name, file_type, status, org_id, chunk_count]

// 4. Document chunks exist
db.documentchunks.find({})
// Should show: [document_id, text, pinecone_vector_id, page_number]

// 5. Assessments created
db.assessments.find({})
// Should show: [name, status, compliant_count, partial_count, non_compliant_count]

// 6. Evaluations exist
db.evaluations.find({})
// Should show: [assessment_id, requirement_id, status, rationale, confidence_score]

// 7. Data isolation check
db.documents.distinct("org_id").length
// Should be > 1 (multiple orgs)

db.documents.find({ org_id: ObjectId("org1_id") })
// Should only show org1's documents
```

### Pinecone Verification

```javascript
// Check namespace exists for org
GET https://api.pinecone.io/indexes/auditrax/namespaces

// Check vectors indexed
index.describeIndexStats({ filter: { namespace: "org_id" } })
// Should show: vectorCount > 0

// Query test
index.query({
  vector: [...embedding...],
  topK: 5,
  namespace: "org_id"
})
// Should return relevant document chunks
```

### Performance Check

```javascript
// Dashboard load time
console.time('dashboard-load');
// ... navigate and wait for data
console.timeEnd('dashboard-load');
// Should be < 3 seconds

// API response times
console.time('api-call');
fetch('/api/documents');
console.timeEnd('api-call');
// Should be < 500ms
```

---

## Common Issues & Troubleshooting

### Issue 1: Signup Returns 409 (User Already Exists)
**Solution**: Use unique email with timestamp: `test-${Date.now()}@example.com`

### Issue 2: Documents Not Uploading
**Solution**:
- Verify file size < 100MB
- Check file type is pdf/docx/txt
- Verify FormData headers correct
- Check user is authenticated

### Issue 3: Assessment Never Completes
**Solution**:
- Verify Inngest environment variables set
- Check OpenAI API key valid
- Check Pinecone API key valid
- Monitor Inngest dashboard

### Issue 4: Pinecone Vectors Not Found
**Solution**:
- Verify namespace exists for org_id
- Check vector IDs match document chunks
- Verify Ollama running for embeddings (if local)
- Check Pinecone API key permissions

### Issue 5: Data Showing Across Organisations
**Solution**:
- Verify all endpoints filter by org_id
- Check middleware enforces org_id
- Verify user session contains correct org_id
- Check MongoDB indexes on org_id

---

## Running the Tests

### Manual Test (Recommended for Initial Run)

```bash
# 1. Start development server
npm run dev

# 2. Open browser to http://localhost:3000

# 3. Follow Manual Test Checklist (below)

# 4. Record results in verification-results.json
```

### Automated Test

```bash
# Run automated e2e test suite
npm run test:e2e

# Or directly
node e2e-test.js
```

### Environment Setup

```bash
# 1. Ensure .env.local has all required variables
MONGODB_URI=<valid-atlas-connection>
OPENAI_API_KEY=<valid-key>
PINECONE_API_KEY=<valid-key>
NEXTAUTH_SECRET=<random-string>
NEXTAUTH_URL=http://localhost:3000

# 2. Start dev server
npm run dev

# 3. Wait for "Ready in Xs"
```

---

## Manual Test Checklist

### Test 1: Authentication
- [ ] Navigate to http://localhost:3000/login
- [ ] Enter email: `test1-${Date.now()}@example.com`
- [ ] Enter password: `TestPass123!`
- [ ] Enter organisation: `Test Company`
- [ ] Click "Sign Up"
- [ ] Expected: Redirected to dashboard
- [ ] Verify: Browser console shows no errors

### Test 2: Organisation Created
- [ ] Note the organisation name
- [ ] Open MongoDB Compass
- [ ] Connect to MONGODB_URI from .env.local
- [ ] Navigate to auditrax → organisations
- [ ] Filter: `{ name: "Test Company" }`
- [ ] Verify: Record exists with invite_code (8-char hex)
- [ ] Copy invite_code for next test

### Test 3: Document Upload
- [ ] Click "Evidence Hub" in dashboard
- [ ] Click "Upload Document"
- [ ] Select a test PDF file (can use small sample)
- [ ] Click "Upload"
- [ ] Expected: Document appears with status "pending"
- [ ] Wait 5-10 seconds
- [ ] Expected: Status changes to "processing" then "ready"

### Test 4: Assessment
- [ ] Click "Assessments" in dashboard  
- [ ] Click "Create Assessment"
- [ ] Accept defaults and click "Start"
- [ ] Expected: Assessment starts with progress indicator
- [ ] Wait for completion (1-2 minutes)
- [ ] Expected: Results display with compliance score

### Test 5: Second User Join
- [ ] Open incognito/private window
- [ ] Go to http://localhost:3000/login
- [ ] Enter email: `test2-${Date.now()}@example.com`
- [ ] Enter organisation: "Join Existing"
- [ ] Paste invite code from Test 2
- [ ] Click "Join"
- [ ] Expected: Successfully joined User 1's org
- [ ] Expected: Can see User 1's documents and assessments
- [ ] Verify: Both users have same org_id in MongoDB

### Test 6: Data Isolation
- [ ] Go back to User 1's session (original tab)
- [ ] Verify User 1 still sees same data
- [ ] Create new org as User 2
- [ ] Verify User 2's new org doesn't appear in User 1's list
- [ ] Switch between users
- [ ] Verify each user only sees their org's data

---

## Test Results Template

```json
{
  "test_run_date": "2024-01-XX",
  "tester_name": "",
  "environment": "local",
  
  "test_1_auth": {
    "status": "PASS/FAIL",
    "signup_successful": true,
    "session_created": true,
    "console_errors": 0,
    "notes": ""
  },
  
  "test_2_org_creation": {
    "status": "PASS/FAIL",
    "org_created_in_mongodb": true,
    "invite_code_generated": true,
    "user_linked": true,
    "notes": ""
  },
  
  "test_3_user_join": {
    "status": "PASS/FAIL",
    "second_user_created": true,
    "joined_successfully": true,
    "data_isolation_working": true,
    "same_org_id": true,
    "notes": ""
  },
  
  "test_4_document_upload": {
    "status": "PASS/FAIL",
    "document_uploaded": true,
    "status_pending": true,
    "status_transitioned": true,
    "visible_in_hub": true,
    "in_mongodb": true,
    "notes": ""
  },
  
  "test_5_assessment": {
    "status": "PASS/FAIL",
    "assessment_created": true,
    "job_running": true,
    "results_persisted": true,
    "evaluations_created": true,
    "displayed_on_ui": true,
    "notes": ""
  },
  
  "test_6_data_persistence": {
    "status": "PASS/FAIL",
    "page_reload_works": true,
    "cross_org_isolation": true,
    "api_response_time_ms": 350,
    "no_console_errors": true,
    "notes": ""
  },
  
  "summary": {
    "total_tests": 6,
    "passed": 6,
    "failed": 0,
    "overall_status": "PASS"
  }
}
```

---

## Sign-Off

- **Tester**: _________________
- **Date**: _________________
- **Status**: ☐ PASS ☐ FAIL ☐ PARTIAL

**Notes**:
```
[Any additional observations, issues found, or recommendations]
```

---

## Next Steps After Passing

1. ✅ Run test suite
2. ✅ Record all results
3. ✅ Fix any identified issues
4. ✅ Re-test failed cases
5. ✅ Update database with verification status
6. ✅ Move to production deployment

