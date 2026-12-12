/**
 * Root: picks the page for the current URL.
 *
 *   /            landing page (public), English
 *   /vi …        the landing page in another language (see src/i18n/landing.ts)
 *   /privacy     privacy policy
 *   /signup      create an account (email or Google)
 *   /login       log in
 *   /forgot      request a password-reset email
 *   /two-factor  turn on the optional authenticator-app code
 *   /app         the editor. Works without an account (saved as "guest" in this
 *                browser); signed-in users get their own copy, plus the code
 *                step if they turned two-factor on.
 *
 * The editor and the account screens load on demand, so the landing page stays light.
 * The guard runs in the browser. That is enough here because the CV itself
 * never leaves the browser; if CVs are ever stored in Supabase, the database
 * must also require aal2 in its row-level security policies (see SETUP_AUTH.md).
 */
import { lazy, Suspense } from "react";
import { isLang } from "./i18n/landing";
import { useLocation } from "./lib/router";
import { useAuth } from "./lib/useAuth";
import { Landing } from "./pages/Landing";

const AuthPage = lazy(() => import("./pages/Auth").then((m) => ({ default: m.AuthPage })));
const Editor = lazy(() => import("./pages/Editor").then((m) => ({ default: m.Editor })));
const Privacy = lazy(() => import("./pages/Privacy").then((m) => ({ default: m.Privacy })));

export default function App() {
  return (
    <Suspense fallback={<div className="page-loading" aria-label="Loading" />}>
      <Route />
    </Suspense>
  );
}

function Route() {
  const { path, query } = useLocation();
  const auth = useAuth();

  if (path === "/signup") return <AuthPage mode="signup" auth={auth} next={query.get("next")} />;
  if (path === "/login") return <AuthPage mode="login" auth={auth} next={query.get("next")} />;
  if (path === "/two-factor") return <AuthPage mode="two-factor" auth={auth} next={query.get("next") ?? "/app"} />;
  if (path === "/forgot") return <AuthPage mode="forgot" auth={auth} next={null} />;
  if (path === "/privacy") return <Privacy />;
  if (path === "/app") {
    // Still checking the session, setting a new password, or the two-factor code is due:
    // the account screen shows the right step.
    if (auth.loading || auth.recovering || auth.step === "verify-2fa") return <AuthPage mode="login" auth={auth} next="/app" />;
    if (auth.step === "ready" && auth.user) return <Editor key={auth.user.id} user={auth.user} has2fa={auth.has2fa} />;
    return <Editor key="guest" user={null} has2fa={false} />;
  }
  const lang = path.split("/")[1] ?? "";
  return <Landing auth={auth} lang={isLang(lang) ? lang : "en"} />;
}
