# Manual End-to-End Testing Guide - Auditrax

**Quick Start**: Follow these steps to manually test the complete Auditrax workflow

---

## Prerequisites

Before starting tests, ensure:

```bash
# 1. Navigate to project
cd C:\Users\ping2\Desktop\DTE205\auditrax

# 2. Install dependencies (if needed)
npm install

# 3. Verify .env.local exists with:
# - MONGODB_URI (Atlas connection)
# - OPENAI_API_KEY
# - PINECONE_API_KEY
# - NEXTAUTH_SECRET
# - INNGEST credentials
```

---

## Running the Tests

### Option 1: Automated Test Suite (Recommended)

```bash
# Start dev server
npm run dev

# In another terminal, after server is ready:
npm run test:e2e
```

### Option 2: Manual Testing

Follow the step-by-step procedures below.

---

## Manual Testing Procedures

### ⏱️ Estimated Time: 30 minutes

---

## TEST 1: Authentication & Session Setup (5 mins)

### Goal
Verify user can create account and session is initialized

### Steps

**1.1 Open Application**
- Open browser: `http://localhost:3000`
- Expected: Landing page or redirect to login

**1.2 Create Test Account**
- Navigate to: `http://localhost:3000/auth/signin` or look for "Sign Up" link
- Fill in registration form:
  ```
  Email: test-user-${TIMESTAMP}@example.com
  (Example: test-user-1706518400@example.com)
  
  Name: Test User 1
  
  Password: TestPassword123!
  
  Organisation: My Test Company
  ```
- Click "Sign Up" or "Register"

**1.3 Verify Registration Success**
- Expected: Redirected to dashboard or onboarding
- ✅ No error messages in browser console (F12 → Console)
- ✅ No red error indicators in UI

**1.4 Check Session**
- Browser console (F12), type:
  ```javascript
  fetch('/api/auth/me').then(r => r.json()).then(console.log)
  ```
- Expected: User object with email and org_id displayed
- ✅ User data visible in console

**1.5 Verify MongoDB Record**
- Open MongoDB Compass
- Connect to: `mongodb+srv://basic-user:...@ac-ila1vvu-shard-00-00.t3ty5yz.mongodb.net/auditrax`
- Navigate to: `auditrax → users` collection
- Search for: `{ email: "test-user-XXXXXXX@example.com" }`
- ✅ Record exists with:
  - email ✅
  - name ✅
  - org_id ✅
  - passwordHash (format: pbkdf2$...) ✅
  - role: "admin" ✅

**Checklist**
- [ ] Registration successful
- [ ] Redirected to dashboard
- [ ] No console errors
- [ ] Session returns user data
- [ ] User record in MongoDB
- [ ] Password hash present
- [ ] org_id assigned

**Status**: ✅ PASS / ❌ FAIL

---

## TEST 2: Organisation Creation & Invite Code (3 mins)

### Goal
Verify organisation created with unique invite code

### Steps

**2.1 Get Invite Code**
- In browser console (F12), type:
  ```javascript
  fetch('/api/organisations').then(r => r.json()).then(d => {
    console.log('Invite Code:', d.organisation.invite_code)
    window.inviteCode = d.organisation.invite_code
  })
  ```
- ✅ Should display 8-character hex code (e.g., "A1B2C3D4")
- Copy this code - you'll need it for Test 3

**2.2 Verify Organisation in MongoDB**
- MongoDB Compass: `auditrax → organisations`
- Search for: `{ name: "My Test Company" }`
- ✅ Record exists with:
  - name ✅
  - invite_code ✅ (8 chars, uppercase hex)
  - created_by (should be user._id) ✅
  - created_at ✅

**2.3 Verify Unique Invite Code**
- In MongoDB Compass, search: `{ invite_code: "A1B2C3D4" }`
- ✅ Only 1 result (invite code must be unique)

**2.4 Verify User-Org Link**
- User record should have: `org_id = organisation._id`
- ✅ org_id matches

**Checklist**
- [ ] Invite code obtained from API
- [ ] Invite code format valid (8 hex chars)
- [ ] Invite code stored in MongoDB
- [ ] Invite code is unique
- [ ] User linked to org
- [ ] created_by is user ID

**Status**: ✅ PASS / ❌ FAIL

---

## TEST 3: Multi-User Organisation Join (5 mins)

