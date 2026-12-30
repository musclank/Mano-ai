import Link from "next/link";
import { BookOpen, Code2, ShieldCheck } from "lucide-react";

export default function DocsPage() {
  return (
    <main className="models-page">
      <div className="models-heading">
        <div>
          <div className="eyebrow"><span className="status-dot" /> DOCUMENTATION</div>
          <h1>Quickstart<span className="heading-period">.</span></h1>
          <p>Start exploring the public Mano AI endpoints.</p>
        </div>
        <div className="catalog-count"><BookOpen size={15} /><span>Preview docs</span></div>
      </div>
      <section className="code-card" style={{ padding: 28, marginBottom: 20 }}>
        <h2 style={{ fontSize: 22, margin: "0 0 10px" }}>1. Check service health</h2>
        <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>The health endpoint reports whether the application is responding and which capabilities are currently enabled.</p>
        <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", padding: 18, borderRadius: 9, background: "var(--surface)", color: "var(--text)", fontSize: 12, lineHeight: 1.8 }}>curl https://mano-ai.papahjahat9999.workers.dev/api/health</pre>
        <h2 style={{ fontSize: 22, margin: "28px 0 10px" }}>2. Retrieve the model catalogue</h2>
        <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>This read-only endpoint returns display data. Entries are illustrative and are not verified provider model identifiers.</p>
        <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", padding: 18, borderRadius: 9, background: "var(--surface)", color: "var(--text)", fontSize: 12, lineHeight: 1.8 }}>curl https://mano-ai.papahjahat9999.workers.dev/api/v1/models</pre>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 20 }}>
          <Link href="/docs/api" className="button button-dark">API reference <Code2 size={15} /></Link>
          <Link href="/status" className="button button-outline">System status</Link>
        </div>
      </section>
      <section className="code-card" style={{ padding: 24 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}><ShieldCheck size={19} style={{ color: "var(--green)" }} /><h2 style={{ margin: 0, fontSize: 19 }}>Before building on Mano AI</h2></div>
        <p style={{ color: "var(--muted)", lineHeight: 1.8, margin: 0 }}>Authentication, API key issuance, chat completions, provider routing, and usage metering are not available yet. Do not send private data or secrets to these preview endpoints.</p>
      </section>
    </main>
  );
}
