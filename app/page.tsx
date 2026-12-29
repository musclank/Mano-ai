import Link from "next/link";
import { ArrowUpRight, ArrowRight, ShieldCheck, Layers3, Zap, Github } from "lucide-react";
import { motion } from "framer-motion";
import { ParticleField } from "@/components/particle-field";

const features = [
 { n: "01", title: "One connection. Many models.", body: "Move between capable models without rebuilding your application around every provider.", icon: Layers3 },
 { n: "02", title: "A smoother way to scale.", body: "Keep your model workflow flexible with a clean interface designed for changing workloads.", icon: Zap },
 { n: "03", title: "Built with clarity in mind.", body: "Understand what you are using, keep control of your keys, and build with confidence.", icon: ShieldCheck }
];
export default function Home() {
 return <div>
  <section className="hero"><div className="hero-grain"/><div className="hero-inner">
   <motion.div className="hero-copy" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:.7}}>
    <div className="eyebrow"><span className="status-dot"/> THE MODEL INTERFACE</div>
    <h1>One interface.<br/><span>More intelligence.</span></h1>
    <p>Discover and work with powerful AI models through one thoughtful, developer-first experience.</p>
    <div className="hero-actions"><Link href="/models" className="button button-dark button-large">Explore models <ArrowRight size={16}/></Link><Link href="/#platform" className="button button-outline button-large">Discover Mano AI</Link></div>
    <div className="hero-caption"><span><ShieldCheck size={14}/> Designed for developers</span><span><span className="tiny-dot"/> Model catalogue</span></div>
   </motion.div>
   <motion.div className="hero-visual" initial={{opacity:0,scale:.9}} animate={{opacity:1,scale:1}} transition={{duration:1,delay:.15}}><ParticleField/><div className="visual-label">INTELLIGENCE, CONNECTED <span>MANO / 001</span></div></motion.div>
  </div><a href="#platform" className="scroll-cue">SCROLL TO EXPLORE <span>↓</span></a></section>
  <section className="dark-showcase" id="platform"><div className="section-intro"><span className="eyebrow eyebrow-muted">A BETTER MODEL WORKFLOW</span><h2>Less friction.<br/><span>More possibility.</span></h2><p>A considered foundation for building with AI. Clear tools, flexible model choices, and room to create.</p></div>
   <div className="feature-list">{features.map((f,i)=><motion.article className="feature-item" key={f.n} initial={{opacity:0,y:24}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.35}} transition={{duration:.55,delay:i*.08}}><span className="feature-number">{f.n}</span><div className="feature-icon"><f.icon size={19}/></div><div className="feature-copy"><h3>{f.title}</h3><p>{f.body}</p></div><ArrowUpRight className="feature-arrow" size={18}/></motion.article>)}</div>
   <div className="showcase-bottom"><span>YOUR NEXT IDEA STARTS HERE</span><Link href="/models">Browse the model catalogue <ArrowRight size={15}/></Link></div>
  </section>
  <section className="developer-band" id="developers"><div><span className="eyebrow"><span className="status-dot"/> FOR BUILDERS</span><h2>Make room for<br/>what comes next.</h2><p>Start exploring the model landscape and find the right building blocks for your next project.</p><Link href="/models" className="button button-dark button-large">Explore models <ArrowRight size={16}/></Link></div><div className="code-card"><div className="code-top"><span/><span/><span/><small>quick-start.ts</small></div><pre><code><span className="code-muted">// Connect to Mano AI</span>{"\n"}<span className="code-purple">const</span> mano = <span className="code-blue">new</span> Mano({"{\n"}  apiKey: process.env.MANO_KEY{"\n"}{"}"});{"\n\n"}<span className="code-purple">const</span> response = <span className="code-purple">await</span> mano.models.list();{"\n"}<span className="code-muted">// Find the right model for your work.</span></code></pre></div></section>
 </div>;
}