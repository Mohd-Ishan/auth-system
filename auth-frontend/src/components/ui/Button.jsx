import { motion } from 'framer-motion';
import Spinner from './Spinner';
import { cn } from '../../lib/utils';

/**
 * variant: 'primary' | 'ghost'
 */
export default function Button({
  children,
  variant = 'primary',
  loading = false,
  disabled = false,
  type = 'button',
  onClick,
  className = '',
  icon = null,
  ...props
}) {
  const base = variant === 'primary' ? 'btn-primary' : 'btn-ghost';

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      whileTap={{ scale: 0.97 }}
      className={cn(base, className)}
      {...props}
    >
      {/* animated border sheen for the primary CTA */}
      {variant === 'primary' && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
        />
      )}
      {loading ? (
        <>
          <Spinner size={16} />
          <span>Please wait…</span>
        </>
      ) : (
        <>
          {icon}
          <span>{children}</span>
        </>
      )}
    </motion.button>
  );
}
