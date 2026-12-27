import Reveal from "@/components/common/Reveal";
import { Link } from "react-router-dom";
import { DEMO_PATIENTS, GITHUB_URL } from "./welcomeData";

const button = "inline-flex min-h-12 items-center rounded-md border border-hp-green px-5.5 font-semibold";

export default function DemoSection() {
  return (
    <section className="relative overflow-clip bg-[#EEF1F2] px-6 py-24">
      <img src="/landing/stethoscope-white.jpg" alt="" loading="lazy" className="absolute right-[-6%] top-0 h-full w-[78%] animate-drift object-cover" />
      <div className="absolute inset-0 bg-[#EEF1F2]/80 md:bg-transparent md:bg-linear-to-r md:from-[#EEF1F2] md:from-36% md:to-transparent md:to-68%" />

      <Reveal className="relative mx-auto max-w-[1120px]">
        <div className="max-w-[640px]">
          <h2 className="mb-3.5 text-4xl font-semibold leading-tight md:text-[44px]">Five patients are waiting in the demo</h2>
          <p className="mb-7 text-[19px] text-hp-ink-2">All fictional. Ask Emily's chart why her medication changed.</p>

          <div className="overflow-clip rounded-[10px] bg-white/95 shadow-xl">
            {DEMO_PATIENTS.map((patient, i) => (
              <Link
                key={patient.name}
                to="/login"
                className="flex animate-turn flex-wrap justify-between gap-x-5 gap-y-1.5 border-t border-[#DDE5E3] px-5 py-4 text-hp-ink"
                style={{ animationDelay: `${i * 2}s` }}
              >
                <span className="w-[140px] font-bold">{patient.name}</span>
                <span className="flex-[1_1_220px] text-hp-ink-2">{patient.reason}</span>
                <span className="font-semibold text-hp-green">{patient.visits} visits</span>
              </Link>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/login" className={`${button} bg-hp-green text-white`}>Try the demo</Link>
            <a href={GITHUB_URL} className={`${button} bg-white text-hp-green`}>View the code</a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
