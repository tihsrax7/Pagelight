"use client";

import { useRef, useState } from "react";
import Logo from "./Logo";
import Learn from "./Learn";
import TestIt from "./TestIt";
import CatchTheLie, { type LieResult } from "./CatchTheLie";
import Result from "./Result";
import type { LieRound, LoadedDiagram } from "@/lib/types";

type Tab = "learn" | "test" | "lie";
type LieState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; rounds: LieRound[]; game: number }
  | { status: "done"; rounds: LieRound[]; results: LieResult[]; game: number };

export default function DiagramView({ loaded, onHome }: { loaded: LoadedDiagram; onHome: () => void }) {
  const [tab, setTab] = useState<Tab>("learn");
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [testScore, setTestScore] = useState<number | null>(null);
  const [lie, setLie] = useState<LieState>(loaded.lie ? { status: "ready", rounds: loaded.lie, game: 0 } : { status: "idle" });
  const games = useRef(0);
  const { diagram } = loaded;
  const guessed = diagram.parts.filter((p) => p.labelSource === "guessed").length;

  async function loadRounds() {
    setLie({ status: "loading" });
    try {
      const res = await fetch("/api/lie", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: diagram.title,
          parts: diagram.parts.map(({ id, name, oneLine }) => ({ id, name, oneLine })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !Array.isArray(data.rounds)) throw new Error(data.error || "Could not make the rounds. Try again.");
      setLie({ status: "ready", rounds: data.rounds, game: ++games.current });
    } catch (e) {
      setLie({ status: "error", message: e instanceof Error && e.message !== "Failed to fetch" ? e.message : "No internet connection." });
    }
  }

  function openTab(t: Tab) {
    setTab(t);
    if (t === "lie" && (lie.status === "idle" || lie.status === "error")) loadRounds();
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function playAgain() {
    // Samples reuse their rounds with new liars. Your own diagrams get fresh rounds.
    if (loaded.lie) setLie({ status: "ready", rounds: loaded.lie, game: ++games.current });
    else loadRounds();
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-5 md:px-6">
      <header className="flex items-center justify-between gap-3">
        <Logo onClick={onHome} />
        <button className="btn bg-white px-3 py-1.5 text-sm" onClick={onHome}>
          New diagram
        </button>
      </header>

      <div className="mt-6">
        <p className="font-mono text-xs uppercase tracking-widest text-ink/60">
          {diagram.subject} · {diagram.parts.length} parts{guessed ? ` · ${guessed} AI guess${guessed > 1 ? "es" : ""}` : ""}
        </p>
        <h1 className="text-2xl font-extrabold leading-tight md:text-3xl">{diagram.title}</h1>
      </div>

      <nav className="mt-4 flex border-2 border-ink bg-white" role="tablist">
        {(
          [
            ["learn", "Learn it", "1"],
            ["test", "Test it", "2"],
            ["lie", "Catch the Lie", "3"],
          ] as [Tab, string, string][]
        ).map(([id, label, n], i) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => openTab(id)}
            className={`flex-1 px-2 py-2.5 text-sm font-bold leading-tight md:text-base ${i > 0 ? "border-l-2 border-ink" : ""} ${
              tab === id ? (id === "lie" ? "bg-signal text-white" : "bg-ink text-paper") : "hover:bg-paper-2"
            }`}
          >
            <span className="font-mono text-xs opacity-60">{n} </span>
            {label}
          </button>
        ))}
      </nav>

      <div className="mt-5">
        {tab === "learn" && (
          <Learn loaded={loaded} seen={seen} onSeen={(id) => setSeen((s) => new Set(s).add(id))} onDone={() => openTab("test")} />
        )}
        {tab === "test" && (
          <TestIt
            loaded={loaded}
            onBackToLearn={() => openTab("learn")}
            onScore={(s) => setTestScore((old) => Math.max(old ?? 0, s))}
            onNext={() => openTab("lie")}
          />
        )}
        {tab === "lie" && (
          <>
            {(lie.status === "loading" || lie.status === "idle") && (
              <div className="mx-auto max-w-md border-2 border-ink bg-white p-6 text-center shadow-[4px_4px_0_#121212]">
                <p className="font-mono text-xs uppercase tracking-widest text-signal">Boss level</p>
                <p className="mt-2 text-xl font-bold">Two tutors are studying your diagram. One of them is about to lie…</p>
                <div className="mx-auto mt-4 h-2 w-40 animate-pulse border-2 border-ink bg-signal" />
              </div>
            )}
            {lie.status === "error" && (
              <div className="mx-auto max-w-md border-2 border-ink bg-white p-6 shadow-[4px_4px_0_#121212]">
                <p className="text-lg font-bold">{lie.message}</p>
                <button className="btn mt-4 bg-lime" onClick={loadRounds}>
                  Try again
                </button>
              </div>
            )}
            {lie.status === "ready" && (
              <CatchTheLie
                key={lie.game}
                loaded={loaded}
                rounds={lie.rounds}
                onFinish={(results) => {
                  setLie({ status: "done", rounds: lie.rounds, results, game: lie.game });
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            )}
            {lie.status === "done" && (
              <Result
                loaded={loaded}
                explored={seen.size}
                testScore={testScore}
                lie={lie.results}
                onPlayAgain={playAgain}
                onHome={onHome}
              />
            )}
          </>
        )}
      </div>
    </main>
  );
}
