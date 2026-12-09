// Tests for the account rules that don't need Supabase (src/lib/authStep.ts).
import { authStep, cleanOtp, passwordProblem, safeNext } from "../src/lib/authStep";

describe("authStep", () => {
  it("sends visitors without a session to log in", () => {
    expect(authStep(false, null, null)).toBe("signed-out");
  });
  it("lets an account without an authenticator in, since two-factor is optional", () => {
    expect(authStep(true, "aal1", "aal1")).toBe("ready");
  });
  it("asks for the code when the account has an authenticator but this session hasn't used it", () => {
    expect(authStep(true, "aal1", "aal2")).toBe("verify-2fa");
  });
  it("opens the editor at aal2 once the code is entered", () => {
    expect(authStep(true, "aal2", "aal2")).toBe("ready");
  });
});

describe("helpers", () => {
  it("keeps six digits from a typed or pasted code", () => {
    expect(cleanOtp("123 456")).toBe("123456");
    expect(cleanOtp("12-34-56-78")).toBe("123456");
  });
  it("checks passwords", () => {
    expect(passwordProblem("short1")).toMatch(/10 characters/);
    expect(passwordProblem("onlyletterslong")).toMatch(/letters and numbers/);
    expect(passwordProblem("letters4andnumbers")).toBeNull();
  });
  it("only redirects inside the site", () => {
    expect(safeNext("/app")).toBe("/app");
    expect(safeNext("//evil.example")).toBe("/app");
    expect(safeNext("https://evil.example")).toBe("/app");
    expect(safeNext(null)).toBe("/app");
  });
});