### Goal
Verify second user can join first user's organisation

### Steps

**3.1 Create Second User**
- Open **new incognito/private browser window**
  - Windows: `Ctrl+Shift+P` in Chrome
  - Or use different browser profile
- Go to: `http://localhost:3000/auth/signin`
- Register new user:
  ```
  Email: test-user-2-${TIMESTAMP}@example.com
  Name: Test User 2
  Password: TestPassword123!
  Organisation: My Second Company
  ```
- Click "Sign Up"
- ✅ New user created with own organisation

**3.2 Join Organisation with Invite Code**
- User 2 should see option to "Join Organisation"
- Click "Join Organisation" or find similar option
- Paste invite code from Test 2.1: `A1B2C3D4`
- Click "Join"
- Expected: Success message showing "My Test Company"
- ✅ Successfully joined

**3.3 Verify Both Users Have Same org_id**
- User 1 browser console:
  ```javascript
  fetch('/api/auth/me').then(r => r.json()).then(d => {
    window.user1OrgId = d.user.org_id
    console.log('User 1 org_id:', d.user.org_id)
  })
  ```
- User 2 browser console:
  ```javascript
  fetch('/api/auth/me').then(r => r.json()).then(d => {
    window.user2OrgId = d.user.org_id
    console.log('User 2 org_id:', d.user.org_id)
  })
  ```
- ✅ Both org_ids are identical

**3.4 Verify MongoDB**
- `auditrax → users`
- Search: `{ email: /test-user-/i }`
- ✅ Both users have same org_id

**3.5 Verify Data Sharing**
- User 2 navigates to Evidence Hub
- ✅ Can see User 1's documents (if any uploaded)
- User 2 navigates to Assessments
- ✅ Can see User 1's assessments (if any created)

**Checklist**
- [ ] User 2 created successfully
- [ ] Join organisation option available
- [ ] Invite code accepted
- [ ] Same org_id confirmed
- [ ] User 2 sees User 1's data

**Status**: ✅ PASS / ❌ FAIL

---

## TEST 4: Document Upload & Processing (8 mins)

### Goal
Verify documents upload and processing pipeline

### Steps

**4.1 Prepare Test Document**
- Create or find a small PDF file (< 10MB)
- Or use any sample document: PDF, DOCX, or TXT
- Keep in an easy location

**4.2 Navigate to Evidence Hub**
- User 1 browser: Go to Dashboard
- Look for "Evidence Hub" or "Upload Documents"
- Click on upload section

**4.3 Upload Document**
- Click "Upload" or "Choose File"
- Select your test document
- Fill in name and type if prompted
- Click "Upload"
- ✅ Upload should succeed

**4.4 Verify Initial Status**
- Document should appear in list with status: "pending"
- Example:
  ```
  my-document.pdf
  Status: pending
  Added: just now
  ```

**4.5 Monitor Status Change**
- Wait 5-10 seconds
- Refresh page (F5)
- Status should progress:
  - pending → processing → ready
- ✅ Document now shows "ready"

**4.6 Verify MongoDB Document Record**
- `auditrax → documents`
- Search: `{ file_name: "my-document.pdf" }`
- ✅ Record exists with:
  - file_name ✅
  - file_type ✅
  - status: "ready" ✅
  - org_id ✅
  - chunk_count > 0 ✅

**4.7 Verify Document Chunks**
- `auditrax → documentchunks`
- Search: `{ document_id: ObjectId("...from above") }`
- ✅ Multiple chunks exist with:
  - chunk_index ✅ (0, 1, 2, ...)
  - text ✅ (content from document)
  - page_number ✅
  - pinecone_vector_id ✅ (not null)

**4.8 Verify User 2 Can See Document**
- User 2 browser: Go to Evidence Hub
- ✅ Sees User 1's uploaded document

**4.9 Verify Data Isolation**
- Create a new incognito window (User 3)
- Register new account (DO NOT join org)
- Go to Evidence Hub
- ✅ User 3 does NOT see User 1 & 2's documents
- ✅ Only sees own (empty)

**Checklist**
- [ ] Document uploaded successfully
- [ ] Initial status is "pending"
- [ ] Status changes to "ready"
- [ ] Document chunks created
- [ ] Chunks have vector IDs
- [ ] User 2 sees document
- [ ] User 3 doesn't see document
- [ ] Data isolation working

