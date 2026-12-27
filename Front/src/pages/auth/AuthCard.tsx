import { Link } from "react-router-dom";
import Logo from "@/components/common/Logo";

export const authInputClass =
  "h-12 w-full rounded-xl border border-[#CFDAD7] bg-white px-4 text-sm text-hp-ink outline-none focus:border-hp-green focus-visible:ring-2 focus-visible:ring-hp-green/30";

export const authButtonClass =
  "flex h-12 w-full items-center justify-center rounded-full bg-hp-ink px-4 font-semibold text-white hover:bg-hp-green-dark disabled:cursor-not-allowed disabled:opacity-65";

export default function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-white px-4 text-hp-ink">
      <Logo />
      <div className="w-full max-w-[28rem] rounded-2xl border border-[#DCE4E2] p-6">
        <h1 className="mb-5 text-[26px] font-bold leading-tight tracking-tight">{title}</h1>
        {children}
        <Link to="/login" className="mt-5 inline-block text-sm text-hp-green underline">
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
