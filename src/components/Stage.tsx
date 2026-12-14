import type { Point } from "@/lib/types";

/** The photo with an overlay layer on top. Children are placed with percentages. */
export default function Stage({
  src,
  aspect,
  children,
  className = "",
}: {
  src: string;
  aspect: number;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative mx-auto w-full border-2 border-ink bg-white shadow-[6px_6px_0_#121212] ${className}`}
      style={{ aspectRatio: String(aspect), maxWidth: `min(100%, calc(70dvh * ${aspect}))` }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="Your diagram" className="absolute inset-0 h-full w-full select-none object-fill" draggable={false} />
      <div className="absolute inset-0">{children}</div>
    </div>
  );
}

export const at = (p: Point): React.CSSProperties => ({ top: `${p[0] / 10}%`, left: `${p[1] / 10}%` });
