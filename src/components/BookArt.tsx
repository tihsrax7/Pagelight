/** Decorative open book under a lamp. Pure SVG, no diagram content. */
export default function BookArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 330" className={className} role="img" aria-label="An open book with glowing points under a lamp">
      <defs>
        <radialGradient id="lamp" cx="50%" cy="0%" r="85%">
          <stop offset="0%" stopColor="#f2b632" stopOpacity="0.55" />
          <stop offset="60%" stopColor="#f2b632" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#f2b632" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pageL" x1="0" x2="1">
          <stop offset="0%" stopColor="#fffdf8" />
          <stop offset="100%" stopColor="#efe8d6" />
        </linearGradient>
        <linearGradient id="pageR" x1="1" x2="0">
          <stop offset="0%" stopColor="#fffdf8" />
          <stop offset="100%" stopColor="#efe8d6" />
        </linearGradient>
      </defs>
      {/* lamp light */}
      <path d="M170 0 L250 0 L400 300 L20 300 Z" fill="url(#lamp)" />
      <rect x="182" y="0" width="56" height="10" fill="#163d33" />
      {/* book shadow */}
      <ellipse cx="210" cy="300" rx="190" ry="14" fill="#1d1b17" opacity="0.12" />
      {/* cover */}
      <path d="M22 102 Q210 80 398 102 L398 292 Q210 272 22 292 Z" fill="#163d33" />
      {/* pages */}
      <path d="M34 98 Q120 78 206 96 L206 282 Q120 264 34 284 Z" fill="url(#pageL)" stroke="#1d1b17" strokeOpacity="0.25" />
      <path d="M386 98 Q300 78 214 96 L214 282 Q300 264 386 284 Z" fill="url(#pageR)" stroke="#1d1b17" strokeOpacity="0.25" />
      <path d="M210 94 L210 284" stroke="#1d1b17" strokeOpacity="0.3" />
      {/* ruled lines on the right page */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <path key={i} d={`M232 ${122 + i * 19} Q300 ${112 + i * 19} 368 ${120 + i * 19}`} stroke="#1d1b17" strokeOpacity="0.14" fill="none" />
      ))}
      <path d="M232 122 Q270 116 300 119" stroke="#1d1b17" strokeOpacity="0.55" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M232 141 Q262 136 286 138" stroke="#1d1b17" strokeOpacity="0.35" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <rect x="236" y="168" width="70" height="10" fill="#f2b632" opacity="0.6" transform="rotate(-3 236 168)" />
      {/* a sketch on the left page */}
      <path d="M78 196 C78 150 120 130 150 150 C176 168 170 214 140 232 C112 248 78 236 78 196 Z" fill="none" stroke="#1d1b17" strokeOpacity="0.5" strokeWidth="2" />
      <path d="M96 192 C104 172 126 168 138 182" fill="none" stroke="#1d1b17" strokeOpacity="0.35" strokeWidth="2" />
      <path d="M150 150 L176 124 M140 232 L172 254 M78 196 L52 196" stroke="#1d1b17" strokeOpacity="0.4" />
      <path d="M176 124 h18 M172 254 h18 M52 196 h-10" stroke="#1d1b17" strokeOpacity="0.6" strokeWidth="3" strokeLinecap="round" />
      {/* glowing points */}
      {[
        [150, 150, 0],
        [140, 232, 0.6],
        [78, 196, 1.2],
        [116, 186, 1.8],
      ].map(([x, y, d]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="11" fill="#f2b632" opacity="0.35">
            <animate attributeName="r" values="6;15;6" dur="2.4s" begin={`${d}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.55;0;0.55" dur="2.4s" begin={`${d}s`} repeatCount="indefinite" />
          </circle>
          <circle cx={x} cy={y} r="5" fill="#f2b632" stroke="#fffdf8" strokeWidth="1.5" />
        </g>
      ))}
    </svg>
  );
}
