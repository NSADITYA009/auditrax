import {
  ClipboardCheck,
  FileCheck2,
  Files,
  Gauge,
  Search,
  ShieldCheck,
} from "lucide-react";

const stepsByVariant = {
  assessments: [
    "Loading controls",
    "Checking evidence links",
    "Preparing confidence scores",
  ],
  evidence: [
    "Indexing evidence",
    "Reading document status",
    "Preparing library",
  ],
  detail: [
    "Opening control",
    "Collecting findings",
    "Reviewing evidence",
  ],
};

export function AssessmentLoadingState() {
  return (
    <LoadingPanel
      icon={ClipboardCheck}
      title="Loading assessments"
      description="Preparing control status, risk, and confidence signals."
      variant="assessments"
    >
      <div className="grid gap-3 md:grid-cols-4">
        {["Compliant", "Partial", "Insufficient", "High-risk"].map((label, index) => (
          <MetricSkeleton key={label} label={label} index={index} />
        ))}
      </div>
      <FilterSkeleton />
      <TableSkeleton columns={7} rows={6} />
    </LoadingPanel>
  );
}

export function EvidenceLoadingState() {
  return (
    <LoadingPanel
      icon={Files}
      title="Loading evidence library"
      description="Syncing uploaded files, processing status, and source details."
      variant="evidence"
    >
      <div className="grid gap-3 md:grid-cols-4">
        {["Total files", "Indexed", "Processing", "Failed"].map((label, index) => (
          <MetricSkeleton key={label} label={label} index={index} />
        ))}
      </div>
      <FilterSkeleton />
      <TableSkeleton columns={7} rows={5} />
    </LoadingPanel>
  );
}

export function ControlDetailLoadingState() {
  return (
    <LoadingPanel
      icon={ShieldCheck}
      title="Loading control detail"
      description="Building the assessment summary and supporting evidence view."
      variant="detail"
    >
      <div className="skeleton h-28 rounded-[22px]" />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="skeleton h-44 rounded-[22px]" />
          <div className="skeleton h-64 rounded-[22px]" />
        </div>
        <div className="space-y-4">
          <div className="skeleton h-36 rounded-[22px]" />
          <div className="skeleton h-48 rounded-[22px]" />
        </div>
      </div>
    </LoadingPanel>
  );
}

export function EvidenceDetailLoadingState() {
  return (
    <LoadingPanel
      icon={Files}
      title="Loading evidence detail"
      description="Opening document metadata, processing status, and linked controls."
      variant="evidence"
    >
      <div className="skeleton h-28 rounded-[22px]" />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="skeleton h-52 rounded-[22px]" />
          <div className="skeleton h-44 rounded-[22px]" />
        </div>
        <div className="space-y-4">
          <div className="skeleton h-40 rounded-[22px]" />
          <div className="skeleton h-36 rounded-[22px]" />
        </div>
      </div>
    </LoadingPanel>
  );
}

export function RoutePageLoading({ variant = "assessments" }) {
  const Icon = variant === "evidence" ? Files : ClipboardCheck;
  const title = variant === "evidence" ? "Loading evidence" : "Loading assessments";
  const description =
    variant === "evidence"
      ? "Preparing your evidence workspace."
      : "Preparing your assessment workspace.";

  return (
    <LoadingPanel icon={Icon} title={title} description={description} variant={variant}>
      <div className="skeleton h-28 w-full rounded-[24px]" />
      <div className="grid gap-4 md:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="skeleton h-24 rounded-[20px]" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="skeleton h-56 rounded-[22px]" />
        <div className="skeleton h-56 rounded-[22px]" />
      </div>
      <TableSkeleton columns={7} rows={4} />
    </LoadingPanel>
  );
}

function LoadingPanel({ children, description, icon: Icon, title, variant }) {
  const steps = stepsByVariant[variant] ?? stepsByVariant.assessments;

  return (
    <section
      className="relative overflow-hidden rounded-[24px] border border-[rgba(148,163,184,0.28)] bg-[rgba(255,255,255,0.76)] p-4 shadow-[0_18px_42px_rgba(15,23,42,0.08)] backdrop-blur-[22px]"
      role="status"
      aria-live="polite"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1 overflow-hidden bg-[rgba(37,99,235,0.08)]">
        <div className="h-full w-1/3 animate-[loading-scan_1.45s_ease-in-out_infinite] rounded-full bg-gradient-to-r from-transparent via-[#2563EB] to-transparent" />
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex min-w-0 items-center gap-3">
          <span className="relative grid size-12 shrink-0 place-items-center rounded-2xl border border-[rgba(37,99,235,0.2)] bg-[rgba(239,246,255,0.76)] text-[var(--color-accent)] shadow-sm">
            <span className="absolute inset-0 animate-ping rounded-2xl bg-[rgba(37,99,235,0.16)]" />
            <Icon className="relative size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--color-foreground)]">
              {title}
            </p>
            <p className="mt-1 text-xs text-[var(--color-muted)]">
              {description}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {steps.map((step, index) => (
            <span
              key={step}
              className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(37,99,235,0.16)] bg-white/64 px-2.5 py-1 text-[11px] font-semibold text-[var(--color-muted)] shadow-sm"
            >
              <span
                className="size-1.5 rounded-full bg-[var(--color-accent)] animate-pulse"
                style={{ animationDelay: `${index * 180}ms` }}
              />
              {step}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-4">{children}</div>
    </section>
  );
}

function MetricSkeleton({ label, index }) {
  const icons = [ShieldCheck, FileCheck2, Gauge, Search];
  const Icon = icons[index % icons.length];

  return (
    <div className="rounded-[18px] border border-[rgba(148,163,184,0.2)] bg-white/66 p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-[11px] font-semibold text-[var(--color-muted)]">
          {label}
        </span>
        <Icon className="size-4 animate-pulse text-[var(--color-accent)]" />
      </div>
      <div className="skeleton h-7 w-20 rounded-full" />
    </div>
  );
}

function FilterSkeleton() {
  return (
    <div className="grid gap-3 rounded-[18px] border border-[rgba(148,163,184,0.22)] bg-white/58 p-3 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
      {[0, 1, 2, 3].map((item) => (
        <div key={item} className="space-y-2">
          <div className="skeleton h-3 w-16 rounded-full" />
          <div className="skeleton h-10 rounded-[var(--radius-sm)]" />
        </div>
      ))}
    </div>
  );
}

function TableSkeleton({ columns, rows }) {
  return (
    <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[rgba(148,163,184,0.24)] bg-white/66 shadow-sm">
      <div className="grid gap-3 border-b border-[rgba(226,232,240,0.86)] bg-[rgba(248,250,252,0.74)] p-4">
        <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${columns}, minmax(72px, 1fr))` }}>
          {Array.from({ length: columns }).map((_, index) => (
            <div key={index} className="skeleton h-3 rounded-full" />
          ))}
        </div>
      </div>
      <div className="divide-y divide-[rgba(226,232,240,0.78)]">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div
            key={rowIndex}
            className="grid gap-3 p-4"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(72px, 1fr))` }}
          >
            {Array.from({ length: columns }).map((_, columnIndex) => (
              <div
                key={columnIndex}
                className={`skeleton h-4 rounded-full ${
                  columnIndex === 1 ? "w-full" : "w-4/5"
                }`}
                style={{ animationDelay: `${(rowIndex + columnIndex) * 55}ms` }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
