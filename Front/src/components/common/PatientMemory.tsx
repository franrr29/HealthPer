type PatientMemoryProps = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  memory: any;
};

export default function PatientMemory({ memory }: PatientMemoryProps) {
  const lists = [
    { label: "Allergies", items: memory?.allergies, style: "bg-[#F8E3DE]" },
    { label: "Chronic conditions", items: memory?.chronic_diseases, style: "bg-secondary" },
    { label: "Current medications", items: memory?.medications, style: "bg-secondary" },
    { label: "Recurring symptoms", items: memory?.recurrent_symptoms, style: "bg-secondary" },
  ];

  return (
    <section className="card overflow-hidden">
      <h2 className="section-title bg-hp-green-dark px-5 py-3 text-white">What we know about this patient</h2>
      <div className="space-y-4 p-5">
        <p className="text-sm leading-relaxed">{memory.master_summary}</p>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {lists.map((list) => (
            <div key={list.label} className={`rounded-[10px] p-3 ${list.style}`}>
              <dt className="text-[13px] text-hp-ink-3">{list.label}</dt>
              <dd className="text-sm font-bold">{list.items?.join(", ") || "None recorded"}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
