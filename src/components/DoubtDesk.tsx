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
  docked,
}: {
  context?: string;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  seed?: { text: string; id: number; send?: boolean };
  /** Docked: a fixed side panel on wide screens, a pop-up sheet on smaller ones. */
  docked?: boolean;
}) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [followUps, setFollowUps] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // A question handed over from another page (for example a test mistake) waits in the box.
  useEffect(() => {
    if (!seed) return;
    if (seed.send) ask(seed.text);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    else setInput(seed.text);
  }, [seed]); // eslint-disable-line react-hooks/exhaustive-deps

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

  const fab = (
    <div className={docked ? "xl:hidden" : ""}>
    <button
      onClick={() => onOpenChange(true)}
      className="cmdbar fixed bottom-4 right-4 z-40 flex items-center gap-2.5 rounded-2xl px-4 py-3 text-left font-semibold text-ink transition hover:-translate-y-0.5 md:bottom-6 md:right-6"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--c-cyan)" strokeWidth="2" aria-hidden>
        <path d="M4 5h16v11H9l-5 4z" strokeLinejoin="round" />
        <path d="M8 9.5h8M8 12.5h5" />
      </svg>
      <span>
        Ask a doubt
        <span className="block text-xs font-normal text-ink-2">AI tutor, simple answers</span>
      </span>
    </button>
    </div>
  );
  // A slide-over drawer from the right (a bottom sheet on small phones).
  const floating =
    "fixed z-50 flex flex-col overflow-hidden border-line bg-card shadow-[-30px_0_60px_-20px_rgba(0,0,0,0.6)] inset-x-0 bottom-0 max-h-[88dvh] rounded-t-2xl border-t sm:inset-x-auto sm:inset-y-0 sm:right-0 sm:max-h-none sm:w-[420px] sm:rounded-none sm:rounded-l-2xl sm:border-l drawer-in";
  const dockedWide =
    "xl:static xl:z-auto xl:flex xl:flex-col xl:h-full xl:inset-auto xl:animate-none xl:overflow-hidden xl:border xl:border-line xl:bg-card xl:max-h-none xl:w-auto xl:rounded-[18px] xl:shadow-none";

  if (!open && !docked) return fab;

  return (
    <>
    {!open && fab}
    {open && <div className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] ${docked ? "xl:hidden" : ""}`} onClick={() => onOpenChange(false)} />}
    <div className={docked ? `${open ? floating : "hidden"} ${dockedWide}` : floating}>
      <div className="flex items-center justify-between border-b border-line grad px-4 py-3 text-on-forest">
        <div>
          <p className="serif text-2xl leading-none">Doubt Desk</p>
          <p className="mt-1 text-xs text-on-forest/70">Ask any study question. Answers in simple words.</p>
        </div>
        <button
          onClick={() => onOpenChange(false)}
          className={`px-2 text-2xl leading-none text-on-forest/80 hover:text-on-forest ${docked ? "xl:hidden" : ""}`}
          aria-label="Close"
        >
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
              {(context ? [`Explain ${context} simply`, `What matters most in ${context} for exams?`, `Give me a tricky question on ${context}`] : STARTERS).map((s) => (
                <button key={s} onClick={() => ask(s)} className="chip text-left">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) =>
          m.role === "student" ? (
            <p key={i} className="ml-8 rounded-2xl bg-forest/10 px-3 py-2 text-[15px]">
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
              <button key={f} onClick={() => ask(f)} className="chip text-left">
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
          className="min-w-0 flex-1 rounded-full border border-line bg-paper/50 px-4 py-2.5 text-[16px] outline-none focus:border-forest"
        />
        <button className="btn btn-lamp px-4" disabled={busy || !input.trim()}>
          Ask
        </button>
      </form>
      <p className="px-3 pb-2 text-[11px] text-ink/45">Answers by AI (Google Gemini). Check important facts in your textbook.</p>
    </div>
    </>
  );
}
