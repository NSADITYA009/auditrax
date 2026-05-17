import type { ReactNode } from "react";
import React from "react";

import { cn } from "@/lib/cn";

type Tone = "blue" | "green" | "amber" | "red" | "neutral";

type SummaryBadge = {
  label: string;
  variant: Tone;
};

type SummaryMetric = {
  label: string;
  value: string | number;
  variant?: Tone;
  tone?: Tone;
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
};

type SummaryContextItem = {
  label: string;
  value: string;
  className?: string;
};

export type PageSummaryCardProps = {
  icon: ReactNode;
  title: string;
  subtitle: string;
  badge?: SummaryBadge | string;
  metrics: SummaryMetric[];
  contextItems?: SummaryContextItem[];
  className?: string;
  rightSlot?: ReactNode;
  rightTitle?: string;
  rightItems?: SummaryContextItem[];
  badgeTone?: Tone;
};

const badgeToneStyles: Record<Tone, string> = {
  blue: "border-[rgba(147,197,253,0.28)] bg-[rgba(37,99,235,0.24)] text-blue-100",
  green: "border-[rgba(74,222,128,0.24)] bg-[rgba(21,128,61,0.22)] text-emerald-100",
  amber: "border-[rgba(251,191,36,0.24)] bg-[rgba(217,119,6,0.24)] text-amber-100",
  red: "border-[rgba(248,113,113,0.24)] bg-[rgba(220,38,38,0.24)] text-red-100",
  neutral: "border-white/20 bg-white/10 text-[#CBD5E1]",
};

const metricAccentStyles: Record<Tone, string> = {
  blue: "bg-blue-300",
  green: "bg-emerald-300",
  amber: "bg-amber-300",
  red: "bg-red-300",
  neutral: "bg-slate-300",
};

function metricGridClass(metricCount: number) {
  if (metricCount <= 2) return "sm:grid-cols-2";
  if (metricCount <= 4) return "sm:grid-cols-2 lg:grid-cols-4";
  return "sm:grid-cols-3";
}

function normalizeBadge(badge?: SummaryBadge | string, badgeTone?: Tone): SummaryBadge | null {
  if (!badge) return null;
  if (typeof badge === "string") return { label: badge, variant: badgeTone ?? "blue" };
  return badge;
}

function renderIcon(icon: any) {
  if (!icon) return null;
  if (React.isValidElement(icon)) return icon;
  if (typeof icon === "function" || (typeof icon === "object" && icon !== null && "$$typeof" in icon)) {
    const IconComponent = icon as React.ElementType;
    return <IconComponent className="size-8" aria-hidden={true} />;
  }
  return <span>{icon}</span>;
}

export function PageSummaryCard({
  icon,
  title,
  subtitle,
  badge,
  badgeTone = "blue",
  metrics = [],
  contextItems,
  className,
  rightSlot,
  rightTitle = "Status",
  rightItems = [],
}: PageSummaryCardProps) {
  const resolvedBadge = normalizeBadge(badge, badgeTone);
  const resolvedContextItems = contextItems?.length ? contextItems : rightItems;

  return (
    <section
      className={cn(
        "mb-5 rounded-[24px] border border-[rgba(147,197,253,0.24)] bg-[linear-gradient(135deg,#06111F,#0B1B35)] p-5 text-white shadow-[0_18px_42px_rgba(15,23,42,0.18),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-[24px]",
        className
      )}
    >
      <div className="grid gap-4 xl:grid-cols-[1.1fr_2fr_1fr]">
        <div className="flex items-center gap-4 rounded-[18px] border border-white/12 bg-white/[0.06] px-4 py-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-[18px] border border-white/12 bg-[rgba(37,99,235,0.25)] text-blue-100">
            {renderIcon(icon)}
          </span>

          <div className="min-w-0">
            <h2 className="text-3xl font-semibold tracking-[-0.04em] text-white md:text-4xl">{title}</h2>
            <p className="mt-1 text-sm text-[#CBD5E1]">{subtitle}</p>
            {resolvedBadge ? (
              <span
                className={cn(
                  "mt-3 inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold",
                  badgeToneStyles[resolvedBadge.variant]
                )}
              >
                {resolvedBadge.label}
              </span>
            ) : null}
          </div>
        </div>

        <div className="rounded-[18px] border border-white/12 bg-white/[0.04] p-2">
          <div className={cn("grid grid-cols-2 gap-2", metricGridClass(metrics.length))}>
            {metrics.map((metric) => {
              const tone = metric.variant ?? metric.tone ?? "blue";
              const MetricIcon = metric.icon;
              return (
                <article key={metric.label} className="rounded-[14px] border border-white/12 bg-white/[0.04] px-3 py-3">
                  <div className="flex items-center gap-2">
                    <span className={cn("size-2 rounded-full", metricAccentStyles[tone])} />
                    <p className="text-xs font-semibold text-[#CBD5E1]">{metric.label}</p>
                    {MetricIcon ? <MetricIcon className="ml-auto size-3.5 text-[#94A3B8]" aria-hidden={true} /> : null}
                  </div>
                  <p className="mt-2 text-3xl font-semibold leading-none tracking-[-0.04em] text-white">{metric.value}</p>
                </article>
              );
            })}
          </div>
        </div>

        <div className="rounded-[18px] border border-white/12 bg-white/[0.04] px-4 py-4">
          {rightSlot ? (
            rightSlot
          ) : (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#CBD5E1]">{rightTitle}</p>
              <div className="mt-3 space-y-3">
                {resolvedContextItems.map((item) => (
                  <div key={item.label}>
                    <p className="text-xs text-[#94A3B8]">{item.label}</p>
                    <p className={cn("mt-1 text-sm font-semibold text-white", item.className)}>{item.value}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
