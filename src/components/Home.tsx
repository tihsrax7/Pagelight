"use client";

import { useRef, useState } from "react";
import Logo from "./Logo";
import { SAMPLES } from "@/lib/samples";
import { LIBRARY } from "@/lib/library";

const SUGGESTIONS = ["Photosynthesis", "Ohm's law", "The water cycle", "Acids and bases"];

export default function Home({
  onPhoto,
  onSample,
  onTopic,
}: {
  onPhoto: (f: File) => void;
  onSample: (id: string) => void;
  onTopic: (topic: string, subject?: string) => void;
}) {
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState(LIBRARY[0].id);
  const lessons = LIBRARY.find((x) => x.id === subject) ?? LIBRARY[0];
  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) onPhoto(f);
  };

  return (
    <main className="mx-auto flex max-w-6xl flex-col px-5 pb-20 pt-6 md:px-8">
      <header className="flex items-center justify-between">
        <Logo />
        <span className="kicker hidden sm:inline">Ryze Hacks 2026 · AI in Education</span>
      </header>

      <section className="mt-10 grid items-center gap-12 md:mt-14 md:grid-cols-[1.05fr_1fr]">
        <div>
          <p className="kicker">For every topic and diagram in your textbook</p>
          <h1 className="serif mt-4 text-[3.3rem] leading-[0.95] md:text-[5.2rem]">
            Put a light
            <br />
            on the <em className="marker not-italic md:italic">page.</em>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-ink/75">
            Snap a diagram from your book, or type any topic. Pagelight explains it in short notes, tests you, and then
            tries to fool you, so you learn to check what AI tells you.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button className="btn btn-primary text-[1.05rem]" onClick={() => cameraRef.current?.click()}>
              <CameraIcon /> Snap a diagram
            </button>
            <button className="btn btn-ghost" onClick={() => uploadRef.current?.click()}>
              Upload a photo
            </button>
          </div>
          <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={onPick} />
          <input ref={uploadRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onPick} />
          <p className="mt-4 text-sm text-ink/55">Best with a flat, bright photo where the labels are readable.</p>
        </div>

        <form
          className="sheet p-6 md:p-8"
          onSubmit={(e) => {
            e.preventDefault();
            if (topic.trim().length >= 2) onTopic(topic.trim());
          }}
        >
          <p className="kicker">No diagram? Type a topic</p>
          <label htmlFor="topic" className="serif mt-2 block text-3xl leading-tight md:text-4xl">
            What do you want to learn today?
          </label>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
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
          <div className="mt-4 flex flex-wrap gap-2">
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
          <p className="mt-5 text-sm text-ink/55">You get short notes, key words, a common trap and a 3-question check.</p>
        </form>
      </section>

      <section className="mt-24">
        <div className="flex items-end justify-between border-b border-ink/20 pb-3">
          <h2 className="serif text-3xl md:text-4xl">Try some examples</h2>
          <span className="kicker hidden sm:inline">Opens instantly</span>
        </div>
        <ul>
          {SAMPLES.map((s, i) => (
            <li key={s.id}>
              <button
                onClick={() => onSample(s.id)}
                className="group flex w-full items-center gap-4 border-b border-ink/15 py-4 text-left md:gap-8"
              >
                <span className="font-mono text-sm text-forest">0{i + 1}</span>
                <span className="serif flex-1 text-2xl md:text-3xl">{s.label}</span>
                <span className="hidden text-sm text-ink/60 sm:inline">
                  {s.diagram.parts.length} parts{s.diagram.isProcess ? " · with flow" : ""}
                </span>
                <span className="kicker w-20 text-right">{s.diagram.subject}</span>
                <span className="text-xl transition group-hover:translate-x-1">→</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-24">
        <div className="border-b border-ink/20 pb-3">
          <h2 className="serif text-3xl md:text-4xl">Library</h2>
          <p className="mt-1 text-ink/65">Pick a subject, then a lesson, and get short notes to revise.</p>
        </div>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2" role="tablist">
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
        <ul className="mt-4 grid gap-x-10 sm:grid-cols-2">
          {lessons.lessons.map((l, i) => (
            <li key={l}>
              <button
                onClick={() => onTopic(l, lessons.name)}
                className="group flex w-full items-baseline gap-4 border-b border-ink/15 py-3.5 text-left"
              >
                <span className="font-mono text-xs text-ink/45">L{i + 1}</span>
                <span className="flex-1 text-[17px]">{l}</span>
                <span className="text-sm text-ink/45 transition group-hover:translate-x-1 group-hover:text-ink">Notes →</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-24 grid gap-10 border-t border-ink/20 pt-10 md:grid-cols-3">
        {[
          ["01", "Learn it", "Every part glows. Tap one to read or hear what it does. Process diagrams play their flow, step by step."],
          ["02", "Test it", "The labels lift off the page. Put each one back in its blank and get your score."],
          ["03", "Catch the Lie", "Two AI tutors explain your diagram. One is lying. Pick who is right and prove it on the page."],
        ].map(([n, t, d]) => (
          <div key={n}>
            <span className="font-mono text-sm text-forest">{n}</span>
            <h3 className="serif mt-1 text-[2rem] leading-tight">{t}</h3>
            <p className="mt-2 leading-relaxed text-ink/70">{d}</p>
          </div>
        ))}
      </section>

      <footer className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-ink/20 pt-6 text-sm text-ink/60">
        <span className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <span className="flex items-center gap-2">
            <i className="hotspot !static !m-0 !h-3.5 !w-3.5 !animate-none" /> Printed on your page
          </span>
          <span className="flex items-center gap-2">
            <i className="hotspot guessed !static !m-0 !h-3.5 !w-3.5 !animate-none" /> AI guess, check your book
          </span>
        </span>
        <span>Reads diagrams with Google Gemini.</span>
      </footer>
    </main>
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
