import type { DoctorInsights } from "@/types/doctor";
import { Panel } from "./Panel";

function formatHours(hours: number | null | undefined) {
  if (hours === null || hours === undefined) return "—";
  if (hours < 1) return `${Math.round(hours * 60)} min`;
  if (hours < 48) return `${Math.round(hours)} h`;
  return `${Math.round(hours / 24)} days`;
}

export function PracticeMetrics({ insights }: { insights?: DoctorInsights }) {
  const rate = insights?.editedSummaryRate;

  const metrics = [
    { label: "Time to sign", value: formatHours(insights?.avgHoursToSign), hint: "Average from the visit to your signature" },
    {
      label: "Drafts you corrected",
      value: rate === null || rate === undefined ? "—" : `${Math.round(rate * 100)}%`,
      hint: "Signed notes where you changed the draft",
    },
  ];

  return (
    <Panel id="practice-metrics" title="Signing and drafts">
      <dl className="flex h-full flex-col divide-y divide-hp-line">
        {metrics.map((metric) => (
          <div key={metric.label} className="flex flex-1 items-center justify-between gap-4 px-5 py-4">
            <dt>
              <span className="block font-bold">{metric.label}</span>
              <span className="block text-[13px] text-hp-ink-3">{metric.hint}</span>
            </dt>
            <dd className="shrink-0 text-[32px] leading-none text-hp-green tabular-nums">{metric.value}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
