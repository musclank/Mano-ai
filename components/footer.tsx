import Link from "next/link";
import { Github, ArrowUpRight } from "lucide-react";
const groups = [
  { title: "PLATFORM", links: [["Models","/models"],["Chat","/chat"],["API Keys","/keys"],["Usage","/usage"]] },
  { title: "DEVELOPERS", links: [["Quickstart","/docs"],["API Reference","/docs/api"],["SDKs","/docs/sdks"],["Verify","/verify"]] },
  { title: "RESOURCES", links: [["Documentation","/docs"],["Changelog","/changelog"],["Status","/status"],["Security","/security"]] }
];
export function Footer() {
  return <footer className="footer"><div className="footer-top"><div className="footer-brand"><Link href="/" className="brand"><span className="brand-mark">M</span><span>Mano<span className="brand-ai">AI</span></span></Link><p>A clearer way to work with intelligent models.</p></div>
    {groups.map(g => <div className="footer-col" key={g.title}><h4>{g.title}</h4>{g.links.map(([label, href]) => <Link href={href} key={label}>{label}</Link>)}</div>)}
    <div className="footer-col"><h4>COMMUNITY</h4><a href="https://github.com/musclank/Mano-ai">GitHub <ArrowUpRight size={13}/></a><a href="https://x.com">X <ArrowUpRight size={13}/></a></div>
  </div><div className="footer-bottom"><span>© {new Date().getFullYear()} Mano AI</span><span>Built for curious minds.</span><Link href="/privacy">Privacy</Link></div></footer>;
}