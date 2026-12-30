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
        <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>Returns application status, timestamp, and boolean capability flags. It does not expose credentials or provider configuration.</p>
        <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", padding: 18, borderRadius: 9, background: "var(--surface)", color: "var(--text)", fontSize: 11, lineHeight: 1.8 }}>{`{
  "ok": true,
  "service": "mano-ai",
  "status": "online",
  "capabilities": {
    "health": true,
    "model_catalogue": true,
    "public_catalogue_api": true,
    "authentication": false,
    "api_keys": false,
    "live_inference": false
  }
}`}</pre>
      </section>
      <section className="code-card" style={{ padding: 26, marginBottom: 18 }}>
        <span className="model-badge">GET</span>
        <h2 style={{ fontSize: 21, margin: "14px 0 8px" }}>/api/v1/models</h2>
        <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>Returns a JSON list of display catalogue entries. The response includes <code>source: "illustrative"</code> and each item is marked <code>availability: "catalogue-only"</code>.</p>
        <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", padding: 18, borderRadius: 9, background: "var(--surface)", color: "var(--text)", fontSize: 11, lineHeight: 1.8 }}>{`{
  "object": "list",
  "data": [
    {
      "displayName": "Example model",
      "provider": "Example provider",
      "category": "Flagship",
      "availability": "catalogue-only"
    }
  ],
  "source": "illustrative"
}`}</pre>
      </section>
      <section className="code-card" style={{ padding: 24 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}><ShieldCheck size={19} style={{ color: "var(--green)" }} /><h2 style={{ margin: 0, fontSize: 19 }}>Not yet supported</h2></div>
        <p style={{ color: "var(--muted)", lineHeight: 1.8, margin: 0 }}>There are no authenticated endpoints, API key creation/revocation routes, chat completion endpoints, streaming inference, provider routing, usage records, or billing APIs. These are not implied by this preview reference.</p>
        <div style={{ marginTop: 20 }}><Link href="/keys" className="button button-outline">API key readiness</Link></div>
      </section>
    </main>
  );
}
