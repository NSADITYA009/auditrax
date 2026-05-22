import {
  activityItems,
  assessments as seedAssessments,
  currentUser as seedUser,
  evidenceItems as seedEvidenceItems,
  evidenceSources as seedEvidenceSources,
  organisation as seedOrganisation,
  organisationMembers as seedMembers,
  plans as seedPlans,
  standards as seedStandards,
  tickets as seedTickets,
} from "@/lib/mock-data";

function clone(value) {
  if (typeof structuredClone === "function") return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}
function shortDelay(ms = 120) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function makeId(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
}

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

export async function getCurrentUser() {
  try {
    const response = await fetch("/api/auth/me", { cache: "no-store" });
    if (!response.ok) throw new Error("Failed to fetch user");
    const data = await response.json();
    return data.user || clone(currentUser);
  } catch (err) {
    console.warn("Using mock user:", err.message);
    await shortDelay();
    return clone(currentUser);
  }
}

export async function getOrganisation() {
  try {
    const response = await fetch("/api/organisations", { cache: "no-store" });
    if (!response.ok) throw new Error("Failed to fetch organisation");
    const data = await response.json();
    return data.organisation || clone(organisation);
  } catch (err) {
    console.warn("Using mock organisation:", err.message);
    await shortDelay();
    return clone(organisation);
  }
}
export async function updateOrganisation(input) {
  // Backend route for PATCH /organisation not implemented in this repo yet.
  // Keep current behaviour but still try to persist via API if available.
  try {
    const response = await fetch("/api/organisations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      cache: "no-store",
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      const error = new Error(
        data?.error?.message || "Failed to update organisation",
      );
      error.status = response.status;
      throw error;
    }

    const data = await response.json();
    return data.organisation ?? clone({ ...organisation, ...input });
  } catch (err) {
    // Let status-based errors (e.g. 403) bubble up so the UI can handle them.
    if (err?.status != null) throw err;

    // Non-status errors fallback to mock/local update.
    await shortDelay();
    organisation = { ...organisation, ...input };
    return clone(organisation);
  }
}

