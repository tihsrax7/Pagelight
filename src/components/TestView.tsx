"use client";

import { useEffect, useState } from "react";
import Logo from "./Logo";

type Q = { question: string; options: string[]; answer: number; why: string; kind: string };
type Level = "easy" | "mixed" | "hard";

export default function TestView({
  topic,
  subject,
  onHome,
  onAsk,
}: {
  topic: string;
  subject?: string;
  onHome: () => void;
  onAsk: (question: string) => void;
}) {
  const [level, setLevel] = useState<Level>("mixed");
  const [round, setRound] = useState(0);
  const [test, setTest] = useState<{ title: string; questions: Q[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [at, setAt] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setTest(null);
      setError(null);
      setAt(0);
      try {
        const res = await fetch("/api/test", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ topic, subject, level }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !Array.isArray(data.questions)) throw new Error(data.error || "Something went wrong. Please try again.");
        if (cancelled) return;
        setTest(data);
        setPicks(data.questions.map(() => null));
      } catch (e) {
        if (!cancelled) setError(e instanceof Error && e.message !== "Failed to fetch" ? e.message : "No internet connection.");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [topic, subject, level, round]);

  const total = test?.questions.length ?? 0;
  const finished = test !== null && at >= total;
  const score = test ? picks.filter((p, i) => p === test.questions[i].answer).length : 0;

  useEffect(() => {
    if (!finished || !test) return;
    try {
      const key = "pagelight:tests";
      const list = JSON.parse(localStorage.getItem(key) || "[]") as { topic: string; score: number; total: number; at: number }[];
      list.unshift({ topic: test.title, score, total, at: Date.now() });
      localStorage.setItem(key, JSON.stringify(list.slice(0, 20)));
    } catch {}
  }, [finished, test, score, total]);

  return (
    <main className="mx-auto max-w-3xl px-5 pb-24 pt-6 md:px-8">
      <header className="flex items-center justify-between gap-3">
        <Logo onClick={onHome} />
        <button className="btn btn-ghost px-3 py-1.5 text-sm" onClick={onHome}>
          ← Home
        </button>
      </header>

      <div className="mt-10 flex flex-wrap items-end justify-between gap-4 border-b border-ink/20 pb-4">
        <div>
          <p className="kicker">Topic test · 8 questions</p>
          <h1 className="serif mt-1 text-[2.4rem] leading-[1.02] md:text-5xl">{test?.title ?? topic}</h1>
        </div>
        <div className="flex gap-4" role="radiogroup" aria-label="Difficulty">
          {(["easy", "mixed", "hard"] as Level[]).map((l) => (
            <button
              key={l}
              role="radio"
              aria-checked={level === l}
              onClick={() => setLevel(l)}
              className={`border-b-[3px] pb-1 text-sm font-semibold capitalize ${level === l ? "border-forest text-forest" : "border-transparent text-ink/50 hover:text-ink"}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {!test && !error && (
        <div className="mt-16 text-center">
          <p className="kicker">Setting your paper</p>
          <div className="mx-auto mt-6 h-1 w-48 animate-pulse bg-lamp" />
        </div>
      )}

      {error && (
        <div className="sheet mx-auto mt-12 max-w-md p-6">
          <p className="kicker !text-signal">Couldn&apos;t make the test</p>
          <p className="mt-2 text-lg font-bold">{error}</p>
          <div className="mt-4 flex gap-3">
            <button className="btn btn-lamp" onClick={() => setRound((r) => r + 1)}>
              Try again
            </button>
            <button className="btn btn-ghost" onClick={onHome}>
              Back
            </button>
          </div>
        </div>
      )}

      {test && !finished && (
        <Question
          key={`${round}-${at}`}
          q={test.questions[at]}
          n={at + 1}
          total={total}
          picked={picks[at]}
          onPick={(i) => setPicks((p) => p.map((v, k) => (k === at ? i : v)))}
          onNext={() => setAt((a) => a + 1)}
        />
      )}

      {test && finished && (
        <section className="fly-in mt-8">
          <div className="sheet overflow-hidden">
            <div className="flex items-center justify-between bg-forest px-5 py-3 text-paper">
              <p className="kicker !text-paper/70">Your score</p>
              <p className="kicker !text-lamp capitalize">{level}</p>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 p-6">
              <p className="serif text-7xl leading-none">
                {score}
                <span className="text-ink/40">/{total}</span>
              </p>
              <p className="max-w-sm text-lg text-ink/75">
                {score === total
                  ? "Full marks. You really know this one."
                  : score >= total * 0.75
                    ? "Strong work. Fix the few you missed and you are exam-ready."
                    : score >= total * 0.5
                      ? "Good start. Read the notes once more, then try again."
                      : "This topic needs another round. Study the notes, then retake the test."}
              </p>
            </div>
          </div>

          {score < total && (
            <>
              <p className="kicker mt-10">Review your mistakes</p>
              <ol className="mt-2 border-t border-ink/20">
                {test.questions.map((q, i) =>
                  picks[i] === q.answer ? null : (
                    <li key={i} className="border-b border-ink/15 py-4">
                      <p className="font-semibold">
                        {i + 1}. {q.question}
                      </p>
                      <p className="mt-1 text-ink/60 line-through decoration-signal/70">{q.options[picks[i] ?? 0]}</p>
                      <p className="font-semibold text-forest">{q.options[q.answer]}</p>
                      <p className="mt-1 text-ink/70">{q.why}</p>
                      <button className="mt-2 text-sm font-semibold underline decoration-lamp decoration-2 underline-offset-4" onClick={() => onAsk(`I got this wrong: "${q.question}". Why is the answer "${q.options[q.answer]}"?`)}>
                        Still confused? Ask a doubt →
                      </button>
                    </li>
                  ),
                )}
              </ol>
            </>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <button className="btn btn-lamp" onClick={() => setRound((r) => r + 1)}>
              Take a new test
            </button>
            <button className="btn btn-ghost" onClick={onHome}>
              Back to my desk
            </button>
          </div>
        </section>
      )}
      <p className="mt-10 text-xs text-ink/50">Questions written by AI (Google Gemini). If an answer looks wrong, check your textbook.</p>
    </main>
  );
}

function Question({
  q,
  n,
  total,
  picked,
  onPick,
  onNext,
}: {
  q: Q;
  n: number;
  total: number;
  picked: number | null;
  onPick: (i: number) => void;
  onNext: () => void;
}) {
  const answered = picked !== null;
  return (
    <section className="fly-in mt-8">
      <div className="flex items-center gap-3">
        <span className="font-mono text-sm text-forest">
          Q{n} of {total}
        </span>
        <div className="h-1 flex-1 bg-ink/10">
          <div className="h-1 bg-lamp transition-all" style={{ width: `${((n - 1) / total) * 100}%` }} />
        </div>
        <span className="kicker">{q.kind}</span>
      </div>
      <p className="serif mt-6 text-3xl leading-tight md:text-4xl">{q.question}</p>
      <div className="mt-6 grid gap-2.5">
        {q.options.map((o, i) => {
          const right = i === q.answer;
          const chosen = picked === i;
          return (
            <button
              key={i}
              disabled={answered}
              onClick={() => onPick(i)}
              className={`flex items-baseline gap-3 border px-4 py-3 text-left text-[16px] transition ${
                answered && right
                  ? "border-forest bg-[#e3f0da]"
                  : chosen
                    ? "shake border-signal bg-signal/10"
                    : "border-ink/25 bg-[#fffdf8] hover:border-ink"
              }`}
            >
              <span className="font-mono text-sm text-ink/45">{"ABCD"[i]}</span>
              <span>{o}</span>
            </button>
          );
        })}
      </div>
      {answered && (
        <div className="fly-in mt-5 border-l-[3px] border-lamp bg-[#fffdf8] px-4 py-3">
          <p className={`kicker ${picked === q.answer ? "!text-forest" : "!text-signal"}`}>{picked === q.answer ? "Correct" : "Not quite"}</p>
          <p className="mt-1 text-ink/80">{q.why}</p>
        </div>
      )}
      <div className="mt-6 flex justify-end">
        <button className="btn btn-primary" disabled={!answered} onClick={onNext}>
          {n === total ? "See my score" : "Next question →"}
        </button>
      </div>
    </section>
  );
}
