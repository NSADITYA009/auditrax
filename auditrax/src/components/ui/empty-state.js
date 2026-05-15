import { Card, CardContent } from "@/components/ui/card";

export function EmptyState({ title, description, action }) {
  return (
    <Card>
      <CardContent className="flex min-h-44 flex-col items-center justify-center gap-3 text-center">
        <div className="h-9 w-9 rounded-full bg-[var(--color-accent-soft)]" />
        <h3 className="text-base font-semibold text-[var(--color-foreground)]">{title}</h3>
        <p className="max-w-md text-sm text-[var(--color-muted)]">{description}</p>
        {action ? <div className="pt-1">{action}</div> : null}
      </CardContent>
    </Card>
  );
}


