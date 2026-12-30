import Link from "next/link";
import { Code2, ShieldCheck, Terminal } from "lucide-react";

const example = `curl https://mano-ai.papahjahat9999.workers.dev/api/v1/models`;

export default function DevelopersPage() {
  return (
    <main className="models-page">
      <div className="models-heading">
        <div>
          <div className="eyebrow"><span className="status-dot" /> DEVELOPER RESOURCES</div>
          <h1>Developers<span className="heading-period">.</span></h1>
          <p>Explore Mano AI's catalogue, API-key authentication, and Cloudflare AI inference endpoint.</p>
        </div>
        <div className="catalog-count"><Code2 size={15} /><span>Preview API</span></div>
      </div>

      <section className="code-card" style={{ padding: 28, marginBottom: 20 }}>
        <div className="feature-icon" style={{ marginBottom: 18 }}><Terminal size={20} /></div>
        <h2 style={{ fontSize: 23, margin: "0 0 10px" }}>Model catalogue endpoint</h2>
        <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>
          Retrieve the illustrative display catalogue as JSON. It is public and read-only; it does not perform inference.
        </p>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", margin: "20px 0" }}>
          <span className="model-badge">GET</span>
          <code style={{ color: "var(--green)", overflowWrap: "anywhere" }}>/api/v1/models</code>
        </div>
        <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", padding: 18, borderRadius: 9, background: "var(--surface)", color: "var(--text)", fontSize: 12, lineHeight: 1.8 }}>{example}</pre>
        <a className="button button-dark" href="/api/v1/models" target="_blank" rel="noreferrer" style={{ marginTop: 16 }}>Open JSON endpoint</a>
      </section>

      <section className="code-card" style={{ padding: 28 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
          <ShieldCheck size={19} style={{ color: "var(--green)" }} />
          <h2 style={{ fontSize: 20, margin: 0 }}>Current API limitations</h2>
        </div>
        <ul style={{ color: "var(--muted)", lineHeight: 2, paddingLeft: 20, margin: 0 }}>
          <li>Catalogue entries are illustrative, not live provider data.</li>
          <li>API keys can be created and revoked in your signed-in workspace. Bearer authentication is available at GET /api/v1/me.</li>
          <li>The chat completion endpoint is implemented with Cloudflare Workers AI (GLM-4.7-Flash). Streaming, external provider routing, and usage metering are not available yet.</li>
          <li>Never expose your API key in browser code or public repositories.</li>
        </ul>
        <div style={{ marginTop: 24 }}>
          <Link href="/keys" className="button button-outline">API key status</Link>
        </div>
      </section>
    </main>
  );
}
