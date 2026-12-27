import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { isAxiosError } from "axios";
import { Eye, EyeOff } from "lucide-react";
import { loginRequest, tryDemoRequest } from "@/services/auth.service";
import Logo from "@/components/common/Logo";
import { authButtonClass, authInputClass } from "./AuthCard";

const API_URL = import.meta.env.VITE_API_URL;

const pillButton =
  "flex min-h-13.5 w-full cursor-pointer items-center justify-center gap-3 rounded-full text-[17px] font-semibold disabled:cursor-not-allowed disabled:opacity-65";

const PREVIEW_PATIENTS = [
  { name: "Emily Carter", reason: "High blood pressure" },
  { name: "Marcus Bennett", reason: "Type 2 diabetes" },
  { name: "Sophie Nguyen", reason: "Anxiety" },
];

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4.5 w-4.5">
      <path fill="#4285F4" d="M23.766 12.276c0-.818-.074-1.606-.212-2.364H12.24v4.474h6.482a5.54 5.54 0 0 1-2.402 3.63v3.016h3.887c2.275-2.095 3.588-5.176 3.588-8.756z" />
      <path fill="#34A853" d="M12.24 24c3.24 0 5.956-1.075 7.943-2.908l-3.887-3.016c-1.076.72-2.45 1.147-4.056 1.147-3.12 0-5.762-2.107-6.705-4.938H1.518v3.11A11.997 11.997 0 0 0 12.24 24z" />
      <path fill="#FBBC05" d="M5.535 14.285a7.19 7.19 0 0 1-.375-2.285c0-.793.136-1.563.375-2.285V6.605H1.518A11.997 11.997 0 0 0 .24 12c0 1.936.464 3.77 1.278 5.395z" />
      <path fill="#EA4335" d="M12.24 4.773c1.763 0 3.346.606 4.59 1.796l3.444-3.444C18.19 1.19 15.475 0 12.24 0 7.61 0 3.6 2.7 1.518 6.605l4.017 3.11c.943-2.831 3.585-4.938 6.705-4.938z" />
    </svg>
  );
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [params] = useSearchParams();
  // google sends the user back here with ?error= when it cannot sign them in
  const [error, setError] = useState<string | null>(
    params.has("error") ? "Google sign in failed. Try another method." : null
  );
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [showCredentials, setShowCredentials] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await loginRequest(email, password);
      login();
      navigate("/dashboard");
    } catch (err) {
      const message = isAxiosError(err)
        ? err.response?.data?.message ?? "Invalid email or password."
        : "Something went wrong. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  async function handleTryDemo() {
    setDemoLoading(true);
    setError(null);

    try {
      await tryDemoRequest();
      login();
      navigate("/dashboard");
    } catch (err) {
      const message = isAxiosError(err)
        ? err.response?.data?.message ?? "Could not load demo environment."
        : "Something went wrong. Please try again.";
      setError(message);
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <div className="landing flex min-h-screen flex-col-reverse bg-white leading-[1.55] text-hp-ink lg:flex-row">
      <div className="relative flex flex-col justify-between gap-10 overflow-clip bg-hp-green-dark px-6 py-10 text-white sm:px-14 lg:flex-[1_1_560px]">
        <img src="/landing/stethoscope-blue.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="relative">
          <Logo />
        </div>

        <div className="relative max-w-[460px]">
          <h2 className="mb-4 text-4xl font-bold leading-[1.08] tracking-[-0.03em] sm:text-[46px]">Your demo clinic is ready.</h2>
          <p className="mb-7 text-lg text-hp-mint-light">
            Sample patients with past consultations are already loaded, so you can open a chart and ask it something.
          </p>
          <div className="overflow-clip rounded-[10px] bg-white text-[15px] text-hp-ink">
            {PREVIEW_PATIENTS.map((patient, i) => (
              <div
                key={patient.name}
                className="flex animate-turn justify-between gap-3 border-b border-[#E4EBE9] px-4.5 py-3 last:border-b-0"
                style={{ animationDuration: "9s", animationDelay: `${i * 3}s` }}
              >
                <strong>{patient.name}</strong>
                <span className="text-hp-ink-2">{patient.reason}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-[13px] text-hp-mint">All patients are fictional. Portfolio project, not a certified medical product.</p>
      </div>

      <div className="flex flex-col px-6 py-8 sm:px-10 lg:flex-[1_1_480px]">
        <Link to="/" className="inline-flex min-h-11 items-center self-end font-medium text-hp-ink-2 hover:text-hp-green">
          ← Back to home
        </Link>

        <div className="mx-auto flex w-full max-w-[380px] flex-1 flex-col justify-center py-8">
          <h1 className="mb-2 text-[34px] font-bold tracking-[-0.03em]">Try HealthPer</h1>
          <p className="mb-6 text-hp-ink-2">No account needed for the demo.</p>

          {error && (
            <div role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleTryDemo}
            disabled={demoLoading || loading}
            className={`${pillButton} bg-hp-green text-white shadow-lg shadow-hp-green/30 hover:bg-hp-green-dark`}
          >
            {demoLoading ? "Preparing your demo…" : "Enter the demo →"}
          </button>

          <div className="my-7 flex items-center gap-3.5 text-[13px] text-[#6B7975]">
            <span className="h-px flex-1 bg-[#DCE4E2]" />
            or use your own account
            <span className="h-px flex-1 bg-[#DCE4E2]" />
          </div>

          <button
            type="button"
            onClick={() => {
              window.location.href = `${API_URL}/auth/google`;
            }}
            disabled={loading || demoLoading}
            className={`${pillButton} border border-[#CFDAD7] bg-white hover:border-hp-green`}
          >
            <GoogleIcon />
            Continue with Google
          </button>

          <button
            type="button"
            onClick={() => setShowCredentials((v) => !v)}
            aria-expanded={showCredentials}
            aria-controls="credentials-form"
            className={`${pillButton} mt-2 text-hp-green`}
          >
            Sign in with email
          </button>

          <form id="credentials-form" onSubmit={handleLogin} className={`mt-4 flex-col gap-3.5 ${showCredentials ? "flex" : "hidden"}`}>
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-sm font-semibold">Email</label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="doctor@clinic.com"
                required
                className={authInputClass}
              />
            </div>

            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-sm font-semibold">Password</label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className={`${authInputClass} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-hp-ink-3 hover:text-hp-ink"
                >
                  {showPassword ? <EyeOff aria-hidden="true" className="h-4 w-4" /> : <Eye aria-hidden="true" className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Link to="/forgot-password" className="self-end text-sm text-hp-green underline">
              Forgot your password?
            </Link>

            <button type="submit" disabled={loading || demoLoading} className={authButtonClass}>
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>

        <p className="text-center text-[13px] text-[#6B7975]">Google OAuth and revocable HttpOnly sessions</p>
      </div>
    </div>
  );
}
