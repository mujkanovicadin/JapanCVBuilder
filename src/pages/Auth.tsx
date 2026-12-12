/**
 * Account screens: sign up, log in, forgotten password, new password, and the
 * optional two-factor screens (turn on an authenticator app at /two-factor,
 * then enter its code at every log-in).
 *
 * Flow: sign up or log in (email+password or Google) -> session at aal1 ->
 * editor. With two-factor on: enter the code -> session at aal2 -> editor.
 * authStep.ts decides which of these the visitor needs.
 */
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { cleanOtp, passwordProblem, safeNext } from "../lib/authStep";
import { linkTo, navigate } from "../lib/router";
import { authConfigured, supabase } from "../lib/supabase";
import type { AuthState } from "../lib/useAuth";

export type AuthMode = "signup" | "login" | "forgot" | "two-factor";

interface Props {
  mode: AuthMode;
  auth: AuthState;
  next: string | null;
}

/** Plain-English messages for the Supabase errors people actually hit. */
function explain(error: { code?: string; message: string }): string {
  switch (error.code) {
    case "invalid_credentials":
      return "Email or password is wrong.";
    case "email_not_confirmed":
      return "Confirm your email first. We sent you a link when you signed up.";
    case "user_already_exists":
      return "An account with this email already exists. Log in instead.";
    case "weak_password":
      return "Choose a longer password with letters and numbers.";
    case "mfa_verification_failed":
      return "That code didn't work. Codes change every 30 seconds, so type the newest one.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Too many tries. Wait a minute, then try again.";
    default:
      return error.message || "Something went wrong. Try again.";
  }
}

/** The sheet of paper every account screen sits on. */
function Sheet({ title, lead, children }: { title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <main className="auth">
      <a className="auth-brand" href="/" onClick={linkTo("/")}>
        <span className="seal" aria-hidden="true">
          履
        </span>
        Japan CV Builder
      </a>
      <section className="auth-sheet" aria-labelledby="auth-title">
        <h1 id="auth-title">{title}</h1>
        {lead && <p className="auth-lead">{lead}</p>}
        {children}
      </section>
    </main>
  );
}

function ErrorText({ text }: { text: string }) {
  return text ? (
    <p className="auth-error" role="alert">
      {text}
    </p>
  ) : null;
}

