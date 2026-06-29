/// <reference types="vite/client" />
import { createClient } from "@supabase/supabase-js";

const rawUrl = import.meta.env.VITE_SUPABASE_URL || "";
const supabaseUrl = rawUrl.trim().replace(/\/rest\/v1\/?$/, "").replace(/\/auth\/v1\/?$/, "");
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || "").trim();

export const SUPABASE_STORAGE_BUCKET = "product-images";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabaseConfigurationMessage =
  "Supabase environment variables (VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY) are missing.";

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);

if (isSupabaseConfigured) {
  console.log("[Supabase] Client initialized successfully.");
  console.log(`[Supabase] URL: ${supabaseUrl.substring(0, 20)}...`);
} else {
  console.error("[Supabase] Configuration missing:", supabaseConfigurationMessage);
}

export function assertSupabaseConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error(supabaseConfigurationMessage);
  }
}

export function isMissingAuthSessionError(error: any) {
  const message = getErrorMessage(error).toLowerCase();
  return (
    message.includes("auth session missing") ||
    message.includes("session_not_found")
  );
}

export function getErrorMessage(error: any) {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  if (error && typeof error === "object") {
    if ("message" in error) return String((error as any).message || "");
    if ("error_description" in error) return String((error as any).error_description || "");
    if ("details" in error) return String((error as any).details || "");
    return JSON.stringify(error);
  }
  return String(error);
}

export function toReadableSupabaseError(error: any, fallback = "Supabase request failed.") {
  if (!isSupabaseConfigured) {
    return supabaseConfigurationMessage;
  }
  // Print exact errors instead of generic masking.
  return getErrorMessage(error) || fallback;
}

export function logSupabaseError(context: string, error: any) {
  console.error(`[Supabase] ${context}:`, error);
}
