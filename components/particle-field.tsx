"use client";
import { motion } from "framer-motion";
const points = Array.from({ length: 150 }, (_, i) => {
  const angle = i * 2.39996, radius = Math.sqrt(i / 150);
  return { x: 50 + Math.cos(angle) * radius * 43, y: 50 + Math.sin(angle) * radius * 43, size: 1.4 + (i % 4) * .55, opacity: .22 + (i % 7) * .1 };
});
export function ParticleField() {
  return <div className="particle-stage" aria-hidden="true">
    <div className="particle-orbit orbit-one"/><div className="particle-orbit orbit-two"/>
    {points.map((p, i) => <motion.i key={i} className="particle-dot" style={{ left: p.x + "%", top: p.y + "%", width: p.size, height: p.size, opacity: p.opacity }} animate={{ y: [0, i % 2 ? -8 : 8, 0], opacity: [p.opacity, Math.min(1, p.opacity + .22), p.opacity] }} transition={{ duration: 3 + i % 5, repeat: Infinity, ease: "easeInOut", delay: i % 13 * .08 }}/>)}
    <div className="particle-core"/>
  </div>;
}