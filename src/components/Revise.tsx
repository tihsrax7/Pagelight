"use client";

import { useEffect, useState } from "react";
import FlashCards from "./FlashCards";
import { best, dueForRevision, getProgress, streak, type Progress } from "@/lib/progress";

export type ReviseTab = "today" | "progress" | "cards";

export default function Revise({
  tab,
  onTab,
  onOpen,
}: {
  tab: ReviseTab;
  onTab: (t: ReviseTab) => void;
  onOpen: (topic: string, subject: string | undefined, step: number) => void;
}) {
  const [p, setP] = useState<Progress>({ topics: {}, days: [] });
  const [ready, setReady] = useState(false);
  const [cardTopic, setCardTopic] = useState<{ title: string; subject?: string } | null>(null);
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const pr = getProgress();
    setP(pr);
    setReady(true);
    if (tab === "cards" && !cardTopic) {
      const first = dueForRevision(pr)[0]?.t ?? Object.values(pr.topics).sort((a, b) => b.lastAt - a.lastAt)[0];
      if (first) setCardTopic(first);
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [tab, cardTopic]);

  const topics = Object.values(p.topics).sort((a, b) => b.lastAt - a.lastAt);
  const due = dueForRevision(p);
  const tests = topics.flatMap((t) => t.tests);
  const avg = tests.length ? Math.round((tests.reduce((s, x) => s + x.score / x.total, 0) / tests.length) * 100) : null;

  return (
    <main className="mx-auto max-w-5xl px-4 pb-24 pt-6 md:px-6">
      <h1 className="serif text-[2.4rem] leading-tight md:text-5xl">Revise and see progress</h1>
      <p className="mt-1 text-ink/65">Everything here is saved on this device. No sign-up needed.</p>

      <div className="mt-5 flex flex-wrap gap-2" role="tablist">
        {(
          [
            ["today", "Revise today"],
            ["cards", "Flash cards"],
            ["progress", "My progress"],
          ] as [ReviseTab, string][]
        ).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className="chip !px-4 !py-2 font-semibold" onClick={() => onTab(id)}>
            {label}
          </button>
        ))}
      </div>

      {ready && topics.length === 0 && (
        <div className="panel mt-6 p-6">
          <p className="serif text-2xl">Nothing to show yet</p>
          <p className="mt-1 text-ink/65">Study a topic first. Your notes, tests and flash cards will be tracked here, and Pagelight will tell you what to revise.</p>
          <button className="btn btn-primary mt-4" onClick={() => onOpen("Photosynthesis", "Biology", 2)}>
            Start with Photosynthesis
          </button>
        </div>
      )}

      {tab === "today" && topics.length > 0 && (
        <section className="mt-6">
          <p className="text-ink/65">A little revision every day works better than one long night. Start with these:</p>
          {due.length === 0 ? (
            <div className="panel mt-4 p-6">
              <p className="serif text-2xl">All caught up 🎉</p>
              <p className="mt-1 text-ink/65">Nothing is due. Try flash cards on a topic, or learn something new.</p>
            </div>
          ) : (
            <ul className="mt-4 grid gap-3">
              {due.slice(0, 8).map(({ t, reason }) => (
                <li key={t.title} className="panel flex flex-wrap items-center gap-3 p-4">
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-bold">{t.title}</span>
                    <span className="block text-sm text-signal">{reason}</span>
                  </span>
                  <button className="btn btn-primary !py-2 text-sm" onClick={() => { setCardTopic(t); onTab("cards"); }}>
                    Flash cards
                  </button>
                  <button className="btn btn-ghost !py-2 text-sm" onClick={() => onOpen(t.title, t.subject, 2)}>
                    Read notes
                  </button>
                  <button className="btn btn-ghost !py-2 text-sm" onClick={() => onOpen(t.title, t.subject, 5)}>
                    Retake test
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {tab === "cards" && topics.length > 0 && (
        <section className="mt-6 grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
          <div className="panel p-3">
            <p className="px-2 pt-1 text-xs font-semibold text-ink/50">PICK A TOPIC</p>
            <ul className="mt-1">
              {topics.map((t) => (
                <li key={t.title}>
                  <button
                    onClick={() => setCardTopic(t)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left ${cardTopic?.title === t.title ? "grad" : "hover:bg-soft"}`}
                  >
                    <span className="truncate">{t.title}</span>
                    {t.cardsTotal ? <span className="text-xs opacity-70">{t.cardsKnown}/{t.cardsTotal}</span> : null}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="panel p-5 md:p-7">
            {cardTopic ? (
              <FlashCards key={cardTopic.title} topic={cardTopic.title} subject={cardTopic.subject} />
            ) : (
              <p className="py-10 text-center text-ink/60">Pick a topic on the left to start your flash cards.</p>
            )}
          </div>
        </section>
      )}

      {tab === "progress" && topics.length > 0 && (
        <section className="mt-6">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat color="#ff5d73" value={`${streak(p)} 🔥`} label="days in a row" />
            <Stat color="#2a4dff" value={String(topics.length)} label="topics studied" />
            <Stat color="#7a2cff" value={String(tests.length)} label="tests taken" />
            <Stat color="#00a8d6" value={avg === null ? "–" : `${avg}%`} label="average test marks" />
          </div>

          <div className="panel mt-4 p-5">
            <p className="font-semibold">Last 4 weeks</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {Array.from({ length: 28 }, (_, i) => {
                const d = new Date();
                d.setDate(d.getDate() - (27 - i));
                const on = p.days.includes(d.toLocaleDateString("en-CA"));
                return <span key={i} title={d.toDateString()} className={`h-6 w-6 rounded-md ${on ? "grad" : "bg-soft"}`} />;
              })}
            </div>
            <p className="mt-2 text-sm text-ink/55">Each square is a day. Coloured means you studied.</p>
          </div>

          <div className="panel mt-4 overflow-x-auto p-2">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="text-xs text-ink/50">
                <tr>
                  <th className="px-3 py-2 font-semibold">TOPIC</th>
                  <th className="px-3 py-2 font-semibold">NOTES</th>
                  <th className="px-3 py-2 font-semibold">DIAGRAM</th>
                  <th className="px-3 py-2 font-semibold">BEST TEST</th>
                  <th className="px-3 py-2 font-semibold">CARDS</th>
                </tr>
              </thead>
              <tbody>
                {topics.map((t) => {
                  const b = best(t);
                  return (
                    <tr key={t.title} className="border-t border-line">
                      <td className="px-3 py-2.5">
                        <button className="font-semibold hover:text-forest hover:underline" onClick={() => onOpen(t.title, t.subject, 2)}>
                          {t.title}
                        </button>
                      </td>
                      <td className="px-3 py-2.5">{t.notes ? "✓ Read" : "–"}</td>
                      <td className="px-3 py-2.5">{t.diagram ? `${t.diagram.score}/${t.diagram.total} labels` : "–"}</td>
                      <td className="px-3 py-2.5">
                        {b === null ? (
                          "–"
                        ) : (
                          <span className="flex items-center gap-2">
                            <span className="h-2 w-20 overflow-hidden rounded-full bg-soft">
                              <span className="block h-2 rounded-full" style={{ width: `${b * 100}%`, background: b < 0.6 ? "#ff5d73" : "linear-gradient(90deg,#2a4dff,#7a2cff)" }} />
                            </span>
                            {Math.round(b * 100)}%
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5">{t.cardsTotal ? `${t.cardsKnown}/${t.cardsTotal} known` : "–"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}

function Stat({ color, value, label }: { color: string; value: string; label: string }) {
  return (
    <div className="panel relative overflow-hidden p-4" style={{ backgroundImage: `linear-gradient(160deg, ${color}22, transparent 65%)` }}>
      <p className="text-3xl font-extrabold" style={{ color }}>
        {value}
      </p>
      <p className="text-sm text-ink/60">{label}</p>
    </div>
  );
}
