import React, { createElement, type ReactNode } from "react";

import { cn } from "@/lib/cn";

type Tone = "blue" | "green" | "amber" | "red" | "neutral";

export type PageStatsMetric = {
  label: string;
  value: string | number;
  variant?: Tone;
  icon?: ReactNode | React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
};

export type PageStatsContextItem = {
  label: string;
  value: string;
};

export type PageStatsCardProps = {
  metrics: PageStatsMetric[];
  contextItems?: PageStatsContextItem[];
  className?: string;
};

const toneStyles: Record<Tone, string> = {
  blue: "bg-[rgba(37,99,235,0.14)] text-[#2563EB] border-[rgba(37,99,235,0.2)]",
  green: "bg-[rgba(34,197,94,0.14)] text-[#15803D] border-[rgba(34,197,94,0.2)]",
  amber: "bg-[rgba(245,158,11,0.14)] text-[#B45309] border-[rgba(245,158,11,0.2)]",
  red: "bg-[rgba(239,68,68,0.14)] text-[#DC2626] border-[rgba(239,68,68,0.2)]",
  neutral: "bg-[rgba(100,116,139,0.12)] text-[#475569] border-[rgba(148,163,184,0.25)]",
};

function metricGridClass(count: number) {
  if (count <= 2) return "sm:grid-cols-2";
  if (count <= 4) return "sm:grid-cols-2 xl:grid-cols-4";
  return "sm:grid-cols-3";
}

export function PageStatsCard({ metrics, contextItems = [], className }: PageStatsCardProps) {
  function renderMetricIcon(icon: PageStatsMetric["icon"]) {
    if (!icon) return null;
    if (React.isValidElement(icon)) return icon;

    const Icon = icon as React.ElementType;
    return createElement(Icon, { className: "size-4", "aria-hidden": true });
  }

  return (
    <section
      className={cn(
        "app-stats-card mb-5 rounded-[22px] border border-[rgba(148,163,184,0.28)] bg-[rgba(255,255,255,0.84)] p-5 shadow-[0_18px_42px_rgba(15,23,42,0.08),-8px_0_28px_rgba(15,23,42,0.025),8px_0_28px_rgba(15,23,42,0.025),inset_0_1px_0_rgba(255,255,255,0.78)] backdrop-blur-[20px] md:px-6 md:py-5",
        className
      )}
    >
      <div className={cn("grid gap-4", contextItems.length ? "xl:grid-cols-[1fr_auto]" : "")}>
        <div className={cn("grid grid-cols-1 gap-3", metricGridClass(metrics.length))}>
          {metrics.map((metric) => {
            const tone = metric.variant ?? "blue";
            return (
              <article
                key={metric.label}
                className="app-stats-metric rounded-[16px] border border-[rgba(148,163,184,0.22)] bg-[rgba(248,250,252,0.72)] px-4 py-3.5"
              >
                <div className="flex items-center gap-2">
                  {metric.icon ? (
                    <span className={cn("grid size-7 place-items-center rounded-full border text-xs", toneStyles[tone])}>
                      {renderMetricIcon(metric.icon)}
                    </span>
                  ) : null}
                  <p className="app-theme-muted text-xs font-semibold text-[#64748B]">{metric.label}</p>
                </div>
                <p className="app-theme-heading mt-2 text-[28px] font-[750] leading-none tracking-[-0.03em] text-[#0F172A]">
                  {metric.value}
                </p>
              </article>
            );
          })}
        </div>

        {contextItems.length ? (
          <aside className="app-stats-context rounded-[16px] border border-[rgba(148,163,184,0.2)] bg-[rgba(248,250,252,0.7)] px-4 py-3.5 xl:min-w-[240px] xl:border-l-[3px] xl:border-l-[rgba(148,163,184,0.26)]">
            <div className="space-y-3">
              {contextItems.map((item) => (
                <div key={item.label}>
                  <p className="app-theme-muted text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                    {item.label}
                  </p>
                  <p className="app-theme-heading mt-1 text-sm font-semibold text-[#0F172A]">{item.value}</p>
                </div>
              ))}
            </div>
          </aside>
        ) : null}
      </div>
    </section>
  );
}
