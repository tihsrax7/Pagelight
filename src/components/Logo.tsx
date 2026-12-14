export default function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2.5 text-left" aria-label="Pagelight home">
      <svg width="28" height="32" viewBox="0 0 28 32" aria-hidden>
        <path d="M2 2 H19 L26 9 V30 H2 Z" fill="#fffdf8" stroke="#1d1b17" strokeWidth="1.6" />
        <path d="M19 2 V9 H26" fill="none" stroke="#1d1b17" strokeWidth="1.6" />
        <circle cx="12" cy="18" r="7.5" fill="#f2b632" opacity="0.35" />
        <circle cx="12" cy="18" r="3.4" fill="#f2b632" stroke="#1d1b17" strokeWidth="1.4" />
      </svg>
      <span className="serif text-[1.7rem] leading-none">
        Page<em className="text-forest">light</em>
      </span>
    </button>
  );
}
