import { Link } from "react-router-dom";
import Logo from "@/components/common/Logo";
import { GITHUB_URL } from "./welcomeData";

const navLink = "inline-flex max-sm:hidden min-h-11 items-center font-medium text-hp-ink-2 hover:text-hp-green";

export default function WelcomeHero() {
  return (
    <section className="relative overflow-clip bg-[#C6CDD8]">
      <div className="absolute inset-y-0 right-0 w-full md:w-[68%]">
        <img src="/landing/coat.jpg" alt="White coat and stethoscope on a hanger" className="h-full w-full -scale-x-100 animate-drift object-cover object-top" />
      </div>
      <div className="absolute inset-0 bg-[#C6CDD8]/80 md:bg-transparent md:bg-linear-to-r md:from-[#C6CDD8] md:from-34% md:to-transparent md:to-62%" />

      <header className="relative border-b border-[#DCE4E2] bg-white">
        <div className="mx-auto flex max-w-[1168px] flex-wrap items-center justify-between gap-x-8 gap-y-3 px-6 py-3.5">
          <Logo />
          <nav className="flex flex-wrap items-center gap-x-8 gap-y-2 text-[15px]">
            <a href="#how" className={navLink}>How it works</a>
            <a href="#engineering" className={navLink}>Engineering</a>
            <a href={GITHUB_URL} className={navLink}>GitHub</a>
            <Link to="/login" className="inline-flex min-h-11 items-center rounded-full bg-hp-ink px-5 font-semibold text-white">
              Try the demo
            </Link>
          </nav>
        </div>
      </header>

      <div className="relative mx-auto max-w-[1168px] px-6 pb-24 pt-20">
        <div className="max-w-[600px] animate-rise">
          <p className="mb-4 text-[15px] font-bold text-hp-green">Clinical notes assistant for doctors</p>
          <h1 className="text-[42px] font-bold leading-[1.04] tracking-[-0.035em] md:text-[66px]">
            Look at your patient, not your keyboard.
          </h1>
          <p className="mb-9 mt-6 max-w-[480px] text-xl text-[#2C3A37]">
            HealthPer records the consultation and drafts the SOAP note. You review it, sign it, and later ask the patient's history anything.
          </p>

          <div className="flex flex-wrap gap-3.5">
            <Link
              to="/login"
              className="inline-flex min-h-14 items-center gap-3 rounded-full bg-hp-green pl-7 pr-2 text-[17px] font-semibold text-white shadow-lg shadow-hp-green/30 hover:bg-hp-green-dark"
            >
              Try the demo
              <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl text-hp-green">→</span>
            </Link>
            <a href={GITHUB_URL} className="inline-flex min-h-14 items-center gap-3 rounded-full bg-white px-6 text-[17px] font-semibold text-hp-ink">
              <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
              </svg>
              View the code
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
