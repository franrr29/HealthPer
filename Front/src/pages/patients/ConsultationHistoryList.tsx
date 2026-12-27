import { Link } from "react-router-dom";
import { formatDate } from "@/utils/format";
import { ConsultationStatusBadge } from "@/components/common/ConsultationStatusBadge";
import type { ConsultationListItem } from "@/types/consultation";

interface ConsultationHistoryListProps {
  consultations?: ConsultationListItem[];
  createError: string | null;
  onCreateConsultation: () => void;
}

export function ConsultationHistoryList({
  consultations,
  createError,
  onCreateConsultation,
}: ConsultationHistoryListProps) {

  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <h2 className="section-title">Visits</h2>
        <button onClick={onCreateConsultation} className="btn-primary">Start visit</button>
      </div>

      {createError && <p className="alert-error mx-5 mb-4">{createError}</p>}

      {consultations && consultations.length > 0 ? (
        <ul>
          {consultations.map((consultation) => (
            <li key={consultation.id} className="border-t border-hp-line">
              <Link
                to={`/patients/${consultation.patient_id}/consultations/${consultation.id}`}
                className="flex items-center justify-between gap-3 px-5 py-4 hover:bg-accent"
              >
                <div className="min-w-0">
                  <p className="font-bold">{formatDate(consultation.created_at)}</p>
                  {consultation.headline && <p className="truncate text-sm text-hp-ink-2">{consultation.headline}</p>}
                </div>
                <ConsultationStatusBadge status={consultation.status} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="border-t border-hp-line px-5 py-4 text-hp-ink-2">No visits yet.</p>
      )}
    </section>
  );
}
