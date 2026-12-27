import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { Mic, Sparkles, X } from "lucide-react";
import { getVisitBrief, setAppointmentStatus } from "@/services/care.service";
import { createConsultation } from "@/services/consultations.service";
import type { Appointment } from "@/types/care";

function BriefList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;

  return (
    <div>
      <p className="font-bold">{title}</p>
      <ul className="list-disc pl-5 text-hp-ink-2">
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}

export function AppointmentItem({ appointment }: { appointment: Appointment }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["appointments"] });

  const brief = useMutation({ mutationFn: () => getVisitBrief(appointment.id) });
  const cancel = useMutation({ mutationFn: () => setAppointmentStatus(appointment.id, "cancelled"), onSuccess: refresh });
  const start = useMutation({
    mutationFn: async () => {
      const consultation = await createConsultation(appointment.patient_id);
      await setAppointmentStatus(appointment.id, "completed");
      return consultation;
    },
    onSuccess: (consultation) => {
      refresh();
      navigate(`/patients/${appointment.patient_id}/consultations/${consultation.id}`);
    },
  });

  const isScheduled = appointment.status === "scheduled";
  const time = new Date(appointment.starts_at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const briefError = brief.error instanceof AxiosError ? brief.error.response?.data?.message : null;

  return (
    <li className="border-t border-hp-line px-5 py-4 first:border-t-0">
      <div className="flex flex-wrap items-center gap-3">
        <p className="w-24 shrink-0 font-bold tabular-nums text-hp-green">{time}</p>
        <div className="min-w-0 flex-1">
          <Link to={`/patients/${appointment.patient_id}`} className="font-bold hover:underline">{appointment.patient_name}</Link>
          <p className="text-sm text-hp-ink-2">{appointment.reason} · {appointment.duration_min} min</p>
        </div>
        {isScheduled ? (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => brief.mutate()} disabled={brief.isPending} className="btn-secondary">
              <Sparkles aria-hidden="true" className="h-4 w-4" />
              {brief.isPending ? "Preparing..." : "Brief"}
            </button>
            <button type="button" onClick={() => start.mutate()} disabled={start.isPending} className="btn-primary">
              <Mic aria-hidden="true" className="h-4 w-4" />
              Start visit
            </button>
            <button type="button" aria-label="Cancel appointment" onClick={() => cancel.mutate()} disabled={cancel.isPending} className="btn-secondary">
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <span className="text-sm font-semibold capitalize text-hp-ink-3">{appointment.status}</span>
        )}
      </div>

      {(start.isError || cancel.isError) && <p className="alert-error mt-3">Something went wrong. Please try again.</p>}
      {brief.isError && <p className="alert-error mt-3">{briefError ?? "We could not prepare the brief."}</p>}
      {brief.data && (
        <div className="mt-3 space-y-3 rounded-[10px] bg-secondary p-4 text-sm">
          <p>{brief.data.overview}</p>
          <BriefList title="Check today" items={brief.data.pending} />
          <BriefList title="Worth asking" items={brief.data.ask} />
          <p className="text-xs text-hp-ink-3">AI draft from signed visits. Verify before acting on it.</p>
        </div>
      )}
    </li>
  );
}
