import { Link } from "react-router-dom";
import { PatientForm } from "./PatientForm";
import Reveal from "@/components/common/Reveal";

export function CreatePatient() {
  return (
    <div className="mx-auto max-w-lg space-y-6 pb-8">
      <Link to="/patients" className="back-link">← Back to patients</Link>
      <h1 className="page-title">New patient</h1>
      <Reveal className="card p-5">
        <PatientForm />
      </Reveal>
    </div>
  );
}
