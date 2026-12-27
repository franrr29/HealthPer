import Reveal from "@/components/common/Reveal";
import { HISTORY, WAVE_HEIGHTS, WAVE_SPEEDS } from "./welcomeData";

function RecordingCard() {
  return (
    <div className="absolute bottom-4 left-4 w-[290px] max-w-[calc(100%-4rem)] rounded-[10px] bg-white/95 px-4.5 py-4 shadow-xl">
      <div className="flex items-center gap-2.5 text-[13px] font-semibold text-[#A33F2A]">
        <span className="h-2 w-2 rounded-full bg-hp-coral" />
        Recording the visit
      </div>
      <div aria-hidden="true" className="my-2.5 flex h-[30px] items-center gap-1">
        {WAVE_HEIGHTS.map((height, i) => (
          <span
            key={i}
            className="flex-1 animate-wave rounded-xs bg-hp-green"
            style={{
              height,
              animationDuration: `${WAVE_SPEEDS[i % WAVE_SPEEDS.length]}s`,
              animationDelay: `-${(i * 0.17) % 1.1}s`,
            }}
          />
        ))}
      </div>
      <p className="animate-arrive text-sm">"The headaches started about three weeks ago."</p>
    </div>
  );
}

function VisitStep({ number, time, title, animation, delay, children }: {
  number: number;
  delay?: number;
  time: string;
  title: string;
  animation: string;
  children: React.ReactNode;
}) {
  return (
    <Reveal delay={delay} className="min-w-0 flex-[1_1_300px] px-5 pb-6 shadow-[-1px_0_0_var(--color-hp-line)]">
      <div className="-mx-5 mb-4.5 h-1 bg-hp-line">
        <div className="h-1 origin-left bg-hp-green" style={{ animation }} />
      </div>
      <div className="mb-3.5 flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-hp-green font-bold text-white">{number}</span>
        <div>
          <p className="text-[13px] text-hp-ink-3">{time}</p>
          <h3 className="text-[19px] font-semibold leading-tight">{title}</h3>
        </div>
      </div>
      {children}
    </Reveal>
  );
}

function SoapLine({ letter, children }: { letter: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 border-t border-hp-line py-2">
      <strong className="w-4 shrink-0 text-hp-green">{letter}</strong>
      <span>{children}</span>
    </div>
  );
}

export default function VisitSection() {
  return (
    <section id="how" className="mx-auto flex max-w-[1168px] flex-col gap-24 px-6 py-24">
      <div className="flex flex-wrap items-center gap-14">
        <Reveal className="flex-[1_1_320px]">
          <h2 className="mb-4.5 text-4xl font-semibold leading-[1.15] tracking-tight">
            One visit, from the first question to the signed note
          </h2>
          <p className="text-[17px] text-hp-ink-2">Follow Emily's blood pressure check-up, where she brings a new complaint: headaches.</p>
        </Reveal>
        <Reveal delay={150} className="relative min-w-0 flex-[1.4_1_440px] max-md:basis-full">
          <img src="/landing/desk.jpg" alt="Clipboard, pen and stethoscope on an exam room desk" loading="lazy" className="aspect-4/3 w-full rounded-[10px] object-cover" />
          <RecordingCard />
        </Reveal>
      </div>

      <div className="overflow-clip rounded-xl border border-[#D9D5C8] bg-hp-paper text-[15px]">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 bg-hp-green-dark px-5 py-3.5 text-white">
          <span className="text-[22px]">Emily Carter, one consultation</span>
          <span className="text-hp-mint-light">39, female</span>
          <span className="rounded-sm bg-hp-coral px-2.5 py-0.5 font-bold">Allergy: Penicillin</span>
          <span className="text-hp-mint-light">Losartan 50 mg daily</span>
          <span className="ml-auto text-[13px] text-hp-mint">Fictional patient</span>
        </div>

        <div className="flex flex-wrap overflow-clip">
          <VisitStep number={1} time="9:00, before she sits down" title="Review her history" animation="step-1 12s linear infinite">
            <p className="mb-3">Hypertension. Moved to Losartan after a cough on Lisinopril.</p>
            {HISTORY.map((item) => (
              <div key={item.label} className="flex justify-between border-t border-hp-line py-2">
                <span className="text-hp-ink-3">{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </VisitStep>

          <VisitStep number={2} delay={150} time="9:04, while you talk" title="Record the visit" animation="step-2 12s linear infinite">
            <p className="mb-1.5"><strong>Dr.</strong> How long have the headaches been coming back?</p>
            <p className="mb-1.5"><strong>Emily</strong> <span className="mark-yellow">About three weeks, late afternoon.</span></p>
            <p className="mb-1.5"><strong>Dr.</strong> Anything new around then?</p>
            <p className="mb-3.5"><strong>Emily</strong> <span className="mark-green">I switched medication on the 4th.</span></p>
            <div className="border-l-3 border-hp-green pl-3">
              <p className="text-[13px] font-bold text-hp-green">HealthPer suggests asking</p>
              <span className="mark-red">Have you checked your pressure at home since?</span>
            </div>
          </VisitStep>

          <VisitStep number={3} delay={300} time="9:18, before she leaves" title="Check and sign" animation="step-3 12s linear infinite">
            <SoapLine letter="S"><span className="mark-yellow">Three weeks of late-afternoon headaches.</span></SoapLine>
            <SoapLine letter="O">Blood pressure to be measured today.</SoapLine>
            <SoapLine letter="A">Headache near a <span className="mark-green">medication change</span>.</SoapLine>
            <SoapLine letter="P"><span className="mark-red">Home pressure log for one week</span>, then review.</SoapLine>
            <div className="mt-3.5 rounded-md bg-hp-green p-2 text-center font-bold text-white">Sign note</div>
          </VisitStep>
        </div>

        <p className="border-t border-hp-line px-5 py-2.5 text-[13px] text-hp-ink-3">
          Colors are added here to show where each line of the draft came from.
        </p>
      </div>
    </section>
  );
}
