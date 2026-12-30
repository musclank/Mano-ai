"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { Copy, KeyRound, LockKeyhole, Plus, ShieldCheck, Trash2, Check } from "lucide-react";

type ApiKey = {
  id: string; name: string; prefix: string; created_at: number;
  last_used_at: number | null; expires_at: number | null; revoked_at: number | null;
};
type NewKey = { id: string; name: string; secret: string; created_at: number; expires_at: number | null };

function dateLabel(value: number | null) {
  return value ? new Date(value * 1000).toLocaleDateString() : "Never";
}

export default function ApiKeysPage() {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [name, setName] = useState("My application");
  const [expiry, setExpiry] = useState("90");
  const [newKey, setNewKey] = useState<NewKey | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  const [testPrompt, setTestPrompt] = useState("Hello Mano AI. Introduce yourself briefly.");
  const [testResult, setTestResult] = useState("");
  const [testingInference, setTestingInference] = useState(false);

  const loadKeys = useCallback(async () => {
    setError("");
    try {
      const response = await fetch("/api/keys", { cache: "no-store", credentials: "same-origin" });
      const data = await response.json() as { success?: boolean; keys?: ApiKey[] };
      if (response.status === 401) { setSignedOut(true); return; }
      if (!response.ok || !data.success) throw new Error("Could not load API keys.");
      setKeys(data.keys || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load API keys.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadKeys(); }, [loadKeys]);

  async function createKey(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setNewKey(null); setCopied(false);
    try {
      const response = await fetch("/api/keys", {
        method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, expiresInDays: Number(expiry) })
      });
      const data = await response.json() as { success?: boolean; error?: string; key?: NewKey };
      if (!response.ok || !data.success || !data.key) throw new Error(data.error || "Could not create API key.");
      setNewKey(data.key);
      await loadKeys();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create API key.");
    } finally { setBusy(false); }
  }

  async function revokeKey(id: string) {
    if (!window.confirm("Revoke this API key? Applications using it will lose access.")) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/keys", {
        method: "DELETE", credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      const data = await response.json() as { success?: boolean; error?: string };
      if (!response.ok || !data.success) throw new Error(data.error || "Could not revoke API key.");
      await loadKeys();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not revoke API key.");
    } finally { setBusy(false); }
  }

  async function testInference() {
    if (!newKey?.secret || !testPrompt.trim()) return;
    setTestingInference(true);
    setTestResult("");
    try {
      const response = await fetch("/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${newKey.secret}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "@cf/zai-org/glm-4.7-flash",
          messages: [{ role: "user", content: testPrompt.trim() }],
          max_tokens: 512
        })
      });
      const data = await response.json() as {
        choices?: Array<{ message?: { content?: string } }>;
        error?: { message?: string; code?: string };
      };
      if (!response.ok) throw new Error(data.error?.message || `Request failed (${response.status}).`);
      setTestResult(data.choices?.[0]?.message?.content || "The model returned an empty response.");
      await loadKeys();
    } catch (e) {
      setTestResult(e instanceof Error ? e.message : "Inference test failed.");
    } finally {
      setTestingInference(false);
    }
  }

  async function copySecret() {
    if (!newKey) return;
    try {
      await navigator.clipboard.writeText(newKey.secret);
      setCopied(true);
    } catch { setError("Clipboard access is unavailable. Select and copy the key manually."); }
  }

  if (signedOut) return (
    <main className="models-page"><section className="code-card" style={{padding:28,maxWidth:700}}>
      <h1>Sign in required.</h1><p style={{color:"var(--muted)"}}>Sign in to create and manage your API keys.</p>
      <Link href="/login" className="button button-dark">Sign in</Link>
    </section></main>
  );

  return (
    <main className="models-page">
      <div className="models-heading">
        <div><div className="eyebrow"><span className="status-dot" /> DEVELOPER ACCESS</div>
          <h1>API keys<span className="heading-period">.</span></h1>
          <p>Create and revoke credentials for future Mano AI API access.</p>
        </div>
        <div className="catalog-count"><KeyRound size={15}/><span>Key management</span></div>
      </div>

      <section className="code-card" style={{padding:26,marginBottom:18}}>
        <div style={{display:"flex",gap:10,alignItems:"center",marginBottom:16}}>
          <Plus size={18} style={{color:"var(--green)"}}/><h2 style={{margin:0,fontSize:19}}>Create an API key</h2>
        </div>
        <form onSubmit={createKey} style={{display:"grid",gridTemplateColumns:"minmax(0,1fr)",gap:14,alignItems:"stretch",width:"100%"}}>
          <label style={{display:"grid",gap:8,color:"var(--muted)",fontSize:11}}>Key name
            <input value={name} onChange={e=>setName(e.target.value)} maxLength={48} required placeholder="Production app" style={{height:44,padding:"0 12px",border:"1px solid var(--line)",borderRadius:8,background:"var(--bg)",color:"var(--text)"}}/>
          </label>
          <label style={{display:"grid",gap:8,color:"var(--muted)",fontSize:11}}>Expiration
            <select value={expiry} onChange={e=>setExpiry(e.target.value)} style={{height:44,padding:"0 10px",border:"1px solid var(--line)",borderRadius:8,background:"var(--bg)",color:"var(--text)"}}>
              <option value="30">30 days</option><option value="90">90 days</option><option value="365">1 year</option><option value="0">Never</option>
            </select>
          </label>
          <button className="button button-dark" type="submit" disabled={busy || !name.trim()} style={{width:"100%",minHeight:48,justifyContent:"center"}}>{busy ? "Creating…" : "Create API key"}</button>
        </form>
      </section>

      {newKey && <section className="code-card" style={{padding:24,marginBottom:18,borderColor:"rgba(52,211,153,.35)"}}>
        <div className="eyebrow"><ShieldCheck size={14}/> COPY THIS KEY NOW</div>
        <h2 style={{fontSize:19,margin:"12px 0"}}>Your secret key is ready.</h2>
        <p style={{color:"var(--muted)",fontSize:12,lineHeight:1.7}}>This is the only time the full key will be shown. Store it securely; Mano AI saves only its hash.</p>
        <div style={{display:"flex",gap:10,flexWrap:"wrap",alignItems:"center"}}>
          <code style={{flex:"1 1 280px",padding:13,background:"var(--bg)",border:"1px solid var(--line)",borderRadius:8,overflowWrap:"anywhere",color:"var(--green)"}}>{newKey.secret}</code>
          <button className="button button-dark" onClick={copySecret} type="button">{copied ? <Check size={15}/> : <Copy size={15}/>} {copied ? "Copied" : "Copy key"}</button>
        </div>
      </section>}

      {newKey && <section className="code-card" style={{padding:24,marginBottom:18}}>
        <div className="eyebrow"><span className="status-dot" /> LIVE MODEL TEST</div>
        <h2 style={{fontSize:19,margin:"12px 0"}}>Try Mano AI now</h2>
        <p style={{color:"var(--muted)",fontSize:12,lineHeight:1.7}}>This test uses the new key in this page only. The secret is sent directly to your Mano AI API and is not displayed in the result.</p>
        <label style={{display:"grid",gap:8,color:"var(--muted)",fontSize:11}}>
          Your message
          <textarea value={testPrompt} onChange={e=>setTestPrompt(e.target.value)} rows={3} maxLength={12000} style={{width:"100%",padding:12,border:"1px solid var(--line)",borderRadius:8,background:"var(--bg)",color:"var(--text)",resize:"vertical"}} />
        </label>
        <button className="button button-dark" type="button" onClick={()=>void testInference()} disabled={testingInference || !testPrompt.trim()} style={{marginTop:12}}>{testingInference ? "Testing model…" : "Send test message"}</button>
        {testResult && <div style={{marginTop:16,padding:16,borderRadius:9,background:"var(--surface)",border:"1px solid var(--line)",whiteSpace:"pre-wrap",overflowWrap:"anywhere",fontSize:13,lineHeight:1.7}}>{testResult}</div>}
      </section>}

      {error && <div className="auth-message auth-error" role="alert" style={{marginBottom:16}}>{error}</div>}

      <section className="code-card" style={{padding:24}}>
        <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",marginBottom:18}}>
          <h2 style={{fontSize:18,margin:0}}>Your keys</h2><span style={{color:"var(--muted)",fontSize:11}}>{keys.length} / 100</span>
        </div>
        {loading ? <p style={{color:"var(--muted)"}}>Loading keys…</p> : keys.length === 0 ? <p style={{color:"var(--muted)",fontSize:12}}>No API keys yet. Create one above when you are ready.</p> : <div style={{display:"grid",gap:0}}>
          {keys.map(key=><div key={key.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:14,padding:"16px 0",borderTop:"1px solid var(--line)",flexWrap:"wrap"}}>
            <div style={{minWidth:0,flex:"1 1 240px"}}>
              <strong style={{fontSize:13}}>{key.name}</strong>
              <div style={{font:"11px 'DM Mono',monospace",color:"var(--muted)",marginTop:6}}>{key.prefix}••••••••</div>
              <div style={{fontSize:10,color:"var(--muted)",marginTop:6}}>Created {dateLabel(key.created_at)} · Expires {dateLabel(key.expires_at)} · Last used {dateLabel(key.last_used_at)}</div>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <span style={{fontSize:10,color:key.revoked_at ? "#fca5a5" : key.expires_at && key.expires_at * 1000 < Date.now() ? "#fbbf24" : "var(--green)"}}>{key.revoked_at ? "Revoked" : key.expires_at && key.expires_at * 1000 < Date.now() ? "Expired" : "Active"}</span>
              {!key.revoked_at && <button type="button" className="button button-outline" disabled={busy} onClick={()=>void revokeKey(key.id)}><Trash2 size={14}/> Revoke</button>}
            </div>
          </div>)}
        </div>}
      </section>

      <div className="auth-security"><LockKeyhole size={16}/><span>Secrets are shown once and stored only as SHA-256 hashes. API keys authenticate requests to the Mano AI inference endpoint. Streaming and provider selection are not enabled yet.</span></div>
      <div style={{marginTop:20}}><Link href="/account" className="button button-outline">Back to account</Link></div>
    </main>
  );
}