**Status**: ✅ PASS / ❌ FAIL

---

## TEST 5: Assessment Creation & Results (10 mins)

### Goal
Verify assessment runs and produces results

### Steps

**5.1 Navigate to Assessments**
- User 1 browser: Go to Dashboard
- Look for "Assessments" section
- Click to view assessments

**5.2 Create Assessment**
- Click "Create Assessment" or "Start Assessment"
- Select standard: "ISO/IEC 27001:2022"
- Click "Create" or "Start"
- ✅ Assessment starts

**5.3 Monitor Progress**
- Assessment should show progress:
  ```
  Running: 15 / 93
  Progress: ████░░░░░░ 15%
  ```
- Wait for completion (30-60 seconds typical)
- ✅ Eventually shows "Completed"

**5.4 Verify Results Display**
- Assessment shows overall score:
  ```
  Overall Compliance: 65%
  ✅ Compliant: 30
  ⚠️  Partial: 20
  ❌ Non-compliant: 30
  ⚠️  Insufficient Evidence: 13
  ```
- ✅ Results displayed

**5.5 View Evaluations**
- Click on assessment to expand
- Look for "Evaluations" or "Details"
- Should show list of requirements:
  ```
  A.5.1 - Compliant
  A.5.2 - Partial Compliant  
  A.5.3 - Non-Compliant
  ...
  ```
- ✅ Evaluations visible

**5.6 Click Individual Evaluation**
- Click on one requirement
- Should show:
  ```
  Requirement: A.5.1
  Status: Compliant
  Rationale: Evidence found showing control implementation...
  Evidence Used: "Quote from uploaded documents..."
  Confidence: 92%
  ```
- ✅ Details show

**5.7 Verify MongoDB Assessment Record**
- `auditrax → assessments`
- Find latest assessment
- ✅ Record exists with:
  - name ✅
  - status: "completed" ✅
  - overall_score ✅ (0-100)
  - compliant_count ✅
  - partial_count ✅
  - non_compliant_count ✅
  - org_id ✅

**5.8 Verify MongoDB Evaluations**
- `auditrax → evaluations`
- Search: `{ assessment_id: ObjectId("...from above") }`
- ✅ Should have ~93 evaluations (one per requirement)
- ✅ Each has:
  - status ✅
  - rationale ✅
  - evidence_used ✅
  - confidence_score ✅

**5.9 Verify User 2 Can See Results**
- User 2 browser: Go to Assessments
- ✅ Sees User 1's assessment
- ✅ Sees same results

**Checklist**
- [ ] Assessment created successfully
- [ ] Progress tracked during execution
- [ ] Assessment completed
- [ ] Overall score calculated
- [ ] Results displayed on UI
- [ ] Evaluations shown
- [ ] Individual evaluation details accessible
- [ ] Records in MongoDB
- [ ] User 2 sees results
- [ ] ~93 evaluations per assessment

**Status**: ✅ PASS / ❌ FAIL

---

## TEST 6: Data Persistence & Isolation (5 mins)

### Goal
Verify data persists across sessions and is properly isolated

### Steps

**6.1 Page Reload Test**
- User 1: Go to Dashboard
- Note current data visible (assessments, documents)
- Press `Ctrl+R` to reload page
- ✅ All data still visible (no data loss)
- ✅ No errors in console

**6.2 Cross-Tab Test**
- User 1: Open Dashboard in 2 tabs
- Tab 1: Go to Evidence Hub
- Tab 2: Go to Evidence Hub
- Tab 1: Upload new document
- Tab 1: Wait for status to be "ready"
- Tab 2: Refresh page
- ✅ New document appears in Tab 2

**6.3 API Performance**
- Browser console, measure API time:
  ```javascript
  console.time('documents-api');
  await fetch('/api/documents').then(r => r.json());
  console.timeEnd('documents-api');
  ```
- ✅ Should complete in < 500ms

**6.4 Cross-Organisation Isolation**
- Create User 3 (different incognito window)
- Register with new organisation
- ✅ User 3 sees NO documents, NO assessments
- User 1: Check that User 3's data not visible
- ✅ User 1 still only sees own data

**6.5 Same-Organisation Access**
- User 1 & 2 (same org): Both go to Evidence Hub
- ✅ Both see identical documents
- User 1 & 3 (different org): Both go to Evidence Hub
- ✅ User 1 doesn't see User 3's documents
- ✅ User 3 doesn't see User 1's documents

