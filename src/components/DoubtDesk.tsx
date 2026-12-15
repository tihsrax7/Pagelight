"use client";

import { useEffect, useRef, useState } from "react";

type Msg = { role: "student" | "tutor"; text: string };

const STARTERS = ["Why is the left ventricle wall thicker?", "What is the difference between series and parallel?", "Explain osmosis simply"];

/** A floating "Ask a doubt" chat, available on every page. */
export default function DoubtDesk({
  context,
  open,
  onOpenChange,
  seed,
}: {
  context?: string;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  seed?: { text: string; id: number };
}) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [followUps, setFollowUps] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // A question handed over from another page (for example a test mistake) waits in the box.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setInput(seed?.text ?? ""), [seed]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  async function ask(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const next = [...messages, { role: "student" as const, text: q }];
    setMessages(next);
    setInput("");
    setFollowUps([]);
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: next, context }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.answer) throw new Error(data.error || "Something went wrong. Please try again.");
      setMessages((m) => [...m, { role: "tutor", text: data.answer }]);
      setFollowUps(data.followUps ?? []);
    } catch (e) {
      setError(e instanceof Error && e.message !== "Failed to fetch" ? e.message : "No internet connection.");
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => onOpenChange(true)}
        className="btn btn-primary fixed bottom-4 right-4 z-40 shadow-[0_12px_30px_-10px_rgba(22,61,51,0.7)] md:bottom-6 md:right-6"
      >
        <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-lamp" /> Ask a doubt
      </button>
    );
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col border-t border-ink/20 bg-[#fffdf8] shadow-[0_-20px_50px_-20px_rgba(29,27,23,0.45)] md:inset-x-auto md:bottom-6 md:right-6 md:h-[560px] md:w-[400px] md:border">
      <div className="flex items-center justify-between border-b border-ink/15 bg-forest px-4 py-3 text-paper">
        <div>
          <p className="serif text-2xl leading-none">Doubt Desk</p>
          <p className="mt-1 text-xs text-paper/70">Ask any study question. Answers in simple words.</p>
        </div>
        <button onClick={() => onOpenChange(false)} className="px-2 text-2xl leading-none text-paper/80 hover:text-paper" aria-label="Close">
          ×
        </button>
      </div>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
        {messages.length === 0 && (
          <div>
            <p className="text-ink/70">
              Stuck on something? Type your doubt like you would ask a teacher.
              {context ? (
                <>
                  {" "}
                  I know you are studying <b>{context}</b>.
                </>
              ) : null}
            </p>
            <div className="mt-3 flex flex-col items-start gap-2">
              {STARTERS.map((s) => (
                <button key={s} onClick={() => ask(s)} className="border border-ink/20 px-2.5 py-1.5 text-left text-sm hover:border-ink">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) =>
          m.role === "student" ? (
            <p key={i} className="ml-8 bg-forest/10 px-3 py-2 text-[15px]">
              {m.text}
            </p>
          ) : (
            <div key={i} className="mr-4 border-l-[3px] border-lamp pl-3 text-[15px] leading-relaxed whitespace-pre-line">
              {m.text}
            </div>
          ),
        )}
        {busy && <p className="kicker animate-pulse">Thinking…</p>}
        {error && <p className="text-sm text-signal">{error}</p>}
        {followUps.length > 0 && !busy && (
          <div className="flex flex-wrap gap-2 pt-1">
            {followUps.map((f) => (
              <button key={f} onClick={() => ask(f)} className="border border-ink/20 px-2.5 py-1 text-left text-sm text-ink/80 hover:border-ink">
                {f}
              </button>
            ))}
          </div>
        )}
      </div>

      <form
        className="flex gap-2 border-t border-ink/15 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={500}
          placeholder="Type your doubt…"
          className="min-w-0 flex-1 border border-ink/25 bg-paper/50 px-3 py-2.5 text-[16px] outline-none focus:border-forest"
        />
        <button className="btn btn-lamp px-4" disabled={busy || !input.trim()}>
          Ask
        </button>
      </form>
      <p className="px-3 pb-2 text-[11px] text-ink/45">Answers by AI (Google Gemini). Check important facts in your textbook.</p>
    </div>
  );
}
