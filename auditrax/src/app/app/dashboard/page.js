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
import { ProgressBar } from "@/components/ui/progress";
import { cancelAuditCycle, getAuditJobStatus, getDashboardOverview, startAuditCycle } from "@/lib/services";

const statusRows = [
  { label: "Compliant", key: "compliant", color: "#2fa866", variant: "compliant" },
  { label: "Partial", key: "partial", color: "#f59e2e", variant: "partial" },
  { label: "Insufficient Evidence", key: "missing", color: "#e25563", variant: "missing_evidence" },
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
  const [auditJob, setAuditJob] = useState(null);

  useEffect(() => {
    let isActive = true;

    getDashboardOverview().then((result) => {
      if (!isActive) return;
      setOverview(result);
      setAuditJob(result.activeJob ?? null);
      setIsRunningAudit(result.activeJob?.status === "running");
      setLoading(false);
    });

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (!auditJob?.jobId || auditJob.status !== "running") return undefined;

    let timer = null;
    let cancelled = false;

    async function poll() {
      try {
        const status = await getAuditJobStatus(auditJob.jobId);
        if (cancelled) return;
        setAuditJob(status);
        setIsRunningAudit(status.status === "running");
        if (status.status === "completed" || status.status === "failed" || status.status === "canceled") {
          const refreshed = await getDashboardOverview();
          if (!cancelled) {
            setOverview(refreshed);
            setAuditJob(refreshed.activeJob ?? null);
            setIsRunningAudit(false);
          }
          return;
        }
      } catch (error) {
        if (!cancelled) setIsRunningAudit(false);
        return;
      }

      timer = window.setTimeout(poll, 2500);
    }

    timer = window.setTimeout(poll, 750);

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [auditJob?.jobId, auditJob?.status]);

  async function runAudit() {
    if (isRunningAudit) return;

    setIsRunningAudit(true);
    try {
      const result = await startAuditCycle();
      setAuditJob({
        jobId: result.jobId,
        status: "running",
        progress: 0,
        total: 0,
        completionPercent: 0,
      });
    } catch (error) {
      if (error.status === 409 && error.activeJob) {
        setAuditJob(error.activeJob);
        setIsRunningAudit(true);
        return;
      }
      setIsRunningAudit(false);
    }
  }

  if (loading || !overview) return <DashboardSkeleton />;

  const currentJob = auditJob ?? overview.activeJob ?? null;
  const jobInProgress = currentJob?.status === "running";

  async function cancelAudit() {
    if (!currentJob?.jobId || !jobInProgress) return;

    try {
      await cancelAuditCycle(currentJob.jobId);
      const refreshed = await getDashboardOverview();
      setOverview(refreshed);
      setAuditJob(refreshed.activeJob ?? null);
      setIsRunningAudit(false);
    } catch (error) {
      setIsRunningAudit(true);
    }
  }

  return (
    <div className="dashboard-page overview-page overview-layout flex w-full flex-col gap-3">
      <PageTitleCard
        backHref="/app/dashboard"
        icon={<Building2 className="size-7" aria-hidden="true" />}
        title="Dashboard"
        subtitle="Overview of your organisation's ISO 27001 compliance readiness, evidence coverage, and audit progress."
      />

      <PageActionBar
        leftActions={
          <>
            <Button onClick={runAudit} disabled={isRunningAudit} className="h-11 rounded-xl px-5 shadow-[0_16px_38px_rgba(37,99,235,0.24)]">
              <CirclePlay className="size-4" aria-hidden="true" />
              {isRunningAudit ? "Audit Running..." : "Start Audit"}
            </Button>
            {jobInProgress ? (
              <Button variant="secondary" onClick={cancelAudit} className="h-11 rounded-xl px-5">
                Cancel Audit
              </Button>
            ) : null}
            <Link href="/app/assessments">
              <Button variant="secondary" className="h-11 rounded-xl px-5">
                <ClipboardCheck className="size-4" aria-hidden="true" />
                Open Assessments
              </Button>
            </Link>
          </>
        }
      />
      {jobInProgress ? (
        <AuditProgressBanner job={currentJob} />
      ) : null}
      <ComplianceOverview overview={overview} />

      <section className="grid gap-5 xl:grid-cols-[1.05fr_1fr]">
        <AuditProgress />
        <ComplianceSummary overview={overview} />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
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

function AuditProgressBanner({ job }) {
  const progress = Math.max(0, Math.min(100, Number(job?.completionPercent ?? (job?.total ? (job.progress / job.total) * 100 : 0)) || 0));
  const messages = [
    "Analyzing security policies...",
    "Scanning for compliance evidence...",
    "Evaluating control implementation...",
    "Processing organizational procedures...",
    "Checking evidence documentation...",
    "Verifying control status...",
    "Comparing standards requirements...",
    "Assessing risk factors...",
    "Reviewing control maturity...",
  ];
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    setMessageIndex(0);

    const timer = window.setInterval(() => {
      setMessageIndex((current) => (current + 1) % messages.length);
    }, 2000);

    return () => window.clearInterval(timer);
  }, [job?.jobId]);

  const currentMessage = messages[messageIndex];
  
  return (
    <Card className="border-[rgba(37,99,235,0.18)] bg-[rgba(255,255,255,0.72)]">
      <CardContent className="space-y-3 px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1">
            <p className="text-sm font-semibold text-[#07111f]">Audit in progress</p>
            <p className="text-xs text-[var(--color-muted)] mt-1">
              {Number(job?.progress ?? 0)} of {Number(job?.total ?? 0)} controls assessed
            </p>
            {job?.currentControl && (
              <p className="text-xs text-[var(--color-accent)] font-medium mt-1.5">
                📋 {job.currentControl}
              </p>
            )}
            <p className="text-xs text-[var(--color-muted)] mt-1 italic">{currentMessage}</p>
          </div>
          <Badge variant="active">{job?.status === "running" ? "Running" : job?.status === "canceled" ? "Canceled" : "Active"}</Badge>
        </div>
        <ProgressBar value={progress} />
        <p className="text-xs text-[var(--color-muted)]">{Math.round(progress)}% complete</p>
      </CardContent>
    </Card>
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
      <CardHeader className="px-5 pt-5">
        <CardTitle className="text-xl tracking-[-0.035em]">Compliance Overview</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-7 px-5 pb-5 pt-3 lg:grid-cols-[260px_1fr_1.1fr] lg:items-center">
        <div className="flex justify-center lg:justify-start">
          <ComplianceRing value={overview.completion} totalControls={overview.totalControls} />
        </div>
        <div className="flex flex-col gap-4 lg:border-r lg:border-[var(--color-border)] lg:pr-8">
          {statusRows.map((row) => {
            const value = overview[row.key] ?? 0;
            const percent = Math.round((value / Math.max(overview.totalControls, 1)) * 100);
            return (
              <div key={row.label} className="grid grid-cols-[1fr_auto_auto] items-center gap-8 text-sm">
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
        <div className="rounded-[22px] border border-[rgba(191,219,254,0.55)] bg-[rgba(239,246,255,0.58)] p-5 shadow-sm backdrop-blur-[12px]">
          <p className="text-base font-semibold text-[#07111f]">Key Insights</p>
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
    <div className="relative grid size-48 place-items-center rounded-full" style={{ background: `conic-gradient(var(--color-accent) ${safeValue * 3.6}deg, rgba(226,232,240,0.78) 0deg)` }}>
      <div className="grid size-36 place-items-center rounded-full bg-[rgba(255,255,255,0.86)] text-center shadow-inner backdrop-blur-sm">
        <div>
          <p className="text-5xl font-semibold tracking-[-0.06em] text-[#07111f]">{safeValue}%</p>
          <p className="mt-2 text-xs font-semibold text-[#07111f]">Overall Compliance</p>
          <p className="mt-1 text-[11px] leading-4 text-[var(--color-muted)]">Based on {totalControls} tracked controls</p>
        </div>
      </div>
    </div>
  );
}

function Insight({ icon: Icon, text }) {
  return (
    <div className="flex items-center gap-3 text-sm font-semibold text-[#07111f]">
      <span className="grid size-6 place-items-center rounded-full bg-[rgba(37,99,235,0.1)] text-[var(--color-accent)]">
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
        <CardDescription>Follow the recommended audit workflow to complete your assessment.</CardDescription>
      </CardHeader>
      <CardContent className="px-5 pb-5 pt-3">
        <div className="relative grid gap-6 md:grid-cols-4">
          <div className="absolute left-[10%] right-[10%] top-[42px] hidden h-px bg-[var(--color-border)] md:block" />
          {workflowSteps.map((step, index) => (
            <WorkflowStep key={step.title} step={step} index={index} />
          ))}
        </div>
        <Link href="/app/assessments" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-accent)]">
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
    <Link href={step.href} className="group relative flex flex-col items-center text-center">
      <span className="relative z-10 grid size-7 place-items-center rounded-full bg-[rgba(37,99,235,0.86)] text-xs font-semibold text-white shadow-sm">{index + 1}</span>
      <span className="relative z-10 mt-2 grid size-14 place-items-center rounded-full border border-[rgba(203,213,225,0.8)] bg-[rgba(255,255,255,0.72)] text-[var(--color-muted)] shadow-sm backdrop-blur-[12px] transition group-hover:border-[rgba(37,99,235,0.32)] group-hover:text-[var(--color-accent)]">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <span className="mt-3 text-xs font-semibold text-[#07111f]">{step.title}</span>
      <span className="mt-2 max-w-36 text-xs leading-5 text-[var(--color-muted)]">{step.text}</span>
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
        <div className="grid gap-3 text-sm">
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
        <div className="grid gap-4 sm:grid-cols-[150px_1fr] sm:items-center">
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
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[rgba(248,250,252,0.65)] backdrop-blur-xl">
                {["Control", "Status", "Evidence", "Confidence", "Last Evaluated", "Action"].map((column) => (
                  <th key={column} className="px-3 py-3 pr-5 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-muted)] first:rounded-l-xl last:rounded-r-xl">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.id} className="border-b border-[rgba(226,232,240,0.72)] last:border-b-0">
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
        <Link href="/app/assessments" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-accent)]">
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
            <div key={`${item.title}-${item.time}`} className="grid grid-cols-[auto_1fr_auto] items-start gap-4">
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
        <Link href="/app/reports" className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-accent)]">
          View all activity
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </CardContent>
    </Card>
  );
}

function SupportCTA() {
  return (
    <Card className="border-[rgba(226,232,240,0.8)] bg-[rgba(255,255,255,0.62)]">
      <CardContent className="grid gap-4 px-6 py-4 md:grid-cols-[auto_1fr_auto] md:items-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-[rgba(37,99,235,0.08)] text-[var(--color-accent)]">
          <Headphones className="size-8" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.035em] text-[#07111f]">Need help interpreting your results?</h2>
          <p className="mt-2 text-sm font-medium leading-6 text-[var(--color-muted)]">
            Our team can help you configure evidence sources, review audit results, or choose the right subscription plan.
          </p>
        </div>
        <div className="cursor-not-allowed">
          <Button
            variant="secondary"
            disabled
            className="h-12 rounded-xl px-6 opacity-50 cursor-not-allowed"
          >
            Contact Us
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
