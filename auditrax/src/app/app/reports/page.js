"use client";

import {
  AlertTriangle,
  ArrowUpRight,
  Clock3,
  FileChartColumn,
  FileText,
  Gauge,
  Link2,
  ListChecks,
  RefreshCw,
  ShieldCheck,
  ShieldX,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageActionBar } from "@/components/layout/PageActionBar";
import { PageStatsCard } from "@/components/layout/PageStatsCard";
import { PageTitleCard } from "@/components/layout/PageTitleCard";
import { generateReport, getReportData } from "@/lib/services";

const roadmapPhases = [
  {
    title: "Phase 1: Immediate Risk Reduction",
    priority: "Critical",
    tone: "red",
    points: [
      "Enable MFA for administrator accounts.",
      "Upload MFA evidence.",
      "Review privileged access.",
    ],
  },
  {
    title: "Phase 2: Evidence Completion",
    priority: "Medium",
    tone: "amber",
    points: [
      "Upload incident response documentation.",
      "Add backup testing records.",
      "Link supplier management documents.",
    ],
  },
  {
    title: "Phase 3: Re-evaluation",
    priority: "Final",
    tone: "blue",
    points: [
      "Re-run AI assessment.",
      "Review remaining partial controls.",
      "Export updated compliance report.",
    ],
  },
];

const nextStepRows = [
  {
    title: "Upload missing MFA evidence",
    description: "Improve access control confidence.",
    badge: "High priority",
    tone: "red",
    actionLabel: "Upload Evidence",
    href: "/app/evidence-hub?control=information-security-policies",
    icon: Upload,
  },
  {
    title: "Review access control policy",
    description: "Confirm admin account enforcement.",
    badge: "Medium priority",
    tone: "amber",
    actionLabel: "View Control",
    href: "/app/assessments/information-security-policies",
    icon: ShieldCheck,
  },
  {
    title: "Connect Google Drive",
    description: "Increase evidence coverage.",
    badge: "Recommended",
    tone: "blue",
    actionLabel: "Connect",
    href: "/app/evidence-hub",
    icon: Link2,
  },
  {
    title: "Re-evaluate partial controls",
    description: "Refresh AI status after upload.",
    badge: "After upload",
    tone: "blue",
    actionLabel: "Re-evaluate",
    href: "/app/assessments",
    icon: RefreshCw,
  },
];

function toneBadgeClass(tone) {
  if (tone === "red") return "border-[rgba(248,113,113,0.35)] bg-[rgba(254,226,226,0.75)] text-[#DC2626]";
  if (tone === "amber") return "border-[rgba(245,158,11,0.35)] bg-[rgba(254,243,199,0.82)] text-[#B45309]";
  if (tone === "green") return "border-[rgba(74,222,128,0.35)] bg-[rgba(220,252,231,0.82)] text-[#15803D]";
  return "border-[rgba(59,130,246,0.28)] bg-[rgba(219,234,254,0.82)] text-[#1D4ED8]";
}

