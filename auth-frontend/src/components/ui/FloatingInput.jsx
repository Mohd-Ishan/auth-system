import { forwardRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '../../lib/utils';

/**
 * Floating label input dedicated to the redesigned Login/Register pages.
 * Uses the placeholder-shown CSS trick (placeholder=" ") so the label floats
 * on focus/filled state with zero extra React state — stays fully compatible
 * with react-hook-form's uncontrolled `register()` ref.
 */
const FloatingInput = forwardRef(function FloatingInput(
  { label, error, icon, rightSlot, type = 'text', className = '', ...props },
  ref
) {
  return (
    <div className="w-full">
      <div className="relative">
        {icon && (
          <span
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--auth-text-muted)' }}
          >
            {icon}
          </span>
        )}
        <input
          ref={ref}
          type={type}
          id={props.id || props.name}
          placeholder=" "
          className={cn(
            'peer glass-input-floating',
            icon && 'pl-10',
            rightSlot && 'pr-11',
            error && 'border-signal-pink/70',
            className
          )}
          aria-invalid={Boolean(error)}
          {...props}
        />
        <label
          htmlFor={props.id || props.name}
          className={cn(
            'pointer-events-none absolute top-1/2 -translate-y-1/2 rounded px-1 text-sm transition-all duration-200',
            icon ? 'left-10' : 'left-4',
            'peer-focus:-top-0 peer-focus:left-3 peer-focus:translate-y-0 peer-focus:text-xs peer-focus:text-signal-cyan',
            'peer-[&:not(:placeholder-shown)]:-top-0 peer-[&:not(:placeholder-shown)]:left-3 peer-[&:not(:placeholder-shown)]:translate-y-0 peer-[&:not(:placeholder-shown)]:text-xs'
          )}
          style={{
            color: 'var(--auth-text-muted)',
            backgroundColor: 'var(--auth-surface-strong)',
          }}
        >
          {label}
        </label>
        {rightSlot && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2">{rightSlot}</span>
        )}
      </div>
      <AnimatePresence mode="wait">
        {error && (
          <motion.p
            key={error}
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: 'auto', marginTop: 6 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            className="font-mono text-xs text-signal-pink"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
});

export default FloatingInput;
