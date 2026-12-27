import Reveal from "@/components/common/Reveal";
function SignedVisit({ title, pressure, children }: { title: string; pressure: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-[#CFDAD7] bg-white px-5 py-4">
      <div className="flex flex-wrap justify-between gap-1.5 text-[13px] text-hp-ink-3">
        <strong className="text-hp-green">{title}</strong>
        <span>{pressure}</span>
      </div>
      <p className="mt-2">{children}</p>
    </div>
  );
}

export default function ChartSection() {
  return (
    <section className="bg-[#EAF1EF] px-6 pb-20 pt-18">
      <div className="mx-auto max-w-[1120px]">
        <Reveal>
        <p className="mb-2.5 text-[15px] font-bold text-hp-green">Ask the chart a question</p>
        <h2 className="mb-8 max-w-[820px] text-3xl font-bold leading-[1.08] tracking-[-0.03em] md:text-5xl">
          “Why did we change Emily's medication?”
          <span aria-hidden="true" className="ml-1.5 inline-block h-[0.9em] w-[3px] animate-cursor bg-hp-green align-[-0.1em]" />
        </h2>
        </Reveal>

        <Reveal delay={150} className="flex flex-wrap items-stretch gap-6">
          <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-3 max-md:basis-full">
            <SignedVisit title="Signed visit 1, first consultation" pressure="BP 168/96">
              Stage 2 hypertension. <span className="mark-yellow">Started on Lisinopril 10 mg</span>.
            </SignedVisit>
            <SignedVisit title="Signed visit 2, two weeks later" pressure="BP 145/88">
              <span className="mark-yellow">Dry cough from Lisinopril</span> is waking her at night.{" "}
              <span className="mark-yellow">Switched to Losartan 50 mg</span>.
            </SignedVisit>
          </div>
          <div className="flex min-w-0 flex-[1_1_420px] flex-col justify-center rounded-lg bg-hp-green-dark px-7 py-6 text-white max-md:basis-full">
            <p className="mb-2.5 text-[13px] text-hp-mint">Example answer</p>
            <p className="animate-arrive text-[22px] leading-snug">
              Lisinopril gave her a persistent dry cough, so it was replaced with Losartan 50 mg at her second visit.
            </p>
          </div>
        </Reveal>

        <Reveal className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-6">
          <div className="flex-[1_1_240px]">
            <h3 className="mb-2 text-2xl font-bold tracking-tight">See it in the app</h3>
            <p className="text-hp-ink-2">Answers come from that patient's signed consultations.</p>
          </div>
          <div className="min-w-0 flex-[2.4_1_520px] overflow-clip rounded-[14px] border-10 border-hp-green-dark bg-white max-md:basis-full">
            <video src="/demo.mp4" poster="/demo-poster.jpg" controls muted playsInline preload="none" className="block w-full" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
