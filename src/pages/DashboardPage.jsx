import { LogOut, Mail, ShieldCheck, UserRound } from "lucide-react";
import { useState } from "react";
import AuthNotice from "../components/auth/AuthNotice";
import { useAuth } from "../hooks/useAuth";

export default function DashboardPage({ onNavigate }) {
  const { user, isAdmin, signOut } = useAuth();
  const [error, setError] = useState("");
  const fullName = user?.user_metadata?.full_name || "TBG customer";

  async function logout() {
    setError("");
    try {
      await signOut();
      onNavigate("/");
    } catch (logoutError) {
      setError(logoutError.message);
    }
  }

  return (
    <section className="min-h-[88svh] bg-boho-radial px-4 pb-16 pt-28 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="rounded-[8px] border border-white/70 bg-white/66 p-6 shadow-premium backdrop-blur-xl sm:p-8">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
            <div>
              <p className="section-kicker">User Dashboard</p>
              <h1 className="mt-3 font-display text-5xl leading-tight text-ink sm:text-6xl">
                Welcome, {fullName}.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-8 text-espresso/72">
                Your TBG profile is active. You can keep your account ready for
                future order history, custom requests, and product enquiries.
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex min-h-12 w-fit items-center justify-center gap-2 rounded-[8px] bg-ink px-5 text-sm font-extrabold uppercase tracking-[0.14em] text-porcelain transition hover:bg-bronze"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>

          <div className="mt-6">
            <AuthNotice>{error}</AuthNotice>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <ProfileCard icon={UserRound} label="Full Name" value={fullName} />
            <ProfileCard icon={Mail} label="Email" value={user?.email || "-"} />
            <ProfileCard
              icon={ShieldCheck}
              label="Access"
              value={isAdmin ? "Admin" : "Customer"}
            />
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate("/admin")}
              className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-[8px] border border-espresso/10 bg-white px-5 text-sm font-extrabold uppercase tracking-[0.14em] text-ink transition hover:border-champagne"
            >
              Open Admin Panel
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function ProfileCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-[8px] border border-white/70 bg-white/70 p-5 shadow-glow backdrop-blur">
      <span className="grid h-11 w-11 place-items-center rounded-[8px] bg-ink text-champagne">
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.18em] text-bronze">
        {label}
      </p>
      <p className="mt-2 break-words font-semibold text-ink">{value}</p>
    </div>
  );
}
