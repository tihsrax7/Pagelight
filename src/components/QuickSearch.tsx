"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { STREAMS, SUBJECTS } from "@/lib/library";
import { getRecent } from "@/lib/recent";

type Item = { label: string; hint: string; run: () => void };

/** Quick search (Ctrl / ⌘ + K): find a lesson, open a tool, or type any topic. */
export default function QuickSearch({
  open,
  onClose,
  onTopic,
  actions,
}: {
  open: boolean;
  onClose: () => void;
  onTopic: (topic: string, subject?: string) => void;
  actions: { label: string; hint: string; run: () => void }[];
}) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const lessons = useMemo(() => {
    const seen = new Set<string>();
    const out: { title: string; subject: string }[] = [];
    for (const st of STREAMS)
      for (const id of st.subjects)
        for (const l of SUBJECTS[id].lessons) {
          if (seen.has(l)) continue;
          seen.add(l);
          out.push({ title: l, subject: SUBJECTS[id].name });
        }
    return out;
  }, []);

  const items: Item[] = useMemo(() => {
    const t = q.trim().toLowerCase();
    const go = (title: string, subject?: string) => () => {
      onClose();
      onTopic(title, subject);
    };
    const list: Item[] = [];
    if (t.length >= 2) list.push({ label: `Teach me "${q.trim()}"`, hint: "New topic", run: go(q.trim()) });
    const acts = actions.filter((a) => !t || a.label.toLowerCase().includes(t)).map((a) => ({ ...a, run: () => (onClose(), a.run()) }));
    const recent = open ? getRecent().filter((r) => r.kind === "topic" && (!t || r.title.toLowerCase().includes(t))) : [];
    const found = t ? lessons.filter((l) => l.title.toLowerCase().includes(t)).slice(0, 8) : [];
    return [
      ...list,
      ...recent.slice(0, 4).map((r) => ({ label: r.title, hint: "Studied before", run: go(r.title, r.subject) })),
      ...found.map((l) => ({ label: l.title, hint: l.subject, run: go(l.title, l.subject) })),
      ...acts,
    ];
  }, [q, lessons, actions, onClose, onTopic, open]);

  useEffect(() => {
    if (!open) return;
    /* eslint-disable react-hooks/set-state-in-effect */
    setQ("");
    setSel(0);
    /* eslint-enable react-hooks/set-state-in-effect */
    setTimeout(() => inputRef.current?.focus(), 20);
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-black/60 px-3 pt-[12vh] backdrop-blur-sm" onClick={onClose}>
      <div className="panel w-full max-w-xl overflow-hidden !rounded-2xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Quick search">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <SearchIcon />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setSel(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "ArrowDown") setSel((s) => Math.min(s + 1, items.length - 1));
              if (e.key === "ArrowUp") setSel((s) => Math.max(s - 1, 0));
              if (e.key === "Enter") items[sel]?.run();
            }}
            placeholder="Search a lesson, or type any topic…"
            className="h-14 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-ink-3"
          />
          <span className="kbd">Esc</span>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {items.length === 0 && <li className="px-3 py-6 text-center text-ink-2">Type a topic, like Photosynthesis.</li>}
          {items.map((it, i) => (
            <li key={it.label + i}>
              <button
                onMouseEnter={() => setSel(i)}
                onClick={it.run}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left ${sel === i ? "bg-soft" : ""}`}
              >
                <span className="truncate">{it.label}</span>
                <span className="shrink-0 text-xs text-ink-3">{it.hint}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function SearchIcon({ className = "" }: { className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`shrink-0 text-ink-2 ${className}`} aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}
