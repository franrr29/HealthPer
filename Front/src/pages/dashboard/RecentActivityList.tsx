import { Link } from "react-router-dom";
import { ConsultationStatusBadge } from "@/components/common/ConsultationStatusBadge";
import { formatShortDate } from "@/lib/utils";
import type { RecentActivity } from "@/types/doctor";
import { Panel } from "./Panel";

const MAX_ACTIVITY = 8;

export function RecentActivityList({ activity }: { activity?: RecentActivity[] }) {
  return (
    <Panel id="recent-activity" title="Latest visits">
      {!activity?.length ? (
        <p className="px-5 py-5 text-hp-ink-2">Your visits will show up here.</p>
      ) : (
        activity.slice(0, MAX_ACTIVITY).map((item) => (
          <Link
            key={item.consultation_id}
            to={`/patients/${item.patient_id}/consultations/${item.consultation_id}`}
            className="flex items-center justify-between gap-3 border-t border-hp-line px-5 py-3 first:border-t-0 hover:bg-[#E4EFEC]"
          >
            <div className="min-w-0">
              <p className="truncate font-bold">{item.patient_name}</p>
              <p className="text-[13px] text-hp-ink-3">{formatShortDate(item.timestamp)}</p>
            </div>
            <ConsultationStatusBadge status={item.status} />
          </Link>
        ))
      )}
    </Panel>
  );
}
