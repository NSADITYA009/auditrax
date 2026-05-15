import { cn } from "@/lib/cn";

export function ProgressBar({ value, className }) {
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className={cn("h-2 overflow-hidden rounded-full bg-white/60 shadow-inner backdrop-blur-xl", className)}>
      <div className="h-full rounded-full bg-[var(--color-accent)] transition-all" style={{ width: `${safeValue}%` }} />
    </div>
  );
}

export function ProgressRing({ value, label = "Overall Compliance" }) {
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className="relative grid h-36 w-36 place-items-center rounded-full shadow-sm" style={{ background: `conic-gradient(var(--color-accent) ${safeValue * 3.6}deg, rgba(226, 232, 240, 0.72) 0deg)` }}>
      <div className="grid h-28 w-28 place-items-center rounded-full border border-white/70 bg-white/72 text-center shadow-sm backdrop-blur-xl">
        <div>
          <p className="text-3xl font-semibold tracking-[-0.04em]">{safeValue}%</p>
          <p className="mt-1 px-3 text-[11px] font-medium text-[var(--color-muted)]">{label}</p>
        </div>
      </div>
    </div>
  );
}


