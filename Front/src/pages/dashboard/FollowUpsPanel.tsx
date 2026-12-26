import { Link } from "react-router-dom";
import type { PatientFollowUp } from "@/types/patient";

export function FollowUpsPanel({ patients }: { patients?: PatientFollowUp[] }) {
  return (
    <section id="follow-ups">
      <h2 className="mb-3 text-lg font-semibold text-foreground">Due for follow-up</h2>
      <div className="neu-card overflow-hidden rounded-2xl border border-border bg-card">
        {!patients?.length ? (
          <p className="px-6 py-5 text-sm text-muted-foreground">No patient has gone more than a month without a visit.</p>
        ) : (
          patients.map((patient, i) => (
            <Link
              key={patient.id}
              to={`/patients/${patient.id}`}
              className={`block px-5 py-4 transition-colors hover:bg-muted/60 ${i === 0 ? "" : "border-t border-border/70"}`}
            >
              <div className="flex items-baseline justify-between gap-3">
                <p className="truncate text-sm font-semibold text-foreground">{patient.name}</p>
                <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{patient.days_since_last_visit} days ago</span>
              </div>
              {patient.follow_up && <p className="mt-0.5 truncate text-xs text-muted-foreground">{patient.follow_up}</p>}
            </Link>
          ))
        )}
      </div>
    </section>
  );
}
