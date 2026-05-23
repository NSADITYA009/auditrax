export function toPercentage(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  if (number <= 1) return Math.round(number * 100);
  return Math.round(number);
}

export function toComplianceStatus(status) {
  switch (status) {
    case "compliant":
      return "compliant";
    case "partial":
    case "partially_compliant":
      return "partial";
    case "non_compliant":
      return "non_compliant";
    default:
      return "insufficient_evidence";
  }
}

export function inferAuditRisk(status) {
  switch (status) {
    case "compliant":
      return "low";
    case "partial":
    case "partially_compliant":
      return "medium";
    case "non_compliant":
    case "insufficient_evidence":
    default:
      return "high";
  }
}

export function normalizeStringArray(value) {
  if (Array.isArray(value)) {
    return value.map((item) => (typeof item === "string" ? item.trim() : item)).filter(Boolean);
  }

  if (typeof value === "string" && value.trim()) {
    return [value.trim()];
  }

  return [];
}

export function normalizeEvidenceUsed(value) {
  if (!Array.isArray(value)) {
    if (typeof value === "string" && value.trim()) {
      return [{ quote: value.trim(), relevance: "", source: "Assessment run" }];
    }

    return [];
  }

  return value
    .map((item) => {
      if (typeof item === "string") {
        return { quote: item.trim(), relevance: "", source: "Assessment run" };
      }

      if (!item || typeof item !== "object") {
        return null;
      }

      return {
        quote: item.quote ?? item.excerpt ?? item.text ?? item.snippet ?? "",
        relevance: item.relevance ?? item.reason ?? item.note ?? "",
        source: item.source ?? item.documentName ?? item.fileName ?? "Assessment run",
        documentId: item.documentId ?? item.document_id ?? null,
        chunkId: item.chunkId ?? item.chunk_id ?? null,
        confidence: item.confidence ?? item.relevance_score ?? null,
      };
    })
    .filter((item) => item && (item.quote || item.relevance || item.documentId || item.chunkId));
}

function normalizeFindingEntry(item) {
  if (typeof item === "string") {
    const detail = item.trim();
    if (!detail) return null;

    return {
      title: "Finding",
      severity: "Low",
      detail,
      evidence: "",
      recommendation: "",
      remediation: "",
      impact: "",
      references: [],
      controls: [],
    };
  }

  if (!item || typeof item !== "object") {
    return null;
  }

  const references = normalizeStringArray(item.references ?? item.reference ?? item.sources ?? item.sourceReferences);
  const controls = normalizeStringArray(item.controls ?? item.controlIds ?? item.control_id ?? item.controlId);

  return {
    title: item.title ?? item.finding ?? item.issue ?? item.name ?? "Finding",
    severity: item.severity ?? item.risk ?? item.level ?? "Low",
    detail: item.detail ?? item.description ?? item.summary ?? item.rationale ?? item.impact ?? item.finding ?? item.issue ?? "",
    evidence: item.evidence ?? item.evidence_used ?? item.supportingEvidence ?? item.supporting_evidence ?? "",
    recommendation: item.recommendation ?? item.remediation ?? item.action ?? item.nextStep ?? "",
    remediation: item.remediation ?? item.recommendation ?? item.action ?? "",
    impact: item.impact ?? item.riskImpact ?? "",
    references,
    controls,
  };
}

function normalizeFindings(value) {
  if (Array.isArray(value)) {
    return value.map(normalizeFindingEntry).filter(Boolean);
  }

  if (typeof value === "string" && value.trim()) {
    return [normalizeFindingEntry(value)];
  }

  if (value && typeof value === "object") {
    const nestedCollection = value.findings ?? value.issues ?? value.gaps ?? value.items ?? value.observations;
    if (Array.isArray(nestedCollection)) {
      return nestedCollection.map(normalizeFindingEntry).filter(Boolean);
    }

    return [normalizeFindingEntry(value)].filter(Boolean);
  }

  return [];
}

export function normalizeEvaluationPayload(raw = {}) {
  const status = raw.status ?? raw.compliance ?? "insufficient_evidence";
  const evidenceUsed = normalizeEvidenceUsed(raw.evidenceUsed ?? raw.evidence_used ?? raw.evidence);
  const findings = normalizeFindings(raw.findings ?? raw.finding ?? raw.issues ?? raw.gaps);
  const suggestedActions = normalizeStringArray(raw.suggestedActions ?? raw.suggested_actions ?? raw.suggestions);
  const missingEvidence = normalizeStringArray(raw.missingEvidence ?? raw.missing_evidence);
  const auditTrail = normalizeStringArray(raw.auditTrail ?? raw.audit_trail);

  return {
    ...raw,
    status,
    compliance: toComplianceStatus(status),
    confidence: toPercentage(raw.confidence ?? raw.confidence_score),
    rationale: raw.rationale ?? raw.summary ?? "",
    evidenceUsed,
    findings,
    suggestedActions,
    missingEvidence,
    auditTrail,
    aiSummary: raw.aiSummary ?? raw.ai_summary ?? raw.summary ?? raw.rationale ?? "",
    auditRisk: raw.auditRisk ?? raw.audit_risk ?? inferAuditRisk(status),
    confidenceLabel: raw.confidenceLabel ?? `${toPercentage(raw.confidence ?? raw.confidence_score)}%`,
  };
}