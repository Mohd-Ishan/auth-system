import { motion } from 'framer-motion';
import BackgroundFX from '../layout/BackgroundFX';

export default function FullScreenLoader() {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center">
      <BackgroundFX />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center gap-4"
      >
        <div className="relative h-12 w-12">
          <motion.span
            className="absolute inset-0 rounded-full border-2 border-signal-violet/30"
          />
          <motion.span
            className="absolute inset-0 rounded-full border-2 border-t-signal-cyan border-r-transparent border-b-transparent border-l-transparent"
            animate={{ rotate: 360 }}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
          />
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted">
          Establishing session…
        </p>
      </motion.div>
    </div>
  );
}
