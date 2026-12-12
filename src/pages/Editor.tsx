/**
 * The editor (route /app, only after sign-in, and two-factor if it is on): owns the single
 * Rirekisho state object and wires the toolbar, checks panel, form and preview.
 *
 * Data flow: Form edits -> setDoc -> auto-save to localStorage (per account) ->
 * Preview and validate() re-render from the same object. The CV never leaves
 * the browser; the account only controls access.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { CvImport } from "../components/CvImport";
import { Form } from "../components/Form";
import { Preview } from "../components/Preview";
import { linkTo, navigate } from "../lib/router";
import { sampleRirekisho } from "../lib/sample";
import { authConfigured, supabase } from "../lib/supabase";
import { clearSaved, emptyRirekisho, GUEST, loadForUser, parseRirekisho, save } from "../lib/storage";
import type { Rirekisho } from "../lib/types";
import { validate } from "../lib/validate";

/** `user` is null for someone using the editor without an account. */
export function Editor({ user, has2fa }: { user: User | null; has2fa: boolean }) {
  const storeId = user?.id ?? GUEST;
  const [doc, setDoc] = useState<Rirekisho>(() => loadForUser(storeId) ?? emptyRirekisho());
  // A photo waiting to be cropped. It can come from the form's photo section or
  // from the photo box on the paper, so it lives here; the cropper shows in the form.
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [pasting, setPasting] = useState(false);
  const photoInput = useRef<HTMLInputElement>(null);
  const pickPhoto = () => photoInput.current?.click();
  const takePhoto = (file: File) => {
    setPhotoFile(file);
    // Bring the cropper into view when the click came from the paper.
    requestAnimationFrame(() =>
      document.getElementById("photo-section")?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  };
  const [saveFailed, setSaveFailed] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  // Skipped once the CV has been removed on purpose, so the removal sticks.
  const removed = useRef(false);
  useEffect(() => {
    if (!removed.current) setSaveFailed(!save(storeId, doc));
  }, [storeId, doc]);

  const issues = useMemo(() => validate(doc), [doc]);
  const errors = issues.filter((i) => i.level === "error");
  const warnings = issues.filter((i) => i.level === "warning");
  const checksState = errors.length ? "has-errors" : warnings.length ? "has-warnings" : "ok";

  function exportJson() {
    const blob = new Blob([JSON.stringify(doc, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "rirekisho.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function importJson(file: File) {
    try {
      setDoc(parseRirekisho(await file.text()));
    } catch (err) {
      alert((err as Error).message);
    }
  }

  function printPdf() {
    if (errors.length && !confirm(`There are ${errors.length} problems in the checks panel. Print anyway?`)) return;
    window.print();
  }

  /** For shared computers: the saved CV is readable by anyone using this browser. */
  function removeFromBrowser(): boolean {
    if (!confirm("Remove your rirekisho from this browser? Export JSON first if you want to keep a copy.")) return false;
    removed.current = true;
    clearSaved(storeId);
    return true;
  }

  async function signOut(remove: boolean) {
    if (remove && !removeFromBrowser()) return;
    await supabase?.auth.signOut();
    navigate("/", true);
  }

  function startOver() {
    if (!confirm("Clear everything and start a new rirekisho? Export a JSON backup first if you need it.")) return;
    clearSaved(storeId);
    setDoc(emptyRirekisho());
  }

  return (
    <div className="app">
      <header className="toolbar no-print">
        <div className="brand">
          <span className="seal" aria-hidden="true">
            履
          </span>
          <div>
            <strong>Japan CV Builder</strong>
            <span>Japanese CV from English input. Your data stays in this browser.</span>
          </div>
        </div>
        <div className="actions">
          <div className="file-actions">
            <button type="button" className="ghost" onClick={() => setPasting(true)}>
              Paste CV
            </button>
            <button type="button" className="ghost" onClick={() => setDoc(sampleRirekisho())}>
              Load sample
            </button>
            <button type="button" className="ghost" onClick={startOver}>
              New
            </button>
            <button type="button" className="ghost" onClick={() => fileInput.current?.click()}>
              Import JSON
            </button>
            <button type="button" className="ghost" onClick={exportJson}>
              Export JSON
            </button>
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importJson(f);
              e.target.value = "";
            }}
          />
          <button type="button" className="primary" onClick={printPdf}>
            Print / Save as PDF
          </button>
          <details className="account">
            <summary aria-label={user ? `Account: ${user.email ?? ""}` : "Account"}>
              {user ? (user.email ?? "?").slice(0, 1).toUpperCase() : "?"}
            </summary>
            <div className="account-menu">
              {user ? (
                <>
                  <p>{user.email}</p>
                  {has2fa ? (
                    <p className="account-note">Two-factor sign-in is on.</p>
                  ) : (
                    <a className="ghost btn" href="/two-factor" onClick={linkTo("/two-factor")}>
                      Turn on two-factor sign-in
                    </a>
                  )}
                  <button type="button" className="ghost" onClick={() => void signOut(false)}>
                    Sign out
                  </button>
                  <button type="button" className="ghost" onClick={() => void signOut(true)}>
                    Sign out and remove my CV from this browser
                  </button>
                </>
              ) : (
                <>
                  <p>Not signed in. Your rirekisho is saved in this browser only.</p>
                  {authConfigured && (
                    <>
                      <a className="ghost btn" href="/signup?next=/app" onClick={linkTo("/signup?next=/app")}>
                        Create a free account
                      </a>
                      <a className="ghost btn" href="/login?next=/app" onClick={linkTo("/login?next=/app")}>
                        Log in
                      </a>
                    </>
                  )}
                  <button
                    type="button"
                    className="ghost"
                    onClick={() => {
                      if (!removeFromBrowser()) return;
                      removed.current = false;
                      setDoc(emptyRirekisho());
                    }}
                  >
                    Remove my CV from this browser
                  </button>
                </>
              )}
              <p className="account-small">
                On a shared computer, remove your CV when you finish. <a href="/privacy">Privacy policy</a>
              </p>
            </div>
          </details>
        </div>
      </header>

      {saveFailed && (
        <div className="banner no-print">
          Auto-save failed (browser storage is full, probably because of the photo). Use Export JSON to keep a copy.
        </div>
      )}

      <CvImport open={pasting} doc={doc} onClose={() => setPasting(false)} onApply={setDoc} />

      <main className="layout">
        <aside className="editor no-print">
          <section className={`checks ${checksState}`} aria-live="polite" aria-label="Checks">
            <div className="checks-head">
              <h2>Checks</h2>
              {issues.length > 0 && (
                <span className="checks-count">
                  {errors.length} to fix, {warnings.length} {warnings.length === 1 ? "note" : "notes"}
                </span>
              )}
            </div>
            {issues.length === 0 && <p>Everything looks complete. Print when you are ready.</p>}
            {errors.length > 0 && (
              <>
                <h3 className="error">Fix before printing</h3>
                <ul>
                  {errors.map((i, n) => (
                    <li key={n}>{i.message}</li>
                  ))}
                </ul>
              </>
            )}
            {warnings.length > 0 && (
              <>
                <h3 className="warning">Worth a look</h3>
                <ul>
                  {warnings.map((i, n) => (
                    <li key={n}>{i.message}</li>
                  ))}
                </ul>
              </>
            )}
          </section>
          <input
            ref={photoInput}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) takePhoto(file);
              e.target.value = ""; // allow choosing the same file again
            }}
          />
          <Form value={doc} onChange={setDoc} photoFile={photoFile} onPhotoFile={setPhotoFile} onPickPhoto={pickPhoto} />
        </aside>
        <section className="preview">
          <Preview value={doc} photo={{ pick: pickPhoto, drop: takePhoto }} />
        </section>
      </main>
    </div>
  );
}
