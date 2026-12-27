import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getPatientById, patientMemory } from "@/services/patients.service";
import { createConsultation, getConsultationsPage } from "@/services/consultations.service";
import { useCursorPages } from "@/hooks/useCursorPages";
import { LoadMoreButton } from "@/components/common/LoadMoreButton";
import { useDeletePatientMutation } from "@/hooks/usePatientMutation";
import PatientChatWidget from "@/components/common/ChatPatientMessage";
import { PatientInfoHeader } from "./PatientInfoHeader";
import PatientMemory from "@/components/common/PatientMemory";
import Reveal from "@/components/common/Reveal";
import { ConsultationHistoryList } from "./ConsultationHistoryList";
import { DeleteConfirmModal } from "./DeleteConfirmModal";

export default function PatientDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const patientId = Number(id);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const deleteMutation = useDeletePatientMutation();

  const { data: patient, isLoading: patientLoading, error: patientError } = useQuery({
    queryKey: ["patient", patientId],
    queryFn: () => getPatientById(patientId),
    enabled: Boolean(id),
  });

  const { data: memory } = useQuery({
    queryKey: ["memory", patientId],
    queryFn: () => patientMemory(patientId),
    enabled: Boolean(id),
  });

  const {
    items: consultations,
    isLoading: consultationsLoading,
    error: consultationsError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useCursorPages(["consultations", patientId], (cursor) => getConsultationsPage({ patientId, cursor }));

  function handleDelete() {
    if (!patient) return;
    deleteMutation.mutate(patient.id, {
      onSuccess: () => navigate("/patients"),
    });
  }

  async function handleCreateConsultation() {
    if (!patient) return;
    setCreateError(null);

    try {
      const newConsultation = await createConsultation(patient.id);
      navigate(`/patients/${patient.id}/consultations/${newConsultation.id}`);
    } catch (error) {
      console.error("Error creating consultation:", error);
      setCreateError("We could not start the visit");
    }
  }

  if (patientLoading || consultationsLoading) {
    return <p className="animate-pulse p-8 text-hp-ink-2">Opening the chart...</p>;
  }

  if (patientError || consultationsError) {
    return (
      <div className="alert-error flex items-center justify-between p-6">
        <span>We could not load this patient</span>
        <button onClick={() => window.location.reload()} className="font-bold underline">Retry</button>
      </div>
    );
  }

  if (!patient) {
    return <p className="p-8 text-hp-ink-2">Patient not found</p>;
  }

  return (
    <div className="space-y-6 pb-20">
      <PatientInfoHeader patient={patient} onDeleteClick={() => setShowDeleteModal(true)} />

      {memory && (
        <Reveal>
          <PatientMemory memory={memory} />
        </Reveal>
      )}

      <Reveal>
        <ConsultationHistoryList
          consultations={consultations}
          createError={createError}
          onCreateConsultation={handleCreateConsultation}
        />
      </Reveal>

      <LoadMoreButton hasMore={hasNextPage} isLoading={isFetchingNextPage} onClick={() => fetchNextPage()} />

      {showDeleteModal && (
        <DeleteConfirmModal
          patientName={patient.name}
          isDeleting={deleteMutation.isPending}
          onCancel={() => setShowDeleteModal(false)}
          onConfirm={handleDelete}
        />
      )}

      <PatientChatWidget patientId={patient.id} />
    </div>
  );
}
