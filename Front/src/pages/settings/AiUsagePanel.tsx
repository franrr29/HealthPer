import { useQuery } from "@tanstack/react-query";
import { getAiUsage } from "@/services/doctor.service";

export default function AiUsagePanel() {
  const { data } = useQuery({ queryKey: ["aiUsage"], queryFn: getAiUsage });

  if (!data) return null;

  return (
    <section aria-labelledby="ai-usage-heading" className="neu-card rounded-2xl border border-border bg-card p-6">
      <h2 id="ai-usage-heading" className="text-lg font-semibold text-foreground">AI usage</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Last {data.days} days. Cost is an estimate at paid plan prices.
      </p>

      {data.operations.length === 0 ? (
        <p className="text-sm text-muted-foreground">No AI calls yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm tabular-nums">
            <thead className="text-muted-foreground">
              <tr>
                {["Operation", "Calls", "Tokens", "Cost (USD)", "Latency", "Fallback", "Errors", "Alerts"].map((title) => (
                  <th key={title} scope="col" className="py-2 pr-4 font-medium">{title}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70 text-foreground">
              {data.operations.map((row) => (
                <tr key={row.operation}>
                  <th scope="row" className="py-2 pr-4 font-medium capitalize">{row.operation}</th>
                  <td className="py-2 pr-4">{row.calls}</td>
                  <td className="py-2 pr-4">{(row.inputTokens + row.outputTokens).toLocaleString("en-US")}</td>
                  <td className="py-2 pr-4">{row.estimatedCostUsd.toFixed(4)}</td>
                  <td className="py-2 pr-4">{(row.avgLatencyMs / 1000).toFixed(1)}s</td>
                  <td className="py-2 pr-4">{row.fallbackCalls}</td>
                  <td className="py-2 pr-4">{row.failedCalls}</td>
                  <td className="py-2 pr-4">{row.suspiciousCalls}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
