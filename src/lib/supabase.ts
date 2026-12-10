/**
 * Supabase client for accounts: email/password sign-up, Google sign-in and
 * two-factor authentication (authenticator app, TOTP).
 *
 * Only accounts live in Supabase. The rirekisho itself stays in the browser
 * (see storage.ts), so no CV data is sent to the server.
 *
 * The two values come from Vercel environment variables (or .env.local in
 * development). The publishable key is meant to be public: it ships in the
 * browser bundle, and Supabase limits what it can do. See SETUP_AUTH.md.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

/** False until both environment variables are set; the UI then shows a setup notice. */
export const authConfigured = Boolean(url && key);

export const supabase: SupabaseClient | null = authConfigured
  ? createClient(url!, key!, {
      auth: {
        flowType: "pkce", // OAuth returns a one-time code, exchanged in the browser
        detectSessionInUrl: true,
        persistSession: true,
      },
    })
  : null;
