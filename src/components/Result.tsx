"use client";

import type { LieResult } from "./CatchTheLie";
import type { LoadedDiagram } from "@/lib/types";

export default function Result({
  loaded,
  explored,
  testScore,
  lie,
  onPlayAgain,
  onHome,
}: {
  loaded: LoadedDiagram;
  explored: number;
  testScore: number | null;
  lie: LieResult[];
  onPlayAgain: () => void;
  onHome: () => void;
}) {
  const total = loaded.diagram.parts.length;
  const liePoints = lie.reduce((s, r) => s + (r.pickedRight ? 1 : 0) + (r.provedRight ? 1 : 0), 0);
  const fooled = [...new Set(lie.filter((r) => !r.pickedRight).map((r) => r.trick))];
  const shakyProof = lie.some((r) => r.pickedRight && !r.provedRight);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="fly-in border-2 border-ink bg-white shadow-[8px_8px_0_#121212]">
        <div className="flex items-center justify-between border-b-2 border-ink bg-ink px-5 py-3 text-paper">
          <p className="font-mono text-xs uppercase tracking-widest">Diagram Alive · result</p>
          <p className="font-mono text-xs uppercase tracking-widest text-lime">{loaded.diagram.subject}</p>
        </div>
        <div className="p-5 md:p-7">
          <h2 className="text-3xl font-extrabold leading-tight">{loaded.diagram.title}</h2>
          <div className="mt-6 grid grid-cols-3 border-2 border-ink">
            <Stat label="Learn it" value={`${explored}/${total}`} note="parts explored" />
            <Stat label="Test it" value={testScore === null ? "–" : `${testScore}/${total}`} note="labels right" border />
            <Stat label="Catch the Lie" value={`${liePoints}/${lie.length * 2}`} note="picks + proofs" border />
          </div>

          <div className="mt-6">
            <p className="font-mono text-xs uppercase tracking-widest text-ink/60">What fooled you</p>
            {fooled.length === 0 ? (
              <p className="mt-2 text-xl font-bold">
                Nothing! <span className="marker">No tutor could fool you.</span>
              </p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {fooled.map((t) => (
                  <span key={t} className="border-2 border-ink bg-signal px-3 py-1 font-bold text-white">
                    {t}
                  </span>
                ))}
              </div>
            )}
            <p className="mt-3 text-ink/75">
              {fooled.length > 0
                ? "Watch out for these tricks. AI can sound sure and still be wrong, so always check against your book."
                : shakyProof
                  ? "You spotted every lie. Now practise finding the exact part that proves it."
                  : "You spotted every lie and proved it from the diagram. That is how to use AI safely."}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button className="btn bg-lime" onClick={onPlayAgain}>
          Play Catch the Lie again
        </button>
        <button className="btn bg-white" onClick={onHome}>
          Try another diagram
        </button>
      </div>
    </div>
  );
}

function Stat({ label, value, note, border }: { label: string; value: string; note: string; border?: boolean }) {
  return (
    <div className={`p-3 md:p-4 ${border ? "border-l-2 border-ink" : ""}`}>
      <p className="font-mono text-[10px] uppercase tracking-widest text-ink/60 md:text-xs">{label}</p>
      <p className="mt-1 text-3xl font-extrabold md:text-4xl">{value}</p>
      <p className="text-xs text-ink/60">{note}</p>
    </div>
  );
}
