import { activityItems, assessments as seedAssessments, currentUser as seedUser, evidenceItems as seedEvidenceItems, evidenceSources as seedEvidenceSources, organisation as seedOrganisation, organisationMembers as seedMembers, plans as seedPlans, standards as seedStandards, tickets as seedTickets } from "@/lib/mock-data";

function clone(value) {
  if (typeof structuredClone === "function") return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}
function shortDelay(ms = 120) { return new Promise((resolve) => setTimeout(resolve, ms)); }
function makeId(prefix) { return `${prefix}_${Math.random().toString(36).slice(2, 8)}`; }
function today() { return new Date().toISOString().slice(0, 10); }

let currentUser = clone(seedUser);
let organisation = clone(seedOrganisation);
let organisationMembers = clone(seedMembers);
let standards = clone(seedStandards);
let assessments = clone(seedAssessments);
let evidenceItems = clone(seedEvidenceItems);
let evidenceSources = clone(seedEvidenceSources);
let tickets = clone(seedTickets);
let activities = clone(activityItems);
let reportVersion = 1;

const nextStatus = { missing_evidence: "partial", missing: "partial", insufficient_evidence: "partial", non_compliant: "partial", partial: "compliant", compliant: "compliant" };

export async function getCurrentUser() {
  try {
    const response = await fetch('/api/auth/me', { cache: 'no-store' });
    if (!response.ok) throw new Error('Failed to fetch user');
    const data = await response.json();
    return data.user || clone(currentUser);
  } catch (err) {
    console.warn('Using mock user:', err.message);
    await shortDelay();
    return clone(currentUser);
  }
}

export async function getOrganisation() {
  try {
    const response = await fetch('/api/organisations', { cache: 'no-store' });
    if (!response.ok) throw new Error('Failed to fetch organisation');
    const data = await response.json();
    return data.organisation || clone(organisation);
  } catch (err) {
    console.warn('Using mock organisation:', err.message);
    await shortDelay();
    return clone(organisation);
  }
}
export async function updateOrganisation(input) {
  // Backend route for PATCH /organisation not implemented in this repo yet.
  // Keep current behaviour but still try to persist via API if available.
  try {
    const response = await fetch('/api/organisations', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      cache: 'no-store',
    });
    if (!response.ok) throw new Error('Failed to update organisation');
    const data = await response.json();
    return data.organisation ?? clone({ ...organisation, ...input });
  } catch (err) {
    await shortDelay();
    organisation = { ...organisation, ...input };
    return clone(organisation);
  }
}

export async function listOrganisationMembers() {
  // Members endpoints are not present in this repo yet.
  // Keep mock fallback for now.
  await shortDelay();
  return clone(organisationMembers);
}

export async function inviteOrganisationMember({ email, role = "Viewer" }) {
  // Invites endpoints are not present in this repo yet.
  await shortDelay();
  const member = { id: makeId("user"), name: email.split("@")[0], email, role, status: "Invited" };
  organisationMembers = [member, ...organisationMembers];
  return clone(member);
}

export async function updateOrganisationMemberRole(memberId, role) {
  // Member role update endpoint not present in this repo yet.
  await shortDelay();
  organisationMembers = organisationMembers.map((member) => (member.id === memberId ? { ...member, role } : member));
  return clone(organisationMembers);
}

export async function removeOrganisationMember(memberId) {
  // Member removal endpoint not present in this repo yet.
  await shortDelay();
  organisationMembers = organisationMembers.filter((member) => member.id !== memberId);
  return clone(organisationMembers);
}

export async function listStandards() { await shortDelay(); return clone(standards); }
export async function createCustomStandard({ name, description }) { await shortDelay(); const standard = { id: makeId("std_custom"), name, type: "custom", description, categories: 1, controlCount: 0, status: "Active" }; standards = [standard, ...standards]; return clone(standard); }

