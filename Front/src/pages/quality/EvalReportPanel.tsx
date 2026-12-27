import { useQuery } from "@tanstack/react-query";
import { getEvalReport } from "@/services/care.service";

const average = (values: (number | null)[]) => {
  const scores = values.filter((value) => value !== null);
  return scores.length ? (scores.reduce((sum, value) => sum + value, 0) / scores.length).toFixed(1) : "–";
};

export default function EvalReportPanel() {
  const { data, isLoading, error } = useQuery({ queryKey: ["evalReport"], queryFn: getEvalReport });

  if (isLoading) return <p className="animate-pulse text-hp-ink-2">Loading evaluation results...</p>;
  if (error) return <p className="alert-error">We could not load the evaluation results.</p>;

  const features = [...new Set(data?.cases.map((c) => c.feature))].map((feature) => {
    const cases = data!.cases.filter((c) => c.feature === feature);

    return {
      feature,
      total: cases.length,
      passed: cases.filter((c) => c.passed).length,
      faithfulness: average(cases.map((c) => c.faithfulness)),
      clarity: average(cases.map((c) => c.clarity)),
      failed: cases.filter((c) => !c.passed).map((c) => c.id),
    };
  });

  return (
    <section aria-labelledby="evals-heading" className="card overflow-hidden shadow-sm">
      <div className="p-5 sm:p-6">
        <h2 id="evals-heading" className="section-title">Evaluations</h2>
        <p className="text-sm text-hp-ink-3">
          {data
            ? `Fictitious cases run on ${new Date(data.ranAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} with ${data.model}, graded by ${data.judge}.`
            : "No evaluation run yet. Run npm run evals to record one."}
        </p>
      </div>

      {data && (
        <div className="overflow-x-auto border-t border-hp-line">
          <table className="w-full text-left text-sm tabular-nums">
            <thead className="text-hp-ink-3">
              <tr>
                {["Feature", "Rules passed", "Faithfulness", "Clarity", "Failing cases"].map((title) => (
                  <th key={title} scope="col" className="px-6 py-3 font-semibold">{title}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {features.map((row) => (
                <tr key={row.feature} className="border-t border-hp-line">
                  <th scope="row" className="px-6 py-3 font-bold capitalize">{row.feature}</th>
                  <td className="px-6 py-3">{row.passed}/{row.total}</td>
                  <td className="px-6 py-3">{row.faithfulness}</td>
                  <td className="px-6 py-3">{row.clarity}</td>
                  <td className="px-6 py-3 text-hp-ink-2">{row.failed.join(", ") || "None"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
