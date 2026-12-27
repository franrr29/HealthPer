import { ArrowRight } from "lucide-react";
import type { DoctorHeaderProps } from "../../types/doctor";

function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 19) return "Good afternoon";
  return "Good evening";
}

function getPendingMessage(count: number) {
  if (count === 0) return "Every note is signed. You are all caught up.";
  if (count === 1) return "One note is waiting for your signature.";
  return `${count} notes are waiting for your signature.`;
}

export function DoctorHeader({ doctorData, pendingCount = 0 }: DoctorHeaderProps) {
  const details = [doctorData?.specialty, doctorData?.license && `Reg: ${doctorData.license}`, doctorData?.facility].filter(Boolean);

  return (
    <div className="relative overflow-hidden rounded-xl bg-hp-green-dark px-6 py-8 text-white sm:px-8">
      <img src="/landing/stethoscope-blue.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
      <div className="relative">
        <p className="text-sm font-bold text-hp-mint">{details.join(" · ")}</p>
        <h1 className="mt-2 text-3xl font-bold leading-tight tracking-[-0.03em] sm:text-[40px]">
          {getGreeting()}, {doctorData?.name}.
        </h1>
        <p className="mt-2 text-lg text-hp-mint-light">{getPendingMessage(pendingCount)}</p>

        {pendingCount > 0 && (
          <a
            href="#pending-signatures"
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 font-semibold text-hp-green-dark hover:bg-hp-mint-light"
          >
            Review and sign
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </a>
        )}
      </div>
    </div>
  );
}