**6.6 Console Error Check**
- Press F12 → Console tab
- ✅ No red error messages
- ✅ No warning triangles
- ✅ No unhandled rejections

**6.7 Network Request Check**
- F12 → Network tab
- Refresh dashboard
- ✅ All requests show 200/201 status
- ✅ No 401/403 errors
- ✅ No failed requests (red X)

**6.8 Verify Database Isolation**
- MongoDB Compass
- `auditrax → documents`
- List all documents with org_ids:
  ```javascript
  db.documents.find({}, { file_name: 1, org_id: 1 }).pretty()
  ```
- ✅ Should see multiple org_ids
- ✅ Each document has correct org_id

**6.9 Verify No Cross-Org Data Leak**
- `auditrax → assessments`
- Search: `{ org_id: ObjectId("user1_org") }`
- ✅ Only see User 1 & 2's assessments
- Search: `{ org_id: ObjectId("user3_org") }`
- ✅ Only see User 3's assessments
- ✅ No overlap

**Checklist**
- [ ] Data persists after page reload
- [ ] Cross-tab sync works
- [ ] API response < 500ms
- [ ] User 3 sees no other orgs' data
- [ ] Users can access same org's data
- [ ] No console errors
- [ ] All API requests successful
- [ ] Database isolation verified

**Status**: ✅ PASS / ❌ FAIL

---

## Summary Results

After completing all tests, fill in the summary:

```
Total Tests: 6
✅ Test 1 (Auth): PASS / FAIL
✅ Test 2 (Org Creation): PASS / FAIL
✅ Test 3 (Org Join): PASS / FAIL
✅ Test 4 (Document Upload): PASS / FAIL
✅ Test 5 (Assessment): PASS / FAIL
✅ Test 6 (Data Persistence): PASS / FAIL

OVERALL: ✅ PASS / ❌ FAIL
```

---

## Troubleshooting

### Issue: "Connection refused" at localhost:3000

**Solution**: Ensure dev server running
```bash
npm run dev
# Wait for "Ready in Xs"
```

### Issue: Upload fails with 401 error

**Solution**: User not authenticated
- Clear browser cookies
- Logout and login again
- Check console for auth errors

### Issue: Assessment never completes

**Solution**: Check external services
- Verify `OPENAI_API_KEY` in .env.local
- Verify `PINECONE_API_KEY` in .env.local
- Check Inngest is running (if required)
- Wait 2-3 minutes (might be slow)

### Issue: Documents show "pending" forever

**Solution**: Check processing
- Verify Inngest webhooks configured
- Check MongoDB for document record
- Look for errors in server console

### Issue: User 2 can't join with invite code

**Solution**: Verify invite code
- Ensure code copied completely (all 8 chars)
- Ensure no spaces before/after
- Try creating new org and getting new code
- Check MongoDB: `{ invite_code: "..." }` exists

### Issue: Cross-org data visible

**Solution**: Data isolation broken
- Check all endpoints filter by org_id
- Verify middleware enforcing org_id
- Check user session contains org_id
- Look for errors in server logs

---

## Next Steps

If all tests **PASS** ✅:
1. Create backup of test data
2. Clean up test users/organisations
3. Ready for production deployment

If any test **FAILS** ❌:
1. Document the exact failure
2. Check error messages in console
3. Review MongoDB records
4. Look at server logs
5. Report issue with:
   - Browser console screenshot
   - MongoDB query results
   - API response from Network tab
   - Exact steps to reproduce

---

## Performance Targets

For reference, these are target performance metrics:

| Operation | Target | Acceptable | Critical |
|-----------|--------|-----------|----------|
| Login | < 2s | < 3s | > 5s ❌ |
| Load Dashboard | < 3s | < 4s | > 5s ❌ |
| Upload Document | < 2s | < 3s | > 5s ❌ |
| List Documents | < 500ms | < 1s | > 2s ❌ |
| Create Assessment | < 1s | < 2s | > 3s ❌ |
| Assessment Complete | 30-60s | 45-90s | > 120s ❌ |
| API Response | < 500ms | < 1s | > 2s ❌ |

---

**Total Estimated Time**: 30 minutes
**Can be Done**: Once or multiple times
**Repeatable**: Yes, with new test accounts each time

