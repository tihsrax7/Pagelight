"use client";

import { useRef } from "react";
import Logo from "./Logo";
import { SAMPLES } from "@/lib/samples";

export default function Home({ onPhoto, onSample }: { onPhoto: (f: File) => void; onSample: (id: string) => void }) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) onPhoto(f);
  };

  return (
    <main className="mx-auto flex max-w-5xl flex-col px-5 pb-16 pt-5">
      <header className="flex items-center justify-between">
        <Logo />
        <span className="hidden font-mono text-[11px] uppercase tracking-widest text-ink/60 sm:inline">Learn · Test · Catch the Lie</span>
      </header>

      <section className="mt-10 grid items-center gap-10 md:mt-16 md:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-ink/70">For any textbook diagram</p>
          <h1 className="mt-3 text-[2.6rem] font-extrabold leading-[0.98] tracking-tight md:text-6xl">
            Snap a diagram.
            <br />
            Watch it come <span className="marker">alive.</span>
          </h1>
          <p className="mt-5 max-w-md text-lg leading-snug text-ink/80">
            Tap any part to learn it. Drag the labels back to test yourself. Then catch the AI tutor that is lying to you.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <button className="btn bg-lime text-lg" onClick={() => cameraRef.current?.click()}>
              <CameraIcon /> Snap a diagram
            </button>
            <button className="btn bg-white" onClick={() => uploadRef.current?.click()}>
              Upload a photo
            </button>
          </div>
          <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={onPick} />
          <input ref={uploadRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onPick} />
          <p className="mt-4 max-w-md text-sm text-ink/60">
            Works best with a flat, well-lit photo of a labelled diagram.
          </p>
        </div>

        <div>
          <p className="mb-3 font-mono text-xs uppercase tracking-widest text-ink/70">No book nearby? Try one</p>
          <div className="grid grid-cols-3 gap-3">
            {SAMPLES.map((s, i) => (
              <button
                key={s.id}
                onClick={() => onSample(s.id)}
                className="group border-2 border-ink bg-white text-left transition hover:-translate-y-1"
                style={{ transform: `rotate(${[-2, 1.5, -1][i]}deg)` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.src} alt={s.label} className="aspect-square w-full border-b-2 border-ink object-cover" />
                <span className="block px-2 py-1.5 text-sm font-bold leading-tight">{s.label}</span>
                <span className="block px-2 pb-2 font-mono text-[10px] uppercase text-ink/60">{s.diagram.subject}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-16 grid gap-0 border-2 border-ink bg-white md:grid-cols-3">
        {[
          ["01", "Learn it", "Glowing dots on every part. Tap one to hear what it does. Process diagrams play their flow."],
          ["02", "Test it", "The labels fly off. Drag each one back to its blank. Get a score."],
          ["03", "Catch the Lie", "Two AI tutors explain your diagram. One is lying. Prove who is right by tapping the part."],
        ].map(([n, t, d], i) => (
          <div key={n} className={`p-5 ${i < 2 ? "border-b-2 border-ink md:border-b-0 md:border-r-2" : ""}`}>
            <span className="font-mono text-sm text-signal">{n}</span>
            <h3 className="mt-1 text-xl font-extrabold">{t}</h3>
            <p className="mt-1 text-ink/75">{d}</p>
          </div>
        ))}
      </section>

      <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink/70">
        <span className="flex items-center gap-2">
          <i className="inline-block h-3 w-3 rounded-full border-2 border-ink bg-lime" /> Label printed on your page
        </span>
        <span className="flex items-center gap-2">
          <i className="inline-block h-3 w-3 rounded-full border-2 border-dashed border-ink bg-white" /> AI guess, check your book
        </span>
      </p>
    </main>
  );
}

function CameraIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
      <path d="M3 8h4l2-3h6l2 3h4v12H3z" />
      <circle cx="12" cy="13.5" r="3.8" />
    </svg>
  );
}
