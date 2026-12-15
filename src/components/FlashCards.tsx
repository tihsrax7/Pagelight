"use client";

import { useEffect, useState } from "react";
import { track } from "@/lib/progress";

type Card = { front: string; back: string };
const cacheKey = (t: string) => `pagelight:cards:${t.trim().toLowerCase()}`;

export default function FlashCards({ topic, subject }: { topic: string; subject?: string }) {
  const [cards, setCards] = useState<Card[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const [deck, setDeck] = useState<number[]>([]);
  const [at, setAt] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Set<number>>(new Set());

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setError(null);
      try {
        const cached = tries === 0 ? localStorage.getItem(cacheKey(topic)) : null;
        if (cached) {
          const c = JSON.parse(cached) as Card[];
          setCards(c);
          setDeck(c.map((_, i) => i));
          return;
        }
      } catch {}
      setCards(null);
      try {
        const res = await fetch("/api/cards", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ topic, subject }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !Array.isArray(data.cards)) throw new Error(data.error || "Something went wrong. Please try again.");
        if (cancelled) return;
        setCards(data.cards);
        setDeck(data.cards.map((_: Card, i: number) => i));
        setAt(0);
        setKnown(new Set());
        try {
          localStorage.setItem(cacheKey(topic), JSON.stringify(data.cards));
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

  const done = cards !== null && at >= deck.length;
  useEffect(() => {
    if (done && cards) track.cards(topic, known.size, cards.length);
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  function answer(gotIt: boolean) {
    const id = deck[at];
    setKnown((k) => {
      const n = new Set(k);
      if (gotIt) n.add(id);
      else n.delete(id);
      return n;
    });
    setFlipped(false);
    setAt((a) => a + 1);
  }

  if (error)
    return (
      <div className="py-8">
        <p className="font-semibold text-signal">Couldn&apos;t make flash cards</p>
        <p className="mt-1">{error}</p>
        <button className="btn btn-primary mt-4" onClick={() => setTries((t) => t + 1)}>
          Try again
        </button>
      </div>
    );
  if (!cards)
    return (
      <div className="py-16 text-center">
        <p className="kicker">Making your flash cards</p>
        <div className="grad mx-auto mt-5 h-1.5 w-48 animate-pulse rounded-full" />
      </div>
    );

  if (done) {
    const missed = cards.map((_, i) => i).filter((i) => !known.has(i));
    return (
      <div className="fly-in">
        <h2 className="serif text-4xl">
          You know {known.size} of {cards.length}
        </h2>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-soft">
          <div className="grad h-3 rounded-full" style={{ width: `${(known.size / cards.length) * 100}%` }} />
        </div>
        <p className="mt-3 text-ink/70">
          {missed.length === 0 ? "Every card done. Come back in a few days to keep it fresh." : "Go through the ones you missed again. Repeating is how memory sticks."}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          {missed.length > 0 && (
            <button className="btn btn-primary" onClick={() => { setDeck(missed); setAt(0); }}>
              Practise the {missed.length} I missed
            </button>
          )}
          <button className="btn btn-ghost" onClick={() => { setDeck(cards.map((_, i) => i)); setAt(0); setKnown(new Set()); }}>
            Start again
          </button>
          <button className="btn btn-ghost" onClick={() => setTries((t) => t + 1)}>
            New cards
          </button>
        </div>
      </div>
    );
  }

  const card = cards[deck[at]];
  return (
    <div>
      <div className="flex items-center gap-3 text-sm">
        <span className="font-semibold text-forest">
          Card {at + 1} of {deck.length}
        </span>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-soft">
          <div className="grad h-1.5 rounded-full transition-all" style={{ width: `${(at / deck.length) * 100}%` }} />
        </div>
        <span className="text-ink/55">{known.size} known</span>
      </div>
      <button
        onClick={() => setFlipped((f) => !f)}
        className={`mt-5 flex min-h-[240px] w-full flex-col items-center justify-center rounded-3xl p-8 text-center transition ${
          flipped ? "border-2 border-forest bg-card" : "grad shadow-[0_24px_50px_-28px_var(--c-grad-b)]"
        }`}
        aria-label={flipped ? "Show the question" : "Show the answer"}
      >
        <span className={`text-xs font-bold tracking-widest ${flipped ? "text-forest" : "text-white/70"}`}>{flipped ? "ANSWER" : "QUESTION"}</span>
        <span key={String(flipped)} className={`fly-in mt-3 text-2xl font-bold leading-snug md:text-3xl ${flipped ? "text-ink" : "text-white"}`}>
          {flipped ? card.back : card.front}
        </span>
        {!flipped && <span className="mt-5 text-sm text-white/70">Tap to see the answer</span>}
      </button>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button className="btn btn-ghost" onClick={() => answer(false)} disabled={!flipped}>
          ↺ Again
        </button>
        <button className="btn btn-primary" onClick={() => answer(true)} disabled={!flipped}>
          ✓ Got it
        </button>
      </div>
      <p className="mt-3 text-center text-xs text-ink/50">Flip the card first, then be honest. Cards made by AI (Google Gemini).</p>
    </div>
  );
}
