"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, ShieldCheck, UserRound } from "lucide-react";

type Account = { id: string; email: string };

export default function AccountPage() {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store", credentials: "same-origin" })
      .then(async (response) => {
        const data = await response.json() as { authenticated?: boolean; user?: Account };
        if (!active) return;
        if (response.status === 503 || !response.ok && response.status >= 500) {
          setError("The account service is temporarily unavailable. Please try again shortly.");
          return;
        }
        if (response.status === 401 || !data.authenticated || !data.user) {
          router.replace("/login");
          return;
        }
        setAccount(data.user);
      })
      .catch(() => {
        if (active) setError("Unable to verify your session. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [router]);

  async function signOut() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin"
      });
      if (!response.ok) throw new Error("Sign out failed");
      router.replace("/login");
      router.refresh();
    } catch {
      setError("Could not sign out. Please try again.");
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div className="eyebrow"><span className="status-dot" /> MANO AI WORKSPACE</div>
        <div className="auth-icon"><UserRound size={21} /></div>
        <h1>Your account.</h1>
        {loading ? <p className="auth-subtitle">Checking your secure session…</p> : account ? <>
          <p className="auth-subtitle">You are signed in to Mano AI.</p>
          <div className="account-email">{account.email}</div>
          <div className="auth-security">
            <ShieldCheck size={16} />
            <span>Your session is stored in a Secure, HttpOnly cookie and expires after seven days.</span>
          </div>
          {error && <div className="auth-message auth-error" role="alert">{error}</div>}
          <button className="button button-dark auth-submit" type="button" onClick={signOut} disabled={busy}>
            <LogOut size={15} /> {busy ? "Signing out…" : "Sign out"}
          </button>
        </> : <p className="auth-subtitle">{error || "Redirecting to sign in…"}</p>}
      </section>
    </main>
  );
}
