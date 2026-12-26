import type { DoctorInsights } from "@/types/doctor";

function formatHours(hours: number | null | undefined) {
  if (hours === null || hours === undefined) return "—";
  if (hours < 1) return `${Math.round(hours * 60)} min`;
  if (hours < 48) return `${Math.round(hours)} h`;
  return `${Math.round(hours / 24)} days`;
}

export function PracticeMetrics({ insights }: { insights?: DoctorInsights }) {
  const rate = insights?.editedSummaryRate;

  const metrics = [
    { label: "Average time to sign", value: formatHours(insights?.avgHoursToSign), hint: "From consultation to signature" },
    {
      label: "Summaries you corrected",
      value: rate === null || rate === undefined ? "—" : `${Math.round(rate * 100)}%`,
      hint: "Signed consultations where you edited the AI draft",
    },
  ];

  return (
    <section id="practice-metrics">
      <h2 className="mb-3 text-lg font-semibold text-foreground">Signing and AI accuracy</h2>
      <dl className="neu-card divide-y divide-border/70 rounded-2xl border border-border bg-card px-6">
        {metrics.map((metric) => (
          <div key={metric.label} className="flex items-center justify-between gap-4 py-4">
            <dt>
              <span className="block text-sm font-medium text-foreground">{metric.label}</span>
              <span className="block text-xs text-muted-foreground">{metric.hint}</span>
            </dt>
            <dd className="text-xl font-semibold text-wc-blue tabular-nums">{metric.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
