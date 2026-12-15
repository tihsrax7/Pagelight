"use client";

import { useEffect, useState } from "react";
import Stage from "./Stage";

const STEPS = ["Reading the printed labels…", "Following the leader lines…", "Finding every part…", "Working out the flow…"];

export default function Scan({
  imageSrc,
  aspect,
  error,
  onRetry,
  onCancel,
}: {
  imageSrc: string;
  aspect: number;
  error?: string;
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
        ) : null}
      </div>
      {error ? (
        <div className="mx-auto mt-8 max-w-md">
          <p className="kicker text-signal">Couldn&apos;t read it</p>
          <p className="mt-2 text-lg font-bold leading-snug">{error}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {onRetry && imageSrc && (
              <button className="btn btn-lamp" onClick={onRetry}>
                Try again
              </button>
            )}
            <button className="btn btn-ghost" onClick={onCancel}>
              Choose another photo
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-6 text-center font-semibold text-forest" aria-live="polite">
          {step < 14 ? STEPS[step % STEPS.length] : "Lots of labels here. Big diagrams can take up to a minute…"}
        </p>
      )}
    </div>
  );
}
