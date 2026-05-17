# Auditrax Backend API Integration - Implementation Guide

## ⚠️ Important: Run Setup Script First

Before proceeding with any code changes, run the API route setup script:

```bash
cd C:\Users\ping2\Desktop\DTE205\auditrax
npm run setup:api
```

Or manually:
```bash
node setup-api-routes.js
```

This will create all necessary API route files and directories.

---

## Phase 1: Organisation Management APIs

### Created Files
The setup script creates these files:

1. **`src/app/api/organisations/route.js`** - Create/Get organisation
2. **`src/app/api/organisations/join/route.js`** - Join organisation with invite code  
3. **`src/app/api/assess/status/route.js`** - Check assessment job status

### How It Works

#### POST /api/organisations - Create Organisation
**Request:**
```json
{
  "name": "Audit Sandbox",
  "industry": "B2B SaaS",
  "size": "51-200",
  "region": "Australia"
}
```

**Response:**
```json
{
  "message": "Organisation created successfully",
  "organisation": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Audit Sandbox",
    "invite_code": "A1B2C3D4",
    "created_at": "2026-05-17T19:14:19Z"
  }
}
```

#### POST /api/organisations/join - Join Organisation
**Request:**
```json
{
  "invite_code": "A1B2C3D4"
}
```

**Response:**
```json
{
  "message": "Successfully joined organisation",
  "organisation": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Audit Sandbox",
    "industry": "B2B SaaS",
    "size": "51-200",
    "region": "Australia"
  }
}
```

#### GET /api/organisations - Get Current Organisation
**Response:**
```json
{
  "organisation": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Audit Sandbox",
    "industry": "B2B SaaS",
    "size": "51-200",
    "region": "Australia",
    "invite_code": "A1B2C3D4",
    "created_at": "2026-05-17T19:14:19Z"
  }
}
```

---

## Phase 2: Frontend Integration - Onboarding

### Update `src/app/onboarding/page.js`

Replace the hardcoded session storage with actual API calls. Change the `handleNext()` function to call the organisation APIs:

**Key Changes:**

1. When user creates organisation (step 1, mode="create"):
   - Call `POST /api/organisations` with name, industry, size, region
   - Store returned `org_id` and `invite_code` in session
   - Auto-generate shareable link from invite code

2. When user joins organisation (step 1, mode="join"):
   - Call `POST /api/organisations/join` with invite_code
   - Store returned `org_id` in session

3. On step 4 completion:
   - Call `/api/assess/start` with org_id to begin assessment

**Code Update - Replace the handleNext function:**

```javascript
function handleNext() {
  setError("");
  
  if (step === 1 && mode === "create") {
    if (!org.name || !org.industry || !org.size || !org.region) {
      setError("Please complete the organisation fields.");
      return;
    }
    // Call API to create organisation
    createOrganisation();
    return;
  }
  
  if (step === 1 && mode === "join") {
    if (!inviteCode) {
      setError("Please provide an invite code.");
      return;
    }
    // Call API to join organisation
    joinOrganisation();
    return;
  }
  
  if (step === 2 && standard === "Custom Standard" && !customStandard.trim()) {
    setError("Please name your custom standard.");
    return;
  }
  
  if (step === 4) {
    startAudit();
    return;
  }
  
  setStep((current) => current + 1);
}

async function createOrganisation() {
  try {
    const response = await fetch('/api/organisations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: org.name,
        industry: org.industry,
        size: org.size,
        region: org.region,
      }),
    });
    
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message);
    
    // Store org data in session
    setSessionValue('auditrax.orgId', data.organisation.id);
    setSessionValue('auditrax.inviteCode', data.organisation.invite_code);
    
    setStep(2);
  } catch (err) {
    setError(err.message || 'Failed to create organisation');
  }
}

async function joinOrganisation() {
  try {
    const response = await fetch('/api/organisations/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invite_code: inviteCode }),
    });
    
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message);
    
    // Store org data in session
    setSessionValue('auditrax.orgId', data.organisation.id);
    setSessionValue('auditrax.organisationProfile', JSON.stringify(data.organisation));
    
    setStep(2);
  } catch (err) {
    setError(err.message || 'Invalid invite code');
  }
}

async function startAudit() {
  setIsStartingAudit(true);
  try {
    const orgId = getSessionValue('auditrax.orgId');
    const response = await fetch('/api/assess/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orgId }),
    });
    
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message);
    
    setSessionValue('auditrax.jobId', data.jobId);
    setSessionValue('auditrax.assessmentId', data.assessmentId);
    setSessionValue('auditrax.selectedStandardName', standard === "Custom Standard" ? customStandard.trim() : standard);
    setSessionValue('auditrax.connectedEvidenceSource', evidenceSource);
    
    window.setTimeout(() => {
      setSessionUser({
        ...(sessionUser || {}),
        role: userRole || "owner",
        onboardingComplete: true,
      });
      completeOnboardingSession();
      router.push("/app/dashboard");
    }, 850);
  } catch (err) {
    setError(err.message || 'Failed to start audit');
    setIsStartingAudit(false);
  }
}
```

