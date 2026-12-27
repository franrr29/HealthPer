import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search, UserPlus } from "lucide-react";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { getPatientsPage } from "@/services/patients.service";
import { createConsultation } from "@/services/consultations.service";

const MAX_RESULTS = 5;

export function QuickActions() {
  const [term, setTerm] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);
  const search = useDebouncedValue(term.trim());
  const navigate = useNavigate();

  const { data } = useQuery({
    queryKey: ["patients", "search", search],
    queryFn: () => getPatientsPage({ search, limit: MAX_RESULTS }),
    enabled: search.length > 0,
  });

  async function startConsultation(patientId: number) {
    setCreateError(null);

    try {
      const consultation = await createConsultation(patientId);
      navigate(`/patients/${patientId}/consultations/${consultation.id}`);
    } catch (error) {
      console.error("Error creating consultation:", error);
      setCreateError("Could not start the visit.");
    }
  }

  return (
    <section aria-label="Quick actions" className="space-y-2">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Find a patient</span>
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-hp-ink-3" />
          <input
            type="search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search a patient to start a visit"
            className="min-h-12 w-full rounded-full border border-[#CFDAD7] bg-white pl-11 pr-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hp-green"
          />
        </label>
        <Link
          to="/patients/new"
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-hp-green px-6 font-semibold text-white hover:bg-hp-green-dark"
        >
          <UserPlus aria-hidden="true" className="h-4 w-4" />
          New patient
        </Link>
      </div>

      {search && data && (
        <ul className="divide-y divide-hp-line overflow-hidden rounded-[10px] border border-[#D9D5C8] bg-white">
          {data.items.length === 0 && <li className="px-5 py-3 text-sm text-hp-ink-2">No patient matches that name.</li>}
          {data.items.map((patient) => (
            <li key={patient.id} className="flex items-center justify-between gap-3 px-5 py-3">
              <Link to={`/patients/${patient.id}`} className="truncate font-bold hover:underline">
                {patient.name}
              </Link>
              <button
                type="button"
                onClick={() => startConsultation(patient.id)}
                className="shrink-0 rounded-full border border-hp-green px-4 py-1.5 text-sm font-semibold text-hp-green hover:bg-[#E4EFEC]"
              >
                Start visit
              </button>
            </li>
          ))}
        </ul>
      )}

      {createError && <p role="alert" className="text-sm text-rose-700">{createError}</p>}
    </section>
  );
}
