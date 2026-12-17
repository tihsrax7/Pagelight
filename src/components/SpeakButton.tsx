"use client";

import { useEffect, useRef, useState } from "react";

/** Reads text aloud. Press again to stop. Only one thing speaks at a time. */
export default function SpeakButton({ text, label = "Read aloud", className = "" }: { text: string; label?: string; className?: string }) {
  const [on, setOn] = useState(false);
  const mine = useRef<SpeechSynthesisUtterance | null>(null);

  // Stop speaking when the text changes or the button goes away.
  useEffect(() => {
    return () => {
      if (mine.current && typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
      mine.current = null;
    };
  }, [text]);

  function toggle() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    if (on) {
      mine.current = null;
      synth.cancel();
      setOn(false);
      return;
    }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-IN";
    u.rate = 0.95;
    const done = () => {
      if (mine.current === u) mine.current = null;
      setOn(false);
    };
    u.onend = done;
    u.onerror = done;
    mine.current = u;
    setOn(true);
    synth.speak(u);
  }

  return (
    <button
      className={`btn btn-ghost shrink-0 px-2.5 py-1.5 ${on ? "!border-violet text-violet" : ""} ${className}`}
      onClick={toggle}
      aria-label={on ? "Stop reading" : label}
      aria-pressed={on}
      title={on ? "Stop" : label}
    >
      {on ? <StopIcon /> : <SpeakerIcon />}
    </button>
  );
}

function SpeakerIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
      <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
      <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />
    </svg>
  );
}