export async function listOrganisationMembers() {
  try {
    const response = await fetch("/api/organisations?action=members", {
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Failed to fetch members");
    const data = await response.json();
    return data.members || [];
  } catch (err) {
    console.warn("Using mock members:", err.message);
    await shortDelay();
    return clone(organisationMembers);
  }
}

export async function inviteOrganisationMember({ email, role = "Viewer" }) {
  // Invites endpoints are not present in this repo yet.
  await shortDelay();
  const member = {
    id: makeId("user"),
    name: email.split("@")[0],
    email,
    role,
    status: "Invited",
  };
  organisationMembers = [member, ...organisationMembers];
  return clone(member);
}

export async function updateOrganisationMemberRole(memberId, role) {
  try {
    const response = await fetch("/api/organisations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update-member-role",
        member_id: memberId,
        role: role.toLowerCase(),
      }),
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Failed to update member role");
    // Re-fetch the members list
    const membersResponse = await fetch("/api/organisations?action=members", {
      cache: "no-store",
    });
    const data = await membersResponse.json();
    return data.members || [];
  } catch (err) {
    console.warn("Using mock member role update:", err.message);
    await shortDelay();
    organisationMembers = organisationMembers.map((member) =>
      member.id === memberId ? { ...member, role } : member,
    );
    return clone(organisationMembers);
  }
}

export async function removeOrganisationMember(memberId) {
  try {
    const response = await fetch("/api/organisations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "remove-member", member_id: memberId }),
      cache: "no-store",
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      const error = new Error(
        data?.error?.message || "Failed to remove member",
      );
      error.status = response.status;
      throw error;
    }

    // Re-fetch the members list
    const membersResponse = await fetch("/api/organisations?action=members", {
      cache: "no-store",
    });
    const data = await membersResponse.json();
    return data.members || [];
  } catch (err) {
    // Owner/permission failures must bubble up to UI.
    if (err?.status != null) throw err;

    console.warn("Using mock member removal:", err.message);
    await shortDelay();
    organisationMembers = organisationMembers.filter(
      (member) => member.id !== memberId,
    );
    return clone(organisationMembers);
  }
}

export async function getInviteCode() {
  try {
    const response = await fetch("/api/organisations?action=invite-code", {
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Failed to fetch invite code");
    const data = await response.json();
    return data;
  } catch (err) {
    console.warn("Failed to fetch invite code:", err.message);
    await shortDelay();
    return {
      invite_code: "MOCKCODE1",
      invite_code_created_at: new Date().toISOString(),
    };
  }
}

export async function regenerateInviteCode() {
  try {
    const response = await fetch("/api/organisations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "regenerate-invite-code" }),
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Failed to regenerate invite code");
    const data = await response.json();
    return data;
  } catch (err) {
    console.warn("Failed to regenerate invite code:", err.message);
    await shortDelay();
    return {
      invite_code: "MOCKCODE2",
      invite_code_created_at: new Date().toISOString(),
    };
  }
}

export async function listStandards() {
  await shortDelay();
  return clone(standards);
}
export async function createCustomStandard({ name, description }) {
  await shortDelay();
  const standard = {
    id: makeId("std_custom"),
    name,
    type: "custom",
    description,
    categories: 1,
    controlCount: 0,
    status: "Active",
  };
  standards = [standard, ...standards];
  return clone(standard);
}

export async function listAssessments({ category = "all" } = {}) {
  try {
    const response = await fetch("/api/assessments", { cache: "no-store" });
    if (!response.ok) throw new Error("Failed to fetch assessments");
    const data = await response.json();
    const items = Array.isArray(data) ? data : data.items || [];

    if (category === "all") return clone(items);
    return clone(
      items.filter(
        (item) => item.category?.toLowerCase() === category.toLowerCase(),
      ),
    );
  } catch (err) {
    console.warn("Using mock assessments:", err.message);
    await shortDelay();
    return clone(
      category === "all"
        ? assessments
        : assessments.filter(
            (item) => item.category.toLowerCase() === category.toLowerCase(),
          ),
    );
  }
}

export async function getAssessmentCategories() {
  try {
    const response = await fetch("/api/assessments", { cache: "no-store" });
    if (!response.ok) throw new Error("Failed to fetch categories");
    const data = await response.json();
    const items = Array.isArray(data) ? data : data.items || [];
    return clone([...new Set(items.map((item) => item.category || "Other"))]);
  } catch (err) {
    console.warn("Using mock categories:", err.message);
    await shortDelay();
    return clone([...new Set(assessments.map((item) => item.category))]);
  }
}
export async function getAssessmentByControlId(controlId) {
  try {
    const rows = await listAssessments();
    return clone(rows.find((item) => item.controlId === controlId) ?? null);
  } catch (_err) {
    await shortDelay();
    return clone(
      assessments.find((item) => item.controlId === controlId) ?? null,
    );
  }
}

export async function reEvaluateAssessment(assessmentId) {
  try {
    const rows = await listAssessments();
    return clone(rows.find((item) => item.id === assessmentId) ?? null);
  } catch (_err) {
    await shortDelay(350);
    return clone(assessments.find((item) => item.id === assessmentId) ?? null);
  }
}

export async function reEvaluateAllAssessments() {
  try {
    return clone(await listAssessments());
  } catch (_err) {
    const updates = [];
    for (const item of assessments)
      updates.push(await reEvaluateAssessment(item.id));
    return clone(updates);
  }
}

export async function listEvidenceItems() {
  try {
    const response = await fetch("/api/documents", { cache: "no-store" });
    if (!response.ok) throw new Error("Failed to fetch documents");
    const data = await response.json();
    const items = data.items || [];

    // Transform MongoDB documents to match frontend expectations
    return clone(
      items.map((doc) => ({
        id: doc._id || doc.id,
        name: doc.file_name,
        type: "Document",
        source: doc.source_id ? "Manual Upload" : "Google Drive",
        status: doc.status || "pending",
        uploadedBy: "User",
        updated: doc.created_at
          ? new Date(doc.created_at).toLocaleString()
          : "Just now",
        linkedControlIds: doc.linkedControlIds || [],
        matchedSection: "Document indexed",
        confidence: doc.status === "ready" ? 85 : 0,
        extractedText:
          doc.status === "ready"
            ? "Document processed"
            : "Indexing in progress",
      })),
    );
  } catch (err) {
    console.warn("Using mock evidence items:", err.message);
    await shortDelay();
    return clone(evidenceItems);
  }
}

export async function listEvidenceSources() {
  await shortDelay();
  return clone(evidenceSources);
}
export async function listEvidenceForControl(controlId) {
  try {
    const rows = await listAssessments();
    const item = rows.find((row) => row.controlId === controlId);
    if (item?.evidence?.length) return clone(item.evidence);
    if (item?.evidenceUsed?.length) return clone(item.evidenceUsed);
    if (item?.evidence_used?.length) return clone(item.evidence_used);
    return clone([]);
  } catch (_err) {
    await shortDelay();
    return clone(
      evidenceItems.filter((item) => item.linkedControlIds.includes(controlId)),
    );
  }
}

export async function getEvidenceById(evidenceId) {
  const [documentResponse, chunksResponse] = await Promise.all([
    fetch(`/api/documents/${evidenceId}`, {
      cache: "no-store",
    }),
    fetch(`/api/documents/${evidenceId}/chunks`, {
      cache: "no-store",
    }),
  ]);

  if (!documentResponse.ok) {
    return null;
  }

  const documentData = await documentResponse.json();
  const document = documentData.document;

  let extractedText = "";

  if (chunksResponse.ok) {
    const chunksData = await chunksResponse.json();

    extractedText = chunksData.chunks
      .map((chunk) => chunk.text || "")
      .join("\n\n");
  }

  return clone({
    id: document._id,
    name: document.file_name,
    type: document.mime_type || "Document",
    status: document.status || "ready",
    source: document.source || "Uploaded",
    uploadedBy: document.uploaded_by || "Unknown",
    updated: document.updated_at || document.createdAt,
    confidence: document.confidence ?? 0,
    matchedSection: document.matched_section || "N/A",
    extractedText,
    linkedControlIds: document.linked_control_ids || [],
    chunkCount: document.chunk_count || 0,
  });
}

export async function addEvidenceItem({
  name,
  type = "Document",
  linkedControlIds = [],
  description = "",
}) {
  try {
    const response = await fetch("/api/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        file_name: name,
        file_type: type.toLowerCase() === "pdf" ? "pdf" : "txt",
      }),
    });

    if (!response.ok) throw new Error("Failed to upload document");
    const data = await response.json();

    activities = [
      {
        title: "Evidence uploaded",
        detail: `${name} added to Evidence Hub`,
        time: "Just now",
      },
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
    console.warn("Using mock evidence creation:", err.message);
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
      {
        title: "Evidence uploaded",
        detail: `${name} added to Evidence Hub`,
        time: "Just now",
      },
      ...activities,
    ];
    return clone(evidence);
  }
}
export async function reprocessEvidenceItem(evidenceId) {
  await shortDelay(350);
  evidenceItems = evidenceItems.map((item) =>
    item.id === evidenceId
      ? {
          ...item,
          status: "indexed",
          updated: "Just now",
          confidence: Math.max(item.confidence, 84),
          extractedText:
            item.extractedText === "Indexing in progress."
              ? "Auditrax extracted relevant policy language and indexed it for retrieval."
              : item.extractedText,
        }
      : item,
  );
  return clone(evidenceItems.find((item) => item.id === evidenceId) ?? null);
}

export async function removeEvidenceItem(evidenceId) {
  const response = await fetch(`/api/documents/${evidenceId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete document");
  }

  evidenceItems = evidenceItems.filter(
    (item) => item.id !== evidenceId,
  );

  return clone(evidenceItems);
}

export async function syncEvidenceSource(sourceId) {
  await shortDelay(450);
  evidenceSources = evidenceSources.map((source) =>
    source.id === sourceId
      ? {
          ...source,
          status:
            source.status === "Not connected" ? "Connected" : source.status,
          lastSynced: "Just now",
          filesIndexed: Math.max(source.filesIndexed, 1),
        }
      : source,
  );
  return clone(evidenceSources.find((source) => source.id === sourceId));
}

function normalizeAuditOverview(payload = {}) {
  const latest = payload.latest_assessment || {};
  const activeJob = payload.active_job || null;
  const recentAssessments = payload.recent_assessments || [];
  const recentActivity = payload.recent_activity || [];

  return {
    organisation: payload.organisation || clone(organisation),
    totalControls: Number(latest.total_controls ?? 0),
    compliant: Number(latest.compliant ?? 0),
    partial: Number(latest.partial ?? 0),
    missing: Number(latest.insufficient ?? 0),
    nonCompliant: Number(latest.non_compliant ?? 0),
    completion: Number(latest.score ?? 0),
    evidenceCoverage: Number(latest.evidence_coverage ?? 0),
    averageConfidence: Number(latest.average_confidence ?? 0),
    aiConfidenceFloor: Number(latest.confidence_floor ?? 0),
    highRiskGaps: Number(latest.high_risk_gaps ?? 0),
    activeJob,
    recentAssessments,
    recentActivity,
    latestAssessment: latest,
    byTheme: payload.by_theme ?? null,
    documents: payload.documents ?? { total: 0, ready: 0, pending: 0 },
    drive: payload.drive ?? {
      connected: false,
      sync_status: null,
      last_synced_at: null,
    },
  };
}

export async function getDashboardOverview() {
  try {
    const response = await fetch("/api/dashboard/summary", {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Failed to fetch dashboard summary");
    }

    const data = await response.json();
    return clone(normalizeAuditOverview(data));
  } catch (err) {
    console.warn("Using mock dashboard overview:", err.message);

    await shortDelay();

    const total = assessments.length;

    const aiConfidenceFloor = assessments.reduce(
      (min, item) => Math.min(min, item.confidence || 0),
      100,
    );

    const compliant = assessments.filter(
      (item) => item.status === "compliant",
    ).length;

    const partial = assessments.filter(
      (item) => item.status === "partial",
    ).length;

    const missing = assessments.filter(
      (item) =>
        item.status === "missing_evidence" ||
        item.status === "missing",
    ).length;

    const nonCompliant = assessments.filter(
      (item) => item.status === "non_compliant",
    ).length;

    const confidenceValues = assessments
      .map((item) => Number(item.confidence))
      .filter((value) => !Number.isNaN(value));

    const averageConfidence = confidenceValues.length
      ? Math.round(
          confidenceValues.reduce((sum, value) => sum + value, 0) /
            confidenceValues.length,
        )
      : 0;
  
    return clone({
      organisation,
      totalControls: total,
      compliant,
      partial,
      missing,
      nonCompliant,
      completion: Math.round(
        (compliant / Math.max(total, 1)) * 100,
      ),
      evidenceCoverage: 80,
      aiConfidenceFloor, 
      averageConfidence,
      highRiskGaps: assessments.filter(
        (item) => item.risk === "High",
      ).length,
      activeJob: null,
      recentAssessments: assessments,
      recentActivity: activities.slice(0, 6),
    });
  }
}

export async function startAuditCycle(payload = {}) {
  const response = await fetch("/api/assess/start", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || "Failed to start audit");
    error.status = response.status;
    error.activeJob = data.activeJob ?? null;
    throw error;
  }

  return clone(data);
}

export async function getAuditJobStatus(jobId) {
  const response = await fetch(
    `/api/assess/status?jobId=${encodeURIComponent(jobId)}`,
    { cache: "no-store" },
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || "Failed to fetch audit status");
    error.status = response.status;
    throw error;
  }

  return clone(data);
}

export async function cancelAuditCycle(jobId) {
  const response = await fetch("/api/assess/cancel", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    body: JSON.stringify({ jobId }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || "Failed to cancel audit");
    error.status = response.status;
    throw error;
  }

  return clone(data);
}

export async function runAuditCycle(payload = {}) {
  return startAuditCycle(payload);
}

export async function getReportData() {
  await shortDelay();
  return clone({
    version: reportVersion,
    generatedAt: reportVersion > 1 ? "Just now" : "Draft",
    organisation,
    assessments,
    evidenceItems,
  });
}
export async function generateReport() {
  await shortDelay(600);
  reportVersion += 1;
  activities = [
    {
      title: "Report generated",
      detail: `Compliance report v${reportVersion} prepared`,
      time: "Just now",
    },
    ...activities,
  ];
  return getReportData();
}

export async function listPlans() {
  await shortDelay();
  return clone(seedPlans);
}
export async function selectPlan(planName) {
  await shortDelay();
  organisation = { ...organisation, currentPlan: planName };
  return clone(organisation);
}

export async function listTickets() {
  await shortDelay();
  return clone(tickets);
}
export async function createTicket({ subject, category, priority, message }) {
  await shortDelay();
  const ticket = {
    id: `ATX-${Math.floor(10000 + Math.random() * 89999)}`,
    subject,
    category,
    status: "Open",
    priority,
    updated: "Just now",
    message,
  };
  tickets = [ticket, ...tickets];
  return clone(ticket);
}
