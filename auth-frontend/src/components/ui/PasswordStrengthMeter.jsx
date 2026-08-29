import { motion } from 'framer-motion';
import { scorePasswordStrength } from '../../lib/validators';

const LABELS = ['Too weak', 'Weak', 'Fair', 'Strong', 'Excellent'];
const COLORS = ['#FF5C8A', '#FF5C8A', '#FFB020', '#33F2E0', '#7C5CFF'];

export default function PasswordStrengthMeter({ password = '' }) {
  const score = password ? scorePasswordStrength(password) : 0;
  const pct = (score / 4) * 100;

  if (!password) return null;

  return (
    <div className="mt-2">
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="h-full rounded-full"
          style={{ background: COLORS[score], boxShadow: `0 0 12px ${COLORS[score]}` }}
        />
      </div>
      <p className="mt-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
        {LABELS[score]}
      </p>
    </div>
  );
}
