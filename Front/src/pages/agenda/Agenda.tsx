import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { PatientSelect } from "@/components/common/PatientSelect";
import { createAppointment, getAppointments } from "@/services/care.service";
import { AppointmentItem } from "./AppointmentItem";

function startOfWeek(date: Date): Date {
  const monday = new Date(date);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
}

// calendar days, so a daylight saving change does not shift the week
function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export default function Agenda() {
  const queryClient = useQueryClient();
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [isAdding, setIsAdding] = useState(false);

  const { data: appointments, isLoading, error } = useQuery({
    queryKey: ["appointments", weekStart.toISOString()],
    queryFn: () => getAppointments(weekStart, addDays(weekStart, 7)),
  });

  const add = useMutation({
    mutationFn: createAppointment,
    onSuccess: (_, { starts_at }) => {
      setIsAdding(false);
      setWeekStart(startOfWeek(new Date(starts_at)));
      return queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
  });

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    add.mutate({
      patient_id: Number(form.get("patient_id")),
      starts_at: new Date(String(form.get("starts_at"))).toISOString(),
      duration_min: Number(form.get("duration_min")),
      reason: String(form.get("reason")),
    });
  }

  const days = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index))
    .map((day) => ({
      day,
      items: appointments?.filter((a) => new Date(a.starts_at).toDateString() === day.toDateString()) ?? [],
    }))
    .filter(({ items }) => items.length > 0);
  const range = `${weekStart.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${addDays(weekStart, 6).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Schedule</h1>
          <p className="text-hp-ink-2">{range}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" aria-label="Previous week" onClick={() => setWeekStart(addDays(weekStart, -7))} className="btn-secondary">
            <ChevronLeft aria-hidden="true" className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setWeekStart(startOfWeek(new Date()))} className="btn-secondary">This week</button>
          <button type="button" aria-label="Next week" onClick={() => setWeekStart(addDays(weekStart, 7))} className="btn-secondary">
            <ChevronRight aria-hidden="true" className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setIsAdding((open) => !open)} className="btn-primary">
            <Plus aria-hidden="true" className="h-4 w-4" />
            New appointment
          </button>
        </div>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="card grid gap-4 p-5 sm:grid-cols-2">
          <PatientSelect />
          <label className="field-label">
            Date and time
            <input type="datetime-local" name="starts_at" required className="field font-normal" />
          </label>
          <label className="field-label">
            Reason
            <input name="reason" required maxLength={200} className="field font-normal" />
          </label>
          <label className="field-label">
            Duration
            <select name="duration_min" defaultValue="30" className="field font-normal">
              {[15, 30, 45, 60].map((minutes) => <option key={minutes} value={minutes}>{minutes} min</option>)}
            </select>
          </label>
          {add.isError && <p className="alert-error sm:col-span-2">We could not book the appointment.</p>}
          <button type="submit" disabled={add.isPending} className="btn-primary sm:col-span-2">Book appointment</button>
        </form>
      )}

      {error && <p className="alert-error">We could not load your schedule.</p>}
      {isLoading && <p className="animate-pulse text-hp-ink-2">Getting your schedule...</p>}
      {appointments && days.length === 0 && <p className="card p-5 text-hp-ink-2">Nothing booked this week.</p>}

      {days.map(({ day, items }) => (
        <section key={day.toISOString()}>
          <h2 className="section-title mb-3">
            {day.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
            {day.toDateString() === new Date().toDateString() && <span className="ml-2 text-sm font-bold text-hp-green">Today</span>}
          </h2>
          <ul className="card overflow-hidden">
            {items.map((appointment) => <AppointmentItem key={appointment.id} appointment={appointment} />)}
          </ul>
        </section>
      ))}
    </div>
  );
}
