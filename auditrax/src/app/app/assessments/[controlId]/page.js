"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, AlertTriangle, Clock, Target } from "lucide-react";
import { BackButton } from "@/components/ui/back-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { getAssessmentByControlId, reEvaluateAssessment } from "@/lib/services";

export default function ControlDetailPage() {
  const params = useParams();
  const rawControlId = params?.controlId;
  const controlId = Array.isArray(rawControlId) ? rawControlId[0] : rawControlId;
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isReevaluating, setIsReevaluating] = useState(false);
  const [message, setMessage] = useState("");

  // Map ISO 27001 clause prefixes to categories
  const clauseToCategory = {
    "4": "Organization",
    "5": "People",
    "6": "Physical",
    "7": "Technological",
    "8": "Technological",
  };

  const mapCategory = (assessment) => {
    if (!assessment) return assessment;
    
    // If category is already mapped, return as is
    if (assessment.category && !assessment.category.toLowerCase().includes("other")) {
      return assessment;
    }
    
    // Try to map from control ID
    const clause = assessment.controlId?.split('.')[0] || '';
    const mappedCategory = clauseToCategory[clause];
    
    if (mappedCategory) {
      return { ...assessment, category: mappedCategory };
    }
    
    return assessment;
  };

  useEffect(() => {
    let isActive = true;

    async function load() {
      setLoading(true);
      setMessage("");
      const assessmentResult = await getAssessmentByControlId(controlId);
      
      if (!isActive) return;
      setAssessment(mapCategory(assessmentResult));
      setLoading(false);
    }

    if (controlId) {
      load();
    } else {
      const resetTimer = window.setTimeout(() => {
        if (!isActive) return;
        setAssessment(null);
        setLoading(false);
      }, 0);

      return () => {
        isActive = false;
        window.clearTimeout(resetTimer);
      };
    }

    return () => {
      isActive = false;
    };
  }, [controlId]);

  async function handleReevaluate() {
    if (!assessment?.id || isReevaluating) return;

    setIsReevaluating(true);
    setMessage("");
    try {
      const updated = await reEvaluateAssessment(assessment.id);
      setAssessment(updated);
      setMessage("Control re-evaluated. Status, findings, confidence, and audit trail were refreshed.");
    } catch (error) {
      setMessage("Unable to re-evaluate this control. Please try again.");
    } finally {
      setIsReevaluating(false);
    }
  }

  const getSeverityIcon = (severity) => {
    switch (severity?.toLowerCase()) {
      case "high":
        return <AlertTriangle className="size-4 text-red-500" />;
      case "medium":
        return <AlertCircle className="size-4 text-yellow-500" />;
      case "low":
        return <CheckCircle2 className="size-4 text-green-500" />;
      default:
        return <AlertCircle className="size-4" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "compliant":
        return { bg: "bg-emerald-500/10", text: "text-emerald-100", border: "border-emerald-400/20" };
      case "partial":
        return { bg: "bg-amber-500/10", text: "text-amber-100", border: "border-amber-400/20" };
      case "non_compliant":
      case "insufficient_evidence":
        return { bg: "bg-rose-500/10", text: "text-rose-100", border: "border-rose-400/20" };
      default:
        return { bg: "bg-slate-500/10", text: "text-slate-100", border: "border-white/10" };
    }
  };

  const findings = assessment?.evaluationResult?.findings ?? assessment?.findings ?? [];
  const suggestions = assessment?.evaluationResult?.suggestedActions ?? assessment?.suggestions ?? (assessment?.action ? [assessment.action] : []);
  const evidenceUsed = assessment?.evaluationResult?.evidenceUsed ?? assessment?.evidenceUsed ?? [];
  const missingEvidence = assessment?.evaluationResult?.missingEvidence ?? assessment?.missingEvidence ?? [];
  const evaluatedDate = assessment?.evaluatedAt ?? assessment?.evaluated_at ?? assessment?.lastEvaluated ?? assessment?.updated_at ?? assessment?.updatedAt;

  const formatDate = (date) => {
    if (!date) return "Not yet evaluated";
    const d = typeof date === "string" ? new Date(date) : new Date(date);
    if (isNaN(d.getTime())) return "Not yet evaluated";
    return d.toLocaleDateString("en-US", { 
      year: "numeric", 
      month: "short", 
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getFindingTitle = (finding) => finding.title ?? finding.finding ?? finding.issue ?? "Finding";

  const getFindingDetail = (finding) =>
    finding.detail ?? finding.description ?? finding.summary ?? finding.rationale ?? finding.impact ?? "";

  const getFindingSeverity = (finding) => (finding.severity ?? finding.level ?? "Low").toString();

  const getFindingBadgeVariant = (severity) => {
    switch (severity?.toLowerCase()) {
      case "high":
        return "missing_evidence";
      case "medium":
        return "partial";
      default:
        return "compliant";
    }
  };

  if (loading) return <p className="text-sm text-[var(--color-muted)]">Loading control detail...</p>;
  if (!assessment)
    return (
      <EmptyState
        title="Control not found"
        description="This control does not exist in the current assessment dataset."
        action={
          <Link href="/app/assessments">
            <Button>Back to Assessments</Button>
          </Link>
        }
      />
    );

  const statusColor = getStatusColor(assessment.status);

  return (
    <div className="space-y-6 text-slate-100">
      {/* Header */}
      <PageHeader
        title={assessment.title}
        description={`${assessment.controlId || "Control"} • ISO/IEC 27001:2022 • ${assessment.category} Controls`}
        backAction={<BackButton href="/app/assessments" />}
        action={
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleReevaluate} disabled={isReevaluating}>
              {isReevaluating ? "Re-evaluating..." : "Re-evaluate"}
            </Button>
          </div>
        }
      />

      {/* Message Alert */}
      {message && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
          {message}
        </div>
      )}

      {/* Status Banner */}
      <div className={`rounded-2xl border ${statusColor.border} ${statusColor.bg} p-6 backdrop-blur-xl`}>
        <div className="flex items-start justify-between">
          <div>
            <h3 className={`text-sm font-semibold uppercase tracking-wide ${statusColor.text}`}>Compliance Status</h3>
            <div className="mt-2 flex items-center gap-3">
              <Badge variant={assessment.status} />
              <p className={`text-lg font-bold ${statusColor.text}`}>
                {assessment.status?.replace(/_/g, " ").toUpperCase()}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Confidence Score</p>
            <p className="mt-1 text-3xl font-bold text-white">{assessment.confidence}%</p>
          </div>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Risk Level</p>
                <p className="mt-2 text-lg font-bold text-white">{assessment.risk}</p>
              </div>
              {assessment.risk === "High" && <AlertTriangle className="size-5 text-red-500" />}
              {assessment.risk === "Medium" && <AlertCircle className="size-5 text-yellow-500" />}
              {assessment.risk === "Low" && <CheckCircle2 className="size-5 text-green-500" />}
            </div>
          </CardContent>
        </Card>


        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Confidence Level</p>
                <p className="mt-2 text-lg font-bold text-white">{assessment.confidence}%</p>
              </div>
              <Target className="size-5 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Assessment Details */}
        <div className="space-y-6 lg:col-span-2">
          {/* AI Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="size-5" />
                AI Assessment Summary
              </CardTitle>
              <CardDescription>Automated compliance analysis by Auditrax</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="leading-7 text-slate-300">{assessment.aiSummary}</p>
            </CardContent>
          </Card>

          {/* Findings */}
          {findings.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="size-5" />
                  Findings & Issues
                </CardTitle>
                <CardDescription>{findings.length} issues identified</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {findings.map((finding, index) => {
                  const severity = getFindingSeverity(finding);
                  const evidence = finding.evidence ?? finding.evidence_used ?? finding.supportingEvidence ?? "";
                  const recommendation = finding.recommendation ?? finding.remediation ?? finding.action ?? "";
                  const impact = finding.impact ?? finding.riskImpact ?? "";
                  const references = Array.isArray(finding.references) ? finding.references.filter(Boolean) : [];
                  const controls = Array.isArray(finding.controls) ? finding.controls.filter(Boolean) : [];

                  return (
                    <div
                      key={index}
                      className="space-y-3 rounded-xl border border-white/10 bg-white/5 p-4 shadow-[0_12px_30px_rgba(0,0,0,0.16)] backdrop-blur-xl"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          {getSeverityIcon(severity)}
                          <div>
                            <p className="font-semibold text-white">{getFindingTitle(finding)}</p>
                            {getFindingDetail(finding) ? (
                              <p className="mt-1 text-sm leading-6 text-slate-300">{getFindingDetail(finding)}</p>
                            ) : null}
                          </div>
                        </div>
                        <Badge variant={getFindingBadgeVariant(severity)}>{severity}</Badge>
                      </div>
                      {(evidence || recommendation || impact || references.length > 0 || controls.length > 0) && (
                        <div className="grid gap-3 rounded-lg border border-white/10 bg-slate-950/40 p-3 text-xs text-slate-300 sm:grid-cols-2">
                          {evidence ? (
                            <div>
                              <p className="font-semibold uppercase tracking-wide text-slate-400">Evidence Quote</p>
                              <p className="mt-1 leading-5 text-slate-200">{evidence}</p>
                            </div>
                          ) : null}
                          {recommendation ? (
                            <div>
                              <p className="font-semibold uppercase tracking-wide text-slate-400">Recommendation</p>
                              <p className="mt-1 leading-5 text-slate-200">{recommendation}</p>
                            </div>
                          ) : null}
                          {impact ? (
                            <div>
                              <p className="font-semibold uppercase tracking-wide text-slate-400">Impact</p>
                              <p className="mt-1 leading-5 text-slate-200">{impact}</p>
                            </div>
                          ) : null}
                          {references.length > 0 ? (
                            <div>
                              <p className="font-semibold uppercase tracking-wide text-slate-400">References</p>
                              <p className="mt-1 leading-5 text-slate-200">{references.join(", ")}</p>
                            </div>
                          ) : null}
                          {controls.length > 0 ? (
                            <div>
                              <p className="font-semibold uppercase tracking-wide text-slate-400">Controls</p>
                              <p className="mt-1 leading-5 text-slate-200">{controls.join(", ")}</p>
                            </div>
                          ) : null}
                        </div>
                      )}
                      {finding.remediation && finding.remediation !== recommendation && (
                        <div className="rounded-lg border border-cyan-400/20 bg-cyan-500/10 p-3 text-xs text-cyan-100">
                          <p className="font-semibold uppercase tracking-wide text-cyan-200">Remediation</p>
                          <p className="mt-1 leading-5 text-cyan-50">{finding.remediation}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          {evidenceUsed.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="size-5" />
                  Supporting Evidence
                </CardTitle>
                <CardDescription>Quoted evidence and why it matters</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {evidenceUsed.map((item, index) => {
                  const quote = item.quote ?? item.excerpt ?? item.text ?? item.snippet ?? "";
                  const relevance = item.relevance ?? item.reason ?? item.note ?? "";
                  const source = item.source ?? item.documentName ?? item.fileName ?? "Assessment run";

                  return (
                    <div key={index} className="space-y-2 rounded-xl border border-white/10 bg-white/5 p-4 shadow-[0_10px_24px_rgba(0,0,0,0.12)]">
                      {quote ? (
                        <blockquote className="border-l-4 border-cyan-400/60 pl-3 text-sm leading-6 text-slate-100">
                          {quote}
                        </blockquote>
                      ) : null}
                      <div className="flex flex-wrap gap-3 text-xs text-slate-300">
                        <span className="font-semibold uppercase tracking-wide text-slate-400">Source</span>
                        <span>{source}</span>
                      </div>
                      {relevance ? (
                        <p className="text-sm text-slate-200">
                          <span className="font-semibold text-white">Relevance:</span> {relevance}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          {/* Recommendations */}
          {suggestions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="size-5" />
                  Recommended Next Steps
                </CardTitle>
                <CardDescription>Actions to improve compliance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {suggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className="flex gap-3 rounded-xl border border-cyan-400/15 bg-cyan-500/10 p-3"
                  >
                    <div className="mt-0.5 flex-shrink-0">
                      <CheckCircle2 className="size-4 text-cyan-200" />
                    </div>
                    <p className="text-sm leading-6 text-slate-100">{suggestion}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column - Missing Evidence & Last Evaluated */}
        <div className="space-y-6">
          {/* Last Evaluated */}
          <Card className="border-emerald-400/20 bg-emerald-500/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="size-5 text-emerald-400" />
                Last Evaluated
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-2xl font-bold text-white">{formatDate(evaluatedDate)}</p>
                <p className="text-xs text-slate-400 uppercase tracking-wide">Assessment Date & Time</p>
              </div>
            </CardContent>
          </Card>

          {/* Missing Evidence */}
          {missingEvidence.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="size-5 text-red-500" />
                  Missing Evidence
                </CardTitle>
                <CardDescription>Items needed for full compliance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {missingEvidence.map((item, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-rose-400/20 bg-rose-500/10 p-3 text-sm leading-6 text-rose-50"
                  >
                    {item}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex gap-3 justify-between">
        <Link href="/app/assessments">
          <Button variant="secondary">Back to Assessments</Button>
        </Link>
        <Link href="/app/contact">
          <Button variant="secondary">Contact Support</Button>
        </Link>
      </div>
    </div>
  );
}



