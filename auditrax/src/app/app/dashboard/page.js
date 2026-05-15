"use client";

import Link from "next/link";
import {
  Building2,
  ChartNoAxesColumn,
  CheckCircle2,
  ChevronRight,
  CirclePlay,
  ClipboardCheck,
  CloudUpload,
  FileChartColumn,
  FileSearch,
  Headphones,
  Link2,
  UploadCloud,
} from "lucide-react";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageActionBar } from "@/components/layout/PageActionBar";
import { PageStatsCard } from "@/components/layout/PageStatsCard";
import { PageTitleCard } from "@/components/layout/PageTitleCard";
import { getDashboardOverview, runAuditCycle } from "@/lib/services";

const statusRows = [
  { label: "Compliant", key: "compliant", color: "#2fa866", variant: "compliant" },
  { label: "Partial", key: "partial", color: "#f59e2e", variant: "partial" },
  { label: "Missing Evidence", key: "missing", color: "#e25563", variant: "missing_evidence" },
  { label: "Non-compliant", key: "nonCompliant", color: "#cbd5e1", variant: "insufficient" },
];

const workflowSteps = [
  { title: "Review Assessments", text: "Check control status and identify gaps", href: "/app/assessments", icon: FileSearch },
  { title: "Inspect Control Details", text: "Review AI confidence, findings, evidence, and suggestions", href: "/app/assessments", icon: ClipboardCheck },
  { title: "Upload or Connect Evidence", text: "Upload files manually or connect Google Drive", href: "/app/evidence-hub", icon: CloudUpload },
  { title: "Generate Full Report", text: "Create the compliance summary, findings, and roadmap", href: "/app/reports", icon: FileChartColumn },
];

export default function DashboardPage() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRunningAudit, setIsRunningAudit] = useState(false);

  useEffect(() => {
    getDashboardOverview().then((result) => {
      setOverview(result);
      setLoading(false);
    });
  }, []);

  async function runAudit() {
    setIsRunningAudit(true);
    const refreshed = await runAuditCycle();
    setOverview(refreshed);
    setIsRunningAudit(false);
  }

  if (loading || !overview) return <DashboardSkeleton />;

  return (
    <div className="dashboard-page overview-page overview-layout flex w-full flex-col gap-6">
      <PageTitleCard
        backHref="/app/dashboard"
        icon={<Building2 className="size-7" aria-hidden="true" />}
        title="Overview"
        subtitle="Overview of your organisation's ISO 27001 compliance readiness, evidence coverage, and audit progress."
      />

      <OrganisationOverview organisation={overview.organisation} />
      <PageActionBar
        className="rounded-[20px] border-[rgba(191,219,254,0.56)] bg-[linear-gradient(135deg,rgba(255,255,255,0.92),rgba(239,246,255,0.76))]"
        leftActions={
          <>
            <Button onClick={runAudit} disabled={isRunningAudit} className="h-11 rounded-xl px-5 shadow-[0_16px_38px_rgba(37,99,235,0.24)]">
              <CirclePlay className="size-4" aria-hidden="true" />
              {isRunningAudit ? "Running Audit..." : "Run Audit"}
            </Button>
            <Link href="/app/assessments">
              <Button variant="secondary" className="h-11 rounded-xl px-5">
                <ClipboardCheck className="size-4" aria-hidden="true" />
                Open Assessments
              </Button>
            </Link>
          </>
        }
      />
      <ComplianceOverview overview={overview} />

      <section className="grid gap-6 xl:grid-cols-[1.05fr_1fr]">
        <AuditProgress />
        <ComplianceSummary overview={overview} />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <RecentAssessments rows={overview.recentAssessments} />
        <RecentActivity rows={overview.recentActivity} />
      </section>

      <SupportCTA />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="dashboard-page overview-page overview-layout flex w-full flex-col gap-5">
      {[1, 2, 3, 4].map((item) => (
        <div key={item} className="h-36 animate-pulse rounded-[22px] border border-white/55 bg-[rgba(255,255,255,0.62)] shadow-[var(--shadow-subtle)] backdrop-blur-[18px]" />
      ))}
    </div>
  );
}

