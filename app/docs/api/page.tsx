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
        <div className="catalog-count"><Code2 size={15} /><span>Public and authenticated API</span></div>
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
      <section className="code-card" style={{ padding: 26, marginBottom: 18 }}>
        <span className="model-badge">POST · AUTHENTICATED</span>
        <h2 style={{ fontSize: 21, margin: "14px 0 8px" }}>/api/v1/chat/completions</h2>
        <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>Runs a text completion using Cloudflare Workers AI and the GLM-4.7-Flash model. Requires a Mano AI bearer key. Streaming and provider selection are not enabled yet. Limit: 30 requests per API key per minute, up to 1,024 output tokens.</p>
        <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", padding: 18, borderRadius: 9, background: "var(--surface)", color: "var(--text)", fontSize: 11, lineHeight: 1.8 }}>{`curl https://mano-ai.papahjahat9999.workers.dev/api/v1/chat/completions \\\\n  -H "Authorization: Bearer mano_live_YOUR_SECRET" \\\\n  -H "Content-Type: application/json" \\\\n  -d '{"model":"@cf/zai-org/glm-4.7-flash","messages":[{"role":"user","content":"Hello Mano AI"}]}'`}</pre>
      </section>
      <section className="code-card" style={{ padding: 24 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}><ShieldCheck size={19} style={{ color: "var(--green)" }} /><h2 style={{ margin: 0, fontSize: 19 }}>Not yet supported</h2></div>
        <p style={{ color: "var(--muted)", lineHeight: 1.8, margin: 0 }}>Authenticated chat inference is available through POST /api/v1/chat/completions using Cloudflare Workers AI. Streaming, provider routing, usage records, and billing APIs are not yet available. Inference availability depends on the Workers AI binding and its daily allowance.</p>
        <div style={{ marginTop: 20 }}><Link href="/keys" className="button button-outline">Manage API keys</Link></div>
      </section>
    </main>
  );
}
