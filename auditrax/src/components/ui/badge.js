import { cn } from "@/lib/cn";

const variantStyles = {
  compliant: "border-[rgba(21,128,61,0.18)] bg-white/64 text-[var(--color-success)] backdrop-blur-xl",
  partial: "border-[rgba(217,119,6,0.2)] bg-white/64 text-[var(--color-warning)] backdrop-blur-xl",
  missing: "border-[rgba(220,38,38,0.18)] bg-white/64 text-[var(--color-danger)] backdrop-blur-xl",
  missing_evidence: "border-[rgba(220,38,38,0.18)] bg-white/64 text-[var(--color-danger)] backdrop-blur-xl",
  non_compliant: "border-[rgba(220,38,38,0.18)] bg-white/64 text-[var(--color-danger)] backdrop-blur-xl",
  insufficient: "border-[rgba(100,116,139,0.22)] bg-white/58 text-[var(--color-muted)] backdrop-blur-xl",
  insufficient_evidence: "border-[rgba(100,116,139,0.22)] bg-white/58 text-[var(--color-muted)] backdrop-blur-xl",
  indexed: "border-[rgba(21,128,61,0.18)] bg-white/64 text-[var(--color-success)] backdrop-blur-xl",
  processing: "border-[rgba(217,119,6,0.2)] bg-white/64 text-[var(--color-warning)] backdrop-blur-xl",
  failed: "border-[rgba(220,38,38,0.18)] bg-white/64 text-[var(--color-danger)] backdrop-blur-xl",
  active: "border-[rgba(37,99,235,0.22)] bg-white/64 text-[var(--color-accent)] backdrop-blur-xl",
  neutral: "border-[rgba(37,99,235,0.18)] bg-white/58 text-[var(--color-accent)] backdrop-blur-xl",
};

const labels = {
  compliant: "Compliant",
  partial: "Partial",
  missing: "Missing Evidence",
  missing_evidence: "Missing Evidence",
  non_compliant: "Non-compliant",
  insufficient: "Insufficient Evidence",
  insufficient_evidence: "Insufficient Evidence",
  indexed: "Indexed",
  processing: "Processing",
  failed: "Failed",
  active: "Active",
};

const icons = {
  compliant: "ok",
  partial: "!",
  missing: "doc",
  missing_evidence: "doc",
  non_compliant: "x",
  insufficient: "?",
  insufficient_evidence: "?",
  indexed: "ok",
  processing: "...",
  failed: "x",
  active: "on",
  neutral: "-",
};

export function statusLabel(value) {
  return labels[value] ?? String(value ?? "Status").replaceAll("_", " ");
}

export function Badge({ className, variant = "neutral", children, showIcon = true, ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
        variantStyles[variant] ?? variantStyles.neutral,
        className
      )}
      {...props}
    >
      {showIcon ? <span aria-hidden="true">{icons[variant] ?? icons.neutral}</span> : null}
      <span>{children ?? statusLabel(variant)}</span>
    </span>
  );
}


