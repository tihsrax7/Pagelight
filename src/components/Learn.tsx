"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Stage, { at } from "./Stage";
import { markTap, speak } from "@/lib/image";
import type { LoadedDiagram, Part, Point } from "@/lib/types";

type Tapped = { name: string; whatItIs: string; whatItDoes: string; found: boolean };
type TapState = { point: Point; status: "loading" } | { point: Point; status: "ok"; part: Tapped } | { point: Point; status: "error"; error: string };

/** How close (0 to 1000 scale) a tap must be to a part the AI already found, to open it straight away. */
const SNAP = 30;

export default function Learn({
  loaded,
  seen,
  onSeen,
  onDone,
}: {
  loaded: LoadedDiagram;
  seen: Set<string>;
  onSeen: (id: string) => void;
  onDone: () => void;
}) {
  const { diagram } = loaded;
  const [selected, setSelected] = useState<string | null>(null);
  const [flowStep, setFlowStep] = useState(-1);
  const [tap, setTap] = useState<TapState | null>(null);
  const cache = useRef(new Map<string, Tapped>());
  const tapId = useRef(0);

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
    setTap(null);
    setSelected(p.id);
    onSeen(p.id);
  }

  async function tapAt(e: React.MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const y = Math.round(((e.clientY - r.top) / r.height) * 1000);
    const x = Math.round(((e.clientX - r.left) / r.width) * 1000);
    // Close to a part we already know? Open it at once.
    const aspect = loaded.aspect || 1;
    let near: Part | null = null;
    let bestD = Infinity;
    for (const p of diagram.parts) {
      const dy = (p.point[0] - y) / Math.max(1, aspect);
      const dx = (p.point[1] - x) * Math.min(1, aspect);
      const d = Math.hypot(dy, dx);
      if (d < bestD) {
        bestD = d;
        near = p;
      }
    }
    if (near && bestD <= SNAP) return pick(near);

    setFlowStep(-1);
    setSelected(null);
    const point: Point = [y, x];
    const key = `${Math.round(y / 12)},${Math.round(x / 12)}`;
    const hit = cache.current.get(key);
    if (hit) return setTap({ point, status: "ok", part: hit });
    const id = ++tapId.current;
    setTap({ point, status: "loading" });
    try {
      const { full, zoom } = await markTap(loaded.imageSrc, y, x);
      const res = await fetch("/api/point", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ full, zoom, title: diagram.title, names: diagram.parts.map((p) => p.name) }),
      });
      const data = await res.json().catch(() => ({}));
      if (id !== tapId.current) return;
      if (!res.ok || !data.part) throw new Error(data.error || "Could not read that spot. Please tap again.");
      cache.current.set(key, data.part);
      setTap({ point, status: "ok", part: data.part });
    } catch (err) {
      if (id !== tapId.current) return;
      setTap({ point, status: "error", error: err instanceof Error ? err.message : "Could not read that spot. Please tap again." });
    }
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
        {diagram.labelsWrong && (
          <div className="mb-4 rounded-2xl border border-[#f59e0b]/50 bg-[#f59e0b]/10 p-4" role="note">
            <p className="font-semibold">Heads up: the labels on this picture don&apos;t match the drawing</p>
            <p className="mt-1 text-sm text-ink-2">
              Some names printed on it are wrong or jokes. Pagelight looked at the drawing itself and named each part correctly. Tap a part to see what
              the picture said and what it really is.
            </p>
          </div>
        )}
        {diagram.summary && (
          <div className="mb-4 rounded-2xl border border-line bg-card p-4">
            <p className="kicker">About this diagram · drawn by Pagelight AI</p>
            <p className="mt-1 leading-relaxed">{diagram.summary}</p>
          </div>
        )}
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink-2">
          <span className="h-2 w-2 rounded-full bg-cyan shadow-[0_0_8px_var(--c-cyan)]" />
          Tap the part you want to know about. Any part, even a wire or a line.
        </p>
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
          {!playing && (
            <div
              role="button"
              tabIndex={-1}
              aria-label="Tap any part of the diagram to learn about it"
              className="absolute inset-0 cursor-crosshair"
              onClick={tapAt}
            />
          )}
          {!playing && part && <div className="tapmark" style={at(part.point)} />}
          {!playing && tap && <div className={`tapmark ${tap.status === "loading" ? "busy" : ""}`} style={at(tap.point)} />}
          {playing && flowPart && <div className="flowdot" style={at(flowPart.point)} />}
        </Stage>
        {diagram.credit && (
          <p className="mt-2 text-center text-xs text-ink-3">
            Picture found on {diagram.credit.source}:{" "}
            <a href={diagram.credit.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">
              {diagram.credit.title}
            </a>{" "}
            by {diagram.credit.artist}, {diagram.credit.license}.
          </p>
        )}
        {/* The flow caption sits under the picture, never on top of it. */}
        {playing && flowPart && (
          <div className="fly-in mx-auto mt-3 max-w-xl rounded-xl border border-line bg-card px-4 py-3" aria-live="polite">
            <p className="kicker !text-signal">
              Step {Math.min(flowStep + 1, flow.length)} of {flow.length} · {flowPart.name}
            </p>
            <p className="mt-0.5 font-semibold leading-snug">{flowDone ? "Full loop done!" : flowPart.flowCaption || flowPart.oneLine}</p>
          </div>
        )}
      </div>

      <aside className="flex flex-col gap-4">
        {diagram.isProcess && flow.length >= 2 && (
          <div className="flex gap-3">
            {!playing || flowDone ? (
              <button className="btn btn-primary flex-1" onClick={() => { setSelected(null); setFlowStep(0); }}>
                <PlayIcon /> {flowDone ? "Replay flow" : "Play the flow"}
              </button>
            ) : (
              <button className="btn flex-1 bg-card" onClick={() => setFlowStep(-1)}>
                Stop flow
              </button>
            )}
          </div>
        )}

        <div className="min-h-[190px] sheet p-5">
          {tap && !part ? (
            <TapCard tap={tap} />
          ) : part ? (
            <div key={part.id} className="fly-in">
              <div className="flex items-start justify-between gap-3">
                <h2 className="serif text-[2rem] leading-tight">{part.name}</h2>
                <button
                  className="btn btn-ghost shrink-0 px-2.5 py-1.5"
                  onClick={() => speak(`${part.name}. ${part.oneLine}`)}
                  aria-label="Read aloud"
                >
                  <SpeakerIcon />
                </button>
              </div>
              <SourceTag source={part.labelSource} drawn={diagram.drawn} fixed={!!part.printedAs} />
              {part.printedAs && (
                <p className="mt-3 rounded-lg border border-[#f59e0b]/40 bg-[#f59e0b]/10 px-3 py-2 text-sm">
                  Your picture says &ldquo;{part.printedAs}&rdquo;, but this part is really the <b>{part.name.toLowerCase()}</b>.
                </p>
              )}
              <p className="mt-3 text-lg leading-snug">{part.oneLine}</p>
              <div className="mt-5 flex gap-3">
                <button className="btn btn-ghost px-3 py-1.5 text-sm" onClick={() => step(-1)}>
                  ← Prev
                </button>
                <button className="btn btn-ghost px-3 py-1.5 text-sm" onClick={() => step(1)}>
                  Next →
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p className="kicker text-ink/60">How to learn</p>
              <p className="mt-2 text-xl font-bold leading-snug">Tap the part you want to know about.</p>
              <p className="mt-2 text-ink-2">Tap anywhere on the diagram: a label, a shape, even a plain wire or line. You will see its name, what it is and what it does.</p>
              {diagram.isProcess && <p className="mt-2 text-ink/70">Or press Play the flow to watch it move step by step.</p>}
            </div>
          )}
        </div>

        <div className="sheet p-4">
          <div className="flex items-center justify-between">
            <p className="kicker text-ink/60">Parts you have seen</p>
            <p className="font-mono text-sm font-bold">
              {seen.size}/{diagram.parts.length}
            </p>
          </div>
          <div className="mt-2 h-2.5 border border-ink bg-paper">
            <div className="h-full bg-lime transition-all" style={{ width: `${(seen.size / diagram.parts.length) * 100}%` }} />
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {diagram.parts.map((p) => (
              <button
                key={p.id}
                onClick={() => pick(p)}
                className={`rounded-full border px-2.5 py-0.5 text-sm ${p.labelSource === "guessed" ? "border-dashed" : ""} ${
                  selected === p.id ? "border-forest bg-forest text-on-forest" : seen.has(p.id) ? "border-ink bg-lime/60" : "border-ink/40"
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
          <button className="btn btn-primary mt-4 w-full" onClick={onDone}>
            I&apos;m ready, test me →
          </button>
        </div>
      </aside>
    </div>
  );
}

function TapCard({ tap }: { tap: TapState }) {
  if (tap.status === "loading")
    return (
      <div className="fly-in" aria-live="polite">
        <p className="kicker">Looking at the spot you tapped…</p>
        <div className="mt-3 h-8 w-2/3 animate-pulse rounded-lg bg-soft" />
        <div className="mt-3 h-4 w-full animate-pulse rounded bg-soft" />
        <div className="mt-2 h-4 w-5/6 animate-pulse rounded bg-soft" />
        <p className="mt-3 text-xs text-ink-3">This takes a few seconds.</p>
      </div>
    );
  if (tap.status === "error")
    return (
      <div className="fly-in" aria-live="polite">
        <p className="font-semibold text-signal">Couldn&apos;t read that spot</p>
        <p className="mt-1 text-ink-2">{tap.error}</p>
      </div>
    );
  const p = tap.part;
  return (
    <div className="fly-in" aria-live="polite">
      <div className="flex items-start justify-between gap-3">
        <h2 className="serif text-[2rem] leading-tight">{p.name}</h2>
        {p.found && (
          <button className="btn btn-ghost shrink-0 px-2.5 py-1.5" onClick={() => speak(`${p.name}. ${p.whatItIs} ${p.whatItDoes}`)} aria-label="Read aloud">
            <SpeakerIcon />
          </button>
        )}
      </div>
      {p.found && (
        <span className="mt-2 inline-flex items-center gap-1.5 border border-dashed border-ink px-2 py-0.5 font-mono text-[11px] uppercase">
          AI explains · check your book
        </span>
      )}
      <p className="kicker mt-4">What it is</p>
      <p className="mt-1 text-lg leading-snug">{p.whatItIs}</p>
      <p className="kicker mt-4">What it does</p>
      <p className="mt-1 text-lg leading-snug">{p.whatItDoes}</p>
    </div>
  );
}

export function SourceTag({ source, drawn, fixed }: { source: "printed" | "guessed"; drawn?: boolean; fixed?: boolean }) {
  if (fixed)
    return (
      <span className="mt-2 inline-flex items-center gap-1.5 border border-dashed border-ink px-2 py-0.5 font-mono text-[11px] uppercase">
        Label on picture was wrong · real name by AI
      </span>
    );
  if (drawn)
    return (
      <span className="mt-2 inline-flex items-center gap-1.5 border border-dashed border-ink px-2 py-0.5 font-mono text-[11px] uppercase">
        Drawn by Pagelight AI · check your book
      </span>
    );
  return source === "printed" ? (
    <span className="mt-2 inline-flex items-center gap-1.5 border border-ink bg-lime/50 px-2 py-0.5 font-mono text-[11px] uppercase">
      Printed on your page
    </span>
  ) : (
    <span className="mt-2 inline-flex items-center gap-1.5 border border-dashed border-ink px-2 py-0.5 font-mono text-[11px] uppercase">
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
