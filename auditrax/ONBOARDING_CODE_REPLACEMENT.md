# 📝 Onboarding Page Integration - Exact Code Replacement

## Location
File: `src/app/onboarding/page.js`
Lines: 72-99

## Current Code (lines 72-99)
```javascript
  function handleBack() { setError(""); if (step === 1) router.push("/"); else setStep((current) => current - 1); }
  function handleNext() {
    setError("");
    if (step === 1 && mode === "create" && (!org.name || !org.industry || !org.size || !org.region)) { setError("Please complete the organisation fields."); return; }
    if (step === 1 && mode === "join" && !inviteCode) { setError("Please provide an invite code."); return; }
    if (step === 2 && standard === "Custom Standard" && !customStandard.trim()) { setError("Please name your custom standard."); return; }
    if (step === 4) {
      setIsStartingAudit(true);
      setSessionValue("auditrax.organisationProfile", JSON.stringify({
        mode,
        organisation: org,
        inviteCode: mode === "join" ? inviteCode : "",
      }));
      setSessionValue("auditrax.selectedStandardName", standard === "Custom Standard" ? customStandard.trim() : standard);
      setSessionValue("auditrax.connectedEvidenceSource", evidenceSource);
      window.setTimeout(() => {
        setSessionUser({
          ...(sessionUser || {}),
          role: userRole || "owner",
          onboardingComplete: true,
        });
        completeOnboardingSession();
        router.push("/app/dashboard");
      }, 850);
      return;
    }
    setStep((current) => current + 1);
  }
```

## New Code (replacement)

Replace lines 72-99 with this:

```javascript
  function handleBack() { 
    setError(""); 
    if (step === 1) router.push("/"); 
    else setStep((current) => current - 1); 
  }

  async function createOrganisationHandler() {
    if (!org.name || !org.industry || !org.size || !org.region) {
      setError("Please complete the organisation fields.");
      return;
    }
    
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
      if (!response.ok) {
        setError(data.error?.message || 'Failed to create organisation');
        return;
      }
      
      // Store org data in session for later use
      setSessionValue('auditrax.orgId', data.organisation.id);
      setSessionValue('auditrax.inviteCode', data.organisation.invite_code);
      setSessionValue('auditrax.organisationName', data.organisation.name);
      
      setStep(2);
    } catch (err) {
      console.error('Create organisation error:', err);
      setError('Failed to create organisation: ' + err.message);
    }
  }

  async function joinOrganisationHandler() {
    if (!inviteCode) {
      setError("Please provide an invite code.");
      return;
    }
    
    try {
      const response = await fetch('/api/organisations/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invite_code: inviteCode }),
      });
      
      const data = await response.json();
      if (!response.ok) {
        setError(data.error?.message || 'Invalid invite code');
        return;
      }
      
      // Store org data in session
      setSessionValue('auditrax.orgId', data.organisation.id);
      setSessionValue('auditrax.organisationName', data.organisation.name);
      setSessionValue('auditrax.organisationProfile', JSON.stringify({
        mode: 'join',
        organisation: data.organisation,
      }));
      
      setStep(2);
    } catch (err) {
      console.error('Join organisation error:', err);
      setError('Failed to join organisation: ' + err.message);
    }
  }

  async function startAuditHandler() {
    setIsStartingAudit(true);
    try {
      const orgId = getSessionValue('auditrax.orgId');
      if (!orgId) {
        setError('Organisation not found. Please complete the previous steps.');
        setIsStartingAudit(false);
        return;
      }
      
      const response = await fetch('/api/assess/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orgId }),
      });
      
      const data = await response.json();
      if (!response.ok) {
        setError(data.error?.message || 'Failed to start audit');
        setIsStartingAudit(false);
        return;
      }
      
      // Store assessment data
      setSessionValue('auditrax.jobId', data.jobId);
      setSessionValue('auditrax.assessmentId', data.assessmentId);
      setSessionValue('auditrax.selectedStandardName', standard === "Custom Standard" ? customStandard.trim() : standard);
      setSessionValue('auditrax.connectedEvidenceSource', evidenceSource);
      
      // Complete onboarding after a brief delay for UI feedback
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
      console.error('Start audit error:', err);
      setError('Failed to start audit: ' + err.message);
      setIsStartingAudit(false);
    }
  }

  function handleNext() {
    setError("");
    
    if (step === 1) {
      if (mode === "create") {
        createOrganisationHandler();
      } else {
        joinOrganisationHandler();
      }
      return;
    }
    
    if (step === 2 && standard === "Custom Standard" && !customStandard.trim()) {
      setError("Please name your custom standard.");
      return;
    }
    
    if (step === 4) {
      startAuditHandler();
      return;
    }
    
    setStep((current) => current + 1);
  }
```

## Line-by-Line Changes

### Change 1: handleBack (line 72)
- Keep as-is (no changes needed)
- Just ensure it's formatted nicely

### Change 2: Add createOrganisationHandler function (new)
- Validates org fields
- POSTs to `/api/organisations`
- Stores org ID and invite code in session
- Advances to step 2

### Change 3: Add joinOrganisationHandler function (new)
- Validates invite code
- POSTs to `/api/organisations/join`
- Stores org ID in session
- Advances to step 2

### Change 4: Add startAuditHandler function (new)
- Gets org ID from session
- POSTs to `/api/assess/start`
- Stores job ID and assessment ID
- Completes onboarding

### Change 5: Refactor handleNext function (replace)
- Calls new handler functions for steps 1 and 4
- Keeps validation for steps 2 and 3 same
- Cleaner, more readable code

## Visual Diff

**Before (old code):**
```
  handleNext() {
    // Validation logic mixed with session storage
    // Direct router.push after timeout
  }
```

**After (new code):**
```
  handleNext() {
    // Delegates to handler functions
    // Cleaner separation of concerns
  }
  
  createOrganisationHandler() {
    // Handles API call for org creation
  }
  
  joinOrganisationHandler() {
    // Handles API call for org join
  }
  
  startAuditHandler() {
    // Handles API call for audit start
  }
```

## Testing the Change

1. Save the file
2. Run `npm run dev`
3. Go to http://localhost:3000/onboarding
4. Fill in organisation details
5. Click "Continue"
6. Verify you can see the invite code in the browser console

**Check console logs:**
```javascript
// In browser DevTools Console (F12)
// After filling form and clicking Continue, you should see:
// - No red error messages
// - Network tab should show POST to /api/organisations
// - Response should include organisation.id and organisation.invite_code
```

## Verification Checklist

- [ ] File saved without syntax errors
- [ ] Dev server still runs (`npm run dev`)
- [ ] Can navigate to onboarding page
- [ ] Form fields visible and editable
- [ ] Clicking "Continue" makes API call
- [ ] API response includes org ID and invite code
- [ ] Session storage updated (check Application tab)
- [ ] Can proceed to step 2 (Select Standard)
- [ ] No console errors

## Rollback

If something goes wrong, you can revert to the original code (commit it first):

```bash
git diff src/app/onboarding/page.js  # See changes
git checkout src/app/onboarding/page.js  # Revert
```

## Next Steps

After this change works:
1. Test the full onboarding flow through all 4 steps
2. Verify MongoDB has organisations created
3. Test invite code with a second user
4. Then proceed to evidence hub integration

---

**Last Updated**: 2026-05-17
**Difficulty**: Easy (copy-paste)
**Time to implement**: 5 minutes
