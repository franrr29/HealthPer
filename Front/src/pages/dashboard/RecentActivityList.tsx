import { Link } from "react-router-dom";
import { ConsultationStatusBadge } from "@/components/common/ConsultationStatusBadge";
import { formatShortDate } from "@/lib/utils";
import type { RecentActivity } from "@/types/doctor";

const MAX_ACTIVITY = 8;

export function RecentActivityList({ activity }: { activity?: RecentActivity[] }) {
  return (
    <section id="recent-activity">
      <h2 className="mb-3 text-lg font-semibold text-foreground">Recent activity</h2>
      <div className="neu-card overflow-hidden rounded-2xl border border-border bg-card">
        {!activity?.length ? (
          <p className="px-6 py-5 text-sm text-muted-foreground">No activity yet.</p>
        ) : (
          activity.slice(0, MAX_ACTIVITY).map((item, i) => (
            <Link
              key={item.consultation_id}
              to={`/patients/${item.patient_id}/consultations/${item.consultation_id}`}
              className={`flex min-w-0 items-center gap-3 px-5 py-3 transition-colors hover:bg-muted/60 ${i === 0 ? "" : "border-t border-border/70"}`}
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">{item.patient_name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{formatShortDate(item.timestamp)}</p>
              </div>
              <ConsultationStatusBadge status={item.status} />
            </Link>
          ))
        )}
      </div>
    </section>
  );
}
