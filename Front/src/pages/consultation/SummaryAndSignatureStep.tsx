import EditSummary from "./EditSummary";
import SendEmailPatient from "../patients/SendEmailPatient";
import MemoryChangesReview from "./MemoryChangesReview";
import type { SignPreview } from "@/types/consultation";

interface SummaryAndSignatureStepProps {
  consultationId: number;
  patientId: number;
  summary: string;
  signing: boolean;
  signSuccess: boolean;
  signError: string | null;
  preview: SignPreview | null;
  onReview: () => void;
  onSign: () => void;
  onCancel: () => void;
}

export default function SummaryAndSignatureStep({
  consultationId,
  patientId,
  summary,
  signing,
  signSuccess,
  signError,
  preview,
  onReview,
  onSign,
  onCancel,
}: SummaryAndSignatureStepProps) {

  return (
    <div className="card space-y-4 p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-hp-green font-bold text-white">3</span>
        <h2 className="section-title">Check and sign</h2>
      </div>

      <EditSummary consultationId={consultationId} summary={summary} />

      <div className="border-t border-border pt-4">
        {signSuccess ? (
          <SendEmailPatient consultationId={consultationId} patientId={patientId} />
        ) : signing ? (
          <div className="loading-box">
            <span className="spinner" />
            {preview ? "Signing the note..." : "Preparing the changes to review..."}
          </div>
        ) : preview ? (
          <MemoryChangesReview changes={preview.changes} onConfirm={onSign} onCancel={onCancel} />
        ) : (
          <button onClick={onReview} className="btn-primary w-full sm:w-auto">Sign note</button>
        )}

        {signError && <p className="alert-error mt-3">{signError}</p>}
      </div>
    </div>
  );
}
