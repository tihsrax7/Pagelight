"use client";

import { useEffect, useState } from "react";
import Logo from "./Logo";
import { speak } from "@/lib/image";
import type { Notes } from "@/lib/library";

const cacheKey = (topic: string) => `pagelight:notes:${topic.trim().toLowerCase()}`;

export default function TopicView({
  topic,
  subject,
  onHome,
  onSnap,
}: {
  topic: string;
  subject?: string;
  onHome: () => void;
  onSnap: () => void;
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

      {notes && <NotesBody notes={notes} onSnap={onSnap} />}
    </main>
  );
}

function NotesBody({ notes, onSnap }: { notes: Notes; onSnap: () => void }) {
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

      {notes.quiz.length > 0 && <Quiz quiz={notes.quiz} />}

      <section className="mt-12 border-t border-ink/20 pt-6">
        <p className="serif text-2xl">
          {notes.diagramTip ? (
            <>
              Got <em>{notes.diagramTip}</em> in your book?
            </>
          ) : (
            "Got a diagram for this in your book?"
          )}
        </p>
        <p className="mt-1 text-ink/70">Snap it to learn every part, test yourself, and catch the lying tutor.</p>
        <button className="btn btn-primary mt-4" onClick={onSnap}>
          Snap a diagram
        </button>
      </section>
      <p className="mt-8 text-xs text-ink/50">Notes written by AI (Google Gemini). Check anything important with your textbook.</p>
    </article>
  );
}

function Quiz({ quiz }: { quiz: Notes["quiz"] }) {
  const [picked, setPicked] = useState<(number | null)[]>(quiz.map(() => null));
  const done = picked.every((p) => p !== null);
  const score = picked.filter((p, i) => p === quiz[i].answer).length;
  return (
    <section className="mt-12">
      <div className="flex items-baseline justify-between">
        <p className="kicker">Quick check</p>
        {done && (
          <p className="font-mono text-sm">
            {score}/{quiz.length} right
          </p>
        )}
      </div>
      <div className="mt-3 space-y-6">
        {quiz.map((q, qi) => (
          <div key={qi}>
            <p className="font-semibold">
              {qi + 1}. {q.question}
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {q.options.map((o, oi) => {
                const chosen = picked[qi] === oi;
                const answered = picked[qi] !== null;
                const right = oi === q.answer;
                return (
                  <button
                    key={oi}
                    disabled={answered}
                    onClick={() => setPicked((p) => p.map((v, i) => (i === qi ? oi : v)))}
                    className={`border px-3 py-2 text-left text-[15px] transition ${
                      answered && right
                        ? "border-forest bg-[#e3f0da]"
                        : chosen
                          ? "border-signal bg-signal/10"
                          : "border-ink/25 bg-[#fffdf8] hover:border-ink"
                    }`}
                  >
                    {o}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