function ComplianceDonut({
  compliant,
  partial,
  missing,
  nonCompliant,
  overallCompliance,
}) {
  const total = Math.max(compliant + partial + missing + nonCompliant, 1);
  const compliantDeg = (compliant / total) * 360;
  const partialDeg = (partial / total) * 360;
  const missingDeg = (missing / total) * 360;
  const nonCompliantDeg = (nonCompliant / total) * 360;

  const first = compliantDeg;
  const second = compliantDeg + partialDeg;
  const third = compliantDeg + partialDeg + missingDeg;
  const fourth = compliantDeg + partialDeg + missingDeg + nonCompliantDeg;

  const gradient = `conic-gradient(#22c55e 0deg ${first}deg, #f59e0b ${first}deg ${second}deg, #f43f5e ${second}deg ${third}deg, #cbd5e1 ${third}deg ${fourth}deg)`;

  return (
    <div className="flex flex-col items-center">
      <div className="relative grid h-32 w-32 place-items-center rounded-full border border-[rgba(148,163,184,0.26)] bg-white/80 p-2" style={{ background: gradient }}>
        <div className="grid h-[82px] w-[82px] place-items-center rounded-full border border-[rgba(148,163,184,0.24)] bg-white/95">
          <div className="text-center">
            <p className="text-2xl font-bold tracking-[-0.03em] text-[#0F172A]">{overallCompliance}%</p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">Coverage</p>
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-[#64748B]">
        <LegendDot tone="green" label="Compliant" />
        <LegendDot tone="amber" label="Partial" />
        <LegendDot tone="red" label="Missing" />
        <LegendDot tone="neutral" label="Non-compliant" />
      </div>
    </div>
  );
}

function LegendDot({ tone, label }) {
  const toneClass =
    tone === "green"
      ? "bg-emerald-500"
      : tone === "amber"
        ? "bg-amber-500"
        : tone === "red"
          ? "bg-rose-500"
          : "bg-slate-400";

  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`size-2 rounded-full ${toneClass}`} />
      {label}
    </span>
  );
}

