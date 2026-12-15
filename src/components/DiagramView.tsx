"use client";

import { useEffect, useRef, useState } from "react";
import Learn from "./Learn";
import TestIt from "./TestIt";
import CatchTheLie, { type LieResult } from "./CatchTheLie";
import Result from "./Result";
import type { LieRound, LoadedDiagram } from "@/lib/types";

export type Tab = "learn" | "test" | "lie";
type LieState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; rounds: LieRound[]; game: number }
  | { status: "done"; rounds: LieRound[]; results: LieResult[]; game: number };

export default function DiagramView({
  loaded,
  tab,
  onTab,
  onNewDiagram,
  onNext,
  onTestScore,
}: {
  onTestScore?: (score: number, total: number) => void;
  loaded: LoadedDiagram;
  tab: Tab;
  onTab: (t: Tab) => void;
  onNewDiagram: () => void;
  onNext: () => void;
}) {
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
    onTab(t);
    if (t === "lie" && lie.status === "error") loadRounds();
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Opening level 3 from the step list loads its rounds too.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (tab === "lie" && lie.status === "idle") loadRounds();
  });

  function playAgain() {
    // Samples reuse their rounds with new liars. Your own diagrams get fresh rounds.
    if (loaded.lie) setLie({ status: "ready", rounds: loaded.lie, game: ++games.current });
    else loadRounds();
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">
            {diagram.subject} · {diagram.parts.length} parts{guessed ? ` · ${guessed} AI guess${guessed > 1 ? "es" : ""}` : ""}
          </p>
          <h1 className="serif mt-1 text-3xl leading-tight md:text-4xl">{diagram.title}</h1>
        </div>
        <button className="btn btn-ghost px-3 py-1.5 text-sm" onClick={onNewDiagram}>
          Use another diagram
        </button>
      </div>

      <nav className="mt-5 flex border-b border-line" role="tablist">
        {(
          [
            ["learn", "Learn it", "1"],
            ["test", "Test it", "2"],
            ["lie", "Catch the Lie", "3"],
          ] as [Tab, string, string][]
        ).map(([id, label, n]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => openTab(id)}
            className={`-mb-px flex-1 border-b-[3px] px-1 pb-2.5 pt-1 text-left text-[15px] font-semibold leading-tight md:flex-none md:pr-10 md:text-lg ${
              tab === id ? (id === "lie" ? "border-signal text-signal" : "border-forest text-forest") : "border-transparent text-ink/55 hover:text-ink"
            }`}
          >
            <span className="mr-1.5 font-mono text-[11px] opacity-70">0{n}</span>
            {label}
          </button>
        ))}
      </nav>

      <p className="mt-3 text-ink/65">
        {tab === "learn"
          ? "Level 1: tap any glowing dot to see what that part does. Learn them all, then test yourself."
          : tab === "test"
            ? "Level 2: the labels have come off. Put each one back in its blank, then check your score."
            : "Level 3: two AI tutors answer a question about this diagram. One is lying. Pick who is right, then prove it on the diagram."}
      </p>

      <div className="mt-5">
        {tab === "learn" && (
          <Learn loaded={loaded} seen={seen} onSeen={(id) => setSeen((s) => new Set(s).add(id))} onDone={() => openTab("test")} />
        )}
        {tab === "test" && (
          <TestIt
            loaded={loaded}
            onBackToLearn={() => openTab("learn")}
            onScore={(s) => {
              setTestScore((old) => Math.max(old ?? 0, s));
              onTestScore?.(s, diagram.parts.length);
            }}
            onNext={() => openTab("lie")}
          />
        )}
        {tab === "lie" && (
          <>
            {(lie.status === "loading" || lie.status === "idle") && (
              <div className="mx-auto max-w-md sheet p-6 text-center">
                <p className="kicker text-signal">Last level</p>
                <p className="mt-2 text-xl font-bold">Two tutors are studying your diagram. One of them is about to lie…</p>
                <div className="mx-auto mt-4 h-2 w-40 animate-pulse border border-ink bg-signal" />
              </div>
            )}
            {lie.status === "error" && (
              <div className="mx-auto max-w-md sheet p-6">
                <p className="text-lg font-bold">{lie.message}</p>
                <button className="btn btn-lamp mt-4" onClick={loadRounds}>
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
                onHome={onNewDiagram}
                onTest={onNext}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
