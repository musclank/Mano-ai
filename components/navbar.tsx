"use client";
import Link from "next/link";
import { useTheme } from "next-themes";
import { Github, Moon, Sun, ChevronDown, Hexagon } from "lucide-react";
import { useEffect, useState } from "react";

export function Navbar() {
  const { theme, setTheme } = useTheme();
  const [ready, setReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  useEffect(() => {
    setReady(true);
    fetch("/api/auth/me", { cache: "no-store", credentials: "same-origin" })
      .then(response => response.ok ? response.json() : null)
      .then(data => setAuthenticated(Boolean(data?.authenticated)))
      .catch(() => setAuthenticated(false));
  }, []);
  return <header className="site-nav"><div className="nav-inner">
    <Link href="/" className="brand"><span className="brand-mark"><Hexagon size={19} strokeWidth={2.4}/></span><span>Mano<span className="brand-ai">AI</span></span></Link>
    <nav className="nav-links"><Link href="/models">Models</Link><Link href="/developers">Developers</Link><Link href="/docs">Docs</Link><Link href="/status">Status</Link></nav>
    <div className="nav-actions">
      <button className="nav-language" aria-label="Language">EN <ChevronDown size={13}/></button>
      <button className="icon-button" aria-label="Toggle theme" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{ready && theme === "dark" ? <Sun size={17}/> : <Moon size={17}/>}</button>
      <a className="github-link" href="https://github.com/musclank/Mano-ai" target="_blank" rel="noreferrer"><Github size={15}/> Star on GitHub</a>
      {authenticated ? <><Link href="/account" className="github-link">Workspace</Link><Link href="/keys" className="button button-dark nav-cta">API keys</Link></> : <><Link href="/login" className="github-link nav-login">Login</Link><Link href="/register" className="button button-dark nav-cta">Create account</Link></>}
    </div>
  </div></header>;
}
