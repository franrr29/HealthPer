import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ConsultationStatusBadge } from "@/components/common/ConsultationStatusBadge";
import { formatShortDate } from "@/lib/utils";
import type { ConsultationListItem } from "@/types/consultation";
import { Panel } from "./Panel";

interface PendingSignaturesProps {
  consultations?: ConsultationListItem[];
  total: number;
}

function formatWaiting(hours: number) {
  if (hours < 1) return "less than 1 hour";
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"}`;
  const days = Math.floor(hours / 24);
  return `${days} ${days === 1 ? "day" : "days"}`;
}

export function PendingSignatures({ consultations, total }: PendingSignaturesProps) {
  const count = consultations?.length ?? 0;

  return (
    <div>
      <Panel id="pending-signatures" title="Notes to sign">
        {count === 0 ? (
          <p className="px-5 py-5 text-hp-ink-2">Nothing to sign right now.</p>
        ) : (
          consultations?.map((consultation) => (
            <div
              key={consultation.id}
              className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-t border-hp-line px-5 py-4 first:border-t-0"
            >
              <div className="min-w-0 flex-[1_1_240px]">
                <p className="truncate font-bold">{consultation.patient_name}</p>
                <p className="text-[13px] text-hp-ink-3">
                  Visit on {formatShortDate(consultation.created_at)}, waiting {formatWaiting(consultation.hours_pending)}
                </p>
              </div>
              <ConsultationStatusBadge status={consultation.status} />
              <Link
                to={`/patients/${consultation.patient_id}/consultations/${consultation.id}`}
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-hp-green px-4 text-sm font-semibold text-white hover:bg-hp-green-dark"
              >
                Review and sign
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))
        )}
      </Panel>
      {total > count && (
        <Link to="/consultations?status=pending" className="mt-3 inline-block text-sm font-semibold text-hp-green hover:underline">
          See all {total} notes
        </Link>
      )}
    </div>
  );
}
