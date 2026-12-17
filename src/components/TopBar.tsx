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
  onDiagram,
  onLibrary,
  onSearch,
  active,
  crumbs,
}: {
  canBack: boolean;
  onBack: () => void;
  onHome: () => void;
  onRoom: () => void;
  onRevise: () => void;
  onDiagram: () => void;
  onLibrary: () => void;
  onSearch: () => void;
  active: "home" | "room" | "diagram" | "revise" | "study";
  crumbs: { label: string; onClick?: () => void }[];
}) {
  const links: [string, string, () => void][] = [
    ["home", "Home", onHome],
    ["room", "Study Room", onRoom],
    ["diagram", "Diagram Lab", onDiagram],
    ["revise", "Revise", onRevise],
    ["library", "Library", onLibrary],
  ];
  return (
    <header className="glass sticky top-0 z-30 border-b border-line">
      <div className="mx-auto flex h-14 max-w-[1500px] items-center gap-2 px-3 md:gap-3 md:px-4">
        {canBack && (
          <button onClick={onBack} className="chip shrink-0 !px-3" aria-label="Go back">
            ← <span className="hidden sm:inline">Back</span>
          </button>
        )}
        <Logo onClick={onHome} />
        {crumbs.length > 0 && (
          <nav aria-label="You are here" className="ml-1 hidden min-w-0 items-center gap-1.5 truncate text-sm text-ink-2 2xl:flex">
            {crumbs.map((c, i) => (
              <span key={i} className="flex min-w-0 items-center gap-1.5">
                <span className="text-ink-3">/</span>
                {c.onClick ? (
                  <button onClick={c.onClick} className="truncate hover:text-ink hover:underline">
                    {c.label}
                  </button>
                ) : (
                  <span className="truncate font-semibold text-ink">{c.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <nav aria-label="Main" className="mx-auto hidden items-center gap-1 lg:flex">
          {links.map(([id, label, go]) => (
            <button
              key={id}
              onClick={go}
              aria-current={active === id ? "page" : undefined}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                active === id ? "bg-soft text-ink" : "text-ink-2 hover:text-ink"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${active === id ? "bg-violet shadow-[0_0_8px_var(--c-violet)]" : "bg-ink-3"}`} />
              {label}
            </button>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
          <button onClick={onSearch} className="chip !gap-2 !px-3 text-ink-2" aria-label="Quick search">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <span className="hidden md:inline">Quick search</span>
            <span className="kbd hidden md:inline">⌘K</span>
          </button>
          <ThemeToggle />
          <button onClick={onRevise} className="chip lg:hidden">
            Revise
          </button>
        </div>
      </div>
    </header>
  );
}

function ThemeToggle() {
  const [dark, setDark] = useState(true);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setDark(document.documentElement.dataset.theme !== "light"), []);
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
      
    </button>
  );
}
