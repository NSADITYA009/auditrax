"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { BackButton } from "@/components/ui/back-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { getAssessmentByControlId, listEvidenceForControl, reEvaluateAssessment } from "@/lib/services";

export default function ControlDetailPage() {
  const params = useParams();
  const rawControlId = params?.controlId;
  const controlId = Array.isArray(rawControlId) ? rawControlId[0] : rawControlId;
  const [assessment, setAssessment] = useState(null);
  const [evidenceItems, setEvidenceItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isReevaluating, setIsReevaluating] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let isActive = true;

    async function load() {
      setLoading(true);
      setMessage("");
      const [assessmentResult, evidenceResult] = await Promise.all([
        getAssessmentByControlId(controlId),
        listEvidenceForControl(controlId),
      ]);

      if (!isActive) return;
      setAssessment(assessmentResult);
      setEvidenceItems(evidenceResult);
      setLoading(false);
    }

    if (controlId) {
      load();
    } else {
      const resetTimer = window.setTimeout(() => {
        if (!isActive) return;
        setAssessment(null);
        setEvidenceItems([]);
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

  if (loading) return <p className="text-sm text-[var(--color-muted)]">Loading control detail...</p>;
  if (!assessment) return <EmptyState title="Control not found" description="This control does not exist in the current assessment dataset." action={<Link href="/app/assessments"><Button>Back to Assessments</Button></Link>} />;

  return (
    <div>
      <PageHeader title={assessment.title} description={`ISO/IEC 27001:2022 - ${assessment.category} Controls`} backAction={<BackButton href="/app/assessments" />} action={<div className="flex flex-wrap gap-2"><Button onClick={handleReevaluate} disabled={isReevaluating}>{isReevaluating ? "Re-evaluating..." : "Re-evaluate"}</Button><Link href={`/app/evidence-hub?control=${controlId}`}><Button variant="secondary">Upload Evidence</Button></Link><Button variant="secondary">Export Report</Button></div>} />
      {message ? <p className="mb-4 rounded-[var(--radius-sm)] border border-[rgba(37,99,235,0.22)] bg-white/64 px-4 py-3 text-sm text-[var(--color-accent)] shadow-sm backdrop-blur-xl">{message}</p> : null}
      <section className="mb-6 grid gap-3 md:grid-cols-3 xl:grid-cols-6">{[["Status", <Badge key="status" variant={assessment.status} />], ["Confidence", `${assessment.confidence}%`], ["Risk level", assessment.risk], ["Evidence used", `${evidenceItems.length} files`], ["Last evaluated", assessment.lastEvaluated], ["Owner", assessment.owner]].map(([label, value]) => <Card key={label}><CardContent className="py-4"><p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-muted)]">{label}</p><div className="mt-2 text-sm font-semibold">{value}</div></CardContent></Card>)}</section>
      <section className="grid gap-4 xl:grid-cols-[1fr_0.9fr]"><div className="space-y-4"><Card><CardHeader><CardTitle>AI Summary</CardTitle><CardDescription>Plain-language explanation of the assessment decision.</CardDescription></CardHeader><CardContent><p className="text-sm leading-6 text-[var(--color-muted)]">{assessment.aiSummary}</p></CardContent></Card><Card><CardHeader><CardTitle>Findings</CardTitle><CardDescription>Specific issues detected by Auditrax.</CardDescription></CardHeader><CardContent className="space-y-3">{assessment.findings.map((finding) => <div key={finding.title} className="rounded-[var(--radius-md)] border border-[var(--color-border)] p-4"><div className="flex items-center justify-between gap-3"><p className="text-sm font-semibold">{finding.title}</p><Badge variant={finding.severity === "High" ? "missing_evidence" : finding.severity === "Medium" ? "partial" : "compliant"}>{finding.severity}</Badge></div><p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">{finding.detail}</p><p className="mt-2 text-xs text-[var(--color-muted)]">Linked evidence: {finding.evidence}</p></div>)}</CardContent></Card><Card><CardHeader><CardTitle>Recommended Next Steps</CardTitle></CardHeader><CardContent className="space-y-2">{assessment.suggestions.map((suggestion) => <p key={suggestion} className="glass-panel-soft rounded-2xl px-4 py-3 text-sm text-[var(--color-muted)]">{suggestion}</p>)}</CardContent></Card></div><div className="space-y-4"><Card><CardHeader><CardTitle>Evidence Used</CardTitle><CardDescription>Files used by AI for this control.</CardDescription></CardHeader><CardContent className="space-y-3">{evidenceItems.length ? evidenceItems.map((item) => <div key={item.id} className="rounded-[var(--radius-md)] border border-[var(--color-border)] p-4"><p className="text-sm font-semibold">{item.name}</p><p className="mt-1 text-xs text-[var(--color-muted)]">Source: {item.source}</p><p className="mt-1 text-xs text-[var(--color-muted)]">Matched section: {item.matchedSection}</p><p className="mt-1 text-xs text-[var(--color-muted)]">Confidence: {item.confidence}%</p><Link href={`/app/evidence-hub/${item.id}`}><Button className="mt-3" size="sm" variant="secondary">Open Evidence</Button></Link></div>) : <EmptyState title="No evidence linked" description="Upload evidence to improve this control's confidence." />}</CardContent></Card><Card><CardHeader><CardTitle>Missing Evidence</CardTitle></CardHeader><CardContent className="space-y-2">{assessment.missingEvidence.map((item) => <p key={item} className="rounded-2xl border border-[rgba(220,38,38,0.18)] bg-white/64 px-4 py-3 text-sm text-[var(--color-danger)] shadow-sm backdrop-blur-xl">{item}</p>)}</CardContent></Card><Card><CardHeader><CardTitle>Audit Trail</CardTitle></CardHeader><CardContent className="space-y-2">{assessment.auditTrail.map((item) => <p key={item} className="rounded-2xl border border-[var(--color-border)] px-4 py-3 text-sm text-[var(--color-muted)]">{item}</p>)}</CardContent></Card></div></section>
      <Link href="/app/contact"><Button className="mt-6" variant="secondary">Contact Us</Button></Link>
    </div>
  );
}



