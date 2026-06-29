import { Mail } from "lucide-react";
import { useState } from "react";
import AuthNotice from "../components/auth/AuthNotice";
import AuthShell from "../components/auth/AuthShell";
import { useAuth } from "../hooks/useAuth";
import { validateEmail } from "../lib/validation";

export default function ForgotPasswordPage({ onNavigate }) {
  const { sendPasswordReset, isSupabaseConfigured, configurationMessage } =
    useAuth();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const validationError = validateEmail(email);
    if (validationError) {
      setError(validationError);
      return;
    }

    setBusy(true);
    try {
      await sendPasswordReset(email);
      setSuccess("Password reset link sent. Please check your email.");
    } catch (authError) {
      setError(authError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Forgot Password"
      title="Reset your TBG account password securely."
      copy="Enter your email and Supabase will send a secure reset link to your inbox."
    >
      <form onSubmit={submit} className="space-y-4">
        <AuthNotice>{error}</AuthNotice>
        <AuthNotice type="success">{success}</AuthNotice>
        {!isSupabaseConfigured && <AuthNotice>{configurationMessage}</AuthNotice>}

        <label className="block">
          <span className="form-label">Email</span>
          <input
            className="form-input"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            type="email"
            autoComplete="email"
          />
        </label>

        <button
          type="submit"
          disabled={busy || !isSupabaseConfigured}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[8px] bg-ink px-5 text-sm font-extrabold uppercase tracking-[0.14em] text-porcelain transition hover:bg-bronze disabled:cursor-not-allowed disabled:opacity-55"
        >
          <Mail className="h-4 w-4" />
          {busy ? "Sending..." : "Send Reset Link"}
        </button>

        <button
          type="button"
          onClick={() => onNavigate("/signin")}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-[8px] border border-espresso/10 bg-white/80 px-4 text-sm font-bold text-espresso transition hover:border-champagne"
        >
          Back to sign in
        </button>
      </form>
    </AuthShell>
  );
}
