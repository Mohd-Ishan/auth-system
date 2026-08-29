import { motion } from 'framer-motion';
import Spinner from './Spinner';
import { cn } from '../../lib/utils';

const VARIANT_CLASSES = {
  solid:
    'text-white shadow-[0_10px_30px_rgba(124,92,255,0.35)] hover:brightness-110',
  glass:
    'backdrop-blur-xl border hover:brightness-110',
  outline:
    'bg-transparent border hover:bg-[var(--auth-outline-hover)]',
  gradient:
    'text-white shadow-[0_10px_34px_rgba(124,92,255,0.4)] hover:brightness-110',
};

const VARIANT_STYLE = {
  solid: { background: '#7C5CFF' },
  glass: { background: 'var(--auth-surface)', borderColor: 'var(--auth-border)', color: 'var(--auth-text)' },
  outline: { borderColor: 'var(--auth-border)', color: 'var(--auth-text)' },
  gradient: { background: 'linear-gradient(135deg, #7C5CFF, #33F2E0)' },
};

/**
 * buttonVariant: 'solid' | 'glass' | 'outline' | 'gradient'
 * Dedicated to the redesigned Login/Register pages — the original Button
 * component (components/ui/Button.jsx) is untouched and still used everywhere else.
 */
export default function AuthButton({
  children,
  variant = 'gradient',
  loading = false,
  disabled = false,
  type = 'button',
  onClick,
  className = '',
  icon = null,
  ...props
}) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      whileHover={{ scale: 1.012 }}
      whileTap={{ scale: 0.975 }}
      className={cn(
        'relative inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold',
        'transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:brightness-100',
        VARIANT_CLASSES[variant],
        className
      )}
      style={VARIANT_STYLE[variant]}
      {...props}
    >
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
