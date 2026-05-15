import Link from "next/link";

export function BackButton({ href = "/app/dashboard", label = "Back" }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-white/58 px-3 py-1.5 text-xs font-semibold text-[var(--color-muted)] shadow-sm backdrop-blur-xl transition hover:bg-white/78 hover:text-[var(--color-foreground)]">
      <span aria-hidden="true">?</span>
      {label}
    </Link>
  );
}


