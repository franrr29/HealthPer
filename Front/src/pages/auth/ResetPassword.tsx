import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { isAxiosError } from "axios";
import { resetPasswordRequest } from "@/services/auth.service";
import AuthCard, { authButtonClass, authInputClass } from "./AuthCard";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const [password, setPassword] = useState("");
  const [isDone, setIsDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    setError(null);

    try {
      await resetPasswordRequest(token, password);
      setIsDone(true);
    } catch (err) {
      setError((isAxiosError(err) && err.response?.data?.message) || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard title="Choose a new password">
      {!token && <p role="alert" className="text-sm">This link is incomplete. Ask for a new one.</p>}
      {token && isDone && <p role="status" className="text-sm">Password updated. You can sign in now.</p>}
      {token && !isDone && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <label htmlFor="new-password" className="text-sm font-semibold">New password</label>
          <input id="new-password" type="password" autoComplete="new-password" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} className={authInputClass} />
          <button type="submit" disabled={loading} className={authButtonClass}>
            {loading ? "Saving…" : "Save password"}
          </button>
        </form>
      )}
    </AuthCard>
  );
}
