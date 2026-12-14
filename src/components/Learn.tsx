"use client";

import { useEffect, useMemo, useState } from "react";
import Stage, { at } from "./Stage";
import { speak } from "@/lib/image";
import type { LoadedDiagram, Part } from "@/lib/types";

export default function Learn({ loaded, onDone }: { loaded: LoadedDiagram; onDone: () => void }) {
  const { diagram } = loaded;
  const [selected, setSelected] = useState<string | null>(null);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [flowStep, setFlowStep] = useState(-1);

  const flow = useMemo(
    () => diagram.parts.filter((p) => p.flowOrder !== null).sort((a, b) => (a.flowOrder ?? 0) - (b.flowOrder ?? 0)),
    [diagram.parts],
  );
  const playing = flowStep >= 0;

  useEffect(() => {
    if (flowStep < 0) return;
    if (flowStep >= flow.length) return;
    const t = setTimeout(() => setFlowStep((s) => s + 1), 2200);
    return () => clearTimeout(t);
  }, [flowStep, flow.length]);

  const part = diagram.parts.find((p) => p.id === selected) ?? null;
  const flowPart = playing ? flow[Math.min(flowStep, flow.length - 1)] : null;
  const flowDone = flowStep >= flow.length;

  function pick(p: Part) {
    setFlowStep(-1);
    setSelected(p.id);
    setSeen((s) => new Set(s).add(p.id));
  }

  function step(dir: 1 | -1) {
    const i = diagram.parts.findIndex((p) => p.id === selected);
    const next = diagram.parts[(i + dir + diagram.parts.length) % diagram.parts.length];
    pick(next);
  }

  const trail = flow.slice(0, Math.min(flowStep, flow.length - 1) + 1);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div>
        <Stage src={loaded.imageSrc} aspect={loaded.aspect}>
          {playing && (
            <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
              <polyline
                points={trail.map((p) => `${p.point[1]},${p.point[0]}`).join(" ")}
                fill="none"
                stroke="#ff4f1f"
                strokeWidth="4"
                strokeDasharray="10 7"
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
              />
            </svg>
          )}
          {diagram.parts.map((p) => {
            const active = playing ? flowPart?.id === p.id : selected === p.id;
            const dim = playing && !trail.some((t) => t.id === p.id);
            return (
              <button
                key={p.id}
                aria-label={p.name}
                onClick={() => pick(p)}
                className={`hotspot ${p.labelSource === "guessed" ? "guessed" : ""} ${active ? "active" : ""} ${dim ? "dim" : ""}`}
                style={at(p.point)}
              />
            );
          })}
          {playing && flowPart && <div className="flowdot" style={at(flowPart.point)} />}
          {playing && flowPart && (
            <div className="absolute inset-x-2 bottom-2 border-2 border-ink bg-white/95 px-3 py-2 md:inset-x-4 md:bottom-4">
              <p className="font-mono text-[11px] uppercase tracking-widest text-signal">
                Step {Math.min(flowStep + 1, flow.length)} of {flow.length} · {flowPart.name}
              </p>
              <p className="text-sm font-bold leading-snug md:text-base">
                {flowDone ? "Full loop done!" : flowPart.flowCaption || flowPart.oneLine}
              </p>
            </div>
          )}
        </Stage>
      </div>

      <aside className="flex flex-col gap-4">
        {diagram.isProcess && flow.length >= 2 && (
          <div className="flex gap-3">
            {!playing || flowDone ? (
              <button className="btn flex-1 bg-signal text-white" onClick={() => { setSelected(null); setFlowStep(0); }}>
                <PlayIcon /> {flowDone ? "Replay flow" : "Play the flow"}
              </button>
            ) : (
              <button className="btn flex-1 bg-white" onClick={() => setFlowStep(-1)}>
                Stop flow
              </button>
            )}
          </div>
        )}

        <div className="min-h-[190px] border-2 border-ink bg-white p-5 shadow-[4px_4px_0_#121212]">
          {part ? (
            <div key={part.id} className="fly-in">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-2xl font-extrabold leading-tight">{part.name}</h2>
                <button
                  className="btn shrink-0 bg-lime px-2.5 py-1.5"
                  onClick={() => speak(`${part.name}. ${part.oneLine}`)}
                  aria-label="Read aloud"
                >
                  <SpeakerIcon />
                </button>
              </div>
              <SourceTag source={part.labelSource} />
              <p className="mt-3 text-lg leading-snug">{part.oneLine}</p>
              <div className="mt-5 flex gap-3">
                <button className="btn bg-white px-3 py-1.5 text-sm" onClick={() => step(-1)}>
                  ← Prev
                </button>
                <button className="btn bg-white px-3 py-1.5 text-sm" onClick={() => step(1)}>
                  Next →
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-ink/60">How to learn</p>
              <p className="mt-2 text-xl font-bold leading-snug">Tap any glowing dot on the diagram to see what that part does.</p>
              {diagram.isProcess && <p className="mt-2 text-ink/70">Or press Play the flow to watch it move step by step.</p>}
            </div>
          )}
        </div>

        <div className="border-2 border-ink bg-white p-4">
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs uppercase tracking-widest text-ink/60">Parts explored</p>
            <p className="font-mono text-sm font-bold">
              {seen.size}/{diagram.parts.length}
            </p>
          </div>
          <div className="mt-2 h-2.5 border-2 border-ink bg-paper">
            <div className="h-full bg-lime transition-all" style={{ width: `${(seen.size / diagram.parts.length) * 100}%` }} />
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {diagram.parts.map((p) => (
              <button
                key={p.id}
                onClick={() => pick(p)}
                className={`border-2 px-2 py-0.5 text-sm ${p.labelSource === "guessed" ? "border-dashed" : ""} ${
                  selected === p.id ? "border-ink bg-ink text-paper" : seen.has(p.id) ? "border-ink bg-lime/60" : "border-ink/40"
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
          <button className="btn mt-4 w-full bg-ink text-paper" onClick={onDone}>
            I&apos;m ready, test me →
          </button>
        </div>
      </aside>
    </div>
  );
}

export function SourceTag({ source }: { source: "printed" | "guessed" }) {
  return source === "printed" ? (
    <span className="mt-2 inline-flex items-center gap-1.5 border-2 border-ink bg-lime/50 px-2 py-0.5 font-mono text-[11px] uppercase">
      Printed on your page
    </span>
  ) : (
    <span className="mt-2 inline-flex items-center gap-1.5 border-2 border-dashed border-ink px-2 py-0.5 font-mono text-[11px] uppercase">
      AI guess · check your book
    </span>
  );
}

function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <path d="M3 1.5 L14 8 L3 14.5 Z" fill="currentColor" />
    </svg>
  );
}

function SpeakerIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
      <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
    </svg>
  );
}
