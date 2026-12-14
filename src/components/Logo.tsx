export default function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2 text-left" aria-label="Diagram Alive home">
      <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden>
        <rect x="1.5" y="1.5" width="27" height="27" fill="#fff" stroke="#121212" strokeWidth="2.5" />
        <path d="M7 21 L13 11 L18 17 L23 8" fill="none" stroke="#121212" strokeWidth="2.5" />
        <circle cx="23" cy="8" r="3.6" fill="#c4f23a" stroke="#121212" strokeWidth="2" />
      </svg>
      <span className="text-lg font-extrabold tracking-tight">Diagram Alive</span>
    </button>
  );
}
