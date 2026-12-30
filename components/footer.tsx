import Link from "next/link";
import { Github, ArrowUpRight } from "lucide-react";
const groups = [
  { title: "PLATFORM", links: [["Models","/models"],["API Keys","/keys"],["System Status","/status"]] },
  { title: "DEVELOPERS", links: [["Quickstart","/docs"],["API Reference","/docs/api"],["Developer Portal","/developers"]] },
  { title: "RESOURCES", links: [["Security","/security"],["GitHub Repository","https://github.com/musclank/Mano-ai"]] }
];
export function Footer() {
  return <footer className="footer"><div className="footer-top"><div className="footer-brand"><Link href="/" className="brand"><span className="brand-mark">M</span><span>Mano<span className="brand-ai">AI</span></span></Link><p>A clearer way to work with intelligent models.</p></div>
    {groups.map(g => <div className="footer-col" key={g.title}><h4>{g.title}</h4>{g.links.map(([label, href]) => href.startsWith("http") ? <a href={href} key={label} target="_blank" rel="noreferrer">{label} <ArrowUpRight size={13}/></a> : <Link href={href} key={label}>{label}</Link>)}</div>)}
    <div className="footer-col"><h4>COMMUNITY</h4><a href="https://github.com/musclank/Mano-ai" target="_blank" rel="noreferrer"><Github size={13}/> GitHub <ArrowUpRight size={13}/></a><a href="https://x.com" target="_blank" rel="noreferrer">X <ArrowUpRight size={13}/></a></div>
  </div><div className="footer-bottom"><span>© {new Date().getFullYear()} Mano AI</span><span>Built for curious minds.</span><Link href="/security">Security</Link></div></footer>;
}
