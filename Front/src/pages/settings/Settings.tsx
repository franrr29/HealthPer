import { useQuery } from "@tanstack/react-query";
import { Building2, CalendarDays, ClipboardList, IdCard, Mail, PenLine, Stethoscope, UserRound, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Reveal from "@/components/common/Reveal";
import { getDoctorData, getDoctorInsights, getDoctorStats } from "@/services/doctor.service";

interface ProfileField {
  icon: LucideIcon;
  label: string;
  value?: string;
}

const badge = "inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[13px] font-semibold";

export default function Settings() {
  const { data: doctor, isLoading, error } = useQuery({
    queryKey: ["doctorData"],
    queryFn: getDoctorData,
  });

  const { data: doctorStats } = useQuery({
    queryKey: ["doctorStats"],
    queryFn: getDoctorStats,
  });

  const { data: insights } = useQuery({
    queryKey: ["doctorInsights"],
    queryFn: getDoctorInsights,
  });

  if (isLoading) {
    return <div className="animate-pulse p-8 text-hp-ink-2">Loading your profile...</div>;
  }

  if (error) {
    return <div className="alert-error p-6">We could not load your profile: {error.message}</div>;
  }

  const memberSince = doctor?.created_at
    ? new Date(doctor.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : undefined;

  const fields: ProfileField[] = [
    { icon: UserRound, label: "Full name", value: doctor?.name },
    { icon: Stethoscope, label: "Specialty", value: doctor?.specialty },
    { icon: Mail, label: "Email", value: doctor?.email },
    { icon: IdCard, label: "Registration", value: doctor?.license },
    { icon: Building2, label: "Medical center", value: doctor?.facility },
    { icon: CalendarDays, label: "Member since", value: memberSince },
  ].filter((field) => Boolean(field.value));

  const stats = [
    { icon: Users, label: "Patients", value: insights?.totalPatients },
    { icon: ClipboardList, label: "Visits", value: doctorStats?.totalConsultations },
    { icon: PenLine, label: "Notes to sign", value: doctorStats?.pendingDrafts },
  ].filter((stat) => stat.value !== undefined);

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      <Reveal>
        <header className="relative overflow-hidden rounded-2xl bg-hp-green-dark p-6 text-white shadow-xl shadow-hp-green-dark/20 sm:p-8">
          <img src="/landing/stethoscope-blue.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
          <div className="relative flex flex-wrap items-center gap-5">
            <img src="/doctor.png" alt="" className="h-24 w-24 rounded-full border-4 border-white/20 object-cover" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-hp-mint">Settings</p>
              <h1 className="text-3xl font-bold tracking-tight">{doctor?.name}</h1>
              <div className="mt-3 flex flex-wrap gap-2">
                {doctor?.specialty && (
                  <span className={badge}>
                    <Stethoscope aria-hidden="true" className="h-3.5 w-3.5" />
                    {doctor.specialty}
                  </span>
                )}
                {memberSince && (
                  <span className={badge}>
                    <CalendarDays aria-hidden="true" className="h-3.5 w-3.5" />
                    Since {memberSince}
                  </span>
                )}
              </div>
            </div>
          </div>
        </header>
      </Reveal>

      {stats.length > 0 && (
        <Reveal delay={100}>
          <section aria-label="Practice totals" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.label} className="card flex items-center gap-4 p-5 shadow-sm">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent text-hp-green">
                  <stat.icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-3xl leading-none tabular-nums">{stat.value}</p>
                  <p className="mt-1 text-sm text-hp-ink-3">{stat.label}</p>
                </div>
              </div>
            ))}
          </section>
        </Reveal>
      )}

      <Reveal>
        <section aria-labelledby="profile-heading" className="card p-5 shadow-sm sm:p-6">
          <h2 id="profile-heading" className="section-title">Profile</h2>
          <p className="mb-5 text-sm text-hp-ink-3">The details that identify you in HealthPer.</p>
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.label} className="flex items-center gap-3 rounded-xl bg-hp-paper p-4">
                <field.icon aria-hidden="true" className="h-5 w-5 shrink-0 text-hp-green" />
                <div className="min-w-0">
                  <dt className="text-[13px] text-hp-ink-3">{field.label}</dt>
                  <dd className="break-words font-bold">{field.value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </section>
      </Reveal>
    </div>
  );
}