export default function ReportsPage() {
  const [report, setReport] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getReportData().then(setReport);
  }, []);

  async function handleGenerate() {
    setIsGenerating(true);
    const next = await generateReport();
    setReport(next);
    setMessage(`Compliance report v${next.version} generated.`);
    setIsGenerating(false);
  }

  function exportReport(type) {
    setMessage(`${type} export prepared for download.`);
  }

  const assessments = report?.assessments ?? [];
  const evidence = report?.evidenceItems ?? [];

  const computed = useMemo(() => {
    const totalControls = assessments.length || 5;
    const compliant = assessments.filter((item) => item.status === "compliant").length || 2;
    const partial = assessments.filter((item) => item.status === "partial").length || 2;
    const nonCompliant = assessments.filter((item) => item.status === "non_compliant").length;
    const missing = assessments.filter(
      (item) => item.status === "missing_evidence" || item.status === "missing"
    ).length || 1;
    const overallCompliance = Math.round((compliant / Math.max(totalControls, 1)) * 100);
    const highRiskGaps = assessments.filter((item) => item.risk === "High").length || 1;

    return {
      totalControls,
      compliant,
      partial,
      nonCompliant,
      missing,
      overallCompliance,
      highRiskGaps,
    };
  }, [assessments]);

  const linkedFiles = evidence.filter((item) => item.linkedControlIds.length).length;
  const unlinkedFiles = evidence.filter((item) => !item.linkedControlIds.length).length;

  const controlBreakdown = useMemo(() => {
    const rows = ["Organisational", "People", "Physical", "Technological"].map((category) => ({
      category,
      count: assessments.filter((item) => item.category === category).length,
    }));
    const maxCount = Math.max(...rows.map((row) => row.count), 1);
    return { rows, maxCount };
  }, [assessments]);

  const reportSummaryMetrics = [
    { label: "Overall compliance", value: `${computed.overallCompliance}%`, icon: Gauge, variant: "blue" },
    { label: "Tracked controls", value: computed.totalControls, icon: ShieldCheck, variant: "blue" },
    { label: "Evidence coverage", value: "80%", icon: FileText, variant: "green" },
    { label: "High-risk gaps", value: computed.highRiskGaps, icon: AlertTriangle, variant: "red" },
    { label: "Report status", value: "Draft", icon: ShieldX, variant: "amber" },
  ];

  const keyFindings = assessments
    .filter((item) => item.status !== "compliant")
    .map((item) => ({
      id: item.id,
      href: `/app/assessments/${item.controlId}`,
      title: item.fullTitle,
      issue: item.findings[0]?.detail ?? "Evidence mapping requires review.",
      risk: item.risk || "Medium",
      isHighRisk: item.risk === "High" || item.status === "missing_evidence",
    }));

  return (
    <div>
      <PageTitleCard
        backHref="/app/dashboard"
        icon={<FileChartColumn className="size-7" aria-hidden="true" />}
        title="Compliance Report"
        subtitle="Full AI-generated summary, findings, roadmap, and recommended next steps."
      />

      <PageStatsCard
        metrics={reportSummaryMetrics}
        contextItems={[
          { label: "Last generated", value: report?.generatedAt ?? "Draft" },
          { label: "Export options", value: "PDF / CSV" },
        ]}
      />

      <PageActionBar
        leftActions={
          <>
            <Button onClick={handleGenerate} disabled={isGenerating}>
              {isGenerating ? "Generating..." : "Generate Report"}
            </Button>
            <Button variant="secondary" onClick={() => exportReport("PDF")}>
              Export PDF
            </Button>
            <Button variant="secondary" onClick={() => exportReport("CSV")}>
              Export CSV
            </Button>
          </>
        }
      />

      {message ? (
        <p className="mb-4 rounded-[var(--radius-sm)] border border-[rgba(37,99,235,0.22)] bg-white/64 px-4 py-3 text-sm text-[var(--color-accent)] shadow-sm backdrop-blur-xl">
          {message}
        </p>
      ) : null}

      <section className="grid gap-4 xl:grid-cols-[1fr_0.95fr]">
        <Card>
          <CardHeader>
            <CardTitle>Executive Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="inline-flex rounded-full border border-[rgba(59,130,246,0.28)] bg-[rgba(219,234,254,0.82)] px-2.5 py-1 text-xs font-semibold text-[#1D4ED8]">
              Moderate readiness
            </span>
            <p className="mt-3 text-sm leading-6 text-[var(--color-muted)]">
              Audit Sandbox is moderately ready for ISO/IEC 27001:2022. Two tracked controls are compliant, two are partial, and one high-risk evidence gap remains for cloud services. The immediate priority is closing missing evidence, then re-running the AI assessment before exporting the final report.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Compliance Score Summary</CardTitle>
            <CardDescription>Current control readiness snapshot.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-[150px_1fr]">
            <ComplianceDonut
              compliant={computed.compliant}
              partial={computed.partial}
              missing={computed.missing}
              nonCompliant={computed.nonCompliant}
              overallCompliance={computed.overallCompliance}
            />

            <div className="grid grid-cols-2 gap-2">
              {[
                ["Overall compliance", `${computed.overallCompliance}%`],
                ["Total controls", `${computed.totalControls} tracked`],
                ["Compliant", String(computed.compliant)],
                ["Partial", String(computed.partial)],
                ["Non-compliant", String(computed.nonCompliant)],
                ["Missing evidence", String(computed.missing)],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-[14px] border border-[rgba(148,163,184,0.22)] bg-[rgba(248,250,252,0.75)] px-3 py-2"
                >
                  <p className="text-[11px] text-[var(--color-muted)]">{label}</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#0F172A]">{value}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Key Findings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {keyFindings.map((finding) => (
              <Link
                key={finding.id}
                href={finding.href}
                className={`block rounded-[16px] border p-3 transition hover:bg-white/84 ${finding.isHighRisk ? "border-l-4 border-l-[rgba(244,63,94,0.55)] border-[rgba(248,113,113,0.25)]" : "border-l-4 border-l-[rgba(245,158,11,0.55)] border-[rgba(245,158,11,0.22)]"}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F172A]">{finding.title}</p>
                    <p className="mt-1 truncate text-xs text-[var(--color-muted)]">{finding.issue}</p>
                  </div>
                  <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${toneBadgeClass(finding.isHighRisk ? "red" : "amber")}`}>
                    {finding.risk} risk
                  </span>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Evidence Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            <SummaryRow
              href="/app/evidence-hub"
              icon={FileText}
              label="Total uploaded files"
              value={String(evidence.length)}
            />
            <SummaryRow
              href="/app/evidence-hub"
              icon={Link2}
              label="Linked files"
              value={String(linkedFiles)}
            />
            <SummaryRow
              href="/app/evidence-hub"
              icon={AlertTriangle}
              label="Unlinked files"
              value={String(unlinkedFiles)}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Control Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {controlBreakdown.rows.map((item) => {
              const width = Math.round((item.count / controlBreakdown.maxCount) * 100);
              return (
                <Link
                  key={item.category}
                  href="/app/assessments"
                  className="block rounded-[14px] border border-[rgba(148,163,184,0.22)] bg-[rgba(248,250,252,0.78)] px-3 py-2.5 transition hover:bg-white/84"
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#334155]">{item.category}</span>
                    <span className="text-[var(--color-muted)]">{item.count} tracked MVP controls</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[rgba(203,213,225,0.7)]">
                    <div className="h-full rounded-full bg-[rgba(37,99,235,0.62)]" style={{ width: `${width}%` }} />
                  </div>
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recommended Roadmap</CardTitle>
            <CardDescription>Suggested improvement path based on current compliance gaps.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative space-y-3">
              <div className="absolute bottom-4 left-[15px] top-4 w-px bg-[rgba(59,130,246,0.35)]" />
              {roadmapPhases.map((phase, index) => (
                <div key={phase.title} className="relative pl-11">
                  <span className="absolute left-0 top-2.5 grid h-8 w-8 place-items-center rounded-full border border-[rgba(59,130,246,0.35)] bg-[rgba(219,234,254,0.9)] text-sm font-semibold text-[#1D4ED8]">
                    {index + 1}
                  </span>
                  <div className="rounded-[16px] border border-[rgba(148,163,184,0.22)] bg-[rgba(248,250,252,0.78)] px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#0F172A]">{phase.title}</p>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${toneBadgeClass(phase.tone)}`}>
                        {phase.priority}
                      </span>
                    </div>
                    <ul className="mt-2 space-y-1 text-xs text-[var(--color-muted)]">
                      {phase.points.map((point) => (
                        <li key={point} className="flex gap-1.5">
                          <span className="mt-[7px] inline-block size-1 rounded-full bg-[rgba(71,85,105,0.7)]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recommended Next Steps</CardTitle>
            <CardDescription>Prioritised actions to improve compliance readiness.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {nextStepRows.map((step) => {
              const StepIcon = step.icon;
              return (
                <div
                  key={step.title}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[rgba(148,163,184,0.22)] bg-[rgba(248,250,252,0.78)] px-4 py-3"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-full ${step.tone === "red" ? "bg-[rgba(254,226,226,0.9)] text-[#DC2626]" : step.tone === "amber" ? "bg-[rgba(254,243,199,0.9)] text-[#B45309]" : "bg-[rgba(219,234,254,0.9)] text-[#1D4ED8]"}`}>
                      <StepIcon className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F172A]">{step.title}</p>
                      <p className="text-xs text-[var(--color-muted)]">{step.description}</p>
                    </div>
                  </div>

                  <div className="ml-auto flex items-center gap-2">
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${toneBadgeClass(step.tone)}`}>
                      {step.badge}
                    </span>
                    <Link href={step.href}>
                      <Button size="sm" variant="secondary" className="h-8 px-3 text-xs">
                        {step.actionLabel}
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </section>

      <Link href="/app/contact">
        <Button className="mt-6" variant="secondary">
          Contact Support
          <ArrowUpRight className="size-4" />
        </Button>
      </Link>
    </div>
  );
}

function SummaryRow({ href, icon: Icon, label, value }) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between gap-3 rounded-[14px] border border-[rgba(148,163,184,0.22)] bg-[rgba(248,250,252,0.78)] px-3 py-2.5 transition hover:bg-white/84"
    >
      <div className="flex items-center gap-2.5">
        <span className="grid size-7 place-items-center rounded-full bg-[rgba(219,234,254,0.9)] text-[#1D4ED8]">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <p className="text-sm text-[#334155]">{label}</p>
      </div>
      <span className="text-sm font-semibold text-[#0F172A]">{value}</span>
    </Link>
  );
}


