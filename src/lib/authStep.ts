/**
 * Decides which screen a visitor must see before the editor. Kept free of
 * Supabase and React so it can be unit-tested.
 *
 * Supabase reports two "assurance levels" for a session:
 *  - aal1: signed in with one factor (password or Google)
 *  - aal2: also passed the authenticator-app code
 * currentLevel is what this session has; nextLevel is what it could reach.
 * nextLevel is aal2 only when the account has a verified authenticator.
 *
 * Two-factor is optional. An account without an authenticator is ready at
 * aal1; once someone turns it on, every log-in asks for the code.
 */
export type AuthStep = "signed-out" | "verify-2fa" | "ready";

export type Level = "aal1" | "aal2" | null;

export function authStep(signedIn: boolean, currentLevel: Level, nextLevel: Level): AuthStep {
  if (!signedIn) return "signed-out";
  if (nextLevel === "aal2" && currentLevel !== "aal2") return "verify-2fa"; // turned on, not yet used this session
  return "ready";
}

/** A 6-digit code from an authenticator app, spaces allowed while typing. */
export function cleanOtp(input: string): string {
  return input.replace(/\D/g, "").slice(0, 6);
}

/** Basic password rule shown at sign-up. Supabase enforces its own minimum too. */
export function passwordProblem(password: string): string | null {
  if (password.length < 10) return "Use at least 10 characters.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return "Mix letters and numbers.";
  return null;
}

/** Only allow redirects to paths inside this site, never to another domain. */
export function safeNext(next: string | null): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/app";
}
