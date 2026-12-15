"use client";

import Logo from "./Logo";

/** The bar on every page: Back, the logo (goes home), where you are, and quick links. */
export default function TopBar({
  canBack,
  onBack,
  onHome,
  onRoom,
  crumbs,
}: {
  canBack: boolean;
  onBack: () => void;
  onHome: () => void;
  onRoom: () => void;
  crumbs: { label: string; onClick?: () => void }[];
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1500px] items-center gap-3 px-3 md:px-4">
        {canBack && (
          <button onClick={onBack} className="chip shrink-0 !px-3" aria-label="Go back">
            ← <span className="hidden sm:inline">Back</span>
          </button>
        )}
        <Logo onClick={onHome} />
        <nav aria-label="You are here" className="ml-2 hidden min-w-0 flex-1 items-center gap-1.5 truncate text-sm text-ink/55 md:flex">
          {crumbs.map((c, i) => (
            <span key={i} className="flex min-w-0 items-center gap-1.5">
              <span className="text-ink/30">/</span>
              {c.onClick ? (
                <button onClick={c.onClick} className="truncate hover:text-forest hover:underline">
                  {c.label}
                </button>
              ) : (
                <span className="truncate font-semibold text-ink">{c.label}</span>
              )}
            </span>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <button onClick={onHome} className="chip">
            Home
          </button>
          <button onClick={onRoom} className="chip hidden sm:inline-flex">
            Study Room
          </button>
        </div>
      </div>
    </header>
  );
}
