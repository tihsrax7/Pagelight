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
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-carbon px-3 py-1 text-sm text-ink-2">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_8px_var(--c-cyan)]" />
            Free · No sign-up · Classes 6 to 12
          </span>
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
        Free. No sign-up. AI by Google Gemini, so always check important facts in your textbook.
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
  { id: "notes", x: 250, y: 46, shape: "hex", label: "Every part lights up", color: "#7c3aed" },
  { id: "test", x: 262, y: 100, shape: "square", label: "Labels off, test yourself", color: "#06b6d4" },
  { id: "lie", x: 250, y: 152, shape: "tri", label: "Catch the lying tutor", color: "#4f46e5" },
];

function DiagramLabCard({ onSnap, onSample }: { onSnap: () => void; onSample: (id: string) => void }) {
  const [on, setOn] = useState(0);
  const ray = RAYS[on];
  return (
    <div className="panel flex flex-col p-5">
      <CardHead title="Diagram Lab" hint="Tap a shape" />
      <svg viewBox="0 0 300 200" className="mt-2 w-full" role="img" aria-label="Light passes through a lens and a prism and splits into three rays">
        <defs>
          <linearGradient id="beam" x1="0" x2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="prism" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7c3aed" stopOpacity="0.55" />
            <stop offset="1" stopColor="#06b6d4" stopOpacity="0.35" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect x="8" y="98" width="92" height="4" rx="2" fill="url(#beam)" filter="url(#glow)" />
        <ellipse cx="62" cy="100" rx="7" ry="26" fill="none" stroke="#a5b4fc" strokeOpacity="0.7" strokeWidth="2" />
        <polygon points="128,62 160,138 96,138" fill="url(#prism)" stroke="#c4b5fd" strokeWidth="1.5" filter="url(#glow)" />
        {RAYS.map((r, i) => (
          <g key={r.id}>
            <line x1="138" y1="100" x2={r.x - 14} y2={r.y} stroke={r.color} strokeWidth={i === on ? 3 : 1.5} strokeOpacity={i === on ? 1 : 0.5} filter={i === on ? "url(#glow)" : undefined} />
            <g onClick={() => setOn(i)} onMouseEnter={() => setOn(i)} style={{ cursor: "pointer" }} role="button" aria-label={r.label}>
              <circle cx={r.x} cy={r.y} r="20" fill="transparent" />
              {r.shape === "hex" && (
                <polygon
                  points={Array.from({ length: 6 }, (_, k) => `${r.x + 12 * Math.cos((Math.PI / 3) * k - Math.PI / 6)},${r.y + 12 * Math.sin((Math.PI / 3) * k - Math.PI / 6)}`).join(" ")}
                  fill={i === on ? `${r.color}55` : "none"}
                  stroke={r.color}
                  strokeWidth="2"
                />
              )}
              {r.shape === "square" && <rect x={r.x - 11} y={r.y - 11} width="22" height="22" rx="2" fill={i === on ? `${r.color}55` : "none"} stroke={r.color} strokeWidth="2" />}
              {r.shape === "tri" && (
                <polygon points={`${r.x},${r.y - 12} ${r.x + 12},${r.y + 10} ${r.x - 12},${r.y + 10}`} fill={i === on ? `${r.color}55` : "none"} stroke={r.color} strokeWidth="2" />
              )}
            </g>
          </g>
        ))}
      </svg>
      <p className="text-sm">
        <span className="font-semibold" style={{ color: ray.color === "#4f46e5" ? "#a5b4fc" : ray.color }}>
          Level {on + 1}:
        </span>{" "}
        <span className="text-ink-2">{ray.label}.</span>
      </p>
      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <button className="btn btn-primary !py-2 text-sm" onClick={onSnap}>
          Snap a diagram
        </button>
        <button className="chip text-sm" onClick={() => onSample("heart")}>
          Try the heart
        </button>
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
