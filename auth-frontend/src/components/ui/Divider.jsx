export default function Divider({ label = 'or' }) {
  return (
    <div className="flex items-center gap-3 py-1">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-white/15 to-white/15" />
      <span className="font-mono text-[11px] uppercase tracking-widest text-ink-faint">{label}</span>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-white/15 to-white/15" />
    </div>
  );
}
