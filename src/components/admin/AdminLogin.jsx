import { LockKeyhole } from "lucide-react";
import { useState } from "react";

export default function AdminLogin({ onLogin, isSupabaseConfigured }) {
  const [email, setEmail] = useState(
    import.meta.env.VITE_DEMO_ADMIN_EMAIL || "admin@thebottlegallery.com",
  );
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onLogin(email, password);
    } catch (loginError) {
      setError(loginError.message || "Login failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-boho-radial px-4 py-24">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-[8px] border border-white/70 bg-white/70 p-6 shadow-premium backdrop-blur-xl sm:p-8"
      >
        <div className="grid h-14 w-14 place-items-center rounded-full bg-ink text-champagne">
          <LockKeyhole className="h-6 w-6" />
        </div>
        <p className="mt-6 section-kicker">Admin Login</p>
        <h1 className="font-display text-4xl leading-tight text-ink">
          Secure catalog access.
        </h1>

        {!isSupabaseConfigured && (
          <p className="mt-4 rounded-[8px] border border-champagne/45 bg-porcelain p-3 text-sm leading-6 text-espresso/70">
            Demo login: admin@thebottlegallery.com / admin123
          </p>
        )}

        {error && (
          <p className="mt-4 rounded-[8px] border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <label className="mt-6 block">
          <span className="form-label">Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="form-input"
            required
          />
        </label>
        <label className="mt-4 block">
          <span className="form-label">Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="form-input"
            required
          />
        </label>

        <button
          type="submit"
          disabled={busy}
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-[8px] bg-ink px-5 text-sm font-bold uppercase tracking-[0.14em] text-porcelain transition hover:bg-bronze disabled:opacity-50"
        >
          {busy ? "Checking..." : "Login"}
        </button>
      </form>
    </main>
  );
}
