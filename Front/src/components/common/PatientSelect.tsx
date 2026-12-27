import { useQuery } from "@tanstack/react-query";
import { getPatientsPage } from "@/services/patients.service";

export function PatientSelect() {
  const { data } = useQuery({ queryKey: ["patients", "options"], queryFn: () => getPatientsPage({ limit: 50 }) });

  return (
    <label className="field-label">
      Patient
      <select name="patient_id" required defaultValue="" className="field font-normal">
        <option value="" disabled>Choose a patient</option>
        {data?.items.map((patient) => (
          <option key={patient.id} value={patient.id}>{patient.name}</option>
        ))}
      </select>
    </label>
  );
}
