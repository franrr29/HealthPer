import AiUsagePanel from "./AiUsagePanel";
import EvalReportPanel from "./EvalReportPanel";

export default function Quality() {
  return (
    <div className="space-y-6 pb-8">
      <div>
        <h1 className="page-title">AI quality</h1>
        <p className="text-hp-ink-2">How the models are tested, what they cost and when they fail.</p>
      </div>
      <EvalReportPanel />
      <AiUsagePanel />
    </div>
  );
}
