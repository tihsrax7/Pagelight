"use client";

import { useEffect, useState } from "react";
import Stage from "./Stage";

const DRAW_STEPS = ["Searching the web for a real diagram…", "Looking in Wikipedia and Wikimedia…", "Picking the clearest one…", "Finding every part…"];
const STEPS = ["Reading the printed labels…", "Following the leader lines…", "Finding every part…", "Working out the flow…"];

export default function Scan({
  imageSrc,
  aspect,
  error,
  onRetry,
  onCancel,
  drawing,
}: {
  imageSrc: string;
  aspect: number;
  error?: string;
  drawing?: boolean;
  onRetry?: () => void;
  onCancel: () => void;
}) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (error) return;
    const t = setInterval(() => setStep((s) => s + 1), 1300);
    return () => clearInterval(t);
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl">
      <div>
        {imageSrc ? (
          <Stage src={imageSrc} aspect={aspect}>
            {!error && <div className="scanline" />}
            {!error && <div className="absolute inset-0 bg-lime/10" />}
          </Stage>
        ) : drawing && !error ? (
          <div className="relative mx-auto aspect-[2/1] w-full overflow-hidden rounded-2xl border border-line bg-card">
            <div className="scanline" />
            <div className="absolute inset-0 grid place-items-center text-6xl opacity-30">✦</div>
          </div>
        ) : null}
      </div>
      {error ? (
        <div className="mx-auto mt-8 max-w-md">
          <p className="kicker text-signal">{drawing ? "Couldn't find one" : "Couldn't read it"}</p>
          <p className="mt-2 text-lg font-bold leading-snug">{error}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {onRetry && (imageSrc || drawing) && (
              <button className="btn btn-lamp" onClick={onRetry}>
                Try again
              </button>
            )}
            <button className="btn btn-ghost" onClick={onCancel}>
              {drawing ? "Go back" : "Choose another photo"}
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-6 text-center font-semibold text-forest" aria-live="polite">
          {drawing
            ? step < 14
              ? DRAW_STEPS[step % DRAW_STEPS.length]
              : "Still drawing. This can take up to a minute…"
            : step < 14
              ? STEPS[step % STEPS.length]
              : "Lots of labels here. Big diagrams can take up to a minute…"}
        </p>
      )}
    </div>
  );
}
