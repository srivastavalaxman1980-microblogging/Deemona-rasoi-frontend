import { useEffect, useRef, useState } from "react";
import { api, setToken } from "../api/client.js";
import { useLang } from "../lib/i18n.jsx";
import AuthShell from "./AuthShell.jsx";
import { legalHref } from "../legal/config.js";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

export default function AuthPage({ onAuth }) {
  const { t } = useLang();
  const [showPw, setShowPw] = useState(false);
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(""); // success / info message
  const [needsVerify, setNeedsVerify] = useState(false); // show "resend" link
  const googleBtnRef = useRef(null);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  async function finish(promise) {
    setError("");
    setNotice("");
    setNeedsVerify(false);
    setBusy(true);
    try {
      const result = await promise;
      if (result.needsVerification) {
        setNotice(`We sent a verification link to ${result.email}. Open it to activate your account, then sign in.`);
        setNeedsVerify(true);
        setMode("login");
        setBusy(false);
        return;
      }
      setToken(result.token);
      onAuth(result.user);
    } catch (e) {
      setError(e.message || "Something went wrong. Please try again.");
      if (e.code === "EMAIL_NOT_VERIFIED") setNeedsVerify(true);
      setBusy(false);
    }
  }

  async function sendSimple(fn, okMsg) {
    if (!form.email.trim()) {
      setError("Enter your email first.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await fn(form.email.trim());
      setNotice(okMsg);
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  }

  const forgot = () =>
    sendSimple(
      api.forgotPassword,
      "If an account exists for that email, we've sent a password reset link. It is valid for 1 hour."
    );
  const resend = () =>
    sendSimple(
      api.resendVerification,
      "If that account still needs verifying, we've sent a new link."
    );

  async function submit() {
    if (mode === "forgot") return forgot();
    if (!form.email.trim() || !form.password || (mode === "signup" && !form.name.trim())) {
      setError("Please fill in all fields.");
      return;
    }
    finish(
      mode === "signup"
        ? api.register({ name: form.name, email: form.email, password: form.password })
        : api.login({ email: form.email, password: form.password })
    );
  }

  const onKeyDown = (e) => {
    if (e.key === "Enter") submit();
  };

  // Render the Google Sign-In button once the GIS script is ready.
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;
    let tries = 0;
    const timer = setInterval(() => {
      const gid = window.google?.accounts?.id;
      if (gid) {
        clearInterval(timer);
        gid.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (resp) => {
            if (resp?.credential) finish(api.googleLogin(resp.credential));
          },
        });
        if (googleBtnRef.current) {
          gid.renderButton(googleBtnRef.current, {
            theme: "outline",
            size: "large",
            width: 400,
            text: "continue_with",
            shape: "pill",
          });
        }
      } else if (++tries > 50) {
        clearInterval(timer);
      }
    }, 100);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const title =
    mode === "signup" ? t("auth.signupTitle") : mode === "forgot" ? "Reset your password" : t("auth.loginTitle");

  return (
    <AuthShell title={title}>
      {mode === "forgot" && (
        <p className="lp-hint">Enter your account email and we'll send you a link to set a new password.</p>
      )}

      {GOOGLE_CLIENT_ID && mode !== "forgot" && (
        <>
          <div className="google-wrap" ref={googleBtnRef} />
          <div className="lp-or"><span>or</span></div>
        </>
      )}

      <div className="lp-fields">
        {mode === "signup" && (
          <div className="lp-input">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4.200 3.600-7 8-7s8 2.800 8 7" />
            </svg>
            <input type="text" value={form.name} placeholder={t("auth.name")} aria-label={t("auth.name")}
              onChange={(e) => set("name", e.target.value)} onKeyDown={onKeyDown} autoComplete="name" />
          </div>
        )}
        <div className="lp-input">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <rect x="3" y="5" width="18" height="14" rx="2.500" />
            <path d="M3.500 7.500l8.500 6 8.500-6" />
          </svg>
          <input type="email" value={form.email} placeholder={t("auth.email")} aria-label={t("auth.email")}
            onChange={(e) => set("email", e.target.value)} onKeyDown={onKeyDown} autoComplete="email" />
        </div>
        {mode !== "forgot" && (
          <div>
            <div className="lp-input">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="4.500" y="10.500" width="15" height="10" rx="2.500" />
                <path d="M8 10.500V8a4 4 0 018 0v2.500" />
              </svg>
              <input type={showPw ? "text" : "password"} value={form.password} placeholder={t("auth.password")} aria-label={t("auth.password")}
                onChange={(e) => set("password", e.target.value)} onKeyDown={onKeyDown}
                autoComplete={mode === "signup" ? "new-password" : "current-password"} />
              <button type="button" className="lp-eye" onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? "Hide password" : "Show password"}>
                {showPw ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M3 3l18 18M10.600 5.100A10 10 0 0112 5c6.500 0 10 7 10 7a17 17 0 01-3.200 4.100M6.600 6.600C3.700 8.500 2 12 2 12s3.500 7 10 7c1.600 0 3-.4 4.300-1M9.900 9.900a3 3 0 004.200 4.200" />
                  </svg>
                )}
              </button>
            </div>
            {mode === "signup" && <div className="lp-hint">At least 8 characters, with a letter and a number.</div>}
          </div>
        )}
      </div>

      {mode === "login" && (
        <div className="lp-forgot">
          <button type="button" onClick={() => { setError(""); setNotice(""); setMode("forgot"); }}>
            Forgot password?
          </button>
        </div>
      )}

      {notice && <div className="lp-notice">{notice}</div>}
      {error && (
        <div className="lp-error"><span>⚠️</span><span>{error}</span></div>
      )}

      <button className="lp-submit" onClick={submit} disabled={busy}>
        {busy ? (
          <span className="spin" />
        ) : (
          <>
            {mode === "signup" ? t("auth.signupBtn") : mode === "forgot" ? "Send reset link" : t("auth.loginBtn")}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </>
        )}
      </button>

      {needsVerify && mode === "login" && (
        <button type="button" className="lp-link" onClick={resend} disabled={busy}>
          Resend verification email
        </button>
      )}

      <p className="lp-consent">
        By continuing you agree to our{" "}
        <a href={legalHref("terms")} target="_blank" rel="noreferrer">Terms</a> and{" "}
        <a href={legalHref("privacy")} target="_blank" rel="noreferrer">Privacy Policy</a>.
      </p>

      <button
        type="button"
        className="lp-switch"
        onClick={() => {
          setError("");
          setNotice("");
          setNeedsVerify(false);
          setMode(mode === "login" ? "signup" : "login");
        }}
      >
        {mode === "login" ? (
          <>New here? <b>Create an account</b></>
        ) : (
          <>{t("auth.toLogin")}</>
        )}
      </button>
    </AuthShell>
  );
}
