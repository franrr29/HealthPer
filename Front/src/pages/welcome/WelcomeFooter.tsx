import Reveal from "@/components/common/Reveal";
const button = "inline-flex min-h-11 items-center rounded-lg px-4.5 text-sm font-bold";

export default function WelcomeFooter() {
  return (
    <footer className="relative overflow-clip bg-hp-green-dark px-6 pb-5 pt-11 text-white">
      <img src="/landing/consultation.jpg" alt="" loading="lazy" className="absolute -inset-4 h-[calc(100%+2rem)] w-[calc(100%+2rem)] max-w-none object-cover blur-[7px]" />
      <div className="absolute inset-0 bg-hp-green-dark/80" />
      <svg aria-hidden="true" viewBox="0 0 1200 80" preserveAspectRatio="none" className="absolute left-0 top-0 h-11 w-full">
        <path
          d="M0 40H430l18-14 16 28 22-50 24 66 18-30H760l18-14 16 28 22-50 24 66 18-30H1200"
          fill="none"
          stroke="#9FCBC1"
          strokeWidth="2"
          pathLength={100}
          strokeDasharray={100}
          className="animate-beat"
        />
      </svg>

      <Reveal className="relative mx-auto max-w-[1120px]">
        <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-6 pt-3">
          <div>
            <p className="text-[13px] text-hp-mint">Designed and built by</p>
            <p className="text-[28px] leading-tight">Francisco Rodriguez</p>
            <p className="text-sm text-hp-mint-light">Full-stack developer focused on AI</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="https://franrodev.online" className={`${button} bg-white text-hp-green-dark`}>franrodev.online ↗</a>
            <a href="https://github.com/franrr29" className={`${button} border border-hp-mint text-white`}>GitHub ↗</a>
          </div>
        </div>
        <p className="mt-5 border-t border-[#2C534E] pt-4 text-xs text-[#C3D6D1]">Portfolio project, not a certified medical product</p>
      </Reveal>
    </footer>
  );
}
