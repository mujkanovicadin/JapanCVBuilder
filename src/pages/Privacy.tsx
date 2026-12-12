/**
 * Privacy policy (route /privacy). Written to match what the code does: the CV
 * stays in the browser, and the account service holds only sign-in data.
 * Update it whenever that changes (for example if CVs are ever stored online).
 */
import { useEffect } from "react";
import { linkTo } from "../lib/router";

const UPDATED = "13 December 2026";
const CONTACT = "https://github.com/mujkanovicadin/JapanCVBuilder/issues";

export function Privacy() {
  useEffect(() => {
    const before = document.title;
    document.title = "Privacy policy · Japan CV Builder";
    return () => {
      document.title = before;
    };
  }, []);

  return (
    <div className="legal">
      <header className="legal-bar">
        <a className="auth-brand" href="/" onClick={linkTo("/")} aria-label="Japan CV Builder, home">
          <span className="seal" aria-hidden="true">
            履
          </span>
          <span className="brand-name">Japan CV Builder</span>
        </a>
      </header>
      <main className="legal-body">
        <h1>Privacy policy</h1>
        <p className="legal-updated">Last updated {UPDATED}</p>

        <p>
          Japan CV Builder is a free tool for writing a Japanese CV (rirekisho, <span lang="ja">履歴書</span>). This page
          explains what personal information it handles, where it goes, and how to remove it. It is written to follow
          Japan's Act on the Protection of Personal Information (APPI).
        </p>

        <h2>Your CV stays in your browser</h2>
        <p>
          Everything you type into the editor, including your photo, is saved in your browser's local storage on the
          device you are using. It is not sent to our servers or to anyone else. The "Paste CV" reader also runs in
          your browser. Printing and saving a PDF happen on your device.
        </p>
        <p>
          Anyone who uses the same browser on the same device can read data saved there. On a shared computer, use
          "Remove my CV from this browser" or "Sign out and remove my CV from this browser" in the account menu when
          you finish. Exported JSON files are yours to keep and delete.
        </p>

        <h2>What an account stores</h2>
        <p>You can use the editor without an account. If you create one, the account service stores:</p>
        <ul>
          <li>your email address, and your password in hashed form (or, with Google sign-in, the email and name Google shares);</li>
          <li>when you signed up and last signed in, and technical sign-in records such as IP address and browser type, kept for security;</li>
          <li>if you turn on two-factor sign-in, the secret that links your authenticator app.</li>
        </ul>
        <p>Nothing from your CV is stored with your account.</p>

        <h2>Why we use it</h2>
        <ul>
          <li>to let you sign in and keep your account secure;</li>
          <li>to send emails you ask for: confirming your address and resetting your password.</li>
        </ul>
        <p>We do not sell your information, show ads, or use it for marketing. There are no analytics or tracking cookies.</p>

        <h2>Who processes it</h2>
        <ul>
          <li>
            <strong>Supabase</strong> runs the account service (sign-in, email confirmation, two-factor).
          </li>
          <li>
            <strong>Vercel</strong> hosts the website and, like any web host, receives the technical data of each page
            request.
          </li>
          <li>
            <strong>Google</strong>, only if you choose Google sign-in.
          </li>
        </ul>
        <p>
          These companies may process data on servers outside Japan, including in the United States. They act on our
          behalf under their own data protection terms.
        </p>

        <h2>Browser storage</h2>
        <p>
          The site uses your browser's local storage for two things: your CV, and keeping you signed in. It sets no
          advertising or tracking cookies.
        </p>

        <h2>Your rights</h2>
        <p>
          You can ask to see, correct or delete the account information we hold, or to stop its use. Deleting your
          account removes your email and sign-in data from the account service. To remove the CV from a device, use
          the account menu or clear the site's data in your browser settings.
        </p>

        <h2>Contact</h2>
        <p>
          For questions or requests, open an issue on the project page:{" "}
          <a href={CONTACT}>github.com/mujkanovicadin/JapanCVBuilder</a>. Do not post personal details there; say what
          you need and we will reply with a private way to continue.
        </p>

        <h2>Changes</h2>
        <p>If this policy changes, the date at the top changes too. Significant changes will be shown on the site.</p>

        <p className="legal-back">
          <a href="/" onClick={linkTo("/")}>
            Back to Japan CV Builder
          </a>
        </p>
      </main>
    </div>
  );
}
