import { ArrowRight, UserPlus } from "lucide-react";
import { useState } from "react";
import AuthNotice from "../components/auth/AuthNotice";
import AuthShell from "../components/auth/AuthShell";
import { useAuth } from "../hooks/useAuth";
import {
  firstError,
  validateEmail,
  validatePassword,
  validatePasswordMatch,
  validateRequired,
} from "../lib/validation";

export default function SignUpPage({ onNavigate }) {
  const { signUp, isSupabaseConfigured, configurationMessage } = useAuth();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const validationError = firstError(
      validateRequired(form.fullName, "Full name"),
      validateEmail(form.email),
      validatePassword(form.password),
      validatePasswordMatch(form.password, form.confirmPassword),
    );

    if (validationError) {
      setError(validationError);
      return;
    }

    setBusy(true);
    try {
      const data = await signUp(form);
      if (data.session) {
        onNavigate(data.isAdmin ? "/admin" : "/dashboard");
        return;
      }
      setSuccess("Account created. Please check your email to confirm your login.");
    } catch (authError) {
      setError(authError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Create Account"
      title="Join TBG and manage your handmade order profile."
      copy="Create a secure account for profile access now. Product ordering can still continue through WhatsApp and Etsy."
    >
      <form onSubmit={submit} className="space-y-4">
        <AuthNotice>{error}</AuthNotice>
        <AuthNotice type="success">{success}</AuthNotice>
        {!isSupabaseConfigured && <AuthNotice>{configurationMessage}</AuthNotice>}

        <label className="block">
          <span className="form-label">Full Name</span>
          <input
            className="form-input"
            value={form.fullName}
            onChange={(event) => update("fullName", event.target.value)}
            placeholder="Your full name"
            autoComplete="name"
          />
        </label>
        <label className="block">
          <span className="form-label">Email</span>
          <input
            className="form-input"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            placeholder="you@example.com"
            type="email"
            autoComplete="email"
          />
        </label>
        <label className="block">
          <span className="form-label">Password</span>
          <input
            className="form-input"
            value={form.password}
            onChange={(event) => update("password", event.target.value)}
            placeholder="Minimum 8 characters"
            type="password"
            autoComplete="new-password"
          />
        </label>
        <label className="block">
          <span className="form-label">Confirm Password</span>
          <input
            className="form-input"
            value={form.confirmPassword}
            onChange={(event) => update("confirmPassword", event.target.value)}
            placeholder="Repeat password"
            type="password"
            autoComplete="new-password"
          />
        </label>

        <button
          type="submit"
          disabled={busy || !isSupabaseConfigured}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[8px] bg-ink px-5 text-sm font-extrabold uppercase tracking-[0.14em] text-porcelain transition hover:bg-bronze disabled:cursor-not-allowed disabled:opacity-55"
        >
          <UserPlus className="h-4 w-4" />
          {busy ? "Creating..." : "Sign Up"}
        </button>

        <button
          type="button"
          onClick={() => onNavigate("/signin")}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[8px] border border-espresso/10 bg-white/80 px-4 text-sm font-bold text-espresso transition hover:border-champagne"
        >
          Already have an account?
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </AuthShell>
  );
}
