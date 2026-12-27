import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getPatientById } from "@/services/patients.service";
import { PatientForm } from "./PatientForm";
import Reveal from "@/components/common/Reveal";

export function EditPatient() {

    const { id } = useParams<{ id: string }>();

    const { data: patient, isLoading } = useQuery({
        queryKey: ["patient", id],
        queryFn: () => getPatientById(Number(id)),
        enabled: !!id,
    });

    if (isLoading) {
        return <p className="animate-pulse p-8 text-hp-ink-2">Opening the chart...</p>;
    }

    if (!patient) {
        return <p className="p-8 text-hp-ink-2">Patient not found</p>;
    }

    return (
        <div className="mx-auto max-w-lg space-y-6 pb-8">
            <Link to={`/patients/${patient.id}`} className="back-link">← Back to patient</Link>
            <h1 className="page-title">Edit patient</h1>
            <Reveal className="card p-5">
                <PatientForm patient={patient} />
            </Reveal>
        </div>
    );
}
