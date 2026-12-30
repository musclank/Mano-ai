"use client";

import Link from "next/link";
import { KeyRound, ShieldCheck, LockKeyhole } from "lucide-react";

export default function ApiKeysPage() {
  return (
    <main className="models-page">
      <div className="models-heading">
        <div>
          <div className="eyebrow"><span className="status-dot" /> DEVELOPER ACCESS</div>
          <h1>API keys<span className="heading-period">.</span></h1>
          <p>Secure access credentials for connecting applications to Mano AI.</p>
        </div>
        <div className="catalog-count"><KeyRound size={15} /><span>Coming soon</span></div>
      </div>

      <section className="code-card" style={{ maxWidth: 760, padding: 32 }}>
        <div className="feature-icon" style={{ marginBottom: 22 }}>
          <LockKeyhole size={20} />
        </div>
        <h2 style={{ fontSize: 27, letterSpacing: "-1px", margin: "0 0 12px" }}>
          Secure key management is not enabled yet.
        </h2>
        <p style={{ color: "var(--muted)", lineHeight: 1.8, maxWidth: 620, margin: "0 0 22px" }}>
          Mano AI is currently a landing page and illustrative model catalogue.
          Authentication, key creation, encrypted storage, and provider inference
          are still being built. No API keys can be created or used here today.
        </p>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: 16, border: "1px solid var(--line)", borderRadius: 10, color: "var(--muted)", lineHeight: 1.7 }}>
          <ShieldCheck size={18} style={{ color: "var(--green)", flexShrink: 0, marginTop: 2 }} />
          <span>Security note: do not paste provider secrets into this page, the model catalogue, or public source code. When key management is implemented, credentials must remain server-side.</span>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 26 }}>
          <Link href="/models" className="button button-dark">Back to models</Link>
          <Link href="/" className="button button-outline">Mano AI home</Link>
        </div>
      </section>
    </main>
  );
}
