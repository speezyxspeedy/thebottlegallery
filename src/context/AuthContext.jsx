import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import {
  assertSupabaseConfigured,
  isMissingAuthSessionError,
  isSupabaseConfigured,
  logSupabaseError,
  supabase,
  supabaseConfigurationMessage,
  toReadableSupabaseError,
} from "../lib/supabase";

import { AuthContext } from "./AuthContextObj";

async function checkAdminAccess(user) {
  if (!user?.email) return { isAdmin: false, role: "customer" };
  const userEmail = user.email.toLowerCase();

  const adminEmails = ["gshubh349@gmail.com", "ssmishra15197@gmail.com"];
  const isHardcodedAdmin = adminEmails.includes(userEmail);

  let dbIsAdmin = false;
  let dbRole = "customer";

  try {
    // Check admins table
    const { data: adminData, error: adminError } = await supabase
      .from("admins")
      .select("role")
      .eq("email", userEmail)
      .maybeSingle();

    if (adminData && !adminError) {
      const role = (adminData.role || "customer").toLowerCase();
      if (role === "super_admin" || role === "admin") {
        dbIsAdmin = true;
        dbRole = role;
      }
    } else {
      // Check profiles table fallback
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (profileData && !profileError) {
        const role = (profileData.role || "customer").toLowerCase();
        if (role === "super_admin" || role === "admin") {
          dbIsAdmin = true;
          dbRole = role;
        }
      }
    }
  } catch (error) {
    console.error("Error checking DB roles:", error);
  }

  const isAdmin = isHardcodedAdmin || dbIsAdmin;
  const finalRole = isHardcodedAdmin && !dbIsAdmin ? "super_admin" : dbRole;

  console.log("Current user email:", user.email);
  console.log("Admin emails:", adminEmails);
  console.log("Is Admin:", isAdmin, "(Hardcoded:", isHardcodedAdmin, "DB:", dbIsAdmin, ")");

  return {
    isAdmin,
    role: finalRole,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adminLoading, setAdminLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userRole, setUserRole] = useState("customer");
  const [authError, setAuthError] = useState("");

  const resolveUser = useCallback(async (nextUser, nextSession = null) => {
    setUser(nextUser || null);
    setSession(nextSession || null);
    setIsAdmin(false);
    setUserRole("customer");
    setAuthError("");

    if (!nextUser) return false;

    setAdminLoading(true);
    try {
      const { isAdmin: nextIsAdmin, role } = await checkAdminAccess(nextUser);
      setIsAdmin(nextIsAdmin);
      setUserRole(role);
      return nextIsAdmin;
    } catch (error) {
      logSupabaseError("Check admin access", error);
      setAuthError(toReadableSupabaseError(error));
      return false;
    } finally {
      setAdminLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase.auth.getUser();

        if (!active) return;

        if (error && !isMissingAuthSessionError(error)) {
          throw error;
        }

        const { data: sessionData } = await supabase.auth.getSession();
        
        await resolveUser(data?.user || null, sessionData?.session || null);
      } catch (error) {
        if (!active) return;
        logSupabaseError("Load auth user", error);
        setAuthError(toReadableSupabaseError(error));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadUser();

    if (!isSupabaseConfigured) {
      return () => {
        active = false;
      };
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      resolveUser(nextSession?.user || null, nextSession || null).finally(() => {
        if (active) setLoading(false);
      });
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [resolveUser]);

  const signUp = useCallback(
    async ({ fullName, email, password }) => {
      try {
        assertSupabaseConfigured();
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
            },
          },
        });

        if (error) throw error;
        const nextIsAdmin = await resolveUser(
          data.session?.user || null,
          data.session || null,
        );
        return { ...data, isAdmin: nextIsAdmin };
      } catch (error) {
        logSupabaseError("Sign up", error);
        throw new Error(toReadableSupabaseError(error));
      }
    },
    [resolveUser],
  );

  const signIn = useCallback(
    async ({ email, password }) => {
      try {
        assertSupabaseConfigured();
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          if (error.message.includes("Invalid login credentials")) {
            const { data: adminExists } = await supabase
              .from("admins")
              .select("id")
              .eq("email", email.trim())
              .maybeSingle();

            if (!adminExists) {
              throw new Error("Admin account not found. Please create an account first.");
            }
          }
          throw error;
        }
        const nextIsAdmin = await resolveUser(data.user || null, data.session || null);
        return { ...data, isAdmin: nextIsAdmin };
      } catch (error) {
        logSupabaseError("Sign in", error);
        throw new Error(toReadableSupabaseError(error));
      }
    },
    [resolveUser],
  );

  const signOut = useCallback(async () => {
    try {
      assertSupabaseConfigured();
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      await resolveUser(null, null);
    } catch (error) {
      logSupabaseError("Sign out", error);
      throw new Error(toReadableSupabaseError(error));
    }
  }, [resolveUser]);

  const sendPasswordReset = useCallback(async (email) => {
    try {
      assertSupabaseConfigured();
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;
    } catch (error) {
      logSupabaseError("Send password reset", error);
      throw new Error(toReadableSupabaseError(error));
    }
  }, []);

  const updatePassword = useCallback(
    async (password) => {
      try {
        assertSupabaseConfigured();
        const { data, error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        await resolveUser(data.user || null, session);
        return data;
      } catch (error) {
        logSupabaseError("Update password", error);
        throw new Error(toReadableSupabaseError(error));
      }
    },
    [resolveUser, session],
  );

  const value = useMemo(
    () => ({
      user,
      session,
      loading,
      adminLoading,
      isAdmin,
      userRole,
      authError,
      isSupabaseConfigured,
      configurationMessage: supabaseConfigurationMessage,
      signUp,
      signIn,
      signOut,
      sendPasswordReset,
      updatePassword,
    }),
    [
      user,
      session,
      loading,
      adminLoading,
      isAdmin,
      userRole,
      authError,
      signUp,
      signIn,
      signOut,
      sendPasswordReset,
      updatePassword,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