function OrganisationOverview({ organisation }) {
  const summaryMetrics = [
    { label: "Current cycle", value: organisation.currentCycle, icon: ClipboardCheck, variant: "blue" },
    { label: "Last audit", value: organisation.lastAudit, icon: FileSearch, variant: "blue" },
    { label: "Audit status", value: organisation.auditStatus, icon: CheckCircle2, variant: "green" },
    { label: "Evidence sources", value: organisation.evidenceSources, icon: CloudUpload, variant: "blue" },
  ];

  return (
    <PageStatsCard
      metrics={summaryMetrics}
      contextItems={[
        { label: "Workspace", value: organisation.name },
        { label: "Framework", value: organisation.framework },
        { label: "Readiness level", value: organisation.readinessLevel },
      ]}
    />
  );
}

function ComplianceOverview({ overview }) {
  return (
    <Card>
      <CardHeader className="px-5 pb-1 pt-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="text-xl tracking-[-0.035em]">Compliance Overview</CardTitle>
            <CardDescription className="mt-1">Live status split across controls, coverage, and evidence quality.</CardDescription>
          </div>
          <span className="rounded-full border border-[rgba(191,219,254,0.7)] bg-[rgba(239,246,255,0.82)] px-3 py-1 text-xs font-semibold text-[#1e3a8a]">
            Updated this cycle
          </span>
        </div>
      </CardHeader>
      <CardContent className="grid gap-7 px-5 pb-5 pt-4 lg:grid-cols-[260px_1fr_1.05fr] lg:items-center">
        <div className="flex justify-center lg:justify-start">
          <ComplianceRing value={overview.completion} totalControls={overview.totalControls} />
        </div>
        <div className="flex flex-col gap-4 lg:border-r lg:border-[var(--color-border)] lg:pr-8">
          {statusRows.map((row) => {
            const value = overview[row.key] ?? 0;
            const percent = Math.round((value / Math.max(overview.totalControls, 1)) * 100);
            return (
              <div key={row.label} className="grid grid-cols-[1fr_auto_auto] items-center gap-6 rounded-xl border border-[rgba(226,232,240,0.74)] bg-[rgba(248,250,252,0.62)] px-3 py-2.5 text-sm">
                <div className="flex items-center gap-3 font-semibold text-[#07111f]">
                  <span className="size-3 rounded-full" style={{ background: row.color }} />
                  {row.label}
                </div>
                <span className="font-semibold text-[#07111f]">{value} / {overview.totalControls}</span>
                <span className="min-w-12 text-right font-semibold text-[var(--color-muted)]">({percent}%)</span>
              </div>
            );
          })}
        </div>
        <div className="rounded-[22px] border border-[rgba(191,219,254,0.55)] bg-[linear-gradient(160deg,rgba(239,246,255,0.78),rgba(219,234,254,0.58))] p-5 shadow-sm backdrop-blur-[12px]">
          <p className="text-base font-semibold tracking-[-0.02em] text-[#07111f]">Key Insights</p>
          <div className="mt-5 flex flex-col gap-4">
            <Insight icon={ChartNoAxesColumn} text={`Evidence coverage is ${overview.evidenceCoverage}% across tracked controls`} />
            <Insight icon={Link2} text={`${overview.highRiskGaps} high-risk gap requires immediate attention`} />
            <Insight icon={CheckCircle2} text={`AI confidence floor is ${overview.aiConfidenceFloor}% for this assessment cycle`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ComplianceRing({ value, totalControls }) {
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className="relative grid size-52 place-items-center rounded-full p-1.5 shadow-[0_18px_38px_rgba(37,99,235,0.14)]" style={{ background: `conic-gradient(var(--color-accent) ${safeValue * 3.6}deg, rgba(226,232,240,0.78) 0deg)` }}>
      <div className="grid size-40 place-items-center rounded-full bg-[linear-gradient(160deg,rgba(255,255,255,0.96),rgba(248,250,252,0.86))] text-center shadow-inner backdrop-blur-sm">
        <div>
          <p className="text-5xl font-semibold tracking-[-0.06em] text-[#07111f]">{safeValue}%</p>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#334155]">Overall Compliance</p>
          <p className="mt-1 text-[11px] leading-4 text-[var(--color-muted)]">Based on {totalControls} tracked controls</p>
        </div>
      </div>
    </div>
  );
}

function Insight({ icon: Icon, text }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[rgba(191,219,254,0.55)] bg-[rgba(255,255,255,0.62)] px-3 py-2 text-sm font-semibold text-[#07111f]">
      <span className="grid size-7 place-items-center rounded-full bg-[rgba(37,99,235,0.1)] text-[var(--color-accent)]">
        <Icon className="size-3.5" aria-hidden="true" />
      </span>
      {text}
    </div>
  );
}

function AuditProgress() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl tracking-[-0.035em]">Audit Progress</CardTitle>
        <CardDescription>Follow this recommended workflow to complete your assessment faster with fewer blind spots.</CardDescription>
      </CardHeader>
      <CardContent className="px-5 pb-5 pt-3">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {workflowSteps.map((step, index) => (
            <WorkflowStep key={step.title} step={step} index={index} />
          ))}
        </div>
        <Link href="/app/assessments" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-accent)] hover:opacity-85">
          View full workflow
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </CardContent>
    </Card>
  );
}

