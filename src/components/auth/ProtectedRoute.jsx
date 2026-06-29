import { LockKeyhole, ShieldAlert } from "lucide-react";
import { useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";

export default function ProtectedRoute({
  children,
  adminOnly = false,
  onNavigate,
}) {
  const {
    user,
    loading,
    adminLoading,
    isAdmin,
    authError,
    isSupabaseConfigured,
    configurationMessage,
  } = useAuth();

  useEffect(() => {
    if (!loading && isSupabaseConfigured && !user) {
      onNavigate("/signin");
    }
  }, [loading, isSupabaseConfigured, user, onNavigate]);

  if (loading || (adminOnly && adminLoading)) {
    return <RouteState title="Checking session" copy="Please wait..." />;
  }

  if (!isSupabaseConfigured) {
    return (
      <RouteState
        icon={ShieldAlert}
        title="Authentication Not Configured"
        copy={configurationMessage}
      />
    );
  }

  if (authError) {
    return (
      <RouteState
        icon={ShieldAlert}
        title="Supabase Connection Error"
        copy={authError}
      />
    );
  }

  if (!user) {
    return (
      <RouteState
        title="Sign In Required"
        copy="Redirecting you to the sign in page."
      />
    );
  }

  if (adminOnly && !isAdmin) {
    return (
      <RouteState
        icon={ShieldAlert}
        title="Unauthorized Access"
        copy="You do not have administrator permissions."
      />
    );
  }

  return children;
}

export function PublicOnlyRoute({ children, onNavigate }) {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      onNavigate("/dashboard");
    }
  }, [loading, user, onNavigate]);

  if (loading) {
    return <RouteState title="Checking session" copy="Please wait..." />;
  }

  if (user) {
    return <RouteState title="Already signed in" copy="Opening dashboard." />;
  }

  return children;
}

function RouteState({ icon: Icon = LockKeyhole, title, copy }) {
  return (
    <section className="grid min-h-[78svh] place-items-center bg-boho-radial px-4 pb-16 pt-28 text-center sm:px-6 lg:px-8">
      <div className="max-w-lg rounded-[8px] border border-white/70 bg-white/70 p-8 shadow-premium backdrop-blur-xl">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-[8px] bg-ink text-champagne shadow-glow">
          <Icon className="h-6 w-6" />
        </span>
        <h1 className="mt-6 font-display text-4xl leading-tight text-ink">
          {title}
        </h1>
        <p className="mt-3 text-sm leading-7 text-espresso/70">{copy}</p>
      </div>
    </section>
  );
}
