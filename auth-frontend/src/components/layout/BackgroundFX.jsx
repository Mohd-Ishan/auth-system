import { useMemo } from 'react';
import { motion } from 'framer-motion';

const PARTICLE_COUNT = 22;

export default function BackgroundFX() {
  const particles = useMemo(
    () =>
      Array.from({ length: PARTICLE_COUNT }).map((_, i) => ({
        id: i,
        size: 2 + Math.random() * 3,
        top: Math.random() * 100,
        left: Math.random() * 100,
        duration: 14 + Math.random() * 14,
        delay: Math.random() * 6,
        hue: i % 3,
      })),
    []
  );

  const colors = ['#7C5CFF', '#33F2E0', '#FF5C8A'];

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-void">
      {/* base grid */}
      <div className="absolute inset-0 bg-grid-fade bg-grid opacity-60" />

      {/* animated gradient blobs */}
      <motion.div
        className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-signal-violet/25 blur-[120px]"
        animate={{ x: [0, 60, 0], y: [0, 40, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -bottom-40 -right-20 h-[480px] w-[480px] rounded-full bg-signal-cyan/20 blur-[120px]"
        animate={{ x: [0, -50, 0], y: [0, -30, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute left-1/3 top-1/2 h-[360px] w-[360px] -translate-y-1/2 rounded-full bg-signal-pink/10 blur-[110px]"
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* floating particles */}
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute rounded-full"
          style={{
            top: `${p.top}%`,
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            background: colors[p.hue],
            boxShadow: `0 0 8px ${colors[p.hue]}`,
            opacity: 0.5,
          }}
          animate={{ y: [0, -40, 0], opacity: [0.2, 0.7, 0.2] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      {/* vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(6,6,11,0.7)_100%)]" />
    </div>
  );
}
