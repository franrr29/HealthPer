import Reveal from "@/components/common/Reveal";
import { RULES } from "./welcomeData";

const toast = "rounded-[10px] bg-white/95 px-4.5 py-4 text-sm shadow-xl";

export default function RulesSection() {
  return (
    <section className="relative flex min-h-[640px] flex-col justify-end overflow-clip bg-hp-green-dark text-white">
      <img src="/landing/laptop.jpg" alt="Hands typing on a laptop beside a stethoscope" loading="lazy" className="absolute inset-0 h-full w-full animate-drift object-cover" />
      <div className="absolute inset-0 bg-linear-to-b from-hp-green-dark/25 via-hp-green-dark/60 to-hp-green-dark/95" />

      <div className="relative mx-auto w-full max-w-[1168px] px-6 pb-18 pt-10">
        <Reveal className="mb-14 ml-auto flex w-[330px] max-w-full flex-col gap-2.5 text-hp-ink">
          <div className={`${toast} animate-arrive`}>
            <p className="font-semibold text-hp-green">Note signed</p>
            <p className="text-hp-ink-2">Emily Carter. The record is now locked.</p>
          </div>
          <div className={`${toast} animate-arrive-late`}>
            <p className="font-semibold text-hp-green">Visit summary ready to email</p>
            <p className="text-hp-ink-2">"Keep taking Losartan each morning."</p>
          </div>
        </Reveal>

        <Reveal>
          <h2 className="mb-8 text-4xl font-semibold leading-tight md:text-[44px]">Rules a clinical record needs</h2>
        </Reveal>
        <div className="flex flex-wrap gap-8">
          {RULES.map((rule, i) => (
            <Reveal key={rule.title} delay={i * 150} className="flex-[1_1_200px]">
              <div className="mb-4.5 h-[3px] bg-white/20">
                <div className="h-[3px] origin-left animate-fill bg-hp-mint" style={{ animationDelay: `${i * 3}s` }} />
              </div>
              <h3 className="mb-2 text-xl font-semibold">{rule.title}</h3>
              <p className="text-hp-mint-light">{rule.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
