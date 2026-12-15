export default function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2.5 text-left" aria-label="Pagelight home">
      <svg width="28" height="32" viewBox="0 0 28 32" aria-hidden>
        <path d="M2 2 H19 L26 9 V30 H2 Z" fill="var(--c-card)" stroke="currentColor" strokeWidth="1.6" />
        <path d="M19 2 V9 H26" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="12" cy="18" r="7.5" fill="#f2b632" opacity="0.35" />
        <circle cx="12" cy="18" r="3.4" fill="#f2b632" stroke="currentColor" strokeWidth="1.4" />
      </svg>
      <span className="text-[1.55rem] font-extrabold leading-none tracking-tight">
        Page<span className="text-forest">light</span>
      </span>
    </button>
  );
}
