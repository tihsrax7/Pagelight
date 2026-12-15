"use client";

import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";
import BookArt from "./BookArt";
import StudyPath from "./StudyPath";
import { SAMPLES } from "@/lib/samples";
import { LIBRARY } from "@/lib/library";
import { getRecent, type Recent } from "@/lib/recent";

const SUGGESTIONS = ["Photosynthesis", "Ohm's law", "The water cycle", "Acids and bases"];

const NAV = [
  ["start", "Start here"],
  ["topic", "Pick a topic"],
  ["diagram", "Study a diagram"],
  ["test", "Test yourself"],
  ["room", "Study Room"],
  ["doubt", "Ask a doubt"],
] as const;

// Where each step of the study path lives on this page.
const STEP_TARGET = ["topic", "topic", "diagram", "diagram", "test", "doubt"];

export default function Home({
  onPhoto,
  onSample,
  onTopic,
  onTest,
  onRoom,
  onAsk,
}: {
  onPhoto: (f: File) => void;
  onSample: (id: string) => void;
  onTopic: (topic: string, subject?: string) => void;
  onTest: (topic: string, subject?: string) => void;
  onRoom: () => void;
  onAsk: () => void;
}) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const [topic, setTopic] = useState("");
  const [testTopic, setTestTopic] = useState("");
  const [scores, setScores] = useState<{ topic: string; score: number; total: number }[]>([]);
  const [subject, setSubject] = useState(LIBRARY[0].id);
  const [recent, setRecent] = useState<Recent[]>([]);
  const lessons = LIBRARY.find((x) => x.id === subject) ?? LIBRARY[0];

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setRecent(getRecent());
    try {
      setScores(JSON.parse(localStorage.getItem("pagelight:tests") || "[]").slice(0, 4));
    } catch {}
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) onPhoto(f);
  };
  const go = (id: string) => {
    if (id === "doubt") return onAsk();
    if (id === "room") return onRoom();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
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
              onClick={() => go(id)}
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
                onClick={() => go(id)}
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
                Pagelight is a free study helper for school students. Pick any topic and it guides you step by step: simple notes,
                a diagram that lights up, tests that show what you really know, and a tutor to clear your doubts.
              </p>

            </div>
            <BookArt className="mx-auto w-full max-w-[300px] lg:max-w-[420px]" />
          </div>
          <div className="mt-10">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="kicker">Your study path · follow it in order</p>
              <p className="text-sm text-ink/55">Tap a step to jump there.</p>
            </div>
            <div className="mt-3">
              <StudyPath onStep={(n) => go(STEP_TARGET[n - 1])} />
            </div>
            <button onClick={onRoom} className="group mt-6 flex w-full flex-wrap items-baseline gap-x-4 gap-y-1 border-l-[3px] border-forest bg-[#fffdf8] px-4 py-4 text-left">
              <span className="kicker !text-forest">New · Study Room</span>
              <span className="serif text-2xl leading-none">Study from your own books</span>
              <span className="text-ink/65">Add your PDFs or notebook photos. The AI teaches only from them.</span>
              <span className="ml-auto transition group-hover:translate-x-1">→</span>
            </button>
          </div>
        </section>

        {/* 01 Pick a topic */}
        <Section id="topic" n="01" title="Pick a topic" what="Step 1 and 2 of your path. Type what you want to learn, or pick a lesson from the Library. You get short notes, key words and a common mistake to avoid.">
          <form
            className="sheet p-5 md:p-7"
            onSubmit={(e) => {
              e.preventDefault();
              if (topic.trim().length >= 2) onTopic(topic.trim());
            }}
          >
            <label htmlFor="topic-input" className="serif block text-3xl leading-tight">
              What do you want to learn today?
            </label>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                id="topic-input"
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

          <div id="library" className="mt-10 scroll-mt-6">
            <p className="kicker">Or open the Library</p>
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
          </div>
        </Section>

        {/* 02 Study a diagram */}
        <Section id="diagram" n="02" title="Study a diagram" what="Step 3 and 4. Take a photo of any labelled diagram from your book. Pagelight finds every part, then tests you on it.">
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

        {/* 03 Test yourself */}
        <Section id="test" n="03" title="Test yourself" what="Step 5. A fresh 8-question test on any topic, with easy, mixed or hard papers. Every answer is explained.">
          <form
            className="sheet p-5 md:p-7"
            onSubmit={(e) => {
              e.preventDefault();
              if (testTopic.trim().length >= 2) onTest(testTopic.trim());
            }}
          >
            <label htmlFor="test-topic" className="serif block text-3xl leading-tight">
              Which topic should I test you on?
            </label>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                id="test-topic"
                value={testTopic}
                onChange={(e) => setTestTopic(e.target.value)}
                maxLength={120}
                placeholder="e.g. Acids and bases"
                className="min-w-0 flex-1 border border-ink/30 bg-paper/60 px-3.5 py-3 text-[16px] outline-none placeholder:text-ink/40 focus:border-forest"
              />
              <button className="btn btn-primary" disabled={testTopic.trim().length < 2}>
                Start the test
              </button>
            </div>
            {recent.some((r) => r.kind === "topic") && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-sm text-ink/50">You studied:</span>
                {recent
                  .filter((r) => r.kind === "topic")
                  .slice(0, 4)
                  .map((r) => (
                    <button key={r.title} type="button" onClick={() => onTest(r.title, r.subject)} className="border border-ink/20 px-2.5 py-1 text-sm text-ink/75 hover:border-ink hover:text-ink">
                      {r.title}
                    </button>
                  ))}
              </div>
            )}
          </form>
          {scores.length > 0 && (
            <div className="mt-6">
              <p className="kicker">Your recent scores</p>
              <ul className="mt-1">
                {scores.map((t, i) => (
                  <li key={i} className="flex items-baseline gap-4 border-b border-ink/12 py-2.5">
                    <span className="flex-1">{t.topic}</span>
                    <span className="font-mono text-sm">
                      {t.score}/{t.total}
                    </span>
                    <span className="h-1.5 w-24 bg-ink/10">
                      <span className="block h-1.5 bg-forest" style={{ width: `${(t.score / t.total) * 100}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Section>

        {/* 04 Study Room */}
        <Section id="room" n="04" title="Study Room" what="Study from your own material. Add your PDFs or photos of your notebook. The AI teaches and answers only from them, and shows the page it used.">
          <button className="btn btn-primary" onClick={onRoom}>
            Open the Study Room
          </button>
          <p className="mt-3 text-sm text-ink/55">Your files stay in this browser. Only the pages needed for an answer are sent to the AI.</p>
        </Section>

        {/* 05 Ask a doubt */}
        <Section id="doubt" n="05" title="Ask a doubt" what="Step 6. Stuck on a question at 11 PM? Ask the Doubt Desk. It answers in simple words and suggests what to ask next.">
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
