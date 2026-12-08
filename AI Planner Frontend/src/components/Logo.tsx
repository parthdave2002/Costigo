export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="16" fill={light ? '#F5B335' : '#12263F'} />
        <circle cx="32" cy="32" r="17" fill="none" stroke={light ? '#12263F' : '#F5B335'} strokeWidth="4" />
        <path d="M40 24 L35 35 L24 40 L29 29 Z" fill={light ? '#12263F' : '#0F7C77'} />
      </svg>
      <span className={`font-display text-xl font-extrabold ${light ? 'text-white' : 'text-ink'}`}>Wayfare</span>
    </span>
  );
}
