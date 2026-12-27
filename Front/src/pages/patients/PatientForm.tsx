import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import type { PatientFormProps } from "@/types/patient";
import { useCreatePatientMutation, useUpdatePatientMutation } from "@/hooks/usePatientMutation";

export function PatientForm({ patient }: PatientFormProps) {

  const [name, setName] = useState(patient?.name || "");
  const [birthDate, setBirthDate] = useState(patient?.birth_date || "");
  const [gender, setGender] = useState(patient?.gender || "U");
  const [nationalId, setNationalId] = useState(patient?.national_id || "");
  const [email, setEmail] = useState(patient?.email || "");
  const [phone, setPhone] = useState(patient?.phone || "");
  const [saved, setSaved] = useState(false);

  const navigate = useNavigate();
  const createPatientMutation = useCreatePatientMutation();
  const updatePatientMutation = useUpdatePatientMutation();

  const activeMutation = patient ? updatePatientMutation : createPatientMutation;

  function handleSubmit (e: React.FormEvent<HTMLFormElement>) {

    e.preventDefault();
    setSaved(false);

    if (patient) {


      updatePatientMutation.mutate({
       id: patient.id,
         patientData: {
          name,
          birth_date: birthDate,
          gender,
          national_id: nationalId,
          email,
          phone,
        }
      }, {
        onSuccess: () => {
          setSaved(true);
          setTimeout(() => navigate(`/patients/${patient.id}`), 800);
        },
      });


    } else {


      createPatientMutation.mutate({
        name,
        birth_date: birthDate,
        gender,
        national_id: nationalId,
        email,
        phone,
      }, {
        onSuccess: (newPatient) => {
          setSaved(true);
          setTimeout(() => navigate(`/patients/${newPatient.id}`), 800);
        },
      });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label htmlFor="name" className="field-label">Name</label>
        <input
          type="text"
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="field"
        />
      </div>

      <div>
        <label htmlFor="birthDate" className="field-label">Date of birth</label>
        <input
          type="date"
          id="birthDate"
          value={birthDate}
          onChange={(e) => setBirthDate(e.target.value)}
          required
          className="field"
        />
      </div>

      <div>
        <label htmlFor="gender" className="field-label">Gender</label>
        <select
          id="gender"
          value={gender}
          onChange={(e) => setGender(e.target.value as "M" | "F" | "X" | "U")}
          className="field"
        >
          <option value="M">Male</option>
          <option value="F">Female</option>
          <option value="X">Other</option>
          <option value="U">Unspecified</option>
        </select>
      </div>

      <div>
        <label htmlFor="nationalId" className="field-label">National ID</label>
        <input
          type="text"
          id="nationalId"
          value={nationalId}
          onChange={(e) => setNationalId(e.target.value)}
          required
          className="field"
        />
      </div>

      <div>
        <label htmlFor="email" className="field-label">Email</label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="field"
        />
      </div>

      <div>
        <label htmlFor="phone" className="field-label">Phone</label>
        <input
          type="tel"
          id="phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="field"
        />
      </div>

      {activeMutation.isError && (
        <p className="alert-error">
          Something went wrong while saving. Please try again.
        </p>
      )}

      {saved && (
        <p className="flex items-center gap-1.5 text-sm font-semibold text-hp-green"><Check className="h-4 w-4" /> Patient saved</p>
      )}

      <button
        type="submit"
        disabled={activeMutation.isPending || saved}
        className="btn-primary w-full"
      >
        {activeMutation.isPending ? "Saving..." : saved ? "Saved" : "Save patient"}
      </button>
    </form>
  );
}
