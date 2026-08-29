import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

/**
 * The single premium glass card used by both Login and Register.
 * Responsive width per spec: ~380px on small screens up to ~460px on desktop,
 * full-width-with-margins below that via the parent's padding.
 */
export default function AuthCard({ children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'relative w-full rounded-[28px] border p-7 backdrop-blur-2xl sm:max-w-[420px] sm:p-9 lg:max-w-[460px]',
        className
      )}
      style={{
        background: 'var(--auth-surface)',
        borderColor: 'var(--auth-border)',
        boxShadow: 'var(--auth-shadow)',
        color: 'var(--auth-text)',
      }}
    >
      {children}
    </motion.div>
  );
}
