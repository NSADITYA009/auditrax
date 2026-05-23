"use client";

import { AlertTriangle, ClipboardCheck, Files, ShieldAlert, ShieldCheck, ShieldX, CirclePlay } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProgressBar } from "@/components/ui/progress";
import { PageActionBar } from "@/components/layout/PageActionBar";
import { PageStatsCard } from "@/components/layout/PageStatsCard";
import { PageTitleCard } from "@/components/layout/PageTitleCard";
import { TableShell } from "@/components/ui/table-shell";
import {
  cancelAuditCycle,
  getAuditJobStatus,
  getDashboardOverview,
  getAssessmentCategories,
  listAssessments,
  startAuditCycle,
} from "@/lib/services";

export default function AssessmentsPage() {
  const [assessments, setAssessments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [overview, setOverview] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    category: "all",
    status: "all",
    confidence: "all",
    risk: "all",
    itemsPerPage: "10",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [isReevaluatingAll, setIsReevaluatingAll] = useState(false);
  const [message, setMessage] = useState("");
  const [standard, setStandard] = useState("ISO/IEC 27001:2022");
  const [auditJob, setAuditJob] = useState(null);

  // Map ISO 27001 clause prefixes to categories
  const clauseToCategory = {
    "4": "Organization",
    "5": "People",
    "6": "Physical",
    "7": "Technological",
    "8": "Technological",
  };

  useEffect(() => {
    let isActive = true;

    async function load() {
      const [categoryResult, assessmentResult, dashboardOverview] = await Promise.all([
        getAssessmentCategories(),
        listAssessments(),
        getDashboardOverview(),
      ]);

      if (!isActive) return;
      
      // Enhance assessment data with control ID in title and better category mapping
      const enhancedAssessments = assessmentResult.map((item) => {
        const clause = item.controlId?.split('.')[0] || '';
        const mappedCategory = clauseToCategory[clause] || item.category || 'Other';
        return {
          ...item,
          fullTitle: `${item.controlId} - ${item.title}`,
          category: mappedCategory,
        };
      });
      
      // Derive categories from enhanced assessments
      const uniqueCategories = [...new Set(enhancedAssessments.map((item) => item.category))].sort();
      
      setCategories(uniqueCategories);
      setAssessments(enhancedAssessments);
      setOverview(dashboardOverview);
      setAuditJob(dashboardOverview.activeJob ?? null);
      setLoading(false);
    }

    load();

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (!auditJob?.jobId || auditJob.status !== "running") return undefined;

    let cancelled = false;
    let timer = null;

    async function poll() {
      try {
        const status = await getAuditJobStatus(auditJob.jobId);
        if (cancelled) return;
        
        // Ensure job object has all required fields for progress tracking
        const formattedStatus = {
          ...status,
          progress: Number(status.progress ?? 0),
          total: Number(status.total ?? 0),
          completionPercent: status.total ? Math.round((status.progress / status.total) * 100) : 0,
        };
        
        setAuditJob(formattedStatus);
        if (status.status === "completed" || status.status === "failed" || status.status === "canceled") {
          const [dashboardOverview, assessmentResult] = await Promise.all([
            getDashboardOverview(),
            listAssessments(),
          ]);
          if (cancelled) return;
          
          // Enhance assessment data with control ID in title and better category mapping
          const enhancedAssessments = assessmentResult.map((item) => {
            const clause = item.controlId?.split('.')[0] || '';
            const mappedCategory = clauseToCategory[clause] || item.category || 'Other';
            return {
              ...item,
              fullTitle: `${item.controlId} - ${item.title}`,
              category: mappedCategory,
            };
          });
          
          setOverview(dashboardOverview);
          setAuditJob(dashboardOverview.activeJob ?? null);
          setAssessments(enhancedAssessments);
          setIsReevaluatingAll(false);
          return;
        }
      } catch (error) {
        if (!cancelled) setIsReevaluatingAll(false);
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

  const summaryMetrics = useMemo(() => {
    const totalControls = assessments.length;
    const compliant = assessments.filter((item) => item.status === "compliant").length;
    const partial = assessments.filter((item) => item.status === "partial").length;
    const nonCompliant = assessments.filter((item) => item.status === "non_compliant").length;
    const missing = assessments.filter((item) => item.status === "insufficient_evidence").length;
    const highRisk = assessments.filter((item) => item.risk === "High").length;

    return [
      { label: "Compliant", value: compliant, variant: "green", icon: ShieldCheck },
      { label: "Partial", value: partial, variant: "amber", icon: AlertTriangle },
      { label: "Insufficient Evidence", value: missing, variant: "red", icon: ShieldX },
      { label: "High-risk", value: overview?.latestAssessment?.high_risk_gaps ?? highRisk, variant: "red", icon: ShieldX },
    ];
  }, [assessments, overview]);

  const averageConfidence = useMemo(() => {
    if (assessments.length === 0) return 0;
    const totalConfidence = assessments.reduce((sum, item) => sum + (item.confidence || 0), 0);
    return Math.round(totalConfidence / assessments.length);
  }, [assessments]);

  const activeJob = auditJob ?? overview?.activeJob ?? null;
  const jobInProgress = activeJob?.status === "running";

  async function cancelAudit() {
    if (!activeJob?.jobId || !jobInProgress) return;

    try {
      await cancelAuditCycle(activeJob.jobId);
      const [dashboardOverview, assessmentResult] = await Promise.all([
        getDashboardOverview(),
        listAssessments(),
      ]);
      setOverview(dashboardOverview);
      setAuditJob(dashboardOverview.activeJob ?? null);
      setAssessments(assessmentResult);
      setMessage("Audit canceled. You can start a new run now.");
    } catch (error) {
      setMessage(error.message || "Unable to cancel the audit.");
    }
  }

  const filtered = useMemo(
    () =>
      assessments.filter((item) => {
        const matchesSearch = `${item.fullTitle} ${item.category}`
          .toLowerCase()
          .includes(filters.search.toLowerCase());
        const matchesCategory =
          filters.category === "all" || item.category?.toLowerCase() === filters.category?.toLowerCase();
        const matchesStatus =
          filters.status === "all" || item.status === filters.status;
        const matchesConfidence =
          filters.confidence === "all" ||
          (filters.confidence === "high"
            ? item.confidence >= 85
            : filters.confidence === "medium"
              ? item.confidence >= 70 && item.confidence < 85
              : filters.confidence === "low"
                ? item.confidence < 70
                : true);
        const matchesRisk =
          filters.risk === "all" || item.risk === filters.risk;

        return (
          matchesSearch &&
          matchesCategory &&
          matchesStatus &&
          matchesConfidence &&
          matchesRisk
        );
      }),
    [assessments, filters]
  );

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filtered]);

  const paginatedData = useMemo(() => {
    const itemsPerPage = parseInt(filters.itemsPerPage) || 10;
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return {
      items: filtered.slice(startIndex, endIndex),
      totalItems: filtered.length,
      totalPages: Math.ceil(filtered.length / itemsPerPage),
      currentPage,
      itemsPerPage,
    };
  }, [filtered, currentPage, filters.itemsPerPage]);

  async function handleReevaluate(assessmentId) {
    const updated = await reEvaluateAssessment(assessmentId);
    setAssessments((current) =>
      current.map((item) => (item.id === assessmentId ? updated : item))
    );
    setMessage("Control re-evaluated and confidence refreshed.");
  }

  async function handleReevaluateAll() {
    if (jobInProgress) return;

    setIsReevaluatingAll(true);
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
        setIsReevaluatingAll(true);
        return;
      }
      setIsReevaluatingAll(false);
      setMessage(error.message || "Unable to start audit.");
    }
  }

  function setFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }));
  }

  return (
    <div>
      <PageTitleCard
        backHref="/app/dashboard"
        icon={<ClipboardCheck className="size-7" aria-hidden="true" />}
        title="Assessments"
        subtitle="Assessment overview, control status, linked evidence, and AI evaluation results."
        rightSlot={
          <div className="w-full lg:w-auto">
            <label className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]">Standard</label>
            <select
              value={standard}
              onChange={(event) => setStandard(event.target.value)}
              className="h-10 min-w-52 rounded-[var(--radius-sm)] border border-[rgba(186,215,247,0.2)] bg-[rgba(255,255,255,0.08)] px-3 text-sm text-white shadow-sm backdrop-blur-xl"
            >
              <option>ISO/IEC 27001:2022</option>
              <option disabled className="text-gray-400">
                SOC 2
              </option>
              <option disabled className="text-gray-400">
                GDPR
              </option>
            </select>
          </div>
        }
      />

      {jobInProgress ? <AuditProgressBanner job={activeJob} /> : null}
      {!loading && (
        <PageActionBar
          leftActions={
            <>
              <Button onClick={handleReevaluateAll} disabled={isReevaluatingAll || jobInProgress}>
                <CirclePlay className="size-4" aria-hidden="true" />
                {jobInProgress ? "Audit in Progress..." : "Start Audit"}
              </Button>
              {jobInProgress ? (
                <Button variant="secondary" onClick={cancelAudit}>
                  Cancel Audit
                </Button>
              ) : null}       
            </>
          }
        />
      )}

      <PageStatsCard
        metrics={summaryMetrics}
        contextItems={[
          { label: "Average confidence", value: `${averageConfidence}%` },
          { label: "Last evaluated", value: overview?.latestAssessment?.completed_at ? new Date(overview.latestAssessment.completed_at).toLocaleDateString() : "Today" },
        ]}
      />

      {message ? (
        <p className="mb-4 rounded-[var(--radius-sm)] border border-[rgba(37,99,235,0.22)] bg-white/64 px-4 py-3 text-sm text-[var(--color-accent)] shadow-sm backdrop-blur-xl">
          {message}
        </p>
      ) : null}

      <section className="mb-5 rounded-[var(--radius-lg)] border border-[rgba(148,163,184,0.3)] bg-[rgba(255,255,255,0.78)] p-3 shadow-[0_10px_24px_rgba(15,23,42,0.06)] backdrop-blur-[20px]">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap items-end gap-3 flex-1">
            <div className="min-w-[200px] max-w-[300px]">
              <p className="text-[10px] font-semibold text-[#CBD5E1] mb-1">Search</p>
              <Input
                value={filters.search}
                onChange={(event) => setFilter("search", event.target.value)}
                placeholder="Search controls"
              />
            </div>

            <div className="min-w-[140px]">
              <p className="text-[10px] font-semibold text-[#CBD5E1] mb-1">Category</p>
              <Select
                value={filters.category}
                onChange={(event) => setFilter("category", event.target.value)}
                options={["all", ...categories]}
              />
            </div>

            <div className="min-w-[140px]">
              <p className="text-[10px] font-semibold text-[#CBD5E1] mb-1">Status</p>
              <Select
                value={filters.status}
                onChange={(event) => setFilter("status", event.target.value)}
                options={[
                  "all",
                  "compliant",
                  "partial",,
                  "insufficient_evidence",
                ]}
              />
            </div>

            <div className="min-w-[100px]">
              <p className="text-[10px] font-semibold text-[#CBD5E1] mb-1">Confidence</p>
              <Select
                value={filters.confidence}
                onChange={(event) => setFilter("confidence", event.target.value)}
                options={["all", "high", "medium", "low"]}
              />
            </div>

            <div className="min-w-[140px]">
              <p className="text-[10px] font-semibold text-[#CBD5E1] mb-1">Risk</p>
              <Select
                value={filters.risk}
                onChange={(event) => setFilter("risk", event.target.value)}
                options={["all", "Low", "Medium", "High"]}
              />
            </div>
          </div>

          <div className="min-w-[140px] flex-shrink-0">
            <p className="text-[10px] font-semibold text-[#CBD5E1] mb-1">Items per page</p>
            <Select
              value={filters.itemsPerPage}
              onChange={(event) => setFilter("itemsPerPage", event.target.value)}
              options={["5", "10", "25", "50"]}
            />
          </div>
        </div>
      </section>

      {loading ? (
        <p className="text-sm text-[var(--color-muted)]">Loading assessments...</p>
      ) : (
        <>
        <TableShell
          columns={[
            "Status",
            "Control",
            "Category",
            "Confidence",
            "Risk",
            "Last evaluated",
            "Action",
          ]}
          rows={paginatedData.items}
          emptyTitle="No controls found for this filter."
          emptyDescription="Clear filters to see the full ISO 27001 control set."
          renderRow={(item) => (
            <tr key={item.id} className="border-b border-[var(--color-border)] last:border-b-0">
              <td className="px-4 py-3">
                <Badge variant={item.status} />
              </td>
              <td className="px-4 py-3 text-sm font-medium">{item.fullTitle}</td>
              <td className="px-4 py-3 text-sm text-[var(--color-muted)]">{item.category}</td>
              <td className="px-4 py-3 text-sm">{item.confidenceLabel}</td>
              <td className="px-4 py-3 text-sm">
                <RiskBadge risk={item.risk} />
              </td>
              <td className="px-4 py-3 text-sm text-[var(--color-muted)]">{item.lastEvaluated}</td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <Link href={`/app/assessments/${item.controlId}`}>
                    <Button size="sm">View</Button>
                  </Link>

                </div>
              </td>
            </tr>
          )}
        />

        {paginatedData.totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between rounded-[var(--radius-lg)] border border-[rgba(148,163,184,0.3)] bg-[rgba(255,255,255,0.78)] p-4 shadow-[0_10px_24px_rgba(15,23,42,0.06)] backdrop-blur-[20px]">
            <span className="text-sm text-[var(--color-muted)]">
              Showing {(paginatedData.currentPage - 1) * paginatedData.itemsPerPage + 1} to {Math.min(paginatedData.currentPage * paginatedData.itemsPerPage, paginatedData.totalItems)} of {paginatedData.totalItems}
            </span>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={paginatedData.currentPage === 1}
              >
                Previous
              </Button>
              <div className="flex items-center gap-2">
                {Array.from({ length: paginatedData.totalPages }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    size="sm"
                    variant={paginatedData.currentPage === page ? "primary" : "secondary"}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </Button>
                ))}
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(paginatedData.totalPages, prev + 1))}
                disabled={paginatedData.currentPage === paginatedData.totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
        </>
      )}
    </div>
  );
}

