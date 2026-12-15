"use client";

import { useEffect, useRef, useState } from "react";
import { PATH } from "./StudyPath";
import { STREAMS, SUBJECTS } from "@/lib/library";
import { getRecent, type Recent } from "@/lib/recent";

const POPULAR = ["Photosynthesis", "Ohm's law", "The human heart", "Acids and bases", "Quadratic equations"];

export default function Home({
  onTopic,
  onSnap,
  onSample,
  onRoom,
  onRevise,
  onAsk,
}: {
  onRevise: () => void;
  onTopic: (topic: string, subject?: string) => void;
  onSnap: () => void;
  onSample: (id: string) => void;
  onRoom: () => void;
  onAsk: () => void;
}) {
  const [topic, setTopic] = useState("");
  const [stream, setStream] = useState(STREAMS[0].id);
  const [subject, setSubject] = useState(STREAMS[0].subjects[0]);
  const [recent, setRecent] = useState<Recent[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const libRef = useRef<HTMLElement>(null);
  const st = STREAMS.find((x) => x.id === stream) ?? STREAMS[0];
  const sub = SUBJECTS[subject] ?? SUBJECTS[st.subjects[0]];

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setRecent(getRecent()), []);

  const focusTopic = () => {
    inputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    inputRef.current?.focus({ preventScroll: true });
  };
  const stepAction = [focusTopic, focusTopic, onSnap, onSnap, focusTopic, onAsk];

  return (
    <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 md:px-6 md:pt-8">
      {/* Start */}
      <section
        className="relative overflow-hidden rounded-[28px] px-5 py-8 text-white md:px-10 md:py-12"
        style={{
          background:
            "radial-gradient(circle at 78% 18%, rgba(56,189,248,0.35), transparent 42%), linear-gradient(135deg, var(--c-hero-a), var(--c-hero-b))",
        }}
      >
        <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <div>
            <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-sm font-semibold">Free · No sign-up · Classes 6 to 12</span>
            <h1 className="serif mt-4 text-[2.6rem] leading-[1.02] md:text-[3.7rem]">
              What do you want to <span className="grad-text">study</span> today?
            </h1>
            <p className="mt-3 max-w-xl text-lg text-white/80">
              Type a topic. Pagelight gives you simple notes, a diagram that lights up, tests, and a tutor for your doubts.
            </p>
            <form
              className="mt-6 flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.5)] sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                if (topic.trim().length >= 2) onTopic(topic.trim());
              }}
            >
              <input
                ref={inputRef}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                maxLength={120}
                aria-label="Type a topic"
                placeholder="e.g. How does the kidney filter blood?"
                className="min-w-0 flex-1 rounded-xl bg-white px-4 py-3 text-[17px] text-[#0f172a] outline-none placeholder:text-[#0f172a]/40"
              />
              <button className="btn btn-primary" disabled={topic.trim().length < 2}>
                Teach me →
              </button>
            </form>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-sm text-white/70">Popular:</span>
              {POPULAR.map((t) => (
                <button
                  key={t}
                  className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-sm text-white transition hover:bg-white/25"
                  onClick={() => onTopic(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/hero.jpg"
            alt="A desk lamp lighting up an open book full of diagrams"
            width={1152}
            height={864}
            className="mx-auto w-full max-w-[300px] rotate-[2deg] rounded-3xl shadow-[0_30px_60px_-25px_rgba(0,0,0,0.6)] ring-4 ring-white/20 md:max-w-[420px]"
          />
        </div>
      </section>

      {/* Three ways to start */}
      <section className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tile color="#2a4dff" tag="Notes · Tests" title="Learn a topic" text="Type it above, or open one from the Library below." cta="Pick a topic" onClick={() => libRef.current?.scrollIntoView({ behavior: "smooth" })} />
        <Tile color="#7a2cff" tag="Snap · Learn · Play" title="Study a diagram" text="Snap a diagram from your book. Every part lights up." cta="Snap a diagram" onClick={onSnap} />
        <Tile color="#ff4d6d" tag="Your PDFs" title="Study Room" text="Add your own PDFs or notebook photos. The tutor answers only from them." cta="Open Study Room" onClick={onRoom} />
        <Tile color="#00a8d6" tag="Cards · Progress" title="Revise and see progress" text="Flash cards, what to revise today, and your progress with scores and streaks." cta="Open Revise" onClick={onRevise} />
      </section>

      {/* How it works */}
      <section className="mt-12">
        <h2 className="serif text-3xl">How Pagelight works</h2>
        <p className="mt-1 text-ink/60">Six steps, in order. Click any step to start there.</p>
        <ol className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {PATH.map(([t, d], i) => (
            <li key={t}>
              <button onClick={stepAction[i]} className="panel group flex h-full w-full items-start gap-3 p-4 text-left transition hover:-translate-y-0.5 hover:border-forest">
                <span
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-lg font-extrabold text-white"
                  style={{ background: ["linear-gradient(135deg,#2a4dff,#4f7bff)", "linear-gradient(135deg,#2a4dff,#7a2cff)", "linear-gradient(135deg,#7a2cff,#b05cff)", "linear-gradient(135deg,#b05cff,#ff4d6d)", "linear-gradient(135deg,#ff4d6d,#ff8a5c)", "linear-gradient(135deg,#00b8e6,#2a7bff)"][i] }}
                >
                  {i + 1}
                </span>
                <span className="flex-1">
                  <span className="block font-semibold group-hover:text-forest">{t}</span>
                  <span className="block text-sm text-ink/60">{d}</span>
                </span>
                <span className="text-ink/30 transition group-hover:translate-x-1 group-hover:text-forest">→</span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      {/* Continue */}
      {recent.length > 0 && (
        <section className="mt-12">
          <h2 className="serif text-3xl">Continue studying</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {recent.map((r) => (
              <button key={r.kind + r.title} className="chip" onClick={() => (r.kind === "sample" && r.sampleId ? onSample(r.sampleId) : onTopic(r.title, r.subject))}>
                {r.title} →
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Library */}
      <section ref={libRef} className="mt-12 scroll-mt-20">
        <h2 className="serif text-3xl">Library</h2>
        <p className="mt-1 text-ink/60">Choose your stream, then a subject, then a lesson. Each lesson opens short notes.</p>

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

function Tile({ color, tag, title, text, cta, onClick }: { color: string; tag: string; title: string; text: string; cta: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="panel group relative flex flex-col overflow-hidden p-5 pt-6 text-left transition hover:-translate-y-1 hover:shadow-[0_18px_40px_-22px_rgba(0,0,0,0.45)]"
      style={{ backgroundImage: `linear-gradient(160deg, ${color}1f, transparent 60%)` }}
    >
      <span className="absolute inset-x-0 top-0 h-1.5" style={{ background: color }} />
      <span className="self-start rounded-full px-2.5 py-0.5 text-xs font-bold" style={{ background: `${color}22`, color }}>
        {tag}
      </span>
      <span className="serif mt-3 text-2xl">{title}</span>
      <span className="mt-1 flex-1 text-sm text-ink/65">{text}</span>
      <span className="mt-4 font-semibold" style={{ color }}>
        {cta} <span className="inline-block transition group-hover:translate-x-1">→</span>
      </span>
    </button>
  );
}
