import Link from "next/link";
import { LockKeyhole, ShieldCheck, AlertTriangle } from "lucide-react";

export default function SecurityPage() {
  return (
    <main className="models-page">
      <div className="models-heading">
        <div>
          <div className="eyebrow"><span className="status-dot" /> SECURITY & TRUST</div>
          <h1>Security<span className="heading-period">.</span></h1>
          <p>What the current Mano AI preview does and does not handle.</p>
        </div>
        <div className="catalog-count"><ShieldCheck size={15} /><span>Preview posture</span></div>
      </div>
      <section className="code-card" style={{ padding: 26, marginBottom: 18 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 12 }}><LockKeyhole size={20} style={{ color: "var(--green)" }} /><h2 style={{ margin: 0, fontSize: 20 }}>Current data handling</h2></div>
        <ul style={{ color: "var(--muted)", lineHeight: 2, paddingLeft: 20, margin: 0 }}>
          <li>The public endpoints currently return application health and illustrative catalogue data.</li>
          <li>They do not accept provider API keys or user credentials.</li>
          <li>No user authentication, persistent user profiles, or key vault is active.</li>
          <li>Do not submit secrets, personal information, or confidential prompts to preview endpoints.</li>
        </ul>
      </section>
      <section className="code-card" style={{ padding: 26 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 12 }}><AlertTriangle size={20} style={{ color: "#f59e0b" }} /><h2 style={{ margin: 0, fontSize: 20 }}>Security work still required</h2></div>
        <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>Before enabling accounts or API keys, Mano AI needs a persistent data store, server-side secret handling, session protection, rate limiting, key hashing or encryption as appropriate, and an audit/revocation flow. Those controls are not implemented by this preview.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 20 }}>
          <Link href="/status" className="button button-dark">View system status</Link>
          <Link href="/keys" className="button button-outline">API key status</Link>
        </div>
      </section>
    </main>
  );
}
