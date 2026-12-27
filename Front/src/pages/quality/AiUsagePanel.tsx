import { useQuery } from "@tanstack/react-query";
import { CircleCheck, Coins, Hash, Sparkles, Zap } from "lucide-react";
import { getAiUsage } from "@/services/doctor.service";
import type { AiUsage } from "@/types/doctor";

const pill = "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold";

function HealthBadges({ row }: { row: AiUsage["operations"][number] }) {
  if (!row.failedCalls && !row.fallbackCalls && !row.suspiciousCalls) {
    return (
      <span className={`${pill} bg-accent text-hp-green`}>
        <CircleCheck aria-hidden="true" className="h-3.5 w-3.5" />
        All good
      </span>
    );
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {row.failedCalls > 0 && <span className={`${pill} bg-[#F8E3DE] text-[#A33F2A]`}>{row.failedCalls} failed</span>}
      {row.fallbackCalls > 0 && <span className={`${pill} bg-[#F7DE9C] text-hp-ink`}>{row.fallbackCalls} fallback</span>}
      {row.suspiciousCalls > 0 && <span className={`${pill} bg-[#F8E3DE] text-[#A33F2A]`}>{row.suspiciousCalls} flagged</span>}
    </div>
  );
}

export default function AiUsagePanel() {
  const { data } = useQuery({ queryKey: ["aiUsage"], queryFn: getAiUsage });

  if (!data) return null;

  const totals = [
    { icon: Zap, label: "AI calls", value: data.operations.reduce((sum, row) => sum + row.calls, 0).toLocaleString("en-US") },
    {
      icon: Hash,
      label: "Tokens",
      value: data.operations.reduce((sum, row) => sum + row.inputTokens + row.outputTokens, 0).toLocaleString("en-US"),
    },
    { icon: Coins, label: "Estimated cost", value: `$${data.operations.reduce((sum, row) => sum + row.estimatedCostUsd, 0).toFixed(4)}` },
  ];

  return (
    <section aria-labelledby="ai-usage-heading" className="card overflow-hidden shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
        <div>
          <h2 id="ai-usage-heading" className="section-title flex items-center gap-2">
            <Sparkles aria-hidden="true" className="h-5 w-5 text-hp-green" />
            AI usage
          </h2>
          <p className="text-sm text-hp-ink-3">Cost is an estimate at paid plan prices.</p>
        </div>
        <span className={`${pill} border border-hp-green text-hp-green`}>Last {data.days} days</span>
      </div>

      {data.operations.length === 0 ? (
        <p className="border-t border-hp-line p-5 text-hp-ink-2">No AI calls yet.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 border-t border-hp-line bg-hp-paper sm:grid-cols-3">
            {totals.map((total) => (
              <div key={total.label} className="px-6 py-4">
                <p className="flex items-center gap-1.5 text-[13px] text-hp-ink-3">
                  <total.icon aria-hidden="true" className="h-3.5 w-3.5" />
                  {total.label}
                </p>
                <p className="text-2xl text-hp-green tabular-nums">{total.value}</p>
              </div>
            ))}
          </div>

          <div className="overflow-x-auto border-t border-hp-line">
            <table className="w-full text-left text-sm tabular-nums">
              <thead className="text-hp-ink-3">
                <tr>
                  {["Operation", "Calls", "Tokens", "Cost (USD)", "Latency", "Status"].map((title) => (
                    <th key={title} scope="col" className="px-6 py-3 font-semibold">{title}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.operations.map((row) => (
                  <tr key={row.operation} className="border-t border-hp-line hover:bg-accent/50">
                    <th scope="row" className="px-6 py-3 font-bold capitalize">{row.operation}</th>
                    <td className="px-6 py-3">{row.calls}</td>
                    <td className="px-6 py-3">{(row.inputTokens + row.outputTokens).toLocaleString("en-US")}</td>
                    <td className="px-6 py-3">{row.estimatedCostUsd.toFixed(4)}</td>
                    <td className="px-6 py-3">{(row.avgLatencyMs / 1000).toFixed(1)}s</td>
                    <td className="px-6 py-3"><HealthBadges row={row} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
