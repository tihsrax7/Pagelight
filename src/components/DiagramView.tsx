"use client";

import { useRef, useState } from "react";
import Logo from "./Logo";
import Learn from "./Learn";
import TestIt from "./TestIt";
import CatchTheLie, { type LieResult } from "./CatchTheLie";
import Result from "./Result";
import StudyPath from "./StudyPath";
import type { LieRound, LoadedDiagram } from "@/lib/types";

type Tab = "learn" | "test" | "lie";
type LieState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; rounds: LieRound[]; game: number }
  | { status: "done"; rounds: LieRound[]; results: LieResult[]; game: number };

export default function DiagramView({
  loaded,
  topic,
  onHome,
  onTest,
  onAsk,
}: {
  loaded: LoadedDiagram;
  topic?: string;
  onHome: () => void;
  onTest: (topic: string) => void;
  onAsk: () => void;
}) {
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
        <button className="btn btn-ghost px-3 py-1.5 text-sm" onClick={onHome}>
          New diagram
        </button>
      </header>

      <div className="mt-5">
        <StudyPath
          compact
          current={tab === "learn" ? 3 : 4}
          onStep={(n) => (n === 3 ? openTab("learn") : n === 4 ? openTab("test") : n === 5 ? onTest(topic ?? diagram.title) : n === 6 ? onAsk() : onHome())}
        />
      </div>

      <div className="mt-5">
        <p className="kicker text-ink/60">
          {diagram.subject} · {diagram.parts.length} parts{guessed ? ` · ${guessed} AI guess${guessed > 1 ? "es" : ""}` : ""}
        </p>
        <h1 className="serif mt-1 text-3xl leading-tight md:text-[2.6rem]">{diagram.title}</h1>
      </div>

      <nav className="mt-5 flex border-b border-ink/20" role="tablist">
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
            onScore={(s) => setTestScore((old) => Math.max(old ?? 0, s))}
            onNext={() => openTab("lie")}
          />
        )}
        {tab === "lie" && (
          <>
            {(lie.status === "loading" || lie.status === "idle") && (
              <div className="mx-auto max-w-md sheet p-6 text-center">
                <p className="kicker text-signal">Boss level</p>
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
                onHome={onHome}
                nextTopic={topic ?? diagram.title}
                onTest={() => onTest(topic ?? diagram.title)}
              />
            )}
          </>
        )}
      </div>
    </main>
  );
}