function GoogleButton({ next }: { next: string }) {
  const [error, setError] = useState("");
  async function go() {
    const { error } = await supabase!.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}${next}` },
    });
    if (error) setError(explain(error));
  }
  return (
    <>
      <button type="button" className="google" onClick={go}>
        {/* Google's "G" mark, as their sign-in branding guidelines require next to the label. */}
        <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
        </svg>
        Continue with Google
      </button>
      <ErrorText text={error} />
    </>
  );
}

function PasswordField(props: { value: string; onChange: (v: string) => void; autoComplete: string; hint?: string }) {
  const [shown, setShown] = useState(false);
  return (
    <label className="field">
      <span className="field-label">Password</span>
      <span className="password">
        <input
          type={shown ? "text" : "password"}
          required
          autoComplete={props.autoComplete}
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
        />
        <button type="button" className="ghost" onClick={() => setShown(!shown)} aria-pressed={shown}>
          {shown ? "Hide" : "Show"}
        </button>
      </span>
      {props.hint && <span className="field-hint">{props.hint}</span>}
    </label>
  );
}

/* ---------- sign up, log in, forgot password ---------- */

type FormMode = Exclude<AuthMode, "two-factor">;

function Credentials({ mode, next }: { mode: FormMode; next: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (mode === "signup") {
      const problem = passwordProblem(password);
      if (problem) return setError(problem);
    }
    setBusy(true);
    const auth = supabase!.auth;
    const result =
      mode === "signup"
        ? await auth.signUp({ email, password, options: { emailRedirectTo: `${location.origin}${next}` } })
        : mode === "login"
          ? await auth.signInWithPassword({ email, password })
          : await auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/login` });
    setBusy(false);
    if (result.error) return setError(explain(result.error));
    if (mode === "forgot") return setSent(true);
    // Sign-up with email confirmation on returns no session until the link is clicked.
    if (mode === "signup" && !("session" in result.data && result.data.session)) return setSent(true);
  }

  if (sent) {
    return (
      <Sheet
        title="Check your email"
        lead={
          mode === "forgot"
            ? `If ${email} has an account, a link to choose a new password is on its way.`
            : `We sent a confirmation link to ${email}. Open it on this device to continue.`
        }
      >
        <p className="auth-small">Nothing after a few minutes? Check the spam folder, or go back and try again.</p>
        <button type="button" className="ghost" onClick={() => setSent(false)}>
          Back
        </button>
      </Sheet>
    );
  }

  const titles: Record<FormMode, string> = {
    signup: "Create your free account",
    login: "Log in",
    forgot: "Reset your password",
  };
  const leads: Record<FormMode, string> = {
    signup: "Optional: the editor works without one. An account gives you your own copy in this browser and lets you add two-factor sign-in. Your rirekisho itself stays on this device.",
    login: "Welcome back.",
    forgot: "Enter your account email and we'll send you a link to choose a new password.",
  };

  return (
    <Sheet title={titles[mode]} lead={leads[mode]}>
      {mode !== "forgot" && (
        <>
          <GoogleButton next={next} />
          <p className="auth-or">
            <span>or with email</span>
          </p>
        </>
      )}
      <form onSubmit={submit}>
        <label className="field">
          <span className="field-label">Email</span>
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {mode !== "forgot" && (
          <PasswordField
            value={password}
            onChange={setPassword}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            hint={mode === "signup" ? "At least 10 characters, with letters and numbers." : undefined}
          />
        )}
        <ErrorText text={error} />
        <button type="submit" className="primary wide" disabled={busy}>
          {busy ? "One moment…" : mode === "signup" ? "Create account" : mode === "login" ? "Log in" : "Send reset link"}
        </button>
      </form>
      <p className="auth-switch">
        {mode === "signup" && (
          <>
            Already have an account?{" "}
            <a href="/login" onClick={linkTo("/login")}>
              Log in
            </a>
          </>
        )}
        {mode === "login" && (
          <>
            New here?{" "}
            <a href="/signup" onClick={linkTo("/signup")}>
              Create an account
            </a>
            <br />
            <a href="/forgot" onClick={linkTo("/forgot")}>
              Forgot your password?
            </a>
          </>
        )}
        {mode === "forgot" && (
          <a href="/login" onClick={linkTo("/login")}>
            Back to log in
          </a>
        )}
      </p>
      <p className="auth-small">
        {mode === "signup" && "By creating an account you agree to how we handle your data: "}
        <a href="/privacy" onClick={linkTo("/privacy")}>
          Privacy policy
        </a>
        {" · "}
        <a href="/app" onClick={linkTo("/app")}>
          Use the editor without an account
        </a>
      </p>
    </Sheet>
  );
}

/* ---------- new password after a reset link ---------- */

function NewPassword({ auth }: { auth: AuthState }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    const problem = passwordProblem(password);
    if (problem) return setError(problem);
    setBusy(true);
    const { error } = await supabase!.auth.updateUser({ password });
    setBusy(false);
    if (error) return setError(explain(error));
    await auth.refresh();
    navigate("/app", true);
  }
  return (
    <Sheet title="Choose a new password">
      <form onSubmit={submit}>
        <PasswordField value={password} onChange={setPassword} autoComplete="new-password" hint="At least 10 characters, with letters and numbers." />
        <ErrorText text={error} />
        <button type="submit" className="primary wide" disabled={busy}>
          Save password
        </button>
      </form>
    </Sheet>
  );
}

/* ---------- two-factor: set up, then verify ---------- */

function CodeForm({ onSubmit, label }: { onSubmit: (code: string) => Promise<string | null>; label: string }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const problem = await onSubmit(code);
    setBusy(false);
    if (problem) {
      setError(problem);
      setCode("");
    }
  }
  return (
    <form onSubmit={submit}>
      <label className="field">
        <span className="field-label">{label}</span>
        <input
          className="otp"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={7}
          placeholder="123 456"
          required
          value={code}
          onChange={(e) => setCode(cleanOtp(e.target.value))}
        />
      </label>
      <ErrorText text={error} />
      <button type="submit" className="primary wide" disabled={busy || code.length !== 6}>
        {busy ? "Checking…" : "Confirm code"}
      </button>
    </form>
  );
}

function SignOutLink() {
  return (
    <p className="auth-switch">
      <button type="button" className="link" onClick={() => supabase!.auth.signOut().then(() => navigate("/", true))}>
        Sign out
      </button>
    </p>
  );
}

