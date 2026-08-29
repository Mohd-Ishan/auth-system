/**
 * Renders whatever `logo` config points at:
 *   { type: 'image', src: '/logo.png' }
 *   { type: 'svg',   src: '/logo.svg' }
 *   { type: 'text' }  → monogram + brand name, no file needed
 */
import { logo } from "../../config/logo";

export default function Logo({ logo, brand }) {
  if (logo?.type === 'image' || logo?.type === 'svg') {
    return <img src={logo.src} alt={brand?.name || 'Logo'} className="h-7 w-auto select-none" draggable={false} />;
  }

  const initial = brand?.name?.[0]?.toUpperCase() || 'N';

  return (
    <div className="flex items-center gap-2">
      <span
        className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold text-white shadow-glow"
        style={{ background: 'linear-gradient(135deg, #3333333, #33F2E0)' }}
      >
        {initial}
      </span>
      <span className="font-display text-sm font-semibold tracking-widest" style={{ color: 'var(--auth-text)' }}>
        {brand?.name}
      </span>
    </div>
  );
}