export async function listAssessments({ category = "all" } = {}) {
  try {
    const response = await fetch('/api/assessments', { cache: 'no-store' });
    if (!response.ok) throw new Error('Failed to fetch assessments');
    const data = await response.json();
    const items = Array.isArray(data) ? data : data.items || [];
    
    if (category === "all") return clone(items);
    return clone(items.filter((item) => item.category?.toLowerCase() === category.toLowerCase()));
  } catch (err) {
    console.warn('Using mock assessments:', err.message);
    await shortDelay();
    return clone(category === "all" ? assessments : assessments.filter((item) => item.category.toLowerCase() === category.toLowerCase()));
  }
}

export async function getAssessmentCategories() {
  try {
    const response = await fetch('/api/assessments', { cache: 'no-store' });
    if (!response.ok) throw new Error('Failed to fetch categories');
    const data = await response.json();
    const items = Array.isArray(data) ? data : data.items || [];
    return clone([...new Set(items.map((item) => item.category || 'Other'))]);
  } catch (err) {
    console.warn('Using mock categories:', err.message);
    await shortDelay();
    return clone([...new Set(assessments.map((item) => item.category))]);
  }
}
export async function getAssessmentByControlId(controlId) { await shortDelay(); return clone(assessments.find((item) => item.controlId === controlId) ?? null); }
export async function reEvaluateAssessment(assessmentId) { await shortDelay(350); assessments = assessments.map((item) => {
  if (item.id !== assessmentId) return item;
  const status = nextStatus[item.status] ?? "partial";
  const confidence = Math.min(98, item.confidence + 6);
  return { ...item, status, confidence, confidenceLabel: `${confidence}%`, lastEvaluated: today(), auditTrail: [`${today()}: Re-evaluated by AI`, ...item.auditTrail], aiSummary: status === "compliant" ? `${item.fullTitle} now has sufficient mapped evidence for this assessment cycle.` : item.aiSummary };
});
const updated = assessments.find((item) => item.id === assessmentId);
activities = [{ title: "Control re-evaluated", detail: `${updated.fullTitle} refreshed by AI`, time: "Just now" }, ...activities];
return clone(updated); }
export async function reEvaluateAllAssessments() { const updates = []; for (const item of assessments) updates.push(await reEvaluateAssessment(item.id)); return clone(updates); }

export async function listEvidenceItems() {
  try {
    const response = await fetch('/api/documents', { cache: 'no-store' });
    if (!response.ok) throw new Error('Failed to fetch documents');
    const data = await response.json();
    const items = data.items || [];
    
    // Transform MongoDB documents to match frontend expectations
    return clone(items.map((doc) => ({
      id: doc._id || doc.id,
      name: doc.file_name,
      type: "Document",
      source: doc.source_id ? "Manual Upload" : "Google Drive",
      status: doc.status || "pending",
      uploadedBy: "User",
      updated: doc.created_at ? new Date(doc.created_at).toLocaleString() : "Just now",
      linkedControlIds: doc.linkedControlIds || [],
      matchedSection: "Document indexed",
      confidence: doc.status === "ready" ? 85 : 0,
      extractedText: doc.status === "ready" ? "Document processed" : "Indexing in progress",
    })));
  } catch (err) {
    console.warn('Using mock evidence items:', err.message);
    await shortDelay();
    return clone(evidenceItems);
  }
}

export async function listEvidenceSources() { await shortDelay(); return clone(evidenceSources); }
export async function listEvidenceForControl(controlId) { await shortDelay(); return clone(evidenceItems.filter((item) => item.linkedControlIds.includes(controlId))); }
export async function getEvidenceById(evidenceId) { await shortDelay(); return clone(evidenceItems.find((item) => item.id === evidenceId) ?? null); }