function Enroll({ auth, next }: { auth: AuthState; next: string }) {
  // Already on: nothing to set up.
  useEffect(() => {
    if (auth.has2fa) navigate(next, true);
  }, [auth.has2fa, next]);

  const [factor, setFactor] = useState<{ id: string; qr: string; secret: string } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      const mfa = supabase!.auth.mfa;
      // Remove half-finished set-ups (e.g. the page was closed before the code was entered).
      const { data: list } = await mfa.listFactors();
      for (const f of list?.all ?? []) {
        if (f.factor_type === "totp" && f.status === "unverified") await mfa.unenroll({ factorId: f.id });
      }
      const { data, error } = await mfa.enroll({ factorType: "totp", friendlyName: `Authenticator ${Date.now()}` });
      if (!active) return;
      if (error) return setError(explain(error));
      setFactor({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
    })();
    return () => {
      active = false;
    };
  }, []);

  async function verify(code: string) {
    const { error } = await supabase!.auth.mfa.challengeAndVerify({ factorId: factor!.id, code });
    if (error) return explain(error);
    await auth.refresh();
    navigate(next, true);
    return null;
  }

  return (
    <Sheet
      title="Turn on two-factor sign-in"
      lead="Optional. After this, logging in also asks for a 6-digit code from your phone, so a stolen password isn't enough. Use any authenticator app: Google Authenticator, Microsoft Authenticator, 1Password or Authy."
    >
      <ol className="auth-steps">
        <li>Open the app and choose to add an account, then scan this code.</li>
        <li>Type the 6-digit code the app shows.</li>
      </ol>
      <div className="qr">
        {factor ? (
          <img src={factor.qr} alt="QR code to add Japan CV Builder to your authenticator app" width={180} height={180} />
        ) : (
          <div className="qr-placeholder" aria-label="Preparing the QR code" />
        )}
      </div>
      {factor && (
        <details className="secret">
          <summary>Can't scan? Enter this key instead</summary>
          <code>{factor.secret.match(/.{1,4}/g)?.join(" ")}</code>
        </details>
      )}
      <ErrorText text={error} />
      {factor && <CodeForm label="Code from the app" onSubmit={verify} />}
      <p className="auth-switch">
        <a href={next} onClick={linkTo(next)}>
          Not now, back to my rirekisho
        </a>
      </p>
    </Sheet>
  );
}

function Verify({ auth, next }: { auth: AuthState; next: string }) {
  async function verify(code: string) {
    const mfa = supabase!.auth.mfa;
    const { data } = await mfa.listFactors();
    const factor = data?.totp[0];
    if (!factor) return "No authenticator found on this account.";
    const { error } = await mfa.challengeAndVerify({ factorId: factor.id, code });
    if (error) return explain(error);
    await auth.refresh();
    navigate(next, true);
    return null;
  }
  return (
    <Sheet title="Enter your code" lead={`Signed in as ${auth.user?.email ?? "you"}. Open your authenticator app for the 6-digit code.`}>
      <CodeForm label="Code from the app" onSubmit={verify} />
      <p className="auth-small">
        Lost your phone? Contact the site owner to reset two-factor sign-in on your account. Your rirekisho is safe: it is
        stored in your browser, not in the account.
      </p>
      <SignOutLink />
    </Sheet>
  );
}

/* ---------- page ---------- */

export function AuthPage({ mode, auth, next }: Props) {
  const target = safeNext(next);

  useEffect(() => {
    if (mode !== "two-factor" && auth.step === "ready" && !auth.recovering) navigate(target, true);
  }, [mode, auth.step, auth.recovering, target]);

  if (!authConfigured) {
    return (
      <Sheet title="Accounts aren't switched on yet" lead="This copy of Japan CV Builder has no sign-in service connected.">
        <p className="auth-small">
          The site owner needs to add the Supabase settings described in SETUP_AUTH.md, then redeploy.
        </p>
      </Sheet>
    );
  }
  if (auth.loading) return <Sheet title="Checking your session…"><div className="qr-placeholder slim" /></Sheet>;
  if (auth.recovering) return <NewPassword auth={auth} />;
  if (auth.step === "verify-2fa") return <Verify auth={auth} next={target} />;
  if (mode === "two-factor" && auth.step === "ready") return <Enroll auth={auth} next={target} />;
  // Signed out on /two-factor: log in first, then come back to it.
  if (mode === "two-factor") return <Credentials mode="login" next="/two-factor?next=/app" />;
  return <Credentials mode={mode} next={target} />;
}
