import { cn } from "@/lib/cn";

export function PageHeader({ title, description, action, eyebrow, backAction, className }) {
  return (
    <header className={cn("glass-panel mb-7 flex flex-col gap-4 rounded-[24px] px-6 py-6 ring-1 ring-white/70 md:flex-row md:items-center md:justify-between", className)}>
      <div className="min-w-0">
        {backAction ? <div className="mb-3">{backAction}</div> : null}
        {eyebrow ? <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)]">{eyebrow}</p> : null}
        <h1 className="text-3xl font-semibold tracking-[-0.055em] text-[var(--color-foreground)] md:text-4xl">{title}</h1>
        {description ? <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--color-muted)]">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}


