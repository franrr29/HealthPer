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
      setCreateError("Could not start the consultation.");
    }
  }

  return (
    <section aria-label="Quick actions" className="space-y-2">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Find a patient</span>
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Find a patient to start a consultation"
            className="w-full rounded-full border border-border bg-card py-2.5 pl-11 pr-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wc-blue"
          />
        </label>
        <Link
          to="/patients/new"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-wc-blue px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-wc-blue/90"
        >
          <UserPlus aria-hidden="true" className="h-4 w-4" />
          New patient
        </Link>
      </div>

      {search && data && (
        <ul className="neu-card divide-y divide-border/70 overflow-hidden rounded-2xl border border-border bg-card">
          {data.items.length === 0 && <li className="px-5 py-3 text-sm text-muted-foreground">No patients match.</li>}
          {data.items.map((patient) => (
            <li key={patient.id} className="flex items-center justify-between gap-3 px-5 py-3">
              <Link to={`/patients/${patient.id}`} className="truncate text-sm font-semibold text-foreground hover:underline">
                {patient.name}
              </Link>
              <button
                type="button"
                onClick={() => startConsultation(patient.id)}
                className="shrink-0 rounded-full border border-wc-blue px-4 py-1.5 text-xs font-semibold text-wc-blue transition-colors hover:bg-wc-blue/10"
              >
                New consultation
              </button>
            </li>
          ))}
        </ul>
      )}

      {createError && <p role="alert" className="text-sm text-rose-700">{createError}</p>}
    </section>
  );
}