export async function addEvidenceItem({ name, type = "Document", linkedControlIds = [], description = "" }) {
  try {
    const response = await fetch('/api/documents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        file_name: name,
        file_type: type.toLowerCase() === "pdf" ? "pdf" : "txt",
      }),
    });
    
    if (!response.ok) throw new Error('Failed to upload document');
    const data = await response.json();
    
    activities = [
      { title: "Evidence uploaded", detail: `${name} added to Evidence Hub`, time: "Just now" },
      ...activities,
    ];
    
    return clone({
      id: data.document._id,
      name: data.document.file_name,
      type: "Document",
      source: "Manual Upload",
      status: "processing",
      uploadedBy: "User",
      updated: "Just now",
      linkedControlIds,
      matchedSection: description || "Queued for indexing",
      confidence: 0,
      extractedText: "Indexing in progress.",
    });
  } catch (err) {
    console.warn('Using mock evidence creation:', err.message);
    await shortDelay(300);
    const evidence = {
      id: makeId("evidence"),
      name,
      type,
      source: "Manual Upload",
      status: "processing",
      uploadedBy: "Kasra",
      updated: "Just now",
      linkedControlIds,
      matchedSection: description || "Queued for indexing",
      confidence: 0,
      extractedText: "Indexing in progress.",
    };
    evidenceItems = [evidence, ...evidenceItems];
    activities = [
      { title: "Evidence uploaded", detail: `${name} added to Evidence Hub`, time: "Just now" },
      ...activities,
    ];
    return clone(evidence);
  }
}
export async function reprocessEvidenceItem(evidenceId) { await shortDelay(350); evidenceItems = evidenceItems.map((item) => item.id === evidenceId ? { ...item, status: "indexed", updated: "Just now", confidence: Math.max(item.confidence, 84), extractedText: item.extractedText === "Indexing in progress." ? "Auditrax extracted relevant policy language and indexed it for retrieval." : item.extractedText } : item); return clone(evidenceItems.find((item) => item.id === evidenceId) ?? null); }
export async function removeEvidenceItem(evidenceId) { await shortDelay(); evidenceItems = evidenceItems.filter((item) => item.id !== evidenceId); return clone(evidenceItems); }
export async function syncEvidenceSource(sourceId) { await shortDelay(450); evidenceSources = evidenceSources.map((source) => source.id === sourceId ? { ...source, status: source.status === "Not connected" ? "Connected" : source.status, lastSynced: "Just now", filesIndexed: Math.max(source.filesIndexed, 1) } : source); return clone(evidenceSources.find((source) => source.id === sourceId)); }

export async function getDashboardOverview() { await shortDelay(); const total = assessments.length; const compliant = assessments.filter((item) => item.status === "compliant").length; const partial = assessments.filter((item) => item.status === "partial").length; const missing = assessments.filter((item) => item.status === "missing_evidence" || item.status === "missing").length; const nonCompliant = assessments.filter((item) => item.status === "non_compliant").length; return clone({ organisation, totalControls: total, compliant, partial, missing, nonCompliant, completion: Math.round((compliant / Math.max(total, 1)) * 100), evidenceCoverage: 80, aiConfidenceFloor: 75, highRiskGaps: assessments.filter((item) => item.risk === "High").length, recentAssessments: assessments, recentActivity: activities.slice(0, 6) }); }
export async function runAuditCycle() { await shortDelay(650); activities = [{ title: "Audit completed", detail: "AI audit refreshed compliance stats and recent findings", time: "Just now" }, ...activities]; return getDashboardOverview(); }

export async function getReportData() { await shortDelay(); return clone({ version: reportVersion, generatedAt: reportVersion > 1 ? "Just now" : "Draft", organisation, assessments, evidenceItems }); }
export async function generateReport() { await shortDelay(600); reportVersion += 1; activities = [{ title: "Report generated", detail: `Compliance report v${reportVersion} prepared`, time: "Just now" }, ...activities]; return getReportData(); }

export async function listPlans() { await shortDelay(); return clone(seedPlans); }
export async function selectPlan(planName) { await shortDelay(); organisation = { ...organisation, currentPlan: planName }; return clone(organisation); }

export async function listTickets() { await shortDelay(); return clone(tickets); }
export async function createTicket({ subject, category, priority, message }) { await shortDelay(); const ticket = { id: `ATX-${Math.floor(10000 + Math.random() * 89999)}`, subject, category, status: "Open", priority, updated: "Just now", message }; tickets = [ticket, ...tickets]; return clone(ticket); }


