import Link from "next/link";
import { LockKeyhole, ShieldCheck, AlertTriangle } from "lucide-react";

export default function SecurityPage() {
  return (
    <main className="models-page">
      <div className="models-heading">
        <div>
          <div className="eyebrow"><span className="status-dot" /> SECURITY & TRUST</div>
          <h1>Security<span className="heading-period">.</span></h1>
          <p>How Mano AI currently protects account access and what remains unavailable.</p>
        </div>
        <div className="catalog-count"><ShieldCheck size={15} /><span>Preview posture</span></div>
      </div>
      <section className="code-card" style={{ padding: 26, marginBottom: 18 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 12 }}><LockKeyhole size={20} style={{ color: "var(--green)" }} /><h2 style={{ margin: 0, fontSize: 20 }}>Current data handling</h2></div>
        <ul style={{ color: "var(--muted)", lineHeight: 2, paddingLeft: 20, margin: 0 }}>
          <li>The public endpoints currently return application health and illustrative catalogue data.</li>
          <li>They do not accept provider API keys or user credentials.</li>
          <li>Email/password registration and login are available through the Mano AI account pages.</li>
          <li>Passwords are hashed server-side with PBKDF2-SHA-256; session tokens are stored only as hashes.</li>
          <li>Session cookies are HttpOnly, Secure, and SameSite=Lax. Authentication POST routes check request origin and use D1-backed rate limits.</li>
          <li>Email verification is not configured. Accounts are active immediately after registration.</li>
          <li>API-key management and live model inference are not enabled.</li>
          <li>Do not submit secrets, personal information, or confidential prompts to preview endpoints.</li>
        </ul>
      </section>
      <section className="code-card" style={{ padding: 26 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 12 }}><AlertTriangle size={20} style={{ color: "#f59e0b" }} /><h2 style={{ margin: 0, fontSize: 20 }}>Security work still required</h2></div>
        <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>Before public launch, configure email verification and account recovery, monitor abuse/rate limits, and complete an end-to-end deployment test. API keys still require one-time secret display, hash-only storage, revocation, and audit controls before they can be enabled.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 20 }}>
          <Link href="/login" className="button button-dark">Sign in</Link>
          <Link href="/register" className="button button-outline">Create account</Link>
          <Link href="/status" className="button button-outline">View system status</Link>
          <Link href="/keys" className="button button-outline">API key status</Link>
        </div>
      </section>
    </main>
  );
}
