"use client";

import { useMemo, useRef, useState } from "react";
import Stage, { at } from "./Stage";
import { shuffle } from "@/lib/image";
import type { LoadedDiagram, Part } from "@/lib/types";

type Placed = Record<string, string>; // slot part id -> chip part id

export default function TestIt({
  loaded,
  onBackToLearn,
  onScore,
  onNext,
}: {
  loaded: LoadedDiagram;
  onBackToLearn: () => void;
  onScore: (score: number) => void;
  onNext: () => void;
}) {
  const parts = loaded.diagram.parts;
  const [round, setRound] = useState(0);
  const order = useMemo(() => shuffle(parts.map((p) => p.id)), [parts, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [placed, setPlaced] = useState<Placed>({});
  const [picked, setPicked] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [drag, setDrag] = useState<{ id: string; x: number; y: number } | null>(null);
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);
  const dragStart = useRef<{ id: string; x: number; y: number; moved: boolean } | null>(null);

  const byId = useMemo(() => Object.fromEntries(parts.map((p) => [p.id, p])), [parts]);
  const usedChips = new Set(Object.values(placed));
  const tray = order.filter((id) => !usedChips.has(id));
  const allPlaced = tray.length === 0;
  const score = parts.filter((p) => placed[p.id] === p.id).length;

  function place(slotId: string, chipId: string) {
    if (checked) return;
    setPlaced((prev) => {
      const next: Placed = {};
      for (const [s, c] of Object.entries(prev)) if (c !== chipId && s !== slotId) next[s] = c;
      next[slotId] = chipId;
      return next;
    });
    setPicked(null);
  }

  function onSlotTap(slotId: string) {
    if (checked) return;
    if (picked) return place(slotId, picked);
    if (placed[slotId]) {
      // Tap a filled blank to send the label back to the tray.
      setPlaced((prev) => {
        const next = { ...prev };
        delete next[slotId];
        return next;
      });
    } else {
      setWrongFlash(slotId);
      setTimeout(() => setWrongFlash(null), 400);
    }
  }

  // Drag with a finger or mouse. A short tap just picks the chip.
  function onChipDown(e: React.PointerEvent, id: string) {
    if (checked) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    dragStart.current = { id, x: e.clientX, y: e.clientY, moved: false };
  }
  function onChipMove(e: React.PointerEvent) {
    const d = dragStart.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
    d.moved = true;
    setDrag({ id: d.id, x: e.clientX, y: e.clientY });
  }
  function onChipUp(e: React.PointerEvent) {
    const d = dragStart.current;
    dragStart.current = null;
    setDrag(null);
    if (!d) return;
    if (!d.moved) {
      setPicked((p) => (p === d.id ? null : d.id));
      return;
    }
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-slot]");
    const slot = el?.getAttribute("data-slot");
    if (slot) place(slot, d.id);
  }

  function reset() {
    setPlaced({});
    setChecked(false);
    setPicked(null);
    setRound((r) => r + 1);
  }

  function retryWrong() {
    setPlaced((prev) => Object.fromEntries(Object.entries(prev).filter(([s, c]) => s === c)));
    setChecked(false);
  }

  function showAnswers() {
    setPlaced(Object.fromEntries(parts.map((p) => [p.id, p.id])));
    setChecked(true);
  }

  const wrongCount = parts.length - score;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div>
        <Stage src={loaded.imageSrc} aspect={loaded.aspect}>
          {parts.map((p) => (
            <Slot
              key={p.id}
              part={p}
              chip={placed[p.id] ? byId[placed[p.id]] : null}
              state={checked && placed[p.id] ? (placed[p.id] === p.id ? "right" : "wrong") : picked ? "ready" : "idle"}
              shake={wrongFlash === p.id}
              onTap={() => onSlotTap(p.id)}
            />
          ))}
        </Stage>
      </div>

      <aside className="flex flex-col gap-4">
        {!checked ? (
          <div className="sticky bottom-2 z-10 max-h-[42dvh] overflow-y-auto sheet p-4 lg:static lg:max-h-none">
            <p className="kicker text-ink/60">
              Labels left · {tray.length}/{parts.length}
            </p>
            <p className="mt-1 font-bold leading-snug">
              {picked ? (
                <>Now tap the blank where <span className="marker">{byId[picked]?.name}</span> goes.</>
              ) : (
                "Drag each label to its blank, or tap a label and then tap the blank."
              )}
            </p>
            <div className="mt-3 flex min-h-[48px] flex-wrap gap-2">
              {tray.map((id, i) => (
                <button
                  key={`${round}-${id}`}
                  onPointerDown={(e) => onChipDown(e, id)}
                  onPointerMove={onChipMove}
                  onPointerUp={onChipUp}
                  onPointerCancel={() => { dragStart.current = null; setDrag(null); }}
                  className={`fly-in touch-none border border-ink px-2.5 py-1 text-sm font-bold ${
                    picked === id ? "bg-forest text-paper border-forest" : "bg-lamp"
                  } ${drag?.id === id ? "opacity-30" : ""}`}
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  {byId[id].name}
                </button>
              ))}
              {allPlaced && <p className="text-ink/60">All labels placed. Check your answers!</p>}
            </div>
            <button className="btn btn-primary mt-4 w-full" disabled={!allPlaced} onClick={() => { setChecked(true); onScore(score); }}>
              Check my answers
            </button>
          </div>
        ) : (
          <div className="fly-in sheet p-5">
            <p className="kicker text-ink/60">Your score</p>
            <p className="mt-1 text-6xl serif leading-none">
              {score}
              <span className="text-3xl text-ink/50">/{parts.length}</span>
            </p>
            <p className="mt-3 text-lg font-bold">
              {score === parts.length
                ? "Perfect! Every label is right."
                : score >= parts.length * 0.7
                  ? `So close. ${wrongCount} label${wrongCount > 1 ? "s" : ""} in the wrong place.`
                  : "Good try. Have another look in Learn it, then go again."}
            </p>
            {wrongCount > 0 && (
              <ul className="mt-3 space-y-1 text-sm">
                {parts
                  .filter((p) => placed[p.id] !== p.id)
                  .map((p) => (
                    <li key={p.id}>
                      <span className="font-bold text-signal line-through">{byId[placed[p.id]]?.name}</span> → {p.name}
                    </li>
                  ))}
              </ul>
            )}
            <div className="mt-5 flex flex-wrap gap-3">
              {wrongCount > 0 && (
                <button className="btn btn-lamp" onClick={retryWrong}>
                  Fix the wrong ones
                </button>
              )}
              <button className="btn btn-ghost" onClick={reset}>
                Start over
              </button>
              {wrongCount > 0 && (
                <button className="btn btn-ghost" onClick={showAnswers}>
                  Show answers
                </button>
              )}
              <button className="btn btn-ghost" onClick={onBackToLearn}>
                Back to Learn it
              </button>
              <button className="btn btn-primary w-full" onClick={onNext}>
                Boss level: Catch the Lie →
              </button>
            </div>
          </div>
        )}
      </aside>

      {drag && (
        <div
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-[130%] border border-ink bg-lime px-2.5 py-1 text-sm font-bold"
          style={{ left: drag.x, top: drag.y }}
        >
          {byId[drag.id].name}
        </div>
      )}
    </div>
  );
}

