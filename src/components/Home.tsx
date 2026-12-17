"use client";

import { useEffect, useRef, useState } from "react";
import { PATH } from "./StudyPath";
import { SearchIcon } from "./QuickSearch";
import type { ReviseTab } from "./Revise";
import { STREAMS, SUBJECTS } from "@/lib/library";
import { getRecent, type Recent } from "@/lib/recent";
import { best, dueForRevision, getProgress, streak, type Progress } from "@/lib/progress";
import { loadSources, type Source } from "@/lib/room";

const POPULAR = ["Photosynthesis", "Ohm's law", "The human heart", "Acids and bases", "Quadratic equations"];

export default function Home({
  onTopic,
  onSnap,
  onSample,
  onRoom,
  onRevise,
  onSearch,
  onAsk,
}: {
  onTopic: (topic: string, subject?: string) => void;
  onSnap: () => void;
  onSample: (id: string) => void;
  onRoom: () => void;
  onRevise: (tab?: ReviseTab) => void;
  onSearch: () => void;
  onAsk: () => void;
}) {
  const [topic, setTopic] = useState("");
  const [stream, setStream] = useState(STREAMS[0].id);
  const [subject, setSubject] = useState(STREAMS[0].subjects[0]);
  const [recent, setRecent] = useState<Recent[]>([]);
  const [progress, setProgress] = useState<Progress>({ topics: {}, days: [] });
  const [sources, setSources] = useState<Source[]>([]);
  const [now, setNow] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const libRef = useRef<HTMLElement>(null);
  const st = STREAMS.find((x) => x.id === stream) ?? STREAMS[0];
  const sub = SUBJECTS[subject] ?? SUBJECTS[st.subjects[0]];

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setRecent(getRecent());
    setProgress(getProgress());
    setSources(loadSources());
    setNow(Date.now());
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const focusTopic = () => {
    inputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    inputRef.current?.focus({ preventScroll: true });
  };
  const stepAction = [focusTopic, focusTopic, onSnap, onSnap, focusTopic, onAsk];
  const topics = Object.values(progress.topics).sort((a, b) => b.lastAt - a.lastAt);

  return (
    <main className="mx-auto max-w-[1240px] px-4 pb-32 pt-6 md:px-6 md:pt-10">
      {/* Hero */}
      <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div>
          <p className="flex max-w-xl items-start gap-2 rounded-2xl border border-line bg-carbon px-3.5 py-2 text-[13px] leading-snug text-ink-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan shadow-[0_0_8px_var(--c-cyan)]" />
            <span>
              <b className="font-semibold text-ink">Where answers come from:</b> Google Gemini AI. Diagrams are read by Gemini 3.5 Flash. If it is busy
              or slow, we switch to Gemini 3.5 Flash-Lite, which also writes notes, tests and chat answers. Study Room answers come only from your own files.
            </span>
          </p>
          <h1 className="serif mt-5 text-[2.6rem] leading-[1.03] md:text-[3.6rem]">
            What do you want to{" "}
            <span className="bg-gradient-to-r from-violet via-indigo to-cyan bg-clip-text text-transparent">study</span> today?
          </h1>
          <p className="mt-3 max-w-xl text-lg text-ink-2">
            Type a topic. Pagelight gives you simple notes, a diagram that lights up, tests, and a tutor for your doubts.
          </p>
          <form
            className="cmdbar mt-7 flex items-center gap-2 rounded-2xl p-1.5 pl-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (topic.trim().length >= 2) onTopic(topic.trim());
            }}
          >
            <SearchIcon />
            <input
              ref={inputRef}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              maxLength={120}
              aria-label="Type a topic"
              placeholder="e.g. How does the kidney filter blood?"
              className="min-w-0 flex-1 bg-transparent py-2.5 text-[16px] text-ink outline-none placeholder:text-ink-3"
            />
            <button type="button" onClick={onSearch} className="kbd hidden hover:text-ink sm:inline" title="Quick search">
              ⌘ K
            </button>
            <button className="btn btn-primary !px-4 !py-2.5" disabled={topic.trim().length < 2}>
              Teach me →
            </button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2">
            {POPULAR.map((t) => (
              <button key={t} className="chip !bg-carbon text-ink-2 hover:!text-ink" onClick={() => onTopic(t)}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="panel relative overflow-hidden !rounded-3xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/hero-dark.jpg"
            alt="A desk lamp lighting up an open book full of glowing diagrams"
            width={1152}
            height={864}
            className="block w-full"
          />
          <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/5" />
        </div>
      </section>

      {/* Bento */}
      <section className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StudyRoomCard sources={sources} onRoom={onRoom} />
        <DiagramLabCard onSnap={onSnap} onSample={onSample} />
        <StreaksCard progress={progress} now={now} onRevise={onRevise} />
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        {/* 6-step flow */}
        <div className="panel p-5">
          <CardHead title="How Pagelight works" hint="6 steps · tap one to start" />
          <ol className="mt-5 grid grid-cols-3 gap-y-5 sm:grid-cols-6">
            {PATH.map(([t, d], i) => (
              <li key={t} className="relative">
                {i < 5 && (
                  <span
                    className={`absolute left-[calc(50%+16px)] top-4 hidden h-px w-[calc(100%-32px)] sm:block ${
                      i === 0 ? "bg-gradient-to-r from-cyan to-violet" : "border-t border-dashed border-line"
                    }`}
                  />
                )}
                <button onClick={stepAction[i]} className="group flex w-full flex-col items-center px-1 text-center" title={d}>
                  <span
                    className={`grid h-8 w-8 place-items-center rounded-full text-sm font-bold transition group-hover:scale-110 ${
                      i === 0
                        ? "bg-cyan text-[#050507] shadow-[0_0_14px_var(--c-cyan)]"
                        : i === 1
                          ? "bg-violet text-white shadow-[0_0_14px_var(--c-violet)]"
                          : "border border-line bg-carbon text-ink-2 group-hover:border-violet group-hover:text-ink"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="mt-2 text-[13px] font-semibold leading-tight">{t}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        {/* Continue studying */}
        <div className="panel p-5">
          <CardHead title="Continue studying" hint={topics.length ? `${topics.length} topic${topics.length > 1 ? "s" : ""}` : ""} />
          {topics.length === 0 && recent.length === 0 ? (
            <p className="mt-4 text-ink-2">Nothing here yet. Pick a topic above and your progress will show up here.</p>
          ) : (
            <ul className="mt-2">
              {(topics.length
                ? topics.slice(0, 4).map((t) => ({
                    title: t.title,
                    subject: t.subject,
                    pct: ([t.notes, !!t.diagram, t.tests.length > 0, !!t.cardsTotal].filter(Boolean).length / 4) * 100,
                    score: best(t),
                    open: () => onTopic(t.title, t.subject),
                  }))
                : recent.slice(0, 4).map((r) => ({
                    title: r.title,
                    subject: r.subject,
                    pct: 10,
                    score: null as number | null,
                    open: () => (r.kind === "sample" && r.sampleId ? onSample(r.sampleId) : onTopic(r.title, r.subject)),
                  }))
              ).map((r) => (
                <li key={r.title} className="border-b border-line last:border-0">
                  <button onClick={r.open} className="group flex w-full items-center gap-3 py-3 text-left">
                    <BookIcon />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold group-hover:text-ink">{r.title}</span>
                      <span className="mt-1.5 block h-1.5 w-full max-w-[220px] overflow-hidden rounded-full bg-soft">
                        <span className="block h-full rounded-full bg-gradient-to-r from-cyan to-violet" style={{ width: `${Math.max(8, r.pct)}%` }} />
                      </span>
                    </span>
                    {r.subject && <span className="hidden rounded-full border border-line px-2.5 py-0.5 text-xs text-ink-2 sm:inline">{r.subject}</span>}
                    {r.score !== null && (
                      <span className="rounded-full bg-[#f97316]/15 px-2.5 py-0.5 text-xs font-semibold text-[#fb923c]">{Math.round(r.score * 100)}%</span>
                    )}
                    <span className="text-ink-3 transition group-hover:translate-x-0.5 group-hover:text-ink">›</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Library */}
      <section id="library" ref={libRef} className="mt-14 scroll-mt-20">
        <h2 className="serif text-3xl">Library</h2>
        <p className="mt-1 text-ink-2">Choose your stream, then a subject, then a lesson. Each lesson opens short notes.</p>

        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Streams">
          {STREAMS.map((x) => (
            <button
              key={x.id}
              role="tab"
              aria-selected={stream === x.id}
              className="chip !px-4 !py-2 font-semibold"
              onClick={() => {
                setStream(x.id);
                setSubject(x.subjects[0]);
              }}
            >
              {x.name}
            </button>
          ))}
        </div>

        <div className="panel mt-3 p-4 md:p-5">
          <p className="text-sm text-ink/55">{st.full}</p>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 border-b border-line" role="tablist" aria-label="Subjects">
            {st.subjects.map((id) => (
              <button
                key={id}
                role="tab"
                aria-selected={subject === id}
                onClick={() => setSubject(id)}
                className={`-mb-px border-b-[3px] pb-2 pt-1 font-semibold ${subject === id ? "border-forest text-forest" : "border-transparent text-ink/50 hover:text-ink"}`}
              >
                {SUBJECTS[id].name}
              </button>
            ))}
          </div>
          <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">
            {sub.lessons.map((l, i) => (
              <li key={l}>
                <button onClick={() => onTopic(l, sub.name)} className="group flex w-full items-baseline gap-3 rounded-lg px-2 py-2.5 text-left hover:bg-paper">
                  <span className="w-6 font-mono text-xs text-ink/40">{i + 1}</span>
                  <span className="flex-1">{l}</span>
                  <span className="text-sm text-forest opacity-0 transition group-hover:opacity-100">Open →</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <footer className="mt-16 border-t border-line pt-5 text-sm text-ink/50">
        Classes 6 to 12. AI by Google Gemini, so always check important facts in your textbook.
      </footer>
    </main>
  );
}

function CardHead({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="font-semibold">{title}</p>
      {hint && <p className="text-xs text-ink-3">{hint}</p>}
    </div>
  );
}

function BookIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="shrink-0 text-ink-2" aria-hidden>
      <path d="M3 5.5C5.5 4.5 8.5 4.5 12 6.5c3.5-2 6.5-2 9-1V19c-2.5-1-5.5-1-9 1-3.5-2-6.5-2-9-1z" strokeLinejoin="round" />
      <path d="M12 6.5V20" />
    </svg>
  );
}

function StudyRoomCard({ sources, onRoom }: { sources: Source[]; onRoom: () => void }) {
  const chips = sources.length ? sources.slice(0, 3).map((s) => s.name) : ["Chapter 6.pdf", "Class notes p.12", "Lab manual.pdf"];
  return (
    <button onClick={onRoom} className="panel group flex flex-col p-5 text-left transition hover:border-violet/60">
      <CardHead title="Study Room" hint={sources.length ? `${sources.length} file${sources.length > 1 ? "s" : ""}` : "Your PDFs"} />
      <div className="mt-4 flex flex-wrap gap-1.5">
        {chips.map((c) => (
          <span key={c} className="flex max-w-[150px] items-center gap-1.5 truncate rounded-lg border border-line bg-carbon px-2 py-1 text-xs text-ink-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan" />
            <span className="truncate">{c}</span>
          </span>
        ))}
        <span className="rounded-lg border border-dashed border-line px-2 py-1 text-xs text-ink-3">+ Add</span>
      </div>
      <div className="mt-4 rounded-xl border border-line bg-carbon p-3 text-sm leading-relaxed text-ink-2">
        <span className="text-ink">The left ventricle pumps blood to the whole body</span>
        <span className="mx-1 rounded bg-violet/25 px-1 font-mono text-[11px] text-ink">1</span>
        through the aorta.
        <span className="mt-2 block text-xs text-ink-3">From: Chapter 6.pdf, page 3</span>
      </div>
      <p className="mt-auto pt-4 text-sm text-ink-2">Answers only from your own files, with the page number.</p>
      <span className="mt-2 font-semibold text-cyan">Open Study Room →</span>
    </button>
  );
}

const RAYS = [
  { id: "notes", x: 262, y: 50, shape: "hex", label: "Every part lights up", color: "#c084fc" },
  { id: "test", x: 270, y: 110, shape: "square", label: "Labels off, test yourself", color: "#22d3ee" },
  { id: "lie", x: 262, y: 170, shape: "tri", label: "Catch the lying tutor", color: "#8b5cf6" },
];

function hexPts(x: number, y: number, r: number) {
  return Array.from({ length: 6 }, (_, k) => `${x + r * Math.cos((Math.PI / 3) * k - Math.PI / 2)},${y + r * Math.sin((Math.PI / 3) * k - Math.PI / 2)}`).join(" ");
}

function RayShape({ shape, x, y, color, lit }: { shape: string; x: number; y: number; color: string; lit: boolean }) {
  const fill = lit ? `${color}33` : "rgba(17,17,24,0.6)";
  const common = { stroke: color, strokeWidth: 2.4, strokeLinejoin: "round" as const, filter: "url(#lab-glow)" };
  if (shape === "hex")
    return (
      <>
        <polygon points={hexPts(x, y, 15)} fill={fill} {...common} />
        <polygon points={hexPts(x, y, 8)} fill="none" stroke={color} strokeWidth="1.6" />
      </>
    );
  if (shape === "square")
    return (
      <>
        <rect x={x - 14} y={y - 14} width="28" height="28" rx="5" fill={fill} {...common} />
        <rect x={x - 7.5} y={y - 7.5} width="15" height="15" rx="2.5" fill="none" stroke={color} strokeWidth="1.6" />
      </>
    );
  return (
    <>
      <polygon points={`${x},${y - 16} ${x + 16},${y + 12} ${x - 16},${y + 12}`} fill={fill} {...common} />
      <polygon points={`${x},${y - 6} ${x + 7},${y + 7} ${x - 7},${y + 7}`} fill="none" stroke={color} strokeWidth="1.6" />
    </>
  );
}

function CameraIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
      <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
    </svg>
  );
}

function TapIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M9 11V5a1.5 1.5 0 0 1 3 0v5m0-1a1.5 1.5 0 0 1 3 0v1m0 0a1.5 1.5 0 0 1 3 0v4c0 3-2 6-5.5 6S8 19 6.5 16.5L5 14a1.5 1.5 0 0 1 2.5-1.6L9 14" />
    </svg>
  );
}

function DiagramLabCard({ onSnap, onSample }: { onSnap: () => void; onSample: (id: string) => void }) {
  const [on, setOn] = useState(1);
  const ray = RAYS[on];
  const ox = 152;
  const oy = 112;
  return (
    <div className="panel relative flex flex-col overflow-hidden p-0">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <p className="flex items-center gap-2 font-semibold">
          Diagram Lab <span className="h-2 w-2 rounded-full bg-violet shadow-[0_0_8px_var(--c-violet)]" />
        </p>
        <p className="flex items-center gap-1.5 text-xs text-ink-3">
          <TapIcon /> Tap a shape to explore
        </p>
      </div>
      <div
        className="relative flex flex-1 flex-col px-5 pb-5"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px), radial-gradient(120% 80% at 100% 100%, rgba(124,58,237,0.22), transparent 60%)",
          backgroundSize: "26px 26px, 26px 26px, 100% 100%",
        }}
      >
        <svg viewBox="0 0 300 220" className="w-full" role="img" aria-label="Light passes through a lens and a prism and splits into three rays. Tap a shape to see each level.">
          <defs>
            <linearGradient id="lab-beam" x1="0" x2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="0.6" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="lab-prism" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#c4b5fd" stopOpacity="0.35" />
              <stop offset="0.6" stopColor="#7c3aed" stopOpacity="0.25" />
              <stop offset="1" stopColor="#22d3ee" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="lab-side" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#a5f3fc" stopOpacity="0.35" />
              <stop offset="1" stopColor="#0e7490" stopOpacity="0.25" />
            </linearGradient>
            <linearGradient id="lab-lens" x1="0" x2="1">
              <stop offset="0" stopColor="#e0e7ff" stopOpacity="0.15" />
              <stop offset="0.5" stopColor="#c7d2fe" stopOpacity="0.45" />
              <stop offset="1" stopColor="#e0e7ff" stopOpacity="0.1" />
            </linearGradient>
            {RAYS.map((r) => (
              <linearGradient key={r.id} id={`lab-cone-${r.id}`} gradientUnits="userSpaceOnUse" x1={ox} y1={oy} x2={r.x} y2={r.y}>
                <stop offset="0" stopColor={r.color} stopOpacity="0.55" />
                <stop offset="1" stopColor={r.color} stopOpacity="0" />
              </linearGradient>
            ))}
            <filter id="lab-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="lab-soft" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>

          {/* light beam */}
          <rect x="6" y={oy - 6} width={ox - 10} height="12" rx="6" fill="url(#lab-beam)" opacity="0.35" filter="url(#lab-soft)" />
          <rect x="6" y={oy - 1.5} width={ox - 10} height="3" rx="1.5" fill="url(#lab-beam)" />

          {/* lens */}
          <ellipse cx="58" cy={oy} rx="11" ry="34" fill="url(#lab-lens)" stroke="#c7d2fe" strokeOpacity="0.8" strokeWidth="1.6" />
          <ellipse cx="54" cy={oy} rx="4" ry="30" fill="none" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="1" />

          {/* light cones */}
          {RAYS.map((r, i) => {
            const spread = i === on ? 16 : 11;
            return (
              <g key={r.id} opacity={i === on ? 1 : 0.8}>
                <polygon points={`${ox},${oy} ${r.x - 20},${r.y - spread} ${r.x - 20},${r.y + spread}`} fill={`url(#lab-cone-${r.id})`} />
                <line x1={ox} y1={oy} x2={r.x - 20} y2={r.y} stroke={r.color} strokeWidth={i === on ? 2.2 : 1.6} filter="url(#lab-glow)" />
                <circle cx={r.x - 20} cy={r.y} r="3" fill={r.color} filter="url(#lab-glow)" />
              </g>
            );
          })}

          {/* glass prism (3D) */}
          <polygon points="140,62 172,128 158,140" fill="url(#lab-side)" stroke="#a5f3fc" strokeOpacity="0.7" strokeWidth="1.2" />
          <polygon points="140,62 158,140 104,140" fill="url(#lab-prism)" stroke="#ddd6fe" strokeWidth="1.8" filter="url(#lab-glow)" />
          <polygon points="140,78 150,132 114,132" fill="none" stroke="#ffffff" strokeOpacity="0.18" strokeWidth="1" />
          <circle cx={ox} cy={oy} r="6" fill="#ffffff" opacity="0.5" filter="url(#lab-soft)" />

          {/* sparkles */}
          {[
            [170, 92],
            [182, 128],
            [176, 100],
            [196, 120],
          ].map(([x, y], k) => (
            <circle key={k} cx={x} cy={y} r="0.9" fill="#ffffff" opacity="0.6" />
          ))}

          {/* shapes */}
          {RAYS.map((r, i) => (
            <g
              key={r.id}
              onClick={() => setOn(i)}
              onMouseEnter={() => setOn(i)}
              style={{ cursor: "pointer" }}
              role="button"
              tabIndex={0}
              aria-label={`Level ${i + 1}: ${r.label}`}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setOn(i)}
            >
              <circle cx={r.x} cy={r.y} r="24" fill="transparent" />
              <RayShape shape={r.shape} x={r.x} y={r.y} color={r.color} lit={i === on} />
            </g>
          ))}
        </svg>

        <div className="mt-1 inline-flex w-fit items-center gap-2 rounded-full border border-line bg-carbon/80 py-1 pl-1 pr-3 text-sm">
          <span className="grad rounded-full px-2 py-0.5 text-[11px] font-bold tracking-wide text-white">LEVEL {on + 1}</span>
          <span className="text-ink-2">
            {ray.label}
          </span>
        </div>
        <div className="mt-auto flex flex-wrap gap-2 pt-4">
          <button className="btn btn-primary inline-flex items-center gap-2 !py-2 text-sm shadow-[0_0_18px_rgba(124,58,237,0.45)]" onClick={onSnap}>
            <CameraIcon /> Snap a diagram
          </button>
          <button className="chip inline-flex items-center gap-2 text-sm" onClick={() => onSample("heart")}>
            <HeartIcon /> Try the heart
          </button>
        </div>
        <span className="pointer-events-none absolute bottom-4 right-5 text-xl text-ink-3/60" aria-hidden>
          ✦
        </span>
      </div>
    </div>
  );
}

function Ring({ value, color, label }: { value: number; color: string; label: string }) {
  const c = 2 * Math.PI * 16;
  return (
    <div className="flex flex-col items-center">
      <svg width="48" height="48" viewBox="0 0 40 40" aria-hidden>
        <circle cx="20" cy="20" r="16" fill="none" stroke="var(--c-soft)" strokeWidth="4" />
        <circle cx="20" cy="20" r="16" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${c * value} ${c}`} transform="rotate(-90 20 20)" />
      </svg>
      <span className="mt-1 text-center text-[11px] leading-tight text-ink-3">{label}</span>
    </div>
  );
}

function StreaksCard({ progress, now, onRevise }: { progress: Progress; now: number | null; onRevise: (tab?: ReviseTab) => void }) {
  // Dates are only read in the browser (now is set after the page loads).
  const days = new Set(progress.days);
  const cells = Array.from({ length: 35 }, (_, i) => {
    if (now === null) return false;
    const d = new Date(now);
    d.setDate(d.getDate() - (34 - i));
    return days.has(d.toLocaleDateString("en-CA"));
  });
  const topics = Object.values(progress.topics);
  const due = now === null ? [] : dueForRevision(progress);
  const run = now === null ? 0 : streak(progress);
  const tested = topics.filter((t) => t.tests.length);
  const avg = tested.length ? tested.reduce((s, t) => s + (best(t) ?? 0), 0) / tested.length : 0;
  const revised = topics.length ? (topics.length - Math.min(due.length, topics.length)) / topics.length : 0;
  return (
    <div className="panel flex flex-col p-5 md:col-span-2 lg:col-span-1">
      <CardHead title="Revise & streaks" hint={`${run} day${run === 1 ? "" : "s"} in a row 🔥`} />
      <div className="mt-4 flex gap-4">
        <div className="grid flex-1 grid-cols-7 place-items-center gap-y-2" aria-label="Study days in the last 5 weeks">
          {cells.map((on, i) => (
            <span
              key={i}
              className={`h-4 w-4 rounded-full ${on ? (i % 3 ? "bg-violet shadow-[0_0_8px_var(--c-violet)]" : "bg-cyan shadow-[0_0_8px_var(--c-cyan)]") : "bg-soft"}`}
            />
          ))}
        </div>
        <div className="flex flex-col justify-between gap-2">
          <Ring value={revised} color="var(--c-violet)" label="up to date" />
          <Ring value={avg} color="var(--c-cyan)" label="avg marks" />
        </div>
      </div>
      <p className="mt-4 text-sm text-ink-2">
        {due.length ? `${due.length} topic${due.length > 1 ? "s" : ""} to revise today.` : topics.length ? "All caught up. Nice work!" : "Study a topic to start your streak."}
      </p>
      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <button className="btn btn-primary !py-2 text-sm" onClick={() => onRevise("cards")}>
          ⚡ 5-min drill
        </button>
        <button className="chip text-sm" onClick={() => onRevise("progress")}>
          My progress
        </button>
      </div>
    </div>
  );
}
