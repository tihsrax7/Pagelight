"use client";

import { useRef, useState } from "react";
import TopicView from "./TopicView";
import TestView from "./TestView";
import DiagramView, { type Tab } from "./DiagramView";
import Scan from "./Scan";
import DoubtDesk from "./DoubtDesk";
import FlashCards from "./FlashCards";
import { track } from "@/lib/progress";
import { PATH } from "./StudyPath";
import { SAMPLES } from "@/lib/samples";
import type { LoadedDiagram } from "@/lib/types";

export type StudyState = {
  name: "study";
  topic?: string;
  subject?: string;
  step: number;
  level: Tab;
  loaded?: LoadedDiagram;
  scan?: { imageSrc: string; aspect: number; error?: string; drawing?: boolean };
};

export default function Workspace({
  s,
  go,
  onPhoto,
  onSample,
  onRetry,
  onChangeTopic,
  onDraw,
}: {
  s: StudyState;
  go: (patch: Partial<StudyState>) => void;
  onPhoto: (f: File) => void;
  onSample: (id: string) => void;
  onRetry?: () => void;
  onChangeTopic: () => void;
  onDraw: (topic: string) => void;
}) {
  const [visited, setVisited] = useState<Set<number>>(() => new Set([s.step]));
  const [chatOpen, setChatOpen] = useState(false);
  const [seed, setSeed] = useState<{ text: string; id: number; send?: boolean }>();
  const counter = useRef(0);
  if (!visited.has(s.step)) setVisited(new Set(visited).add(s.step));

  const topic = s.topic ?? s.loaded?.diagram.title;
  const ask = (text?: string, send = false) => {
    if (text) setSeed({ text, id: ++counter.current, send });
    setChatOpen(true);
  };
  const toStep = (n: number) => {
    if (n === 1) return onChangeTopic();
    if (n === 6) setChatOpen(true);
    go({ step: n, level: n === 3 ? "learn" : n === 4 ? (s.level === "lie" ? "lie" : "test") : s.level });
  };

  const diagramStep = s.step === 3 || s.step === 4;

  return (
    <div className="mx-auto grid max-w-[1500px] gap-4 px-3 pb-24 pt-4 md:px-4 lg:grid-cols-[240px_minmax(0,1fr)] xl:h-[calc(100dvh-57px)] xl:grid-cols-[240px_minmax(0,1fr)_360px] xl:pb-4">
      {/* Steps */}
      <aside className="panel hidden flex-col p-3 lg:flex xl:overflow-y-auto">
        <p className="px-2 pt-1 text-xs font-semibold text-ink/50">STUDYING</p>
        <p className="serif px-2 text-2xl leading-tight">{topic ?? "New diagram"}</p>
        <button onClick={onChangeTopic} className="mx-2 mt-1 self-start text-sm text-forest underline underline-offset-2">
          Change topic
        </button>
        <p className="mt-5 px-2 text-xs font-semibold text-ink/50">YOUR STEPS</p>
        <ol className="mt-1">
          {PATH.map(([t, d], i) => {
            const n = i + 1;
            const now = s.step === n;
            return (
              <li key={t}>
                <button
                  onClick={() => toStep(n)}
                  aria-current={now ? "step" : undefined}
                  className={`flex w-full gap-3 rounded-xl px-2 py-2.5 text-left transition ${now ? "grad text-white" : "hover:bg-paper"}`}
                >
                  <span
                    className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
                      now ? "bg-white text-[#2a4dff]" : visited.has(n) ? "bg-forest/15 text-forest" : "border border-line text-ink/50"
                    }`}
                  >
                    {visited.has(n) && !now ? "✓" : n}
                  </span>
                  <span>
                    <span className="block text-[15px] font-semibold leading-tight">{t}</span>
                    <span className={`block text-xs ${now ? "text-white/75" : "text-ink/50"}`}>{d}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="mt-5 px-2 text-xs font-semibold text-ink/50">MORE</p>
        <button
          onClick={() => topic && toStep(7)}
          disabled={!topic}
          className={`mt-1 flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition disabled:opacity-40 ${s.step === 7 ? "grad text-white" : "hover:bg-paper"}`}
        >
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-line text-xs">❖</span>
          <span>
            <span className="block text-[15px] font-semibold leading-tight">Flash cards</span>
            <span className={`block text-xs ${s.step === 7 ? "text-white/75" : "text-ink/50"}`}>Quick cards to help you remember.</span>
          </span>
        </button>
      </aside>

      {/* Main */}
      <section className="min-w-0 xl:overflow-y-auto xl:rounded-[18px]">
        {/* Steps on phones and tablets */}
        <ol className="-mx-3 mb-3 flex gap-2 overflow-x-auto px-3 pb-1 lg:hidden">
          {PATH.map(([t], i) => (
            <li key={t} className="shrink-0">
              <button className="chip" aria-pressed={s.step === i + 1} onClick={() => toStep(i + 1)}>
                <b>{i + 1}</b> {t}
              </button>
            </li>
          ))}
          {topic && (
            <li className="shrink-0">
              <button className="chip" aria-pressed={s.step === 7} onClick={() => toStep(7)}>
                ❖ Flash cards
              </button>
            </li>
          )}
        </ol>

        <div className="panel p-5 md:p-8">
          <p className="text-xs font-semibold text-forest">
            {s.step === 7 ? "MORE · FLASH CARDS" : `STEP ${s.step} OF 6 · ${PATH[s.step - 1][0].toUpperCase()}`}
          </p>
          <div className="mt-4">
            {(s.step === 2 || s.step === 5) && !topic && <NeedTopic onChangeTopic={onChangeTopic} />}

            {topic && (visited.has(2) || s.step === 2) && (
              <div hidden={s.step !== 2}>
                <TopicView key={topic} topic={topic} subject={s.subject} onNext={() => toStep(3)} />
              </div>
            )}

            {diagramStep && s.scan && (
              <Scan imageSrc={s.scan.imageSrc} aspect={s.scan.aspect} error={s.scan.error} drawing={s.scan.drawing} onRetry={onRetry} onCancel={() => go({ scan: undefined })} />
            )}
            {diagramStep && !s.scan && !s.loaded && <SnapPanel topic={topic} step={s.step} onPhoto={onPhoto} onSample={onSample} onDraw={onDraw} />}
            {s.loaded && (
              <div hidden={!diagramStep || !!s.scan}>
                <DiagramView
                  key={s.loaded.imageSrc.slice(-40)}
                  loaded={s.loaded}
                  tab={s.level}
                  onTab={(t) => go({ level: t, step: t === "learn" ? 3 : 4 })}
                  onNewDiagram={() => go({ loaded: undefined, scan: undefined, step: 3, level: "learn" })}
                  onNext={() => toStep(5)}
                  onTestScore={(sc, total) => track.diagram(topic ?? s.loaded!.diagram.title, s.loaded!.diagram.title, sc, total)}
                />
              </div>
            )}

            {topic && (visited.has(5) || s.step === 5) && (
              <div hidden={s.step !== 5}>
                <TestView key={topic} topic={topic} subject={s.subject} onNext={() => toStep(6)} onAsk={(q) => ask(q)} />
              </div>
            )}

            {s.step === 7 && topic && <FlashCards key={topic} topic={topic} subject={s.subject} />}

            {s.step === 6 && (
              <div>
                <h1 className="serif text-4xl">Clear your doubts</h1>
                <p className="mt-2 max-w-xl text-ink/70">
                  Ask the Doubt Desk anything that still feels unclear about {topic ?? "your topic"}. It answers in simple words.
                </p>
                <div className="mt-5 flex flex-col items-start gap-2">
                  {[
                    `Explain ${topic ?? "this topic"} in 5 simple lines`,
                    `What do students usually get wrong in ${topic ?? "this topic"}?`,
                    `Give me one exam question on ${topic ?? "this topic"} with the answer`,
                  ].map((q) => (
                    <button key={q} className="chip text-left" onClick={() => ask(q, true)}>
                      {q} →
                    </button>
                  ))}
                </div>
                <button className="btn btn-primary mt-6 xl:hidden" onClick={() => ask()}>
                  Open the Doubt Desk
                </button>
                <p className="mt-4 hidden text-sm text-ink/55 xl:block">The Doubt Desk is open on the right.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Doubt Desk: always on the right on wide screens */}
      <DoubtDesk docked context={topic} open={chatOpen} onOpenChange={setChatOpen} seed={seed} />
    </div>
  );
}

function NeedTopic({ onChangeTopic }: { onChangeTopic: () => void }) {
  return (
    <div className="py-6">
      <p className="text-lg">Pick a topic first, so Pagelight knows what to teach and test.</p>
      <button className="btn btn-primary mt-4" onClick={onChangeTopic}>
        Pick a topic
      </button>
    </div>
  );
}

function SnapPanel({
  topic,
  step,
  onPhoto,
  onSample,
  onDraw,
}: {
  topic?: string;
  step: number;
  onPhoto: (f: File) => void;
  onSample: (id: string) => void;
  onDraw: (topic: string) => void;
}) {
  const cam = useRef<HTMLInputElement>(null);
  const up = useRef<HTMLInputElement>(null);
  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) onPhoto(f);
  };
  return (
    <div>
      {topic && (
        <div className="cmdbar mb-8 rounded-2xl p-5">
          <p className="kicker">No diagram with you?</p>
          <h2 className="serif mt-1 text-3xl leading-tight">Let Pagelight find {topic} for you</h2>
          <p className="mt-2 max-w-xl text-ink-2">
            Pagelight searches the web (Wikipedia and Wikimedia Commons) for a real labelled diagram that is free to use, and shows who made it. Then tap any part to learn it and test yourself.
          </p>
          <button className="btn btn-primary mt-4" onClick={() => onDraw(topic)}>
            ✦ Get the diagram
          </button>
        </div>
      )}
      <h1 className="serif text-4xl leading-tight">{topic ? `Or snap the diagram from your book` : "Snap a diagram"}</h1>
      <p className="mt-2 max-w-xl text-ink/70">
        {step === 4 ? "To test yourself on a diagram, add it first. " : ""}
        Take a photo of a labelled diagram from your book. Pagelight finds every part, then you learn it and test yourself.
      </p>
      <button
        onClick={() => up.current?.click()}
        className="mt-6 flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line bg-paper/60 px-6 py-10 text-center transition hover:border-forest hover:bg-soft"
      >
        <span className="text-4xl">📷</span>
        <span className="mt-2 text-lg font-semibold">Upload a photo of the diagram</span>
        <span className="text-sm text-ink/55">JPG or PNG. Lay the book flat in good light.</span>
      </button>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="btn btn-primary" onClick={() => cam.current?.click()}>
          Use camera
        </button>
        <button className="btn btn-ghost" onClick={() => up.current?.click()}>
          Choose a file
        </button>
      </div>
      <input ref={cam} type="file" accept="image/*" capture="environment" hidden onChange={pick} />
      <input ref={up} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={pick} />

      <p className="mt-8 text-sm font-semibold text-ink/60">No book nearby? Try an example</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {SAMPLES.map((x) => (
          <button key={x.id} className="chip" onClick={() => onSample(x.id)}>
            {x.label} →
          </button>
        ))}
      </div>
    </div>
  );
}