---

## Phase 3: Frontend Integration - Evidence Hub

### Update `src/app/app/evidence-hub/page.js`

Integrate document upload and listing. Replace mock data with API calls.

**Key Features:**
1. Fetch documents from `GET /api/documents`
2. Upload documents via `POST /api/documents`
3. Show real-time document processing status

**Code Overview:**

```javascript
// Add these functions to the component:

const [documents, setDocuments] = useState([]);
const [uploading, setUploading] = useState(false);

// Fetch documents on mount
useEffect(() => {
  fetchDocuments();
}, []);

async function fetchDocuments() {
  try {
    const response = await fetch('/api/documents');
    const data = await response.json();
    setDocuments(data.items || []);
  } catch (err) {
    console.error('Failed to fetch documents:', err);
  }
}

async function handleUploadDocument(file) {
  setUploading(true);
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('file_name', file.name);
    formData.append('file_type', file.name.split('.').pop());
    
    const response = await fetch('/api/documents', {
      method: 'POST',
      body: formData,
    });
    
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message);
    
    // Add new document to list
    setDocuments([data.document, ...documents]);
    
  } catch (err) {
    console.error('Upload failed:', err);
  } finally {
    setUploading(false);
  }
}

// Poll for document status updates
useEffect(() => {
  const interval = setInterval(fetchDocuments, 5000); // Poll every 5 seconds
  return () => clearInterval(interval);
}, []);
```

---

## Phase 4: Frontend Integration - Assessments

### Update `src/app/app/assessments/page.js`

Replace mock assessment data with real API calls.

**Key Changes:**
1. Fetch assessments from API
2. Show real-time progress of running assessments
3. Display actual compliance results

```javascript
// Replace the data fetching section:

useEffect(() => {
  async function loadAssessments() {
    try {
      const response = await fetch('/api/assessments');
      const data = await response.json();
      
      // Fetch actual assessments from API
      const items = data.items || data; // Handle both response formats
      setAssessments(items);
      
      // Extract unique categories
      const cats = [...new Set(items.map(item => item.category || 'Other'))];
      setCategories(cats);
      
      setLoading(false);
    } catch (err) {
      console.error('Failed to load assessments:', err);
      setLoading(false);
    }
  }
  
  loadAssessments();
  
  // Poll for updates
  const interval = setInterval(loadAssessments, 10000);
  return () => clearInterval(interval);
}, []);
```

---

## Phase 5: Services Cleanup

### Update `src/lib/services.js`

Replace all hardcoded mock data with API calls:

```javascript
export async function getCurrentUser() {
  const response = await fetch('/api/auth/me');
  return await response.json();
}

export async function getOrganisation() {
  const response = await fetch('/api/organisations');
  if (!response.ok) return null;
  const data = await response.json();
  return data.organisation;
}

export async function listAssessments() {
  const response = await fetch('/api/assessments');
  if (!response.ok) return [];
  const data = await response.json();
  return data.items || [];
}

export async function listEvidenceItems() {
  const response = await fetch('/api/documents');
  if (!response.ok) return [];
  const data = await response.json();
  return data.items || [];
}

// ... Add similar functions for other data needs
```

---

## Testing Checklist

- [ ] Run `npm run setup:api` successfully
- [ ] Onboarding: Create organisation → See invite code
- [ ] Onboarding: Join organisation with valid code
- [ ] Onboarding: Join fails with invalid code (error shown)
- [ ] Evidence Hub: Upload document → See in list
- [ ] Evidence Hub: Document shows "pending" then "ready" status
- [ ] Assessments: Can see actual assessment data
- [ ] Dashboard: Shows org name and stats
- [ ] Settings: Can see invite code and copy to clipboard

---

## Troubleshooting

### Issue: "Cannot find module" errors
**Solution:** Ensure `setup-api-routes.js` was run successfully

### Issue: Invite code not working
**Solution:** Check that Organisation model has `invite_code` field (done in models.js update)

### Issue: Documents not appearing
**Solution:** 
1. Verify `DataSource` is being created for uploads
2. Check MongoDB documents collection in database

### Issue: Assessment not starting
**Solution:**
1. Verify org_id is set in session
2. Check Inngest is properly configured
3. Look at `/api/assess/start` response in browser console

---

## Next: Document Processing with Pinecone

Once organisations and documents are working, implement:
1. Document chunking (split into 512-token chunks)
2. Embedding generation (using Ollama)
3. Pinecone storage with org_id namespace
4. Status updates from pending → ready → indexed

See Phase 2 in plan.md for details.