function RiskBadge({ risk }) {
  const riskConfig = {
    Low: { bg: "bg-[rgba(21,128,61,0.12)]", text: "text-[var(--color-success)]", border: "border-[rgba(21,128,61,0.2)]", icon: "↓" },
    Medium: { bg: "bg-[rgba(217,119,6,0.15)]", text: "text-[#d97706]", border: "border-[rgba(217,119,6,0.2)]", icon: "→" },
    High: { bg: "bg-[rgba(220,38,38,0.15)]", text: "text-[var(--color-danger)]", border: "border-[rgba(220,38,38,0.2)]", icon: "↑" },
  };
  
  const config = riskConfig[risk] || riskConfig.Medium;
  
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${config.bg} ${config.text} ${config.border} backdrop-blur-xl`}>
      <span aria-hidden="true">{config.icon}</span>
      <span>{risk}</span>
    </span>
  );
}

function AuditProgressBanner({ job }) {
  const progress = Math.max(0, Math.min(100, Number(job?.completionPercent ?? (job?.total ? (job.progress / job.total) * 100 : 0)) || 0));
  
  // Rotating messages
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
  
  // Cycle through messages based on progress
  const [messageIndex, setMessageIndex] = useState(0);
  
  useEffect(() => {
    const timer = window.setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 2000);
    
    return () => window.clearInterval(timer);
  }, [messages.length]);
  const currentMessage = messages[messageIndex];
  
  return (
    <section className="mb-5 rounded-[var(--radius-lg)] border border-[rgba(37,99,235,0.18)] bg-[rgba(255,255,255,0.72)] p-4 shadow-[0_10px_24px_rgba(15,23,42,0.06)] backdrop-blur-[20px]">
      <div className="mb-3 flex items-center justify-between gap-3">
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
      <p className="mt-2 text-xs text-[var(--color-muted)]">{Math.round(progress)}% complete</p>
    </section>
  );
}

function Select({ options, ...props }) {
  return (
    <select
      {...props}
      className="h-10 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white/62 px-3 text-sm capitalize shadow-sm backdrop-blur-xl focus:border-[var(--color-accent)] focus:bg-white/82 focus:outline-none"
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option.replaceAll("_", " ")}
        </option>
      ))}
    </select>
  );
}

