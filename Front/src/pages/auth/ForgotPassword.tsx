import { useState } from "react";
import { forgotPasswordRequest } from "@/services/auth.service";
import AuthCard, { authButtonClass, authInputClass } from "./AuthCard";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await forgotPasswordRequest(email);
      setMessage(result.message);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard title="Reset your password">
      {message ? (
        <p role="status" className="text-sm leading-relaxed">{message}</p>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <label htmlFor="forgot-email" className="text-sm font-semibold">Email</label>
          <input id="forgot-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={authInputClass} />
          <button type="submit" disabled={loading} className={authButtonClass}>
            {loading ? "Sending…" : "Send reset link"}
          </button>
        </form>
      )}
    </AuthCard>
  );
}
