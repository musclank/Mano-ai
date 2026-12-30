"use client";

import { useEffect, useState } from "react";
import { Activity, CheckCircle2, CircleAlert, RefreshCw, ShieldCheck } from "lucide-react";

type Health = {
  ok: boolean;
  service: string;
  status: string;
  checkedAt: string;
  database?: { provider: string; binding: string; status: "connected" | "unavailable"; schema: { tables: Record<string, boolean>; indexes: Record<string, boolean>; complete: boolean } | null };
  capabilities: Record<string, boolean>;
};

const labels: Record<string, string> = {
  health: "Health endpoint",
  model_catalogue: "Model catalogue",
  public_catalogue_api: "Public catalogue API",
  authentication: "Authentication",
  api_keys: "API key management",
  live_inference: "Live AI inference",
  provider_routing: "Provider routing",
  usage_metering: "Usage metering",
};

export default function StatusPage() {
  const [health, setHealth] = useState<Health | null>(null);
  const [state, setState] = useState<"loading" | "online" | "offline">("loading");
  const [checkedAt, setCheckedAt] = useState<string | null>(null);

  async function checkHealth() {
    setState("loading");
    try {
      const response = await fetch("/api/health", { cache: "no-store" });
      if (!response.ok) throw new Error("Health check failed");
      const data = (await response.json()) as Health;
      if (!data.ok || !data.capabilities) throw new Error("Invalid health response");
      setHealth(data);
      setCheckedAt(new Date().toISOString());
      setState("online");
    } catch {
      setHealth(null);
      setCheckedAt(new Date().toISOString());
      setState("offline");
    }
  }

  useEffect(() => {
    void checkHealth();
  }, []);

  const capabilities = health?.capabilities ?? {};

  return (
    <main className="models-page">
      <div className="models-heading">
        <div>
          <div className="eyebrow"><span className="status-dot" /> SERVICE TRANSPARENCY</div>
          <h1>System status<span className="heading-period">.</span></h1>
          <p>Live health check and an honest view of currently enabled Mano AI services.</p>
        </div>
        <div className="catalog-count"><Activity size={15} /><span>{state === "loading" ? "Checking" : state === "online" ? "Health check passed" : "Unavailable"}</span></div>
      </div>

      <section className="code-card" style={{ padding: 26, marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
          {state === "online" ? <CheckCircle2 size={22} style={{ color: "var(--green)" }} /> : state === "offline" ? <CircleAlert size={22} style={{ color: "#f59e0b" }} /> : <RefreshCw size={22} style={{ color: "var(--muted)" }} />}
          <h2 style={{ margin: 0, fontSize: 20 }}>{state === "loading" ? "Checking service…" : state === "online" ? "Mano AI application is responding" : "Health check could not complete"}</h2>
        </div>
        <p style={{ color: "var(--muted)", lineHeight: 1.8, margin: 0 }}>
          {state === "online" ? "The application health endpoint returned a valid response. This confirms the app is responding, not that AI inference is available." : state === "offline" ? "The health endpoint did not return a valid response. Try again in a moment." : "Requesting the health endpoint without using cached data."}
        </p>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginTop: 22 }}>
          <span style={{ color: "var(--muted)", fontSize: 11 }}>Last checked: {checkedAt ? new Date(checkedAt).toLocaleString() : "—"}</span>
          <button className="button button-outline" onClick={() => void checkHealth()} disabled={state === "loading"}><RefreshCw size={14} /> Refresh status</button>
        </div>
      </section>

      <section className="code-card" style={{ padding: 22, marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div>
            <div className="eyebrow">DATABASE CONNECTIVITY</div>
            <h2 style={{ margin: "8px 0 4px", fontSize: 19 }}>Cloudflare D1</h2>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 12 }}>Binding: MANO_DB</p>
          </div>
          <span style={{ color: health?.database?.status === "connected" ? "var(--green)" : "var(--muted)", fontSize: 12 }}>
            {state === "loading" ? "Checking…" : health?.database?.status === "connected" ? "Connected" : "Not verified"}
          </span>
        </div>
        {health?.database?.status === "connected" && health.database.schema && (
          <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 8 }}>
            {Object.entries(health.database.schema.tables).map(([name, exists]) => (
              <div key={name} style={{ border: "1px solid var(--line)", borderRadius: 8, padding: 11, display: "flex", justifyContent: "space-between", gap: 8, fontSize: 11 }}>
                <code>{name}</code><span style={{ color: exists ? "var(--green)" : "#f59e0b" }}>{exists ? "Ready" : "Missing"}</span>
              </div>
            ))}
            <div style={{ gridColumn: "1 / -1", color: health.database.schema.complete ? "var(--green)" : "#f59e0b", fontSize: 11, marginTop: 4 }}>
              {health.database.schema.complete ? "All required tables and indexes detected." : "Some required schema objects are missing."}
            </div>
          </div>
        )}
      </section>

      <section className="code-card" style={{ padding: 26 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
          <ShieldCheck size={19} style={{ color: "var(--green)" }} />
          <h2 style={{ margin: 0, fontSize: 19 }}>Capability status</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
          {Object.entries(labels).map(([key, label]) => {
            const enabled = capabilities[key] === true;
            return (
              <div key={key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "14px 15px", border: "1px solid var(--line)", borderRadius: 9 }}>
                <span style={{ fontSize: 12, color: "var(--text)" }}>{label}</span>
                <span style={{ color: enabled ? "var(--green)" : "var(--muted)", fontSize: 10, whiteSpace: "nowrap" }}>{enabled ? "Enabled" : "Not enabled"}</span>
              </div>
            );
          })}
        </div>
        <p style={{ color: "var(--muted)", fontSize: 11, lineHeight: 1.7, margin: "20px 0 0" }}>
          Catalogue availability does not mean provider connectivity. Account authentication and API key management are enabled. Live inference, provider routing, and metering remain under development.
        </p>
      </section>
    </main>
  );
}
