import { KeyRound } from "lucide-react";
import { useState } from "react";
import AuthNotice from "../components/auth/AuthNotice";
import AuthShell from "../components/auth/AuthShell";
import { useAuth } from "../hooks/useAuth";
import {
  firstError,
  validatePassword,
  validatePasswordMatch,
} from "../lib/validation";

export default function ResetPasswordPage({ onNavigate }) {
  const { updatePassword, isSupabaseConfigured, configurationMessage } =
    useAuth();
  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");

    const validationError = firstError(
      validatePassword(form.password),
      validatePasswordMatch(form.password, form.confirmPassword),
    );

    if (validationError) {
      setError(validationError);
      return;
    }

    setBusy(true);
    try {
      await updatePassword(form.password);
      onNavigate("/dashboard");
    } catch (authError) {
      setError(authError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      eyebrow="New Password"
      title="Choose a strong new password."
      copy="Use at least 8 characters. After updating, you can continue to your dashboard."
    >
      <form onSubmit={submit} className="space-y-4">
        <AuthNotice>{error}</AuthNotice>
        {!isSupabaseConfigured && <AuthNotice>{configurationMessage}</AuthNotice>}

        <label className="block">
          <span className="form-label">New Password</span>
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
          <KeyRound className="h-4 w-4" />
          {busy ? "Updating..." : "Update Password"}
        </button>
      </form>
    </AuthShell>
  );
}
