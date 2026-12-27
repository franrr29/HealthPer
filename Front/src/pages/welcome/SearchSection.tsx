import Reveal from "@/components/common/Reveal";
import { SEARCH_STEPS } from "./welcomeData";

export default function SearchSection() {
  return (
    <section id="engineering" className="relative flex min-h-[720px] text-white">
      <img src="/landing/stethoscope-blue.jpg" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-linear-to-b from-[#061E1B]/90 via-[#061E1B]/70 to-[#061E1B]/95" />

      <div className="relative mx-auto flex w-full max-w-[1168px] flex-col justify-between gap-24 px-6 pb-18 pt-24 md:gap-44">
        <Reveal className="max-w-[660px]">
          <h2 className="mb-4.5 text-4xl font-medium leading-[1.08] tracking-tight md:text-[52px]">How a question finds its answer</h2>
          <p className="text-lg text-[#E4EFEC]">
            Ask about a patient and HealthPer searches that patient's signed visits, by meaning and by exact words.
          </p>
        </Reveal>

        <div className="flex flex-wrap gap-7">
          {SEARCH_STEPS.map((step, i) => (
            <Reveal key={step.title} delay={i * 120} className="flex-[1_1_220px] border-t border-white/45 pt-4.5">
              <h3 className="mb-2 text-lg font-semibold">{step.title}</h3>
              <p className="text-[15px] text-[#E4EFEC]">{step.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
