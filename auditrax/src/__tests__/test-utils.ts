import userEvent from "@testing-library/user-event";

type JsonResponseOptions = {
  ok?: boolean;
  status?: number;
  statusText?: string;
};

export const mockSessionOwner = {
  user: {
    id: "user-owner",
    name: "Olivia Owner",
    email: "owner@auditrax.test",
    role: "owner",
    org_id: "org-1",
    onboardingComplete: true,
  },
};

export const mockSessionMember = {
  user: {
    id: "user-member",
    name: "Maya Member",
    email: "member@auditrax.test",
    role: "member",
    org_id: "org-1",
    onboardingComplete: true,
  },
};

export const mockSessionNoOrg = {
  user: {
    id: "user-admin",
    name: "Ari Admin",
    email: "admin@auditrax.test",
    role: "admin",
    org_id: "",
    onboardingComplete: false,
  },
};

export const mockAssessmentRows = [
  {
    id: "assessment-1",
    controlId: "5.1",
    title: "Policies for information security",
    fullTitle: "5.1 - Policies for information security",
    category: "Organization",
    status: "partial",
    confidence: 82,
    confidenceLabel: "82%",
    risk: "High",
    lastEvaluated: "Today",
    aiSummary: "Policy evidence exists, but MFA proof is still missing.",
    findings: [
      {
        title: "MFA evidence missing",
        detail: "The policy references MFA, but uploaded proof is not available.",
        severity: "High",
        recommendation: "Upload screenshots or system exports showing MFA enforcement.",
      },
    ],
    suggestions: ["Upload MFA evidence and re-run the assessment."],
    evidenceUsed: [
      {
        quote: "Access control policy requires multi-factor authentication.",
        relevance: "Supports the access control requirement.",
      },
    ],
    missingEvidence: ["MFA enforcement screenshot"],
  },
  {
    id: "assessment-2",
    controlId: "6.3",
    title: "Information security awareness",
    fullTitle: "6.3 - Information security awareness",
    category: "People",
    status: "compliant",
    confidence: 91,
    confidenceLabel: "91%",
    risk: "Low",
    lastEvaluated: "Yesterday",
    aiSummary: "Training evidence is current and complete.",
    findings: [],
    suggestions: ["Keep training evidence updated."],
    evidenceUsed: [],
    missingEvidence: [],
  },
  {
    id: "assessment-3",
    controlId: "8.13",
    title: "Information backup",
    fullTitle: "8.13 - Information backup",
    category: "Technological",
    status: "insufficient_evidence",
    confidence: 44,
    confidenceLabel: "44%",
    risk: "Medium",
    lastEvaluated: "Not evaluated",
    aiSummary: "Backup control needs more evidence.",
    findings: [],
    suggestions: ["Upload backup test records."],
    evidenceUsed: [],
    missingEvidence: ["Backup restore test evidence"],
  },
];

export const mockDashboardOverview = {
  completion: 42,
  totalControls: 93,
  compliant: 24,
  partial: 16,
  missing: 53,
  averageConfidence: 78,
  aiConfidenceFloor: 52,
  highRiskGaps: 3,
  activeJob: null,
  latestAssessment: {
    high_risk_gaps: 3,
    completed_at: "2026-05-24T10:00:00.000Z",
  },
  recentAssessments: mockAssessmentRows,
  recentActivity: [
    {
      title: "Access control reviewed",
      detail: "AI evaluation refreshed for control 5.1.",
      time: "Today",
    },
  ],
};

export const mockEvidenceItems = [
  {
    id: "doc-1",
    name: "access-control-policy.pdf",
    type: "PDF",
    source: "Manual Upload",
    status: "indexed",
    uploadedBy: "Olivia Owner",
    updated: "Today",
    linkedControlIds: ["5.1"],
    extractedText: "Access control policy requires MFA for administrators.",
    confidence: 86,
  },
  {
    id: "doc-2",
    name: "security-training.docx",
    type: "DOCX",
    source: "Manual Upload",
    status: "processing",
    uploadedBy: "Maya Member",
    updated: "Yesterday",
    linkedControlIds: ["6.3"],
    extractedText: "Security training records for staff.",
    confidence: 72,
  },
];

export const mockDocumentApiItems = [
  {
    _id: "doc-1",
    file_name: "access-control-policy.pdf",
    source_id: "manual",
    status: "ready",
    created_at: "2026-05-24T10:00:00.000Z",
    linkedControlIds: ["5.1"],
  },
  {
    _id: "doc-2",
    file_name: "security-training.docx",
    source_id: "manual",
    status: "processing",
    created_at: "2026-05-23T10:00:00.000Z",
    linkedControlIds: ["6.3"],
  },
];

