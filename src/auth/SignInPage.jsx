import { ArrowRight, LogIn } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import AuthNotice from "../components/auth/AuthNotice";
import AuthShell from "../components/auth/AuthShell";
import { useAuth } from "../hooks/useAuth";
import { firstError, validateEmail, validatePassword } from "../lib/validation";

export default function SignInPage({ onNavigate }) {
  const { signIn, isSupabaseConfigured, configurationMessage } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [checkingOwner, setCheckingOwner] = useState(true);
  const [hasOwner, setHasOwner] = useState(true);

  useEffect(() => {
    if (isSupabaseConfigured) {
      supabase.from("admins").select("id", { count: "exact", head: true }).then(({ count, error }) => {
        // If there's an error (like table missing), we'll assume there is no store owner
        // so they don't get stuck in checking state forever.
        setHasOwner(count > 0);
        setCheckingOwner(false);
      });
    } else {
      setCheckingOwner(false);
    }
  }, [isSupabaseConfigured]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");

    const validationError = firstError(
      validateEmail(form.email),
      validatePassword(form.password),
    );

    if (validationError) {
      setError(validationError);
      return;
    }

      setBusy(true);
    try {
      const data = await signIn(form);
      onNavigate(data.isAdmin ? "/admin" : "/dashboard");
    } catch (authError) {
      setError(authError.message);
    } finally {
      setBusy(false);
    }
  }

  if (checkingOwner) {
    return null; // Or a loading spinner
  }

  if (!hasOwner) {
    return (
      <AuthShell
        eyebrow="Setup Wizard"
        title="Welcome! Let's create your Store Owner account."
        copy="Your database is ready. Create the very first account to claim Super Admin privileges."
      >
        <button
          onClick={() => onNavigate("/signup")}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[8px] bg-ink px-5 text-sm font-extrabold uppercase tracking-[0.14em] text-porcelain transition hover:bg-bronze"
        >
          Create Owner Account
          <ArrowRight className="h-4 w-4" />
        </button>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="Sign In"
      title="Welcome back to your TBG account."
      copy="Access your profile, dashboard, and admin tools if your email is configured as the TBG admin."
    >
      <form onSubmit={submit} className="space-y-4">
        <AuthNotice>{error}</AuthNotice>
        {!isSupabaseConfigured && <AuthNotice>{configurationMessage}</AuthNotice>}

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
            placeholder="Your password"
            type="password"
            autoComplete="current-password"
          />
        </label>

        <button
          type="submit"
          disabled={busy || !isSupabaseConfigured}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[8px] bg-ink px-5 text-sm font-extrabold uppercase tracking-[0.14em] text-porcelain transition hover:bg-bronze disabled:cursor-not-allowed disabled:opacity-55"
        >
          <LogIn className="h-4 w-4" />
          {busy ? "Signing in..." : "Sign In"}
        </button>

        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onNavigate("/forgot-password")}
            className="inline-flex min-h-11 items-center justify-center rounded-[8px] border border-espresso/10 bg-white/80 px-4 text-sm font-bold text-espresso transition hover:border-champagne"
          >
            Forgot password?
          </button>
          <button
            type="button"
            onClick={() => onNavigate("/signup")}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[8px] border border-espresso/10 bg-white/80 px-4 text-sm font-bold text-espresso transition hover:border-champagne"
          >
            Create account
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </AuthShell>
  );
}
