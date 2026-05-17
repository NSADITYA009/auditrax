# 🚀 Quick Start Guide - Backend API Integration

## 5-Minute Setup

### Step 1: Run the API Setup Script (1 min)
```bash
cd C:\Users\ping2\Desktop\DTE205\auditrax
npm run setup:api
```

**What it does**: Creates all necessary API route files in the correct directories.

**Expected output**:
```
✓ Created src/app/api/organisations
✓ Created src/app/api/organisations/join
✓ Created src/app/api/assess
✓ Created src/app/api/organisations/route.js
✓ Created src/app/api/organisations/join/route.js
✓ Created src/app/api/assess/status/route.js
✅ Setup complete!
```

### Step 2: Update Onboarding Page (2 min)

**File**: `src/app/onboarding/page.js`

Find line 72-99 (the `handleBack` and `handleNext` functions).

Replace with the code from: `C:/Users/ping2/.copilot/session-state/fb8cb272-1ec9-4c96-b873-14b4d9545cdd/files/onboarding-integration.js`

Or manually update:
1. Replace `handleNext()` function completely
2. Update `handleBack()` to keep it as-is (it's already good)

### Step 3: Start Development Server (1 min)
```bash
npm run dev
```

Open http://localhost:3000/onboarding

### Step 4: Test the Flow (1 min)

1. **Create Organisation**:
   - Fill in: Name, Industry, Size, Region
   - Click "Continue"
   - ✅ Should go to step 2

2. **Select Standard**:
   - Choose "ISO/IEC 27001:2022"
   - Click "Continue"

3. **Connect Evidence**:
   - Select "Manual Uploads"
   - Click "Continue"

4. **Review & Start**:
   - Click "Start AI Audit"
   - ✅ Should redirect to dashboard

---

## What Just Happened?

When you clicked through onboarding:

1. ✅ **Organisation Created**
   - Data saved to MongoDB
   - Unique invite code generated (8 chars, uppercase hex)
   - User linked to organisation

2. ✅ **Session Updated**
   - `orgId` stored in session
   - `inviteCode` stored for sharing

3. ✅ **Assessment Started**
   - Job created and tracked
   - Inngest job queued (if configured)
   - User marked as onboarded

---

## Next: Add More Features

### A. Join Organisation with Invite Code
1. Go to `http://localhost:3000/onboarding`
2. Select "Join Organisation"
3. Paste the invite code from first user's org
4. ✅ Should join successfully

### B. Upload Documents
1. Go to Dashboard → Evidence Hub
2. Upload a PDF or document
3. ✅ Should appear in list as "pending"
4. Wait 5 seconds → Should change to "ready"

### C. Check Assessment Status
1. Go to Dashboard → Assessments
2. Should see assessment created during onboarding
3. ✅ Should show progress (if Inngest running)

---

## Troubleshooting

### Setup script fails with "Cannot find module"
**Solution**: Ensure you're in the project root directory
```bash
cd C:\Users\ping2\Desktop\DTE205\auditrax
node setup-api-routes.js
```

### Onboarding doesn't proceed past step 1
**Solution**: Check browser console for errors
- Press F12 → Console tab
- Look for red error messages
- Common issue: API call failing (check network tab)

### Invite code doesn't work
**Solution**: 
1. Verify you copied the full code (no spaces)
2. Try creating a NEW org, don't reuse old code
3. Check MongoDB has invite_code field

### Documents not uploading
**Solution**:
1. Verify you're authenticated (not showing login page)
2. Check file size isn't too large (< 100MB)
3. Verify organisation exists in MongoDB

---

## Verification Checklist

Run these commands in MongoDB Compass or mongo shell:

```javascript
// 1. Check organisations exist
db.organisations.find({})

// 2. Check users are linked to orgs
db.users.find({}, {name: 1, email: 1, org_id: 1})

// 3. Check documents uploaded
db.documents.find({}, {file_name: 1, status: 1, org_id: 1})

// 4. Check assessments created
db.assessments.find({}, {name: 1, status: 1, org_id: 1})
```

---

## Important Files Reference

### Core API Routes (auto-created by setup:api)
- `/api/organisations` - Create/Get org
- `/api/organisations/join` - Join org with code
- `/api/assess/status` - Check job progress

### Updated Files
- `src/lib/models.js` - Organisation schema enhanced
- `src/lib/services.js` - Now calls real APIs
- `src/app/onboarding/page.js` - Integrated with APIs

### Documentation
- `INTEGRATION_GUIDE.md` - Full integration details
- `IMPLEMENTATION_CHECKLIST.md` - Complete task list
- `setup-api-routes.js` - The setup script

---

## API Response Examples

### POST /api/organisations
```json
{
  "organisation": {
    "id": "507f1f77bcf86cd799439011",
    "name": "My Company",
    "invite_code": "A1B2C3D4",
    "created_at": "2026-05-17T20:49:04Z"
  }
}
```

### POST /api/organisations/join
```json
{
  "organisation": {
    "id": "507f1f77bcf86cd799439011",
    "name": "My Company"
  }
}
```

### GET /api/assess/status?jobId=xyz
```json
{
  "jobId": "xyz",
  "status": "running",
  "progress": 15,
  "total": 93
}
```

---

## Common Patterns

### Fetch data from API in React
```javascript
useEffect(() => {
  async function fetch() {
    const res = await fetch('/api/organisations');
    const data = await res.json();
    setOrg(data.organisation);
  }
  fetch();
}, []);
```

### Upload file
```javascript
async function upload(file) {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch('/api/documents', {
    method: 'POST',
    body: form,
  });
  return await res.json();
}
```

### Poll for progress
```javascript
useEffect(() => {
  const interval = setInterval(async () => {
    const res = await fetch(`/api/assess/status?jobId=${jobId}`);
    const data = await res.json();
    setProgress(data.progress);
  }, 5000); // Poll every 5 seconds
  
  return () => clearInterval(interval);
}, [jobId]);
```

---

## You're All Set! 🎉

Next steps:
1. ✅ Run `npm run setup:api`
2. ✅ Update `src/app/onboarding/page.js`
3. ✅ Test the onboarding flow
4. ✅ Check MongoDB for created records

For detailed information, see:
- `INTEGRATION_GUIDE.md` - Full API documentation
- `IMPLEMENTATION_CHECKLIST.md` - Complete task breakdown

Happy integrating! 🚀
