"use client";

import Link from "next/link";
import { ArrowUpRight, ArrowRight, ShieldCheck, Layers3, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { ParticleField } from "@/components/particle-field";

const features = [
  {
    n: "01",
    title: "A clearer model catalogue.",
    body: "Explore model families and providers from one organized starting point.",
    icon: Layers3,
  },
  {
    n: "02",
    title: "A foundation built to grow.",
    body: "The interface is designed to expand as verified provider integrations become available.",
    icon: Zap,
  },
  {
    n: "03",
    title: "Honest capability status.",
    body: "See what is available today and what still needs to be connected before production use.",
    icon: ShieldCheck,
  },
];

export default function Home() {
  return (
    <div>
      <section className="hero">
        <div className="hero-inner">
          <motion.div
            className="hero-copy"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="eyebrow">
              <span className="status-dot" /> THE MODEL INTERFACE
            </div>
            <h1>
              One interface.
              <br />
              <span>More intelligence.</span>
            </h1>
            <p>
              Explore AI models through one thoughtful, developer-first catalogue.
              Live inference and provider connections are not enabled yet.
            </p>
            <div className="hero-actions">
              <Link href="/models" className="button button-dark button-large">
                Explore models <ArrowRight size={16} />
              </Link>
              <Link href="/#platform" className="button button-outline button-large">
                Discover Mano AI
              </Link>
            </div>
            <div className="hero-caption">
              <span>
                <ShieldCheck size={14} /> Designed for developers
              </span>
              <span>
                <span className="tiny-dot" /> Model catalogue
              </span>
            </div>
          </motion.div>
          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.15 }}
          >
            <ParticleField />
            <div className="visual-label">
              INTELLIGENCE, CONNECTED <span>MANO / 001</span>
            </div>
          </motion.div>
        </div>
        <a href="#platform" className="scroll-cue">
          SCROLL TO EXPLORE <span>↓</span>
        </a>
      </section>

      <section className="dark-showcase" id="platform">
        <div className="section-intro">
          <span className="eyebrow eyebrow-muted">A BETTER MODEL WORKFLOW</span>
          <h2>
            Less friction.
            <br />
            <span>More possibility.</span>
          </h2>
          <p>
            A considered foundation for building with AI. Clear tools, flexible
            model choices, and room to create.
          </p>
        </div>
        <div className="feature-list">
          {features.map((feature, index) => (
            <motion.article
              className="feature-item"
              key={feature.n}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.55, delay: index * 0.08 }}
            >
              <span className="feature-number">{feature.n}</span>
              <div className="feature-icon">
                <feature.icon size={19} />
              </div>
              <div className="feature-copy">
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </div>
              <ArrowUpRight className="feature-arrow" size={18} />
            </motion.article>
          ))}
        </div>
        <div className="showcase-bottom">
          <span>YOUR NEXT IDEA STARTS HERE</span>
          <Link href="/models">
            Browse the model catalogue <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <section className="developer-band" id="developers">
        <div>
          <span className="eyebrow">
            <span className="status-dot" /> FOR BUILDERS
          </span>
          <h2>
            Make room for
            <br />
            what comes next.
          </h2>
          <p>
            Explore the model catalogue and check the live application health
            endpoint. Provider inference is not enabled yet.
          </p>
          <Link href="/models" className="button button-dark button-large">
            Explore models <ArrowRight size={16} />
          </Link>
        </div>
        <div className="code-card">
          <div className="code-top">
            <span />
            <span />
            <span />
            <small>quick-start.ts</small>
          </div>
          <pre>
            <code>
              <span className="code-muted">// Check the Mano AI service</span>
              {"\n"}
              <span className="code-purple">const</span> response ={" "}
              <span className="code-purple">await</span> fetch(
              <span className="code-blue">"/api/health"</span>);
              {"\n"}
              <span className="code-purple">const</span> status ={" "}
              <span className="code-purple">await</span> response.json();
              {"\n\n"}
              <span className="code-muted">
                // Verify service availability.
              </span>
              {"\n"}
              console.log(status.status);
            </code>
          </pre>
        </div>
      </section>
    </div>
  );
}
