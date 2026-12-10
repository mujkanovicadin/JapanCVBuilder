/**
 * React hook that follows the Supabase session and works out the next auth
 * step (see authStep.ts). Every page reads the same state from here.
 */
import type { User } from "@supabase/supabase-js";
import { useCallback, useEffect, useState } from "react";
import { authStep, type AuthStep, type Level } from "./authStep";
import { supabase } from "./supabase";

export interface AuthState {
  loading: boolean;
  step: AuthStep;
  user: User | null;
  /** True right after the user opened a password-reset link from their email. */
  recovering: boolean;
  /** The account has a verified authenticator app (two-factor is on). */
  has2fa: boolean;
  /** Re-read the session and assurance level, e.g. after a 2FA code was accepted. */
  refresh: () => Promise<void>;
}

export function useAuth(): AuthState {
  const [loading, setLoading] = useState(Boolean(supabase));
  const [step, setStep] = useState<AuthStep>("signed-out");
  const [user, setUser] = useState<User | null>(null);
  const [recovering, setRecovering] = useState(false);
  const [has2fa, setHas2fa] = useState(false);

  const refresh = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase.auth.getSession();
    const session = data.session;
    let current: Level = null;
    let next: Level = null;
    if (session) {
      const aal = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      current = (aal.data?.currentLevel ?? null) as Level;
      next = (aal.data?.nextLevel ?? null) as Level;
    }
    setUser(session?.user ?? null);
    setHas2fa(next === "aal2");
    setStep(authStep(Boolean(session), current, next));
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    void refresh();
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setRecovering(true);
      if (event === "SIGNED_OUT") setRecovering(false);
      // Supabase advises not to await its own calls inside this callback, so defer.
      setTimeout(() => void refresh(), 0);
    });
    return () => data.subscription.unsubscribe();
  }, [refresh]);

  return { loading, step, user, recovering, has2fa, refresh };
}
