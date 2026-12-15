"use client";

import { useEffect, useState } from "react";
import { speak } from "@/lib/image";
import type { Notes } from "@/lib/library";
import { track } from "@/lib/progress";

const cacheKey = (topic: string) => `pagelight:notes:${topic.trim().toLowerCase()}`;

export default function TopicView({ topic, subject, onNext }: { topic: string; subject?: string; onNext: () => void }) {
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
          track.notes(topic, subject);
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
        track.notes(topic, subject);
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
    <div>
      {!notes && !error && (
        <div className="py-16 text-center">
          <p className="kicker">Writing your notes</p>
          <p className="serif mt-3 text-4xl">{topic}</p>
          <div className="mx-auto mt-6 h-1 w-48 animate-pulse bg-lamp" />
        </div>
      )}

      {error && (
        <div className="mx-auto my-10 max-w-md">
          <p className="kicker !text-signal">Couldn&apos;t make notes</p>
          <p className="mt-2 text-lg font-bold">{error}</p>
          <div className="mt-4 flex gap-3">
            <button className="btn btn-lamp" onClick={() => setTries((t) => t + 1)}>
              Try again
            </button>
          </div>
        </div>
      )}

      {notes && <NotesBody notes={notes} onNext={onNext} />}
    </div>
  );
}

function NotesBody({ notes, onNext }: { notes: Notes; onNext: () => void }) {
  return (
    <article className="fly-in">
      <p className="kicker">{notes.subject} · short notes</p>
      <div className="mt-2 flex items-start justify-between gap-4">
        <h1 className="serif text-[2.4rem] leading-[1.05] md:text-5xl">{notes.title}</h1>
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
        <section className="mt-10 border-l-[3px] border-signal bg-card px-5 py-4">
          <p className="kicker !text-signal">Common trap</p>
          <p className="mt-1 text-ink/70 line-through decoration-signal/70">{notes.trap.wrong}</p>
          <p className="mt-1 font-semibold">{notes.trap.right}</p>
        </section>
      )}

      <NextStep label="Study the diagram" note={notes.diagramTip ? `Snap ${notes.diagramTip} from your book.` : "Snap the diagram for this topic from your book."} onClick={onNext} />
      <p className="mt-8 text-xs text-ink/50">Notes written by AI (Google Gemini). Check anything important with your textbook.</p>
    </article>
  );
}

export function NextStep({ label, note, onClick }: { label: string; note?: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="group mt-12 flex w-full items-center gap-4 rounded-2xl grad px-5 py-4 text-left text-on-forest transition hover:brightness-110">
      <span className="flex-1">
        <span className="block text-xs font-semibold tracking-wide text-lamp">NEXT STEP</span>
        <span className="block text-lg font-semibold">{label}</span>
        {note && <span className="block text-sm text-on-forest/70">{note}</span>}
      </span>
      <span className="text-2xl transition group-hover:translate-x-1">→</span>
    </button>
  );
}
