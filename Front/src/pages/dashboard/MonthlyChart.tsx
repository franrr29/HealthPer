import { Panel } from "./Panel";

const CHART_HEIGHT_PX = 120;

function monthLabel(monthsAgo: number) {
  const today = new Date();

  return new Date(today.getFullYear(), today.getMonth() - monthsAgo, 1).toLocaleDateString("en-US", { month: "short" });
}

export function MonthlyChart({ months = [] }: { months?: number[] }) {
  const max = Math.max(1, ...months);

  return (
    <Panel id="monthly-consultations" title="Visits per month">
      <ol className="flex h-full items-end gap-2 p-5">
        {months.map((total, index) => {
          const monthsAgo = months.length - 1 - index;

          return (
            <li key={monthsAgo} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
              <span className="text-xs font-bold tabular-nums">{total}</span>
              <div
                aria-hidden="true"
                className={`w-full rounded-t ${monthsAgo === 0 ? "bg-hp-green" : "bg-hp-mint"}`}
                style={{ height: `${Math.max(2, (total / max) * CHART_HEIGHT_PX)}px` }}
              />
              <span className="text-[11px] text-hp-ink-3">{monthLabel(monthsAgo)}</span>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
