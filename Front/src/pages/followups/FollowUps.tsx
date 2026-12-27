import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Plus, RotateCcw } from "lucide-react";
import { PatientSelect } from "@/components/common/PatientSelect";
import { createFollowUp, getFollowUps, setFollowUpStatus } from "@/services/care.service";
import type { FollowUp, FollowUpCategory, FollowUpStatus } from "@/types/care";

const CATEGORIES: Record<FollowUpCategory, string> = {
  checkup: "Check-up",
  labs: "Labs and imaging",
  medication: "Medication",
  referral: "Referral",
};

// a plain date is parsed as local time so it is not shown a day early
const formatDue = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

function groupTasks(tasks: FollowUp[], status: FollowUpStatus) {
  if (status === "done") return [{ title: "Completed", tasks }];

  const nextWeek = new Date(Date.now() + 7 * 86_400_000).toLocaleDateString("en-CA");

  return [
    { title: "Overdue", tasks: tasks.filter((t) => t.is_overdue) },
    { title: "Due in the next 7 days", tasks: tasks.filter((t) => !t.is_overdue && t.due_date <= nextWeek) },
    { title: "Later", tasks: tasks.filter((t) => !t.is_overdue && t.due_date > nextWeek) },
  ].filter((group) => group.tasks.length > 0);
}

export default function FollowUps() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<FollowUpStatus>("open");
  const [isAdding, setIsAdding] = useState(false);

  const { data: tasks, isLoading, error } = useQuery({
    queryKey: ["followUps", status],
    queryFn: () => getFollowUps(status),
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["followUps"] });
  const toggle = useMutation({
    mutationFn: (task: FollowUp) => setFollowUpStatus(task.id, task.status === "open" ? "done" : "open"),
    onSuccess: refresh,
  });
  const add = useMutation({
    mutationFn: createFollowUp,
    onSuccess: () => {
      setIsAdding(false);
      return refresh();
    },
  });

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    add.mutate({
      patient_id: Number(form.get("patient_id")),
      title: String(form.get("title")),
      category: String(form.get("category")) as FollowUpCategory,
      due_date: String(form.get("due_date")),
    });
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Follow-ups</h1>
          <p className="text-hp-ink-2">What your patients still need after each visit.</p>
        </div>
        <button type="button" onClick={() => setIsAdding((open) => !open)} className="btn-primary">
          <Plus aria-hidden="true" className="h-4 w-4" />
          New task
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="card grid gap-4 p-5 sm:grid-cols-2">
          <PatientSelect />
          <label className="field-label">
            Due date
            <input type="date" name="due_date" required className="field font-normal" />
          </label>
          <label className="field-label">
            Type
            <select name="category" className="field font-normal">
              {Object.entries(CATEGORIES).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <label className="field-label">
            Task
            <input name="title" required maxLength={500} className="field font-normal" />
          </label>
          {add.isError && <p className="alert-error sm:col-span-2">We could not save the task.</p>}
          <button type="submit" disabled={add.isPending} className="btn-primary sm:col-span-2">Save task</button>
        </form>
      )}

      <div role="tablist" aria-label="Task status" className="flex gap-2">
        {(["open", "done"] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={status === value}
            onClick={() => setStatus(value)}
            className={status === value ? "btn-primary" : "btn-secondary"}
          >
            {value === "open" ? "Open" : "Done"}
          </button>
        ))}
      </div>

      {(error || toggle.isError) && <p className="alert-error">Something went wrong. Please try again.</p>}
      {isLoading && <p className="animate-pulse text-hp-ink-2">Getting your tasks...</p>}
      {tasks?.length === 0 && <p className="card p-5 text-hp-ink-2">{status === "open" ? "Nothing pending." : "No completed tasks yet."}</p>}

      {tasks && tasks.length > 0 && groupTasks(tasks, status).map((group) => (
        <section key={group.title}>
          <h2 className="section-title mb-3">{group.title} <span className="text-hp-ink-3">({group.tasks.length})</span></h2>
          <ul className="card overflow-hidden">
            {group.tasks.map((task) => (
              <li key={task.id} className="flex items-center gap-4 border-t border-hp-line px-5 py-4 first:border-t-0">
                <div className="min-w-0 flex-1">
                  <Link to={`/patients/${task.patient_id}`} className="font-bold hover:underline">{task.patient_name}</Link>
                  <p className="text-sm text-hp-ink-2">{task.title}</p>
                  <p className={`mt-1 text-xs font-semibold ${task.is_overdue ? "text-hp-coral" : "text-hp-ink-3"}`}>
                    {CATEGORIES[task.category]} · due {formatDue(task.due_date)}
                  </p>
                </div>
                <button type="button" onClick={() => toggle.mutate(task)} disabled={toggle.isPending} className="btn-secondary shrink-0">
                  {task.status === "open" ? <Check aria-hidden="true" className="h-4 w-4" /> : <RotateCcw aria-hidden="true" className="h-4 w-4" />}
                  {task.status === "open" ? "Done" : "Reopen"}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