function WorkflowStep({ step, index }) {
  const Icon = step.icon;
  return (
    <Link href={step.href} className="group relative flex min-h-[174px] flex-col rounded-2xl border border-[rgba(226,232,240,0.85)] bg-[rgba(255,255,255,0.68)] p-4 shadow-[0_10px_24px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 hover:border-[rgba(147,197,253,0.82)] hover:bg-[rgba(255,255,255,0.82)]">
      <span className="absolute right-3 top-3 grid size-6 place-items-center rounded-full bg-[rgba(37,99,235,0.84)] text-[11px] font-bold text-white shadow-sm">{index + 1}</span>
      <span className="grid size-12 place-items-center rounded-xl border border-[rgba(203,213,225,0.8)] bg-[rgba(255,255,255,0.76)] text-[var(--color-muted)] backdrop-blur-[12px] transition group-hover:border-[rgba(37,99,235,0.4)] group-hover:text-[var(--color-accent)]">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="mt-4 text-sm font-semibold tracking-[-0.01em] text-[#07111f]">{step.title}</span>
      <span className="mt-2 text-xs leading-5 text-[var(--color-muted)]">{step.text}</span>
    </Link>
  );
}

function ComplianceSummary({ overview }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl tracking-[-0.035em]">Compliance Summary</CardTitle>
        <CardDescription>Current ISO 27001 readiness overview based on tracked controls and available evidence.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5 px-5 pb-5 pt-2 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div className="grid gap-3 rounded-xl border border-[rgba(226,232,240,0.76)] bg-[rgba(248,250,252,0.58)] p-4 text-sm">
          {[
            ["Tracked controls", overview.totalControls],
            ["Overall compliance", `${overview.completion}%`],
            ["Evidence coverage", `${overview.evidenceCoverage}%`],
            ["AI confidence floor", `${overview.aiConfidenceFloor}%`],
            ["High-risk gaps", overview.highRiskGaps],
            ["Current cycle", "Q2 2026 ISO review"],
          ].map(([label, value]) => (
            <div key={label} className="grid grid-cols-[1fr_auto] gap-4">
              <p className="font-semibold text-[var(--color-muted)]">{label}</p>
              <p className="font-semibold text-[#07111f]">{value}</p>
            </div>
          ))}
        </div>
        <div className="grid gap-4 rounded-xl border border-[rgba(226,232,240,0.76)] bg-[rgba(248,250,252,0.58)] p-4 sm:grid-cols-[150px_1fr] sm:items-center">
          <DonutBreakdown overview={overview} />
          <div className="flex flex-col gap-3">
            {statusRows.map((row) => {
              const value = overview[row.key] ?? 0;
              const percent = Math.round((value / Math.max(overview.totalControls, 1)) * 100);
              return (
                <div key={row.label} className="grid grid-cols-[1fr_auto] items-center gap-4 text-sm">
                  <div className="flex items-center gap-3 font-semibold text-[#07111f]">
                    <span className="size-3 rounded-full" style={{ background: row.color }} />
                    {row.label}
                  </div>
                  <span className="font-semibold text-[var(--color-muted)]">{value} ({percent}%)</span>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function DonutBreakdown({ overview }) {
  const total = Math.max(overview.totalControls, 1);
  const compliant = (overview.compliant / total) * 100;
  const partial = (overview.partial / total) * 100;
  const missing = (overview.missing / total) * 100;
  return (
    <div
      className="mx-auto grid size-36 place-items-center rounded-full"
      style={{
        background: `conic-gradient(#2fa866 0 ${compliant}%, #f59e2e ${compliant}% ${compliant + partial}%, #e25563 ${compliant + partial}% ${compliant + partial + missing}%, #cbd5e1 ${compliant + partial + missing}% 100%)`,
      }}
    >
      <div className="size-20 rounded-full bg-[rgba(255,255,255,0.92)] shadow-inner" />
    </div>
  );
}

function RecentAssessments({ rows }) {
  return (
    <Card>
      <CardHeader className="pb-0">
        <CardTitle className="text-xl tracking-[-0.035em]">Recent Assessments</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto rounded-2xl border border-[rgba(226,232,240,0.78)] bg-[rgba(255,255,255,0.62)]">
          <table className="min-w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[rgba(241,245,249,0.85)] backdrop-blur-xl">
                {["Control", "Status", "Evidence", "Confidence", "Last Evaluated", "Action"].map((column) => (
                  <th key={column} className="px-3 py-3 pr-5 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-muted)] first:rounded-l-xl last:rounded-r-xl">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.id} className="border-b border-[rgba(226,232,240,0.72)] transition hover:bg-[rgba(248,250,252,0.86)] last:border-b-0">
                  <td className="max-w-80 px-3 py-3 pr-5 text-sm font-semibold text-[#07111f]">{item.fullTitle}</td>
                  <td className="py-3 pr-5"><Badge variant={item.status} showIcon={false} /></td>
                  <td className="py-3 pr-5 text-sm font-semibold text-[#07111f]">{item.evidenceCount} {item.evidenceCount === 1 ? "file" : "files"}</td>
                  <td className="py-3 pr-5 text-sm font-semibold text-[#07111f]">{item.confidenceLabel}</td>
                  <td className="py-3 pr-5 text-sm font-semibold text-[var(--color-muted)]">{item.lastEvaluated}</td>
                  <td className="py-3">
                    <Link href={`/app/assessments/${item.controlId}`}>
                      <Button size="sm" variant="secondary" className="h-8 rounded-lg px-4">View</Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Link href="/app/assessments" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-accent)] hover:opacity-85">
          View all assessments
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </CardContent>
    </Card>
  );
}

function RecentActivity({ rows }) {
  const icons = [ChartNoAxesColumn, UploadCloud, CheckCircle2, Link2];
  return (
    <Card>
      <CardHeader className="pb-1">
        <CardTitle className="text-xl tracking-[-0.035em]">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {rows.slice(0, 4).map((item, index) => {
          const Icon = icons[index % icons.length];
          return (
            <div key={`${item.title}-${item.time}`} className="grid grid-cols-[auto_1fr_auto] items-start gap-4 rounded-xl border border-[rgba(226,232,240,0.76)] bg-[rgba(248,250,252,0.6)] p-3">
              <span className="grid size-10 place-items-center rounded-full bg-[rgba(37,99,235,0.08)] text-[var(--color-accent)]">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#07111f]">{item.title}</p>
                <p className="mt-1 text-xs leading-5 text-[var(--color-muted)]">{item.detail}</p>
              </div>
              <p className="whitespace-nowrap text-xs font-semibold text-[var(--color-muted)]">{item.time}</p>
            </div>
          );
        })}
        <Link href="/app/reports" className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-accent)] hover:opacity-85">
          View all activity
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </CardContent>
    </Card>
  );
}

function SupportCTA() {
  return (
    <Card className="border-[rgba(191,219,254,0.74)] bg-[linear-gradient(145deg,rgba(255,255,255,0.88),rgba(239,246,255,0.66))]">
      <CardContent className="grid gap-4 px-6 py-5 md:grid-cols-[auto_1fr_auto] md:items-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-[rgba(37,99,235,0.12)] text-[var(--color-accent)]">
          <Headphones className="size-8" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.035em] text-[#07111f]">Need help interpreting your results?</h2>
          <p className="mt-2 text-sm font-medium leading-6 text-[var(--color-muted)]">
            Our team can help you configure evidence sources, review audit results, or choose the right subscription plan.
          </p>
        </div>
        <Link href="/app/contact">
          <Button className="h-12 rounded-xl px-6 shadow-[0_14px_32px_rgba(37,99,235,0.22)]">Contact Us</Button>
        </Link>
      </CardContent>
    </Card>
  );
}
