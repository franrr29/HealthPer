import { useState } from "react";
import { getPatientsPage } from "@/services/patients.service";
import { useCursorPages } from "@/hooks/useCursorPages";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { LoadMoreButton } from "@/components/common/LoadMoreButton";
import { Link } from "react-router-dom";
import { calculateAge } from "@/utils/format";
import { UserPlus } from "lucide-react";
import Reveal from "@/components/common/Reveal";

const MALE_AVATARS = ["/paciente1.png", "/paciente3.png", "/paciente5.png"];
const FEMALE_AVATARS = ["/paciente2.png", "/paciente4.png"];

function getPatientAvatar(gender: string, index: number) {
  if (gender === "F") {
    return FEMALE_AVATARS[index % FEMALE_AVATARS.length];
  }
  return MALE_AVATARS[index % MALE_AVATARS.length];
}

export default function Patients() {
  const [term, setTerm] = useState("");
  const search = useDebouncedValue(term.trim());

  const { items: patients, isLoading, error, hasNextPage, isFetchingNextPage, fetchNextPage } = useCursorPages(
    ["patients", "list", search],
    (cursor) => getPatientsPage({ cursor, search: search || undefined }),
  );

  if (isLoading && !search) {
    return <p className="animate-pulse p-8 text-hp-ink-2">Getting your patients...</p>;
  }

  if (error) {
    return (
      <div className="alert-error flex items-center justify-between p-6">
        <span>We could not load your patients: {error.message}</span>
        <button onClick={() => window.location.reload()} className="font-bold underline">Retry</button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Patients</h1>
          <p className="text-hp-ink-2">
            {patients.length}{hasNextPage ? "+" : ""} {search ? "matching your search" : "under your care"}
          </p>
        </div>
        <Link to="/patients/new" className="btn-primary">
          <UserPlus className="h-4 w-4" />
          New patient
        </Link>
      </div>

      <input
        type="search"
        value={term}
        onChange={(event) => setTerm(event.target.value)}
        aria-label="Search patients"
        placeholder="Search by name or ID"
        className="field mt-0 min-h-12 rounded-full px-5"
      />

      {patients.length === 0 && !isLoading && (
        <p className="card p-5 text-hp-ink-2">{search ? "No patient matches that search." : "Add your first patient to start."}</p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {patients.map((patient, index) => (
          <Reveal key={patient.id}>
            <Link to={`/patients/${patient.id}`} className="card block p-5 hover:border-hp-green">
              <div className="mb-4 flex items-center gap-3">
                <img src={getPatientAvatar(patient.gender, index)} alt="" className="h-12 w-12 rounded-full object-cover" />
                <div className="min-w-0">
                  <p className="truncate font-bold">{patient.name}</p>
                  <p className="text-[13px] text-hp-ink-3">{calculateAge(patient.birth_date)} years, {patient.gender}</p>
                </div>
              </div>
              <dl className="text-sm">
                <div className="flex justify-between gap-3 border-t border-hp-line py-2">
                  <dt className="text-hp-ink-3">Phone</dt>
                  <dd className="truncate font-semibold">{patient.phone}</dd>
                </div>
                <div className="flex justify-between gap-3 border-t border-hp-line pt-2">
                  <dt className="text-hp-ink-3">ID</dt>
                  <dd className="truncate font-semibold">{patient.national_id}</dd>
                </div>
              </dl>
            </Link>
          </Reveal>
        ))}
      </div>

      <LoadMoreButton hasMore={hasNextPage} isLoading={isFetchingNextPage} onClick={() => fetchNextPage()} />
    </div>
  );
}
