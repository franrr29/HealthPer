import { Link } from "react-router-dom";
import type { Patient } from "@/types/patient";
import { formatDate } from "@/utils/format";

interface PatientInfoHeaderProps {
  patient: Patient;
  onDeleteClick: () => void;
}

export function PatientInfoHeader({ patient, onDeleteClick }: PatientInfoHeaderProps) {

  const patientDetails = [
    { label: "Gender", value: patient.gender },
    { label: "Date of birth", value: formatDate(patient.birth_date) },
    { label: "National ID", value: patient.national_id },
    { label: "Phone", value: patient.phone },
  ];

  return (
    <>
      <Link to="/patients" className="back-link">← Back to patients</Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">{patient.name}</h1>
        <div className="flex gap-2">
          <Link to={`/patients/${patient.id}/edit`} className="btn-secondary">Edit details</Link>
          <button onClick={onDeleteClick} className="btn-secondary text-red-700 hover:border-hp-coral">Delete</button>
        </div>
      </div>

      <dl className="card grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 md:grid-cols-4">
        {patientDetails.map((item) => (
          <div key={item.label}>
            <dt className="text-[13px] text-hp-ink-3">{item.label}</dt>
            <dd className="font-bold">{item.value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
