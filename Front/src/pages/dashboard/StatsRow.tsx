interface StatsRowProps {
  totalPatients: number;
  totalConsultations: number;
  pendingDrafts: number;
}

export function StatsRow({ totalPatients, totalConsultations, pendingDrafts }: StatsRowProps) {
  const stats = [
    { value: totalPatients, label: "Patients", hint: "Under your care" },
    { value: totalConsultations, label: "Visits", hint: "Recorded so far" },
    { value: pendingDrafts, label: "To sign", hint: "Drafts you have not signed" },
  ];

  return (
    <dl className="flex flex-wrap overflow-hidden rounded-[10px] border border-[#D9D5C8] bg-white">
      {stats.map((stat) => (
        <div key={stat.label} className="flex-[1_1_180px] px-6 py-5 shadow-[1px_0_0_var(--color-hp-line),0_1px_0_var(--color-hp-line)]">
          <dt className="text-[15px] font-bold">{stat.label}</dt>
          <dd className="my-1 text-[38px] leading-none text-hp-green tabular-nums">{stat.value}</dd>
          <dd className="text-[13px] text-hp-ink-3">{stat.hint}</dd>
        </div>
      ))}
    </dl>
  );
}
