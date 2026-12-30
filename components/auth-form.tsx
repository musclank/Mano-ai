"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, Mail, ShieldCheck } from "lucide-react";

type AuthFormProps = { mode: "login" | "register" };

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const isRegister = mode === "register";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (isRegister && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch(`/api/auth/${mode === "register" ? "register" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email, password })
      });
      const data = await response.json() as { success?: boolean; error?: string; code?: string; emailVerification?: string };
      if (!response.ok || !data.success) {
        setError(data.code ? `${data.error || "Unable to complete your request."} (${data.code})` : data.error || "Unable to complete your request.");
        return;
      }

      if (isRegister && data.emailVerification === "not-configured") {
        setNotice("Your account has been created. Email verification is not configured yet; keep your account email secure.");
      }
      router.push("/account");
      router.refresh();
    } catch {
      setError("Connection problem. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div className="eyebrow"><span className="status-dot" /> MANO AI ACCOUNT</div>
        <div className="auth-icon"><LockKeyhole size={21} /></div>
        <h1>{isRegister ? "Create your account." : "Welcome back."}</h1>
        <p className="auth-subtitle">
          {isRegister
            ? "Create a secure Mano AI account to prepare for developer access."
            : "Sign in to continue to your Mano AI workspace."}
        </p>

        <form className="auth-form" onSubmit={submit}>
          <label htmlFor="auth-email">Email address</label>
          <div className="auth-input-wrap">
            <Mail size={16} />
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <label htmlFor="auth-password">Password</label>
          <div className="auth-input-wrap">
            <LockKeyhole size={16} />
            <input
              id="auth-password"
              type="password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              required
              minLength={isRegister ? 12 : 1}
              maxLength={128}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={isRegister ? "At least 12 characters" : "Your password"}
            />
          </div>

          {isRegister && <>
            <label htmlFor="auth-confirm">Confirm password</label>
            <div className="auth-input-wrap">
              <LockKeyhole size={16} />
              <input
                id="auth-confirm"
                type="password"
                autoComplete="new-password"
                required
                minLength={12}
                maxLength={128}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Enter your password again"
              />
            </div>
            <p className="auth-hint">Use 12–128 characters. A longer unique passphrase is recommended.</p>
          </>}

          {error && <div className="auth-message auth-error" role="alert">{error}</div>}
          {notice && <div className="auth-message auth-notice" role="status">{notice}</div>}

          <button className="button button-dark auth-submit" type="submit" disabled={busy}>
            {busy ? "Please wait…" : isRegister ? "Create account" : "Sign in"}
          </button>
        </form>

        <div className="auth-switch">
          {isRegister ? "Already have an account?" : "New to Mano AI?"}{" "}
          <Link href={isRegister ? "/login" : "/register"}>
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </div>

        <div className="auth-security">
          <ShieldCheck size={16} />
          <span>Passwords are hashed server-side. Session cookies are HttpOnly and Secure.</span>
        </div>
        <Link href="/" className="auth-back">Back to Mano AI</Link>
      </section>
    </main>
  );
}
