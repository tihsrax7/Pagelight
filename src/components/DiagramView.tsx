"use client";

import { useState } from "react";
import Logo from "./Logo";
import Learn from "./Learn";
import TestIt from "./TestIt";
import type { LoadedDiagram } from "@/lib/types";

type Tab = "learn" | "test";

export default function DiagramView({ loaded, onHome }: { loaded: LoadedDiagram; onHome: () => void }) {
  const [tab, setTab] = useState<Tab>("learn");
  const { diagram } = loaded;
  const guessed = diagram.parts.filter((p) => p.labelSource === "guessed").length;

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-5 md:px-6">
      <header className="flex items-center justify-between gap-3">
        <Logo onClick={onHome} />
        <button className="btn bg-white px-3 py-1.5 text-sm" onClick={onHome}>
          New diagram
        </button>
      </header>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-ink/60">
            {diagram.subject} · {diagram.parts.length} parts{guessed ? ` · ${guessed} AI guess${guessed > 1 ? "es" : ""}` : ""}
          </p>
          <h1 className="text-2xl font-extrabold leading-tight md:text-3xl">{diagram.title}</h1>
        </div>
      </div>

      <nav className="mt-4 flex border-2 border-ink bg-white" role="tablist">
        {(
          [
            ["learn", "1 · Learn it"],
            ["test", "2 · Test it"],
          ] as [Tab, string][]
        ).map(([id, label], i) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`flex-1 px-3 py-2.5 text-sm font-bold md:text-base ${i > 0 ? "border-l-2 border-ink" : ""} ${
              tab === id ? "bg-ink text-paper" : "hover:bg-paper-2"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      <div className="mt-5">
        {tab === "learn" && <Learn loaded={loaded} onDone={() => setTab("test")} />}
        {tab === "test" && <TestIt loaded={loaded} onBackToLearn={() => setTab("learn")} />}
      </div>
    </main>
  );
}