export const mockOrganisation = {
  id: "org-1",
  name: "Audit Sandbox",
  industry: "B2B SaaS",
  region: "Australia",
  companySize: "1-10",
  framework: "ISO/IEC 27001:2022",
  currentPlan: "Pro",
  created_at: "2026-05-20T10:00:00.000Z",
};

export const mockMembers = [
  {
    id: "member-1",
    user_id: "user-owner",
    name: "Olivia Owner",
    email: "owner@auditrax.test",
    role: "owner",
    invited_by: null,
    joined_at: "2026-05-20T10:00:00.000Z",
  },
  {
    id: "member-2",
    user_id: "user-admin",
    name: "Ari Admin",
    email: "admin@auditrax.test",
    role: "admin",
    invited_by: null,
    joined_at: "2026-05-21T10:00:00.000Z",
  },
];

export const mockReportData = {
  version: 1,
  generatedAt: "Draft",
  assessments: mockAssessmentRows,
  evidenceItems: mockEvidenceItems,
};

export const mockPlans = [
  {
    name: "Standard",
    useCase: "For early-stage SaaS teams.",
    price: "AUD 450/month",
    limits: ["1 framework", "5 users", "Manual uploads"],
  },
  {
    name: "Pro",
    useCase: "For active certification preparation.",
    price: "AUD 900/month",
    limits: ["2 frameworks", "15 users", "Priority support"],
  },
  {
    name: "Enterprise",
    useCase: "For larger organisations.",
    price: "Custom",
    limits: ["4 frameworks", "Custom users", "Expert support"],
  },
];

export function jsonResponse(body: unknown, options: JsonResponseOptions = {}) {
  return Promise.resolve({
    ok: options.ok ?? true,
    status: options.status ?? 200,
    statusText: options.statusText ?? "OK",
    json: async () => body,
    text: async () => JSON.stringify(body),
  });
}

export function setMockSession(session: unknown, status = session ? "authenticated" : "unauthenticated") {
  (globalThis as any).__mockSession = {
    data: session,
    status,
  };
}

export function setMockPathname(pathname: string) {
  (globalThis as any).__mockPathname = pathname;
}

export function setMockSearchParams(params: URLSearchParams | string | Record<string, string>) {
  if (params instanceof URLSearchParams) {
    (globalThis as any).__mockSearchParams = params;
    return;
  }

  (globalThis as any).__mockSearchParams =
    typeof params === "string" ? new URLSearchParams(params) : new URLSearchParams(params);
}

export function setMockParams(params: Record<string, string>) {
  (globalThis as any).__mockParams = params;
}

export function mockRouter() {
  return (globalThis as any).__mockRouter;
}

export function mockSignIn() {
  return (globalThis as any).__mockSignIn as jest.Mock;
}

export function mockSignOut() {
  return (globalThis as any).__mockSignOut as jest.Mock;
}

export function mockServices() {
  return (globalThis as any).__mockServices as Record<string, jest.Mock>;
}

export function mockSessionState() {
  return (globalThis as any).__mockSessionState as Record<string, jest.Mock | Record<string, string>>;
}

export function mockFetch() {
  return global.fetch as jest.Mock;
}

export function setupDefaultServices() {
  const services = mockServices();
  Object.values(services).forEach((serviceMock) => serviceMock.mockReset());

  services.getCurrentUser.mockResolvedValue({
    id: "user-owner",
    name: "Olivia Owner",
    email: "owner@auditrax.test",
    role: "owner",
  });
  services.getOrganisation.mockResolvedValue(mockOrganisation);
  services.updateOrganisation.mockImplementation(async (draft) => ({ ...mockOrganisation, ...draft }));
  services.listOrganisationMembers.mockResolvedValue(mockMembers);
  services.inviteOrganisationMember.mockImplementation(async (invite) => ({
    id: "member-new",
    user_id: "user-new",
    name: invite.email,
    email: invite.email,
    role: invite.role,
    invited_by: "user-owner",
  }));
  services.updateOrganisationMemberRole.mockResolvedValue(mockMembers);
  services.removeOrganisationMember.mockResolvedValue([mockMembers[0]]);
  services.getInviteCode.mockResolvedValue({ invite_code: "AUDIT-1234" });
  services.regenerateInviteCode.mockResolvedValue({ invite_code: "AUDIT-9999" });
  services.listAssessments.mockResolvedValue(mockAssessmentRows);
  services.getAssessmentCategories.mockResolvedValue(["Organization", "People", "Technological"]);
  services.getAssessmentByControlId.mockResolvedValue(mockAssessmentRows[0]);
  services.reEvaluateAssessment.mockResolvedValue(mockAssessmentRows[0]);
  services.listEvidenceItems.mockResolvedValue(mockEvidenceItems);
  services.listEvidenceSources.mockResolvedValue([
    {
      id: "google-drive",
      name: "Google Drive",
      status: "Connected",
      lastSynced: "2 hours ago",
      filesIndexed: 128,
    },
  ]);
  services.getEvidenceById.mockResolvedValue(mockEvidenceItems[0]);
  services.addEvidenceItem.mockResolvedValue(mockEvidenceItems[0]);
  services.removeEvidenceItem.mockResolvedValue({ ok: true });
  services.reprocessEvidenceItem.mockResolvedValue({
    ...mockEvidenceItems[0],
    status: "processing",
  });
  services.syncEvidenceSource.mockResolvedValue({
    id: "google-drive",
    name: "Google Drive",
    status: "Connected",
    lastSynced: "Just now",
    filesIndexed: 130,
  });
  services.getDashboardOverview.mockResolvedValue(mockDashboardOverview);
  services.startAuditCycle.mockResolvedValue({ jobId: "job-1", assessmentId: "assessment-run-1" });
  services.getAuditJobStatus.mockResolvedValue({
    jobId: "job-1",
    status: "running",
    progress: 2,
    total: 93,
    completionPercent: 2,
    currentControl: "5.1",
  });
  services.cancelAuditCycle.mockResolvedValue({ ok: true });
  services.getReportData.mockResolvedValue(mockReportData);
  services.generateReport.mockResolvedValue({ ...mockReportData, version: 2 });
  services.listPlans.mockResolvedValue(mockPlans);
  services.selectPlan.mockImplementation(async (planName) => ({
    ...mockOrganisation,
    currentPlan: planName,
  }));
  services.listTickets.mockResolvedValue([]);
  services.createTicket.mockResolvedValue({ id: "ticket-1" });
}