function Slot({
  part,
  chip,
  state,
  shake,
  onTap,
}: {
  part: Part;
  chip: Part | null;
  state: "idle" | "ready" | "right" | "wrong";
  shake: boolean;
  onTap: () => void;
}) {
  const color =
    state === "right" ? "bg-[#d4e8c8]" : state === "wrong" ? "bg-signal text-white" : chip ? "bg-lime/80" : "bg-[#fffdf8]";
  const border = chip ? "border-solid" : "border-dashed";
  const common = `absolute flex items-center justify-center border border-ink ${border} ${color} px-1 text-center text-[10px] font-bold leading-none md:text-xs ${
    shake ? "shake" : ""
  } ${state === "ready" && !chip ? "ring-4 ring-lime" : ""}`;

  if (part.labelBox) {
    // Pad the blank a little so no printed letters peek out around it.
    const [y1, x1, y2, x2] = [
      Math.max(0, part.labelBox[0] - 12),
      Math.max(0, part.labelBox[1] - 14),
      Math.min(1000, part.labelBox[2] + 12),
      Math.min(1000, part.labelBox[3] + 14),
    ];
    return (
      <>
        <button
          data-slot={part.id}
          onClick={onTap}
          aria-label={chip ? `Blank holding ${chip.name}` : "Empty blank"}
          className={common}
          style={{
            top: `${y1 / 10}%`,
            left: `${x1 / 10}%`,
            width: `${(x2 - x1) / 10}%`,
            height: `${(y2 - y1) / 10}%`,
            minHeight: 20,
          }}
        >
          {chip ? chip.name : "?"}
        </button>
        {state === "wrong" && <span className="hotspot wrong" style={{ ...at(part.point), width: 16, height: 16, margin: "-8px 0 0 -8px" }} />}
      </>
    );
  }
  // An AI-guessed part has no printed label, so its blank sits on the part itself.
  return (
    <button
      data-slot={part.id}
      onClick={onTap}
      className={`${common} -translate-x-1/2 -translate-y-1/2 border-dashed`}
      style={{ ...at(part.point), minWidth: 56, minHeight: 22 }}
    >
      {chip ? chip.name : "?"}
    </button>
  );
}
