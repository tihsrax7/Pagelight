"use client";

import { useEffect, useRef, useState } from "react";
import Stage, { at } from "./Stage";
import type { LieRound, LoadedDiagram, Trick } from "@/lib/types";

type Tutor = "tara" | "kabir";
const TUTORS: Record<Tutor, { name: string; color: string; letter: string }> = {
  tara: { name: "Tutor Tara", color: "#1f6f66", letter: "T" },
  kabir: { name: "Tutor Kabir", color: "#8a3b6f", letter: "K" },
};

export type LieResult = { pickedRight: boolean; provedRight: boolean; trick: Trick };

type Phase = "pick" | "prove" | "reveal";

export default function CatchTheLie({
  loaded,
  rounds,
  onFinish,
}: {
  loaded: LoadedDiagram;
  rounds: LieRound[];
  onFinish: (results: LieResult[]) => void;
}) {
  const { diagram } = loaded;
  // Code decides at random which tutor tells the lie in each round.
  const [liars] = useState<Tutor[]>(() => pickLiars(rounds.length));
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>("pick");
  const [picked, setPicked] = useState<Tutor | null>(null);
  const [tapped, setTapped] = useState<string | null>(null);
  const [results, setResults] = useState<LieResult[]>([]);
  const stageRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);

  const round = rounds[idx];
  const liar = liars[idx];
  const honest: Tutor = liar === "tara" ? "kabir" : "tara";
  const says = (t: Tutor) => (t === liar ? round.lie : round.truth);
  const proofPart = diagram.parts.find((p) => p.id === round.proofPartId);

  useEffect(() => {
    if (window.innerWidth >= 1024) return;
    if (phase === "prove") stageRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (phase === "reveal") revealRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [phase]);

  function pick(t: Tutor) {
    setPicked(t);
    setPhase("prove");
  }

  function prove(partId: string) {
    if (phase !== "prove") return;
    setTapped(partId);
    setPhase("reveal");
    setResults((r) => [...r, { pickedRight: picked === honest, provedRight: partId === round.proofPartId, trick: round.trick }]);
  }

  function next() {
    if (idx + 1 >= rounds.length) return onFinish(results);
    setIdx(idx + 1);
    setPhase("pick");
    setPicked(null);
    setTapped(null);
  }

  const last = results[results.length - 1];
  const caught = phase === "reveal" && last?.pickedRight && last?.provedRight;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div ref={stageRef} className="order-2 scroll-mt-4 lg:order-1">
        {phase === "prove" && (
          <p className="mb-3 border border-ink bg-lime px-3 py-2 font-bold">
            Prove it! Tap the part that shows {TUTORS[picked!].name.split(" ")[1]} is right.
          </p>
        )}
        <Stage src={loaded.imageSrc} aspect={loaded.aspect}>
          {diagram.parts.map((p) => {
            const isProof = phase === "reveal" && p.id === round.proofPartId;
            const isWrongTap = phase === "reveal" && p.id === tapped && p.id !== round.proofPartId;
            return (
              <button
                key={p.id}
                aria-label={p.name}
                disabled={phase !== "prove"}
                onClick={() => prove(p.id)}
                className={`hotspot ${p.labelSource === "guessed" ? "guessed" : ""} ${isWrongTap ? "wrong" : ""} ${
                  phase === "pick" ? "dim" : ""
                } ${phase === "reveal" && !isProof && !isWrongTap ? "dim" : ""}`}
                style={{ ...at(p.point), ...(isProof ? { width: 20, height: 20, margin: "-10px 0 0 -10px" } : {}) }}
              />
            );
          })}
          {phase === "reveal" && proofPart && (
            <span
              className="pointer-events-none absolute -translate-x-1/2 translate-y-3 whitespace-nowrap sheet px-2 py-0.5 text-xs font-bold"
              style={at(proofPart.point)}
            >
              ✓ {proofPart.name}
            </span>
          )}
        </Stage>
      </div>

      <aside className="order-1 flex flex-col gap-4 lg:order-2">
        <div className="flex items-center justify-between">
          <p className="kicker text-ink/60">
            Round {idx + 1} of {rounds.length} · one tutor is lying
          </p>
          <div className="flex gap-1">
            {rounds.map((_, i) => (
              <span
                key={i}
                className={`h-3 w-6 border border-ink ${
                  i < results.length ? (results[i].pickedRight && results[i].provedRight ? "bg-[#7fb069]" : "bg-signal") : "bg-white"
                }`}
              />
            ))}
          </div>
        </div>

        <h2 key={idx} className="fly-in text-2xl serif leading-tight">{round.question}</h2>

        <div className="grid gap-3">
          {(["tara", "kabir"] as Tutor[]).map((t) => {
            const tutor = TUTORS[t];
            const revealLie = phase === "reveal" && t === liar;
            const revealTrue = phase === "reveal" && t === honest;
            return (
              <div
                key={`${idx}-${t}`}
                className={`fly-in sheet p-4 ${picked === t ? "" : ""} ${
                  revealLie ? "bg-signal/10" : revealTrue ? "bg-[#e3f0da]" : ""
                }`}
                style={{ borderLeft: `10px solid ${tutor.color}` }}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-2 font-bold">
                    <span className="grid h-7 w-7 place-items-center text-sm text-white" style={{ background: tutor.color }}>
                      {tutor.letter}
                    </span>
                    {tutor.name}
                  </p>
                  {revealLie && <span className="border border-ink bg-signal px-2 py-0.5 font-mono text-[11px] uppercase text-white">Lying</span>}
                  {revealTrue && <span className="border border-forest bg-forest px-2 py-0.5 font-mono text-[11px] uppercase text-paper">Right</span>}
                  {phase !== "reveal" && picked === t && <span className="font-mono text-[11px] uppercase">Your pick</span>}
                </div>
                <p className={`mt-2 text-[17px] leading-snug ${revealLie ? "line-through decoration-signal decoration-2" : ""}`}>“{says(t)}”</p>
                {phase === "pick" && (
                  <button className="btn btn-ghost mt-3 w-full py-2 text-sm" onClick={() => pick(t)}>
                    {tutor.name.split(" ")[1]} is right
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {phase === "reveal" && last && (
          <div ref={revealRef} className="fly-in sheet p-5">
            <p className="text-2xl serif">
              {caught ? "You caught the lie!" : last.pickedRight ? "Right tutor, wrong proof." : `${TUTORS[liar].name.split(" ")[1]} fooled you.`}
            </p>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm">
              <span className="font-mono text-xs uppercase text-ink/60">The trick:</span>
              <span className="border border-ink bg-paper px-2 py-0.5 font-bold">{round.trick}</span>
            </p>
            <p className="mt-3 text-lg leading-snug">
              <span className="marker font-bold">Fix:</span> {round.fix}
            </p>
            {proofPart && (
              <p className="mt-2 text-sm text-ink/70">
                Proof: <b>{proofPart.name}</b>
                {proofPart.labelSource === "printed" ? ", printed right there on your page." : " (an AI guess, check your book)."}
                {!last.provedRight && tapped && ` You tapped ${diagram.parts.find((p) => p.id === tapped)?.name}.`}
              </p>
            )}
            <button className="btn btn-primary mt-4 w-full" onClick={next}>
              {idx + 1 >= rounds.length ? "See my result →" : "Next round →"}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

/** Random liar for each round, but never the same tutor in all rounds. */
function pickLiars(n: number): Tutor[] {
  const out: Tutor[] = Array.from({ length: n }, () => (Math.random() < 0.5 ? "tara" : "kabir"));
  if (n > 1 && out.every((t) => t === out[0])) out[n - 1] = out[0] === "tara" ? "kabir" : "tara";
  return out;
}
