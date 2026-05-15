"use client";

import Link from "next/link";
import { ArrowRight, BarChart3, FileCheck2, ShieldCheck, TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { isAuthenticated } from "@/lib/session-state";

const previewRows = [
  ["Overall compliance", "40%", BarChart3],
  ["Evidence coverage", "80%", FileCheck2],
  ["Tracked controls", "5", ShieldCheck],
  ["High-risk gaps", "1", TriangleAlert],
];

export function ProductPreview() {
  const [isAuthed, setIsAuthed] = useState(false);

  useEffect(() => {
    setIsAuthed(isAuthenticated());
  }, []);

  const dashboardHref = isAuthed
    ? "/app/dashboard"
    : "/login?next=/app/dashboard&reason=dashboard";

  return (
    <section className="bg-white py-24">
      <div className="hero-container grid gap-10 lg:grid-cols-[0.58fr_1.42fr] lg:items-center">
        <div>
          <h2 className="text-3xl font-semibold tracking-[-0.045em] text-[#0f172a] md:text-5xl">
            A clear view of your compliance posture
          </h2>
          <p className="mt-5 text-base leading-8 text-[#64748b]">
            Track readiness, evidence coverage, risks, and report progress from one workspace.
          </p>

          <Link href={dashboardHref}>
            <Button variant="secondary" className="mt-8 h-12 rounded-[12px] px-6 text-[var(--color-accent)]">
              Explore Dashboard
              <ArrowRight className="size-4" />
            </Button>
          </Link>
        </div>

        <div className="overflow-hidden rounded-[24px] border border-[rgba(148,163,184,0.26)] bg-white shadow-[0_28px_70px_rgba(15,23,42,0.14)]">
          <div className="grid min-h-[370px] grid-cols-[116px_1fr]">
            <aside className="bg-[#06111f] p-4 text-white">
              <p className="text-sm font-semibold">Auditrax</p>
              <div className="mt-7 grid gap-2 text-[11px] text-[#CBD5E1]">
                {[
                  "Dashboard",
                  "Assessments",
                  "Evidence Hub",
                  "Standards",
                  "Reports",
                ].map((item, index) => (
                  <span
                    key={item}
                    className={`rounded-lg px-2.5 py-1.5 ${
                      index === 0 ? "bg-[#2563eb] text-white" : ""
                    }`}
                  >
                    {item}
                  </span>
                ))}
              </div>
            </aside>

            <div className="bg-[linear-gradient(180deg,#f9fbff_0%,#f4f7fd_100%)] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-base font-semibold text-[#0f172a]">Dashboard</p>
                  <p className="text-xs text-[#64748b]">Q2 2026 ISO review</p>
                </div>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2 py-1 text-[11px] font-semibold text-emerald-700">
                  In progress
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {previewRows.map(([label, value, Icon]) => (
                  <article
                    key={label}
                    className="rounded-xl border border-[rgba(148,163,184,0.26)] bg-white/88 px-3 py-3"
                  >
                    <div className="flex items-center gap-2 text-xs text-[#64748b]">
                      <Icon className="size-3.5 text-[#2563eb]" />
                      {label}
                    </div>
                    <p className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[#0f172a]">
                      {value}
                    </p>
                  </article>
                ))}
              </div>

              <div className="mt-4 rounded-xl border border-[rgba(148,163,184,0.26)] bg-white/88 px-3 py-3">
                <p className="text-xs font-semibold text-[#64748b]">Recent activity</p>
                <div className="mt-2 space-y-2 text-xs text-[#64748b]">
                  <p>- AI mapped 3 new evidence files to A.5.1</p>
                  <p>- Cloud evidence gap still open for A.5.23</p>
                  <p>- Report draft generated today at 10:24 AM</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
