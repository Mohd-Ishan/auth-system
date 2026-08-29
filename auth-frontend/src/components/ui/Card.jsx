import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

export default function Card({ children, className = '', ...props }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={cn('glass-panel shadow-card p-8 sm:p-10', className)}
      {...props}
    >
      {/* animated gradient border sheen */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-3xl opacity-40"
        style={{
          background:
            'linear-gradient(120deg, transparent 30%, rgba(124,92,255,0.25), rgba(51,242,224,0.2), transparent 70%)',
          backgroundSize: '200% 200%',
        }}
      />
      <div className="relative">{children}</div>
    </motion.div>
  );
}
