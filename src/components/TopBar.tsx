"use client";

import { useEffect, useState } from "react";
import Logo from "./Logo";

/** The bar on every page: Back, the logo (goes home), where you are, and quick links. */
export default function TopBar({
  canBack,
  onBack,
  onHome,
  onRoom,
  onRevise,
  crumbs,
}: {
  onRevise: () => void;
  canBack: boolean;
  onBack: () => void;
  onHome: () => void;
  onRoom: () => void;
  crumbs: { label: string; onClick?: () => void }[];
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-card/90 backdrop-blur">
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
          <ThemeToggle />
          <button onClick={onHome} className="chip">
            Home
          </button>
          <button onClick={onRevise} className="chip">
            Revise
          </button>
          <button onClick={onRoom} className="chip hidden sm:inline-flex">
            Study Room
          </button>
        </div>
      </div>
    </header>
  );
}

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setDark(document.documentElement.dataset.theme === "dark"), []);
  function flip() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("pagelight:theme", next);
    } catch {}
    setDark(!dark);
  }
  return (
    <button onClick={flip} className="chip !px-3" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} title={dark ? "Light mode" : "Dark mode"}>
      {dark ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />
        </svg>
      )}
      <span className="hidden lg:inline">{dark ? "Light" : "Dark"}</span>
    </button>
  );
}
