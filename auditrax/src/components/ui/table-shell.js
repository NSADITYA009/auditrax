import { EmptyState } from "@/components/ui/empty-state";

export function TableShell({ columns, rows, renderRow, emptyTitle = "No items yet", emptyDescription = "There is no data to show in this section." }) {
  return (
    <div className="glass-panel overflow-hidden rounded-[var(--radius-lg)]">
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[rgba(248,250,252,0.65)] backdrop-blur-xl">
              {columns.map((column) => (
                <th key={column} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-muted)]">{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length ? rows.map(renderRow) : (
              <tr><td colSpan={columns.length} className="p-4"><EmptyState title={emptyTitle} description={emptyDescription} /></td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


