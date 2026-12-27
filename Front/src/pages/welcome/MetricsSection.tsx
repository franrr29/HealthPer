import Reveal from "@/components/common/Reveal";
function Metric({ value, label, children }: { value: string; label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 flex-[1_1_200px] px-5.5 py-5 shadow-[1px_0_0_var(--color-hp-line),0_1px_0_var(--color-hp-line)]">
      <div className="mb-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
        <span className="text-[38px] leading-none text-hp-green">{value}</span>
        <span className="text-[15px] font-bold">{label}</span>
      </div>
      <div aria-hidden="true">{children}</div>
    </div>
  );
}

export default function MetricsSection() {
  return (
    <section className="bg-hp-paper px-6 pb-14 pt-12">
      <Reveal className="mx-auto max-w-[1120px]">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3.5">
          <h2 className="text-[28px] font-semibold leading-tight">What it aims to change</h2>
          <span className="rounded-md border border-hp-green px-3.5 py-2 text-sm font-bold text-hp-green">
            Illustrative figures, not measured results
          </span>
        </div>

        <div className="flex flex-wrap overflow-clip rounded-[10px] border border-[#D9D5C8] bg-white">
          <Metric value="98.4%" label="Transcription accuracy">
            <div className="grid grid-cols-20 gap-0.5">
              {Array.from({ length: 100 }, (_, i) => (
                <span key={i} className={`h-1.5 rounded-[1px] ${i < 98 ? "bg-hp-green" : "bg-hp-line"}`} />
              ))}
            </div>
          </Metric>

          <Metric value="<10s" label="Pipeline latency">
            <div className="h-3.5 overflow-clip rounded-full bg-hp-line">
              <div className="h-3.5 w-[94%] origin-left animate-count rounded-full bg-hp-green" />
            </div>
            <div className="mt-2 flex justify-between text-[13px] text-hp-ink-3">
              <span>Recording ends</span>
              <span>10 s</span>
            </div>
          </Metric>

          <Metric value="136+" label="Trial encounters">
            <div className="flex flex-wrap gap-0.5">
              {Array.from({ length: 136 }, (_, i) => (
                <span key={i} className="h-1 w-1 rounded-full bg-hp-green" />
              ))}
            </div>
          </Metric>

          <Metric value="62%" label="Charting time saved">
            <div className="text-[13px] text-hp-ink-3">
              <p>Writing by hand</p>
              <div className="mb-2.5 mt-1 h-3.5 rounded-full bg-[#B9B4A6]" />
              <p>Reviewing a draft</p>
              <div className="mt-1 h-3.5 w-[38%] rounded-full bg-hp-green" />
            </div>
          </Metric>
        </div>
      </Reveal>
    </section>
  );
}
