import Link from "next/link";
import { LockKeyhole, ShieldCheck, AlertTriangle } from "lucide-react";

export default function SecurityPage() {
  return (
    <main className="models-page">
      <div className="models-heading"><div><div className="eyebrow"><span className="status-dot" /> SECURITY & TRUST</div><h1>Security<span className="heading-period">.</span></h1><p>How Mano AI currently protects account access and developer credentials.</p></div><div className="catalog-count"><ShieldCheck size={15}/><span>Preview posture</span></div></div>
      <section className="code-card" style={{padding:26,marginBottom:18}}>
        <div style={{display:"flex",gap:10,alignItems:"center",marginBottom:12}}><LockKeyhole size={20} style={{color:"var(--green)"}}/><h2 style={{margin:0,fontSize:20}}>Current data handling</h2></div>
        <ul style={{color:"var(--muted)",lineHeight:2,paddingLeft:20,margin:0}}>
          <li>Email/password registration and login use Cloudflare D1.</li>
          <li>Passwords are hashed server-side with scrypt; legacy PBKDF2 hashes remain verifiable.</li>
          <li>Session tokens and API key secrets are stored only as SHA-256 hashes.</li>
          <li>Session cookies are HttpOnly, Secure, and SameSite=Lax; authentication changes require same-origin requests and use D1-backed rate limits.</li>
          <li>API keys can be created, listed, and revoked from the signed-in account. Full secrets are shown only once.</li>
          <li>Email verification and account recovery are not configured.</li>
          <li>API keys authenticate the chat completion endpoint. Requests are limited to 30 per key per minute and 1,024 output tokens per request. Streaming and external provider routing are not enabled.</li>
        </ul>
      </section>
      <section className="code-card" style={{padding:26}}>
        <div style={{display:"flex",gap:10,alignItems:"center",marginBottom:12}}><AlertTriangle size={20} style={{color:"#f59e0b"}}/><h2 style={{margin:0,fontSize:20}}>Remaining security work</h2></div>
        <p style={{color:"var(--muted)",lineHeight:1.8}}>Before broad production use, add usage metering and billing controls, external provider secret management, email verification, and account recovery. The current inference endpoint uses Cloudflare Workers AI and its daily account allowance. Never share API key secrets or commit them to source control.</p>
        <div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:20}}><Link href="/login" className="button button-dark">Sign in</Link><Link href="/keys" className="button button-outline">Manage API keys</Link><Link href="/status" className="button button-outline">View system status</Link></div>
      </section>
    </main>
  );
}
