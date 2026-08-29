import { forwardRef } from 'react';
import { FiCheck } from 'react-icons/fi';

const Checkbox = forwardRef(function Checkbox({ label, error, ...props }, ref) {
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-2.5 select-none">
        <span className="group relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/[0.03] transition-colors has-[:checked]:border-signal-violet has-[:checked]:bg-signal-violet has-[:checked]:shadow-glow">
          <input ref={ref} type="checkbox" className="peer absolute inset-0 z-10 opacity-0" {...props} />
          <span className="scale-0 text-white transition-transform duration-150 peer-checked:scale-100">
            <FiCheck size={13} />
          </span>
        </span>
        <span className="text-sm leading-snug text-ink-muted">{label}</span>
      </label>
      {error && <p className="mt-1.5 font-mono text-xs text-signal-pink">{error}</p>}
    </div>
  );
});

export default Checkbox;
