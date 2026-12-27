interface TranscriptionStepProps {
  fullTranscript: string;
  summary: string | null;
  loadingSummary: boolean;
  summaryError: string | null;
  onRetrySummarize: () => void;
}

export default function TranscriptionStep({
  fullTranscript,
  summary,
  loadingSummary,
  summaryError,
  onRetrySummarize,
}: TranscriptionStepProps) {

  return (
    <div className="card space-y-4 p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-hp-green font-bold text-white">2</span>
        <h2 className="section-title">What was said</h2>
      </div>

      <p className="rounded-[10px] bg-hp-paper p-4 text-sm leading-relaxed">"{fullTranscript.trim()}"</p>

      {!loadingSummary && !summary && (
        <button disabled={loadingSummary} onClick={onRetrySummarize} className="btn-primary">
          Draft the note
        </button>
      )}

      {loadingSummary && (
        <div className="loading-box">
          <span className="spinner" />
          Drafting your note...
        </div>
      )}

      {summaryError && (
        <div className="alert-error flex items-center justify-between gap-3">
          <p>{summaryError}</p>
          <button onClick={onRetrySummarize} className="shrink-0 font-bold underline">Retry</button>
        </div>
      )}
    </div>
  );
}
