"use client";

import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";
import { shrinkImage } from "@/lib/image";
import { MAX_SOURCES, loadSources, pickChunks, readPdf, saveSources, type Chunk, type Page, type Source } from "@/lib/room";

type Msg = { role: "student" | "tutor"; text: string; chunks?: Chunk[]; cites?: number[]; found?: boolean };

const ACTIONS: [string, string, boolean][] = [
  ["Summarise", "Give me a short summary of my material.", true],
  ["Key points", "List the key points I must revise from my material.", true],
  ["Quiz me", "Quiz me with 3 questions from my material, answers at the end.", true],
  ["Explain simply", "Pick the hardest idea in my material and explain it simply.", true],
];

const newId = () => Math.random().toString(36).slice(2, 10);

export default function StudyRoom({ onHome }: { onHome: () => void }) {
  const [sources, setSources] = useState<Source[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [followUps, setFollowUps] = useState<string[]>([]);
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const pdfRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setSources(loadSources()), []);
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  function store(next: Source[]) {
    if (!saveSources(next)) {
      setNotice("Your browser is out of space for more material. Remove a source and try again.");
      return false;
    }
    setSources(next);
    return true;
  }

  async function addPdf(file: File) {
    if (sources.length >= MAX_SOURCES) return setNotice(`You can keep up to ${MAX_SOURCES} sources. Remove one first.`);
    setNotice(null);
    setBusy(`Reading ${file.name}…`);
    try {
      const pages = await readPdf(file);
      const withText = pages.filter((p) => p.text.length > 20).length;
      if (withText === 0) {
        setNotice("This PDF looks like scanned pictures, so it has no text to read. Add photos of its pages instead.");
        return;
      }
      const ok = store([...sources, { id: newId(), name: file.name.replace(/\.pdf$/i, ""), kind: "pdf", pages, addedAt: Date.now() }]);
      if (ok && withText < pages.length / 2) setNotice("Some pages of this PDF are pictures only. Those pages can't be used.");
    } catch {
      setNotice("Couldn't open that PDF. Is it password-protected or damaged?");
    } finally {
      setBusy(null);
    }
  }

  async function addPhotos(files: File[]) {
    if (sources.length >= MAX_SOURCES) return setNotice(`You can keep up to ${MAX_SOURCES} sources. Remove one first.`);
    setNotice(null);
    const pages: Page[] = [];
    let firstTitle = "";
    const failed: string[] = [];
    for (let i = 0; i < files.length && i < 10; i++) {
      setBusy(`Reading photo ${i + 1} of ${Math.min(files.length, 10)}…`);
      try {
        const { dataUrl } = await shrinkImage(files[i], 1800);
        const res = await fetch("/api/room/photo", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ image: dataUrl }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.text) throw new Error(data.error);
        firstTitle ||= data.title;
        pages.push({ n: pages.length + 1, text: (data.title ? data.title + "\n" : "") + data.text });
      } catch {
        failed.push(String(i + 1));
      }
    }
    setBusy(null);
    if (pages.length) store([...sources, { id: newId(), name: firstTitle || "Notebook photos", kind: "photo", pages, addedAt: Date.now() }]);
    if (failed.length) setNotice(`Couldn't read photo ${failed.join(", ")}. Try a clearer, closer photo in good light.`);
    if (files.length > 10) setNotice("Only the first 10 photos were added. Add the rest as a second batch.");
  }

  function remove(id: string) {
    store(sources.filter((s) => s.id !== id));
  }

  async function ask(text: string, spread = false) {
    const q = text.trim();
    if (!q || thinking) return;
    if (!sources.length) return setNotice("Add a PDF or notebook photos first. I only answer from your material.");
    const chunks = pickChunks(sources, q + " " + (messages.findLast((m) => m.role === "student")?.text ?? ""), spread ? 8 : 6, spread);
    const next: Msg[] = [...messages, { role: "student", text: q }];
    setMessages(next);
    setInput("");
    setFollowUps([]);
    setError(null);
    setThinking(true);
    try {
      const res = await fetch("/api/room/ask", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chunks, messages: next.map(({ role, text }) => ({ role, text })) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.answer) throw new Error(data.error || "Something went wrong. Please try again.");
      setMessages((m) => [...m, { role: "tutor", text: data.answer, chunks, cites: data.cites, found: data.found }]);
      setFollowUps(data.followUps ?? []);
    } catch (e) {
      setError(e instanceof Error && e.message !== "Failed to fetch" ? e.message : "No internet connection.");
    } finally {
      setThinking(false);
    }
  }

  const pageCount = sources.reduce((n, s) => n + s.pages.length, 0);

  return (
    <main className="mx-auto max-w-7xl px-5 pb-10 pt-6 md:px-8">
      <header className="flex items-center justify-between gap-3">
        <Logo onClick={onHome} />
        <button className="btn btn-ghost px-3 py-1.5 text-sm" onClick={onHome}>
          ← Home
        </button>
      </header>

      <div className="mt-8 border-b border-ink/20 pb-5">
        <p className="kicker">Study Room · your books, your tutor</p>
        <h1 className="serif mt-1 text-[2.6rem] leading-[1] md:text-6xl">Study from your own material.</h1>
        <p className="mt-3 max-w-2xl text-ink/70">
          Add your PDFs or photos of your notebook. The tutor teaches and answers <b>only</b> from them, and every answer shows the page it came from.
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        {/* Sources */}
        <aside>
          <div className="flex items-baseline justify-between">
            <p className="kicker">Your sources</p>
            <p className="font-mono text-xs text-ink/50">
              {sources.length}/{MAX_SOURCES} · {pageCount} pages
            </p>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button className="btn btn-primary justify-center px-3 text-sm" disabled={!!busy} onClick={() => pdfRef.current?.click()}>
              + Add a PDF
            </button>
            <button className="btn btn-ghost justify-center px-3 text-sm" disabled={!!busy} onClick={() => photoRef.current?.click()}>
              + Add photos
            </button>
          </div>
          <input
            ref={pdfRef}
            type="file"
            accept="application/pdf"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) addPdf(f);
            }}
          />
          <input
            ref={photoRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              const fs = [...(e.target.files ?? [])];
              e.target.value = "";
              if (fs.length) addPhotos(fs);
            }}
          />
          {busy && <p className="kicker mt-3 animate-pulse !text-forest">{busy}</p>}
          {notice && <p className="mt-3 border-l-[3px] border-signal bg-[#fffdf8] px-3 py-2 text-sm">{notice}</p>}

          {sources.length === 0 && !busy ? (
            <div className="mt-4 border border-dashed border-ink/30 px-4 py-6 text-sm text-ink/60">
              Nothing here yet. Add a chapter PDF, class notes, or photos of your notebook pages (up to 10 at a time).
            </div>
          ) : (
            <ul className="mt-4 border-t border-ink/15">
              {sources.map((s) => (
                <li key={s.id} className="border-b border-ink/12">
                  <div className="flex items-center gap-3 py-2.5">
                    <span className="font-mono text-[11px] text-forest">{s.kind === "pdf" ? "PDF" : "IMG"}</span>
                    <button className="min-w-0 flex-1 truncate text-left hover:text-forest" onClick={() => setOpen(open === s.id ? null : s.id)}>
                      {s.name}
                    </button>
                    <span className="font-mono text-xs text-ink/45">{s.pages.length}p</span>
                    <button className="px-1 text-lg leading-none text-ink/40 hover:text-signal" aria-label={`Remove ${s.name}`} onClick={() => remove(s.id)}>
                      ×
                    </button>
                  </div>
                  {open === s.id && (
                    <p className="mb-3 max-h-40 overflow-y-auto whitespace-pre-line bg-[#fffdf8] px-3 py-2 text-xs leading-relaxed text-ink/65">
                      {s.pages.find((p) => p.text.length > 20)?.text.slice(0, 900) || "No text found."}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-xs leading-relaxed text-ink/50">
            Your files stay in this browser. Only the few pages needed for each answer are sent to the AI (Google Gemini). Scanned PDFs have no text: add photos of them instead.
          </p>
        </aside>

        {/* Tutor */}
        <section className="sheet flex min-h-[520px] flex-col lg:h-[calc(100dvh-14rem)] lg:min-h-[560px]">
          <div className="flex items-center justify-between bg-forest px-5 py-3 text-paper">
            <p className="serif text-2xl leading-none">Ask your material</p>
            <p className="kicker !text-lamp">Answers only from your sources</p>
          </div>
          <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5" aria-live="polite">
            {messages.length === 0 && (
              <div>
                <p className="text-ink/70">
                  {sources.length
                    ? "Ask anything about your material, or start with one of these:"
                    : "Add a source on the left, then ask anything about it. Or try one of these once it is added:"}
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {ACTIONS.map(([label, q, spread]) => (
                    <button
                      key={label}
                      disabled={!sources.length || thinking}
                      onClick={() => ask(q, spread)}
                      className="border border-ink/20 bg-paper/40 px-3 py-3 text-left hover:border-ink disabled:opacity-40"
                    >
                      <span className="block font-semibold">{label}</span>
                      <span className="block text-sm text-ink/60">{q}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m, i) => (m.role === "student" ? <p key={i} className="ml-10 bg-forest/10 px-3 py-2">{m.text}</p> : <Answer key={i} m={m} />))}
            {thinking && <p className="kicker animate-pulse">Reading your pages…</p>}
            {error && <p className="text-sm text-signal">{error}</p>}
            {followUps.length > 0 && !thinking && (
              <div className="flex flex-wrap gap-2">
                {followUps.map((f) => (
                  <button key={f} onClick={() => ask(f)} className="border border-ink/20 px-2.5 py-1 text-left text-sm text-ink/80 hover:border-ink">
                    {f}
                  </button>
                ))}
              </div>
            )}
          </div>
          {messages.length > 0 && (
            <div className="flex gap-2 overflow-x-auto border-t border-ink/10 px-3 pt-2">
              {ACTIONS.map(([label, q, spread]) => (
                <button key={label} disabled={thinking} onClick={() => ask(q, spread)} className="shrink-0 border border-ink/15 px-2 py-0.5 text-xs text-ink/70 hover:border-ink">
                  {label}
                </button>
              ))}
            </div>
          )}
          <form
            className="flex gap-2 p-3"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              placeholder={sources.length ? "Ask about your material…" : "Add a source first"}
              className="min-w-0 flex-1 border border-ink/25 bg-paper/50 px-3 py-2.5 text-[16px] outline-none focus:border-forest"
            />
            <button className="btn btn-lamp px-4" disabled={thinking || !input.trim() || !sources.length}>
              Ask
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}

function Answer({ m }: { m: Msg }) {
  const [show, setShow] = useState<number | null>(null);
  const chunk = (n: number) => m.chunks?.find((c) => c.ref === n);
  const parts = m.text.split(/(\[\d+(?:,\s*\d+)*\])/g);
  return (
    <div className={`mr-4 border-l-[3px] pl-3 ${m.found === false ? "border-signal" : "border-lamp"}`}>
      {m.found === false && <p className="kicker !text-signal">Not in your material</p>}
      <p className="whitespace-pre-line leading-relaxed">
        {parts.map((p, i) => {
          const nums = p.match(/^\[(.+)\]$/)?.[1].split(/,\s*/).map(Number);
          if (!nums) return <span key={i}>{p}</span>;
          return nums.map((n) =>
            chunk(n) ? (
              <button
                key={`${i}-${n}`}
                onClick={() => setShow(show === n ? null : n)}
                className={`mx-0.5 inline-block -translate-y-0.5 px-1 font-mono text-[11px] leading-4 ${show === n ? "bg-forest text-paper" : "bg-lamp/40 text-ink hover:bg-lamp"}`}
                title={`${chunk(n)!.name}, page ${chunk(n)!.page}`}
              >
                {n}
              </button>
            ) : null,
          );
        })}
      </p>
      {!!m.cites?.length && (
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink/55">
          <span>From:</span>
          {m.cites.map((n) => {
            const c = chunk(n);
            return c ? (
              <button key={n} onClick={() => setShow(show === n ? null : n)} className="underline decoration-lamp decoration-2 underline-offset-2 hover:text-ink">
                [{n}] {c.name}, p.{c.page}
              </button>
            ) : null;
          })}
        </div>
      )}
      {show !== null && chunk(show) && (
        <blockquote className="fly-in mt-2 max-h-48 overflow-y-auto whitespace-pre-line bg-[#fffdf8] px-3 py-2 text-sm leading-relaxed text-ink/70">
          <span className="kicker block !text-forest">
            {chunk(show)!.name} · page {chunk(show)!.page}
          </span>
          {chunk(show)!.text}
        </blockquote>
      )}
    </div>
  );
}
