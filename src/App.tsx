/**
 * Root: picks the page for the current URL and guards the editor.
 *
 *   /         landing page (public), English
 *   /vi …     the landing page in another language (see src/i18n/landing.ts)
 *   /signup   create an account (email or Google)
 *   /login    log in
 *   /forgot   request a password-reset email
 *   /two-factor  turn on the optional authenticator-app code
 *   /app      the editor: needs a session, plus the code if the account turned two-factor on
 *
 * The guard runs in the browser. That is enough here because the CV itself
 * never leaves the browser; if CVs are ever stored in Supabase, the database
 * must also require aal2 in its row-level security policies (see SETUP_AUTH.md).
 */
import { useEffect } from "react";
import { isLang } from "./i18n/landing";
import { navigate, useLocation } from "./lib/router";
import { authConfigured } from "./lib/supabase";
import { useAuth } from "./lib/useAuth";
import { AuthPage } from "./pages/Auth";
import { Editor } from "./pages/Editor";
import { Landing } from "./pages/Landing";

export default function App() {
  const { path, query } = useLocation();
  const auth = useAuth();

  // Logged-out visitors who open /app go to log in first, then come back.
  const needsLogin = path === "/app" && authConfigured && !auth.loading && auth.step === "signed-out";
  useEffect(() => {
    if (needsLogin) navigate("/login?next=/app", true);
  }, [needsLogin]);

  if (path === "/signup") return <AuthPage mode="signup" auth={auth} next={query.get("next")} />;
  if (path === "/login") return <AuthPage mode="login" auth={auth} next={query.get("next")} />;
  if (path === "/two-factor") return <AuthPage mode="two-factor" auth={auth} next={query.get("next") ?? "/app"} />;
  if (path === "/forgot") return <AuthPage mode="forgot" auth={auth} next={null} />;
  if (path === "/app") {
    if (auth.step === "ready" && auth.user && !auth.recovering) return <Editor user={auth.user} has2fa={auth.has2fa} />;
    // Not configured, still loading, or a two-factor / password step is due: the auth page shows the right screen.
    return <AuthPage mode="login" auth={auth} next="/app" />;
  }
  const lang = path.split("/")[1] ?? "";
  return <Landing auth={auth} lang={isLang(lang) ? lang : "en"} />;
}
