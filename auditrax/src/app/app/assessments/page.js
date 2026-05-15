"use client";

import { AlertTriangle, ClipboardCheck, Files, ShieldAlert, ShieldCheck, ShieldX } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageActionBar } from "@/components/layout/PageActionBar";
import { PageStatsCard } from "@/components/layout/PageStatsCard";
import { PageTitleCard } from "@/components/layout/PageTitleCard";
import { TableShell } from "@/components/ui/table-shell";
import {
  getAssessmentCategories,
  listAssessments,
  reEvaluateAllAssessments,
  reEvaluateAssessment,
} from "@/lib/services";

const assessmentSummaryMetrics = [
  { label: "Total controls", value: 93, variant: "blue", icon: Files },
  { label: "Compliant", value: 65, variant: "green", icon: ShieldCheck },
  { label: "Partial", value: 18, variant: "amber", icon: AlertTriangle },
  { label: "Non-compliant", value: 10, variant: "red", icon: ShieldX },
  { label: "Missing evidence", value: 5, variant: "amber", icon: ShieldAlert },
  { label: "High-risk", value: 10, variant: "red", icon: ShieldX },
];

export default function AssessmentsPage() {
  const [assessments, setAssessments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({
    search: "",
    category: "all",
    status: "all",
    confidence: "all",
    evidence: "all",
  });
  const [loading, setLoading] = useState(true);
  const [isReevaluatingAll, setIsReevaluatingAll] = useState(false);
  const [message, setMessage] = useState("");
  const [standard, setStandard] = useState("ISO/IEC 27001:2022");

  useEffect(() => {
    async function load() {
      const [categoryResult, assessmentResult] = await Promise.all([
        getAssessmentCategories(),
        listAssessments(),
      ]);
      setCategories(categoryResult);
      setAssessments(assessmentResult);
      setLoading(false);
    }

    load();
  }, []);

  const filtered = useMemo(
    () =>
      assessments.filter((item) => {
        const matchesSearch = `${item.fullTitle} ${item.category}`
          .toLowerCase()
          .includes(filters.search.toLowerCase());
        const matchesCategory =
          filters.category === "all" || item.category === filters.category;
        const matchesStatus =
          filters.status === "all" || item.status === filters.status;
        const matchesConfidence =
          filters.confidence === "all" ||
          (filters.confidence === "high"
            ? item.confidence >= 85
            : filters.confidence === "medium"
              ? item.confidence >= 70 && item.confidence < 85
              : item.confidence < 70);
        const matchesEvidence =
          filters.evidence === "all" ||
          (filters.evidence === "linked"
            ? item.evidenceCount > 0
            : item.evidenceCount === 0);

        return (
          matchesSearch &&
          matchesCategory &&
          matchesStatus &&
          matchesConfidence &&
          matchesEvidence
        );
      }),
    [assessments, filters]
  );

  async function handleReevaluate(assessmentId) {
    const updated = await reEvaluateAssessment(assessmentId);
    setAssessments((current) =>
      current.map((item) => (item.id === assessmentId ? updated : item))
    );
    setMessage("Control re-evaluated and confidence refreshed.");
  }

  async function handleReevaluateAll() {
    setIsReevaluatingAll(true);
    const updates = await reEvaluateAllAssessments();
    setAssessments(updates);
    setIsReevaluatingAll(false);
    setMessage("All visible controls were re-evaluated.");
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
              <option>SOC 2</option>
              <option>GDPR</option>
            </select>
          </div>
        }
      />

      <PageStatsCard
        metrics={assessmentSummaryMetrics}
        contextItems={[
          { label: "Average confidence", value: "82%" },
          { label: "Evidence coverage", value: "80%" },
          { label: "Last evaluated", value: "Today" },
        ]}
      />

      <PageActionBar
        leftActions={
          <>
            <Button onClick={handleReevaluateAll} disabled={isReevaluatingAll}>
              {isReevaluatingAll ? "Re-evaluating..." : "Re-evaluate All"}
            </Button>
            <Link href="/app/evidence-hub">
              <Button variant="secondary">Import Evidence</Button>
            </Link>
            <Button variant="secondary" onClick={() => setMessage("AI suggestions generated for current filters.")}>
              AI Suggestions
            </Button>
          </>
        }
        rightActions={
          <Button variant="secondary" onClick={() => setMessage("Assessment export prepared.")}>
            Export
          </Button>
        }
      />

      {message ? (
        <p className="mb-4 rounded-[var(--radius-sm)] border border-[rgba(37,99,235,0.22)] bg-white/64 px-4 py-3 text-sm text-[var(--color-accent)] shadow-sm backdrop-blur-xl">
          {message}
        </p>
      ) : null}

      <section className="mb-5 grid gap-3 rounded-[var(--radius-lg)] border border-[rgba(148,163,184,0.3)] bg-[rgba(255,255,255,0.78)] p-4 shadow-[0_10px_24px_rgba(15,23,42,0.06)] backdrop-blur-[20px] md:grid-cols-5">
        <Input
          value={filters.search}
          onChange={(event) => setFilter("search", event.target.value)}
          placeholder="Search controls"
        />

        <Select
          value={filters.category}
          onChange={(event) => setFilter("category", event.target.value)}
          options={["all", ...categories]}
        />

        <Select
          value={filters.status}
          onChange={(event) => setFilter("status", event.target.value)}
          options={[
            "all",
            "compliant",
            "partial",
            "non_compliant",
            "missing_evidence",
            "insufficient_evidence",
          ]}
        />

        <Select
          value={filters.confidence}
          onChange={(event) => setFilter("confidence", event.target.value)}
          options={["all", "high", "medium", "low"]}
        />

        <Select
          value={filters.evidence}
          onChange={(event) => setFilter("evidence", event.target.value)}
          options={["all", "linked", "unlinked"]}
        />
      </section>

      {loading ? (
        <p className="text-sm text-[var(--color-muted)]">Loading assessments...</p>
      ) : (
        <TableShell
          columns={[
            "Status",
            "Control",
            "Category",
            "Evidence",
            "Confidence",
            "Last evaluated",
            "Risk",
            "Action",
          ]}
          rows={filtered}
          emptyTitle="No controls found for this filter."
          emptyDescription="Clear filters to see the full ISO 27001 control set."
          renderRow={(item) => (
            <tr key={item.id} className="border-b border-[var(--color-border)] last:border-b-0">
              <td className="px-4 py-3">
                <Badge variant={item.status} />
              </td>
              <td className="px-4 py-3 text-sm font-medium">{item.fullTitle}</td>
              <td className="px-4 py-3 text-sm text-[var(--color-muted)]">{item.category}</td>
              <td className="px-4 py-3 text-sm">
                {item.evidenceCount} {item.evidenceCount === 1 ? "file" : "files"}
              </td>
              <td className="px-4 py-3 text-sm">{item.confidenceLabel}</td>
              <td className="px-4 py-3 text-sm text-[var(--color-muted)]">{item.lastEvaluated}</td>
              <td className="px-4 py-3 text-sm">{item.risk}</td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <Link href={`/app/assessments/${item.controlId}`}>
                    <Button size="sm">View</Button>
                  </Link>

                  <details className="relative">
                    <summary className="grid h-9 w-9 cursor-pointer list-none place-items-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white/62 text-[var(--color-muted)] shadow-sm backdrop-blur-xl">
                      ...
                    </summary>
                    <div className="absolute right-0 z-10 mt-2 grid w-48 gap-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white/78 p-2 shadow-[var(--shadow-soft)] backdrop-blur-xl">
                      <button
                        className="rounded px-2 py-1.5 text-left text-sm hover:bg-white/62"
                        onClick={() => handleReevaluate(item.id)}
                      >
                        Re-evaluate
                      </button>
                      <Link
                        className="rounded px-2 py-1.5 text-sm hover:bg-white/62"
                        href={
                          item.evidenceIds.length
                            ? `/app/evidence-hub/${item.evidenceIds[0]}`
                            : `/app/evidence-hub?control=${item.controlId}`
                        }
                      >
                        View Evidence
                      </Link>
                      <Link
                        className="rounded px-2 py-1.5 text-sm hover:bg-white/62"
                        href={`/app/evidence-hub?control=${item.controlId}`}
                      >
                        Upload Evidence
                      </Link>
                      <button className="rounded px-2 py-1.5 text-left text-sm hover:bg-white/62">
                        Export Control Report
                      </button>
                    </div>
                  </details>
                </div>
              </td>
            </tr>
          )}
        />
      )}
    </div>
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

