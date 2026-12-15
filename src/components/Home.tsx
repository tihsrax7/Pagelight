"use client";

import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";
import BookArt from "./BookArt";
import { SAMPLES } from "@/lib/samples";
import { LIBRARY } from "@/lib/library";
import { getRecent, type Recent } from "@/lib/recent";

const SUGGESTIONS = ["Photosynthesis", "Ohm's law", "The water cycle", "Acids and bases"];

const NAV = [
  ["start", "Start here"],
  ["diagram", "Study a diagram"],
  ["topic", "Learn a topic"],
  ["library", "Library"],
  ["doubt", "Ask a doubt"],
] as const;

export default function Home({
  onPhoto,
  onSample,
  onTopic,
  onAsk,
}: {
  onPhoto: (f: File) => void;
  onSample: (id: string) => void;
  onTopic: (topic: string, subject?: string) => void;
  onAsk: () => void;
}) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState(LIBRARY[0].id);
  const [recent, setRecent] = useState<Recent[]>([]);
  const lessons = LIBRARY.find((x) => x.id === subject) ?? LIBRARY[0];

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setRecent(getRecent()), []);

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) onPhoto(f);
  };
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const openRecent = (r: Recent) => (r.kind === "sample" && r.sampleId ? onSample(r.sampleId) : onTopic(r.title, r.subject));

  return (
    <div className="mx-auto max-w-7xl md:grid md:grid-cols-[230px_minmax(0,1fr)]">
      {/* Side menu (desktop) */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-ink/15 px-6 py-7 md:flex">
        <Logo />
        <p className="mt-2 text-sm text-ink/55">Your study desk</p>
        <nav className="mt-10 flex flex-col">
          {NAV.map(([id, label], i) => (
            <button
              key={id}
              onClick={() => (id === "doubt" ? onAsk() : go(id))}
              className="group flex items-baseline gap-3 border-b border-ink/10 py-2.5 text-left hover:text-forest"
            >
              <span className="font-mono text-[11px] text-ink/40 group-hover:text-forest">0{i}</span>
              <span className="font-medium">{label}</span>
            </button>
          ))}
        </nav>
        {recent.length > 0 && (
          <div className="mt-10">
            <p className="kicker">Recently studied</p>
            <ul className="mt-2">
              {recent.map((r) => (
                <li key={r.kind + r.title}>
                  <button onClick={() => openRecent(r)} className="w-full truncate py-1.5 text-left text-sm text-ink/70 hover:text-forest">
                    {r.kind === "sample" ? "◧ " : "≡ "}
                    {r.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-auto border-l-[3px] border-lamp bg-[#fffdf8] px-3 py-3">
          <p className="kicker !text-forest">Study tip</p>
          <p className="mt-1 text-sm leading-snug text-ink/75">Draw a diagram from memory once a day. It sticks far better than reading it five times.</p>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-ink/45">Free. No sign-up. Made for classes 6 to 12.</p>
      </aside>

      <main className="min-w-0 px-5 pb-28 pt-5 md:px-12 md:pt-10">
        {/* Top bar (phone) */}
        <header className="md:hidden">
          <Logo />
          <nav className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1">
            {NAV.slice(1).map(([id, label]) => (
              <button
                key={id}
                onClick={() => (id === "doubt" ? onAsk() : go(id))}
                className="shrink-0 border border-ink/20 bg-[#fffdf8] px-3 py-1.5 text-sm"
              >
                {label}
              </button>
            ))}
          </nav>
        </header>

        {/* 00 Start here */}
        <section id="start" className="scroll-mt-6 pt-8 md:pt-4">
          <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <div>
              <p className="kicker">Welcome to Pagelight</p>
              <h1 className="serif mt-3 text-[3.1rem] leading-[0.95] md:text-[4.6rem]">
                Put a light on the <em className="marker">page.</em>
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink/75">
                Pagelight is a free study helper for school students. Show it a diagram from your textbook, or type any topic.
                It explains it in simple words, tests you, and clears your doubts, like a patient tutor that is always awake.
              </p>

            </div>
            <BookArt className="mx-auto w-full max-w-[300px] lg:max-w-[420px]" />
          </div>
          <div className="mt-10 border-t border-ink/20">
            <p className="kicker pt-4">What you can do here</p>
            <ol className="mt-2">
              {[
                ["diagram", "Study a diagram", "Snap a diagram from your book. Every part lights up, then you test yourself and catch an AI tutor who is lying."],
                ["topic", "Learn a topic", "Type any topic and get short notes, key words, a common mistake to avoid, and a quick quiz."],
                ["library", "Library", "Ready lessons sorted by subject, for quick revision before a test."],
                ["doubt", "Ask a doubt", "Stuck? Chat with an AI tutor that answers in simple words."],
              ].map(([id, t, d], i) => (
                <li key={id}>
                  <button
                    onClick={() => (id === "doubt" ? onAsk() : go(id))}
                    className="group grid w-full grid-cols-[2.2rem_1fr_auto] items-baseline gap-x-3 border-b border-ink/12 py-4 text-left md:grid-cols-[3rem_14rem_1fr_auto]"
                  >
                    <span className="font-mono text-sm text-forest">0{i + 1}</span>
                    <span className="serif text-[1.65rem] leading-none">{t}</span>
                    <span className="col-start-2 mt-1 text-ink/65 md:col-start-3 md:mt-0">{d}</span>
                    <span className="col-start-3 row-start-1 text-lg transition group-hover:translate-x-1 md:col-start-4">→</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 01 Study a diagram */}
        <Section id="diagram" n="01" title="Study a diagram" what="Take a photo of any labelled diagram from your textbook. Pagelight finds every part for you.">
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-primary text-[1.05rem]" onClick={() => cameraRef.current?.click()}>
              <CameraIcon /> Snap a diagram
            </button>
            <button className="btn btn-ghost" onClick={() => uploadRef.current?.click()}>
              Upload a photo
            </button>
          </div>
          <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={onPick} />
          <input ref={uploadRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onPick} />
          <p className="mt-3 text-sm text-ink/55">Tip: lay the book flat in good light so the labels are easy to read.</p>

          <div className="mt-8 grid gap-6 border-y border-ink/15 py-5 sm:grid-cols-3">
            {[
              ["Learn it", "Tap a glowing dot to see what that part does. Some diagrams play their flow."],
              ["Test it", "The labels come off. Put each one back in its place."],
              ["Catch the Lie", "Two AI tutors explain. One is lying. Find out who, and prove it."],
            ].map(([t, d], i) => (
              <div key={t}>
                <p className="kicker !text-forest">Level {i + 1}</p>
                <p className="serif mt-1 text-2xl">{t}</p>
                <p className="mt-1 text-sm leading-relaxed text-ink/65">{d}</p>
              </div>
            ))}
          </div>

          <p className="kicker mt-8">Try some examples</p>
          <ul className="mt-1">
            {SAMPLES.map((s) => (
              <li key={s.id}>
                <button onClick={() => onSample(s.id)} className="group flex w-full items-center gap-4 border-b border-ink/12 py-3.5 text-left">
                  <span className="serif flex-1 text-2xl">{s.label}</span>
                  <span className="hidden text-sm text-ink/55 sm:inline">
                    {s.diagram.parts.length} parts{s.diagram.isProcess ? " · with flow" : ""}
                  </span>
                  <span className="kicker w-20 text-right">{s.diagram.subject}</span>
                  <span className="transition group-hover:translate-x-1">→</span>
                </button>
              </li>
            ))}
          </ul>
        </Section>

        {/* 02 Learn a topic */}
        <Section id="topic" n="02" title="Learn a topic" what="No diagram? Type what you want to learn. You get short notes, key words, a common mistake and a 3-question quiz.">
          <form
            className="sheet p-5 md:p-7"
            onSubmit={(e) => {
              e.preventDefault();
              if (topic.trim().length >= 2) onTopic(topic.trim());
            }}
          >
            <label htmlFor="topic" className="serif block text-3xl leading-tight">
              What do you want to learn today?
            </label>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                maxLength={120}
                placeholder="e.g. How does the kidney filter blood?"
                className="min-w-0 flex-1 border border-ink/30 bg-paper/60 px-3.5 py-3 text-[16px] outline-none placeholder:text-ink/40 focus:border-forest"
              />
              <button className="btn btn-lamp" disabled={topic.trim().length < 2}>
                Teach me
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-sm text-ink/50">Popular:</span>
              {SUGGESTIONS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onTopic(t)}
                  className="border border-ink/20 px-2.5 py-1 text-sm text-ink/75 hover:border-ink hover:text-ink"
                >
                  {t}
                </button>
              ))}
            </div>
          </form>
        </Section>

        {/* 03 Library */}
        <Section id="library" n="03" title="Library" what="Pick a subject, then a lesson. Each lesson opens short notes made for quick revision.">
          <div className="flex flex-wrap gap-x-6 gap-y-2" role="tablist">
            {LIBRARY.map((x) => (
              <button
                key={x.id}
                role="tab"
                aria-selected={subject === x.id}
                onClick={() => setSubject(x.id)}
                className={`border-b-[3px] pb-1.5 text-lg font-semibold ${
                  subject === x.id ? "border-forest text-forest" : "border-transparent text-ink/50 hover:text-ink"
                }`}
              >
                {x.name}
              </button>
            ))}
          </div>
          <ul className="mt-3 grid gap-x-10 sm:grid-cols-2">
            {lessons.lessons.map((l, i) => (
              <li key={l}>
                <button onClick={() => onTopic(l, lessons.name)} className="group flex w-full items-baseline gap-4 border-b border-ink/12 py-3.5 text-left">
                  <span className="font-mono text-xs text-ink/45">L{i + 1}</span>
                  <span className="flex-1 text-[17px]">{l}</span>
                  <span className="text-sm text-ink/45 transition group-hover:translate-x-1 group-hover:text-ink">Notes →</span>
                </button>
              </li>
            ))}
          </ul>
        </Section>

        {/* 04 Ask a doubt */}
        <Section id="doubt" n="04" title="Ask a doubt" what="Stuck on a question at 11 PM? Ask the Doubt Desk. It answers in simple words and suggests what to ask next.">
          <button className="btn btn-primary" onClick={onAsk}>
            Open the Doubt Desk
          </button>
          <p className="mt-3 text-sm text-ink/55">You can also open it any time with the Ask a doubt button at the bottom of the screen.</p>
        </Section>

        <footer className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-ink/20 pt-6 text-sm text-ink/55">
          <span className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="flex items-center gap-2">
              <i className="hotspot !static !m-0 !animate-none" /> Label printed in your book
            </span>
            <span className="flex items-center gap-2">
              <i className="hotspot guessed !static !m-0 !animate-none" /> AI guess, check your book
            </span>
          </span>
          <span>AI by Google Gemini. Always check important facts in your textbook.</span>
        </footer>
      </main>
    </div>
  );
}

function Section({ id, n, title, what, children }: { id: string; n: string; title: string; what: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-20 scroll-mt-6 md:mt-28">
      <div className="flex items-baseline gap-4 border-b border-ink/20 pb-3">
        <span className="font-mono text-sm text-forest">{n}</span>
        <h2 className="serif text-4xl md:text-5xl">{title}</h2>
      </div>
      <p className="mt-3 max-w-2xl text-ink/70">{what}</p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function CameraIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M3 8h4l2-3h6l2 3h4v12H3z" />
      <circle cx="12" cy="13.5" r="3.8" />
    </svg>
  );
}
