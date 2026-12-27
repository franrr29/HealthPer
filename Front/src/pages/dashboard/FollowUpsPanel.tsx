import { Link } from "react-router-dom";
import type { PatientFollowUp } from "@/types/patient";
import { Panel } from "./Panel";

export function FollowUpsPanel({ patients }: { patients?: PatientFollowUp[] }) {
  return (
    <Panel id="follow-ups" title="Time for a check-in">
      {!patients?.length ? (
        <p className="px-5 py-5 text-hp-ink-2">Every patient has been seen in the last month.</p>
      ) : (
        patients.map((patient) => (
          <Link key={patient.id} to={`/patients/${patient.id}`} className="block border-t border-hp-line px-5 py-4 first:border-t-0 hover:bg-[#E4EFEC]">
            <div className="flex items-baseline justify-between gap-3">
              <p className="truncate font-bold">{patient.name}</p>
              <span className="shrink-0 text-[13px] font-semibold text-hp-green tabular-nums">{patient.days_since_last_visit} days ago</span>
            </div>
            {patient.follow_up && <p className="truncate text-sm text-hp-ink-2">{patient.follow_up}</p>}
          </Link>
        ))
      )}
    </Panel>
  );
}
