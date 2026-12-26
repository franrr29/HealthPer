const CHART_HEIGHT_PX = 96;

function monthLabel(monthsAgo: number) {
  const today = new Date();

  return new Date(today.getFullYear(), today.getMonth() - monthsAgo, 1).toLocaleDateString("en-US", { month: "short" });
}

export function MonthlyChart({ months = [] }: { months?: number[] }) {
  const max = Math.max(1, ...months);

  return (
    <section id="monthly-consultations">
      <h2 className="mb-3 text-lg font-semibold text-foreground">Consultations per month</h2>
      <ol className="neu-card flex items-end gap-1.5 rounded-2xl border border-border bg-card p-5">
        {months.map((total, index) => {
          const monthsAgo = months.length - 1 - index;

          return (
            <li key={monthsAgo} className="flex min-w-0 flex-1 flex-col items-center gap-1">
              <span className="text-xs font-semibold text-foreground tabular-nums">{total}</span>
              <div
                aria-hidden="true"
                className="w-full rounded-t bg-wc-blue"
                style={{ height: `${Math.max(2, (total / max) * CHART_HEIGHT_PX)}px` }}
              />
              <span className="text-[11px] text-muted-foreground">{monthLabel(monthsAgo)}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
