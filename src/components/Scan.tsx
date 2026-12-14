"use client";

import { useEffect, useState } from "react";
import Logo from "./Logo";
import Stage from "./Stage";

const STEPS = ["Reading the printed labels…", "Following the leader lines…", "Finding every part…", "Working out the flow…"];

export default function Scan({
  imageSrc,
  aspect,
  error,
  onRetry,
  onHome,
}: {
  imageSrc: string;
  aspect: number;
  error?: string;
  onRetry?: () => void;
  onHome: () => void;
}) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (error) return;
    const t = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 1300);
    return () => clearInterval(t);
  }, [error]);

  return (
    <main className="mx-auto max-w-3xl px-5 pb-16 pt-5">
      <Logo onClick={onHome} />
      <div className="mt-8">
        {imageSrc ? (
          <Stage src={imageSrc} aspect={aspect}>
            {!error && <div className="scanline" />}
            {!error && <div className="absolute inset-0 bg-lime/10" />}
          </Stage>
        ) : null}
      </div>
      {error ? (
        <div className="mx-auto mt-8 max-w-md border-2 border-ink bg-white p-5 shadow-[4px_4px_0_#121212]">
          <p className="font-mono text-xs uppercase tracking-widest text-signal">Couldn&apos;t read it</p>
          <p className="mt-2 text-lg font-bold leading-snug">{error}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {onRetry && imageSrc && (
              <button className="btn bg-lime" onClick={onRetry}>
                Try again
              </button>
            )}
            <button className="btn bg-white" onClick={onHome}>
              Back to start
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-8 text-center font-mono text-sm uppercase tracking-widest" aria-live="polite">
          {STEPS[step]}
        </p>
      )}
    </main>
  );
}
