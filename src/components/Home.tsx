"use client";

import { useRef } from "react";
import Logo from "./Logo";
import { at } from "./Stage";
import { SAMPLES } from "@/lib/samples";

export default function Home({ onPhoto, onSample }: { onPhoto: (f: File) => void; onSample: (id: string) => void }) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const hero = SAMPLES[0];

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) onPhoto(f);
  };

  return (
    <main className="mx-auto flex max-w-6xl flex-col px-5 pb-20 pt-6 md:px-8">
      <header className="flex items-center justify-between">
        <Logo />
        <span className="kicker hidden sm:inline">Ryze Hacks 2026 · AI in Education</span>
      </header>

      <section className="mt-10 grid items-center gap-12 md:mt-14 md:grid-cols-[1.05fr_1fr]">
        <div>
          <p className="kicker">For every labelled diagram in your textbook</p>
          <h1 className="serif mt-4 text-[3.3rem] leading-[0.95] md:text-[5.2rem]">
            Put a light
            <br />
            on the <em className="marker not-italic md:italic">page.</em>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-ink/75">
            Snap a diagram from your book. Every part lights up so you can learn it, the labels come off so you can test
            yourself, and then two AI tutors explain it, one of them lying.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button className="btn btn-primary text-[1.05rem]" onClick={() => cameraRef.current?.click()}>
              <CameraIcon /> Snap a diagram
            </button>
            <button className="btn btn-ghost" onClick={() => uploadRef.current?.click()}>
              Upload a photo
            </button>
          </div>
          <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={onPick} />
          <input ref={uploadRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onPick} />
          <p className="mt-4 text-sm text-ink/55">Best with a flat, bright photo where the labels are readable.</p>
        </div>

        <button onClick={() => onSample(hero.id)} className="group relative mx-auto w-full max-w-[400px] text-left" aria-label="Try the heart sample">
          <div className="sheet relative p-3 transition group-hover:-translate-y-1">
            <div className="relative" style={{ aspectRatio: String(hero.aspect) }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={hero.src} alt="Human heart diagram" className="absolute inset-0 h-full w-full" />
              {hero.diagram.parts.slice(0, 13).map((p) => (
                <span key={p.id} className="hotspot pointer-events-none" style={at(p.point)} />
              ))}
            </div>
          </div>
          <div className="absolute -bottom-6 -left-4 max-w-[240px] border-l-[3px] border-forest bg-[#fffdf8] px-4 py-3 shadow-[0_14px_30px_-16px_rgba(29,27,23,0.5)] md:-left-10">
            <p className="kicker !text-forest">Left ventricle</p>
            <p className="mt-1 text-sm leading-snug">Thickest wall in the heart. It pumps oxygen-rich blood to the whole body.</p>
          </div>
          <span className="kicker absolute -top-6 right-0">Tap to try →</span>
        </button>
      </section>

      <section className="mt-24">
        <div className="flex items-end justify-between border-b border-ink/20 pb-3">
          <h2 className="serif text-3xl md:text-4xl">No book nearby? Open one of these.</h2>
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          {SAMPLES.map((s, i) => (
            <button key={s.id} onClick={() => onSample(s.id)} className="group text-left">
              <div className="sheet flex aspect-[4/3] items-center justify-center overflow-hidden p-3 transition group-hover:-translate-y-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.src} alt={s.label} className="max-h-full max-w-full object-contain" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="serif text-2xl">{s.label}</span>
                <span className="kicker">
                  0{i + 1} · {s.diagram.subject}
                </span>
              </div>
              <span className="text-sm text-ink/60">
                {s.diagram.parts.length} parts{s.diagram.isProcess ? " · with flow" : ""}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="mt-24 grid gap-10 border-t border-ink/20 pt-10 md:grid-cols-3">
        {[
          ["01", "Learn it", "Every part glows. Tap one to read or hear what it does. Process diagrams play their flow, step by step."],
          ["02", "Test it", "The labels lift off the page. Put each one back in its blank and get your score."],
          ["03", "Catch the Lie", "Two AI tutors explain your diagram. One is lying. Pick who is right and prove it on the page."],
        ].map(([n, t, d]) => (
          <div key={n}>
            <span className="font-mono text-sm text-forest">{n}</span>
            <h3 className="serif mt-1 text-[2rem] leading-tight">{t}</h3>
            <p className="mt-2 leading-relaxed text-ink/70">{d}</p>
          </div>
        ))}
      </section>

      <footer className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-ink/20 pt-6 text-sm text-ink/60">
        <span className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <span className="flex items-center gap-2">
            <i className="hotspot !static !m-0 !h-3.5 !w-3.5 !animate-none" /> Printed on your page
          </span>
          <span className="flex items-center gap-2">
            <i className="hotspot guessed !static !m-0 !h-3.5 !w-3.5" /> AI guess, check your book
          </span>
        </span>
        <span>Reads diagrams with Google Gemini.</span>
      </footer>
    </main>
  );
}

function CameraIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M3 8h4l2-3h6l2 3h4v12H3z" />
      <circle cx="12" cy="13.5" r="3.8" />
    </svg>
  );
}
