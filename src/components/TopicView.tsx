"use client";

import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";
import StudyPath from "./StudyPath";
import { speak } from "@/lib/image";
import type { Notes } from "@/lib/library";

const cacheKey = (topic: string) => `pagelight:notes:${topic.trim().toLowerCase()}`;

export default function TopicView({
  topic,
  subject,
  onHome,
  onPhoto,
  onTest,
  onAsk,
}: {
  topic: string;
  subject?: string;
  onHome: () => void;
  onPhoto: (f: File) => void;
  onTest: (topic: string, subject?: string) => void;
  onAsk: () => void;
}) {
  const [notes, setNotes] = useState<Notes | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const cached = localStorage.getItem(cacheKey(topic));
        if (cached) {
          setNotes(JSON.parse(cached));
          return;
        }
      } catch {}
      setNotes(null);
      setError(null);
      try {
        const res = await fetch("/api/notes", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ topic, subject }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.notes) throw new Error(data.error || "Something went wrong. Please try again.");
        if (cancelled) return;
        setNotes(data.notes);
        try {
          localStorage.setItem(cacheKey(topic), JSON.stringify(data.notes));
        } catch {}
      } catch (e) {
        if (!cancelled) setError(e instanceof Error && e.message !== "Failed to fetch" ? e.message : "No internet connection.");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [topic, subject, tries]);

  return (
    <main className="mx-auto max-w-3xl px-5 pb-20 pt-6 md:px-8">
      <header className="flex items-center justify-between gap-3">
        <Logo onClick={onHome} />
        <button className="btn btn-ghost px-3 py-1.5 text-sm" onClick={onHome}>
          ← Home
        </button>
      </header>
      <div className="mt-6">
        <StudyPath compact current={2} onStep={(n) => (n === 5 ? onTest(topic, subject) : n === 6 ? onAsk() : n <= 1 ? onHome() : undefined)} />
      </div>

      {!notes && !error && (
        <div className="mt-16 text-center">
          <p className="kicker">Writing your notes</p>
          <p className="serif mt-3 text-4xl">{topic}</p>
          <div className="mx-auto mt-6 h-1 w-48 animate-pulse bg-lamp" />
        </div>
      )}

      {error && (
        <div className="sheet mx-auto mt-12 max-w-md p-6">
          <p className="kicker !text-signal">Couldn&apos;t make notes</p>
          <p className="mt-2 text-lg font-bold">{error}</p>
          <div className="mt-4 flex gap-3">
            <button className="btn btn-lamp" onClick={() => setTries((t) => t + 1)}>
              Try again
            </button>
            <button className="btn btn-ghost" onClick={onHome}>
              Back
            </button>
          </div>
        </div>
      )}

      {notes && <NotesBody notes={notes} onPhoto={onPhoto} onTest={() => onTest(topic, subject)} onAsk={onAsk} />}
    </main>
  );
}

function NotesBody({ notes, onPhoto, onTest, onAsk }: { notes: Notes; onPhoto: (f: File) => void; onTest: () => void; onAsk: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <article className="fly-in mt-10">
      <p className="kicker">{notes.subject} · short notes</p>
      <div className="mt-2 flex items-start justify-between gap-4">
        <h1 className="serif text-[2.6rem] leading-[1.02] md:text-6xl">{notes.title}</h1>
        <button
          className="btn btn-ghost mt-2 shrink-0 px-3 py-2"
          aria-label="Read the notes aloud"
          onClick={() => speak(`${notes.title}. ${notes.notes.join(" ")}`)}
        >
          🔊
        </button>
      </div>

      <ol className="mt-8 border-t border-ink/20">
        {notes.notes.map((n, i) => (
          <li key={i} className="flex gap-4 border-b border-ink/15 py-3.5">
            <span className="w-6 shrink-0 pt-0.5 font-mono text-sm text-forest">{String(i + 1).padStart(2, "0")}</span>
            <span className="text-[17px] leading-relaxed">{n}</span>
          </li>
        ))}
      </ol>

      {notes.keyTerms.length > 0 && (
        <section className="mt-10">
          <p className="kicker">Key words</p>
          <dl className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {notes.keyTerms.map((k) => (
              <div key={k.term}>
                <dt className="font-semibold">
                  <span className="marker">{k.term}</span>
                </dt>
                <dd className="text-ink/75">{k.meaning}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {notes.trap && (
        <section className="mt-10 border-l-[3px] border-signal bg-[#fffdf8] px-5 py-4">
          <p className="kicker !text-signal">Common trap</p>
          <p className="mt-1 text-ink/70 line-through decoration-signal/70">{notes.trap.wrong}</p>
          <p className="mt-1 font-semibold">{notes.trap.right}</p>
        </section>
      )}

      <section className="mt-14">
        <p className="kicker">Done reading? Your next steps</p>
        <ol className="mt-3 border-t border-ink/20">
          <li className="grid gap-3 border-b border-ink/15 py-5 sm:grid-cols-[3rem_1fr_auto] sm:items-center">
            <span className="serif text-4xl leading-none text-lamp">3</span>
            <span>
              <span className="block text-lg font-semibold">Study the diagram</span>
              <span className="block text-ink/65">
                {notes.diagramTip ? <>Snap <em>{notes.diagramTip}</em> from your book.</> : "Snap the diagram for this topic from your book."} Then test it: labels off, and catch the lying tutor.
              </span>
            </span>
            <button className="btn btn-primary" onClick={() => fileRef.current?.click()}>
              Snap the diagram
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) onPhoto(f); }} />
          </li>
          <li className="grid gap-3 border-b border-ink/15 py-5 sm:grid-cols-[3rem_1fr_auto] sm:items-center">
            <span className="serif text-4xl leading-none text-lamp">5</span>
            <span>
              <span className="block text-lg font-semibold">Test the topic</span>
              <span className="block text-ink/65">8 questions with a score and an explanation for each.</span>
            </span>
            <button className="btn btn-lamp" onClick={onTest}>
              Take the test
            </button>
          </li>
          <li className="grid gap-3 border-b border-ink/15 py-5 sm:grid-cols-[3rem_1fr_auto] sm:items-center">
            <span className="serif text-4xl leading-none text-lamp">6</span>
            <span>
              <span className="block text-lg font-semibold">Clear your doubts</span>
              <span className="block text-ink/65">Anything still unclear? Ask the Doubt Desk.</span>
            </span>
            <button className="btn btn-ghost" onClick={onAsk}>
              Ask a doubt
            </button>
          </li>
        </ol>
      </section>
      <p className="mt-8 text-xs text-ink/50">Notes written by AI (Google Gemini). Check anything important with your textbook.</p>
    </article>
  );
}
