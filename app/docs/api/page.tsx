import Link from "next/link";
import { Code2, ShieldCheck } from "lucide-react";

export default function ApiReferencePage() {
  return (
    <main className="models-page">
      <div className="models-heading">
        <div>
          <div className="eyebrow"><span className="status-dot" /> DEVELOPER REFERENCE</div>
          <h1>API reference<span className="heading-period">.</span></h1>
          <p>Documented public endpoints currently available in Mano AI.</p>
        </div>
        <div className="catalog-count"><Code2 size={15} /><span>Read-only API</span></div>
      </div>
      <section className="code-card" style={{ padding: 26, marginBottom: 18 }}>
        <span className="model-badge">GET</span>
        <h2 style={{ fontSize: 21, margin: "14px 0 8px" }}>/api/health</h2>
        <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>Returns application health, D1 schema status, and implemented capability flags.</p>
      </section>
      <section className="code-card" style={{ padding: 26, marginBottom: 18 }}>
        <span className="model-badge">GET</span>
        <h2 style={{ fontSize: 21, margin: "14px 0 8px" }}>/api/v1/models</h2>
        <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>Returns illustrative display catalogue data only. It does not provide live provider availability or inference.</p>
      </section>
      <section className="code-card" style={{ padding: 26, marginBottom: 18 }}>
        <span className="model-badge">GET · AUTHENTICATED</span>
        <h2 style={{ fontSize: 21, margin: "14px 0 8px" }}>/api/v1/me</h2>
        <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>Verifies a Mano AI bearer API key and returns the associated account and key metadata. Revoked and expired keys are rejected.</p>
        <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", padding: 18, borderRadius: 9, background: "var(--surface)", color: "var(--text)", fontSize: 11, lineHeight: 1.8 }}>{`curl https://mano-ai.papahjahat9999.workers.dev/api/v1/me \\\n  -H "Authorization: Bearer mano_live_YOUR_SECRET"`}</pre>
      </section>
      <section className="code-card" style={{ padding: 24 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}><ShieldCheck size={19} style={{ color: "var(--green)" }} /><h2 style={{ margin: 0, fontSize: 19 }}>Not yet supported</h2></div>
        <p style={{ color: "var(--muted)", lineHeight: 1.8, margin: 0 }}>There are no authenticated endpoints, API key creation/revocation routes, chat completion endpoints, streaming inference, provider routing, usage records, or billing APIs. These are not implied by this preview reference.</p>
        <div style={{ marginTop: 20 }}><Link href="/keys" className="button button-outline">API key readiness</Link></div>
      </section>
    </main>
  );
}