export function setupDefaultFetch() {
  global.fetch = jest.fn((input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input.toString();
    const method = init?.method ?? "GET";

    if (url.includes("/api/auth/me")) {
      return jsonResponse({ user: mockSessionMember.user });
    }

    if (url.includes("/api/auth/login")) {
      return jsonResponse({
        user: {
          id: "user-new",
          name: "New User",
          email: "new@auditrax.test",
          role: "admin",
        },
      });
    }

    if (url.includes("/api/auth/change-password")) {
      return jsonResponse({ message: "Password updated" });
    }

    if (url.includes("/api/organisations/join")) {
      return jsonResponse({
        organisation: {
          id: "org-joined",
          name: "Joined Org",
          invite_code: "JOIN-1234",
        },
      });
    }

    if (url.includes("/api/organisations")) {
      return jsonResponse({
        organisation: {
          id: "org-1",
          name: "Audit Sandbox",
          invite_code: "AUDIT-1234",
        },
      });
    }

    if (url.includes("/api/documents") && method === "POST") {
      return jsonResponse({
        document: {
          _id: "doc-new",
          file_name: "uploaded-policy.pdf",
          status: "pending",
        },
      });
    }

    if (url.includes("/api/documents")) {
      return jsonResponse({ items: mockDocumentApiItems });
    }

    if (url.includes("/api/assess/start")) {
      return jsonResponse({ jobId: "job-1", assessmentId: "assessment-run-1" });
    }

    return jsonResponse({});
  }) as jest.Mock;
}

export function resetTestMocks() {
  jest.clearAllMocks();
  setMockSession(null);
  setMockPathname("/");
  setMockSearchParams(new URLSearchParams());
  setMockParams({});
  setupDefaultServices();
  setupDefaultFetch();

  const sessionState = mockSessionState();
  Object.entries(sessionState).forEach(([key, value]) => {
    if (key === "SESSION_KEYS") return;
    (value as jest.Mock).mockReset();
  });
  (sessionState.getSessionValue as jest.Mock).mockImplementation((_key, fallback = "") => fallback);
  (sessionState.isAuthenticated as jest.Mock).mockReturnValue(false);
  (sessionState.hasCompletedOnboarding as jest.Mock).mockReturnValue(false);
  (sessionState.getSessionUser as jest.Mock).mockReturnValue(null);
  (sessionState.buildUserInitials as jest.Mock).mockImplementation(({ name = "", email = "" } = {}) =>
    String(name || email || "AU")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "AU"
  );

  Object.values(mockRouter()).forEach((value) => {
    if (typeof value === "function" && "mockClear" in value) {
      value.mockClear();
    }
  });
  mockSignIn().mockReset();
  mockSignOut().mockReset();
  mockSignIn().mockResolvedValue({ ok: true });
  mockSignOut().mockResolvedValue(undefined);

  localStorage.clear();
  sessionStorage.clear();
  if (!navigator.clipboard || !jest.isMockFunction(navigator.clipboard.writeText)) {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      writable: true,
      value: {
        writeText: jest.fn(),
      },
    });
  } else {
    (navigator.clipboard.writeText as jest.Mock).mockClear();
  }
  if (typeof window.location.assign === "function" && "mockClear" in window.location.assign) {
    (window.location.assign as jest.Mock).mockClear();
  }
}

export function createUser() {
  return userEvent.setup();
}
