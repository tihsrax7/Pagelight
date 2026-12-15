"use client";

export const PATH = [
  ["Pick a topic", "Type it or choose from the Library."],
  ["Study the topic", "Read short notes and key words."],
  ["Study the diagram", "Snap it. Every part lights up."],
  ["Test the diagram", "Put labels back. Catch the lying tutor."],
  ["Test the topic", "An 8-question test with a score."],
  ["Clear your doubts", "Ask the Doubt Desk anything left."],
] as const;

/** The six-step study path. `current` is 1-based; steps before it show as done. */
export default function StudyPath({
  current,
  onStep,
  compact,
}: {
  current?: number;
  onStep?: (step: number) => void;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <ol className="flex gap-1 overflow-x-auto pb-1" aria-label="Your study path">
        {PATH.map(([t], i) => {
          const n = i + 1;
          const state = current === undefined ? "" : n < current ? "done" : n === current ? "now" : "";
          return (
            <li key={t} className="shrink-0">
              <button
                type="button"
                disabled={!onStep}
                onClick={() => onStep?.(n)}
                aria-current={state === "now" ? "step" : undefined}
                className={`flex items-center gap-1.5 border-b-[3px] px-1.5 pb-1 text-[13px] whitespace-nowrap ${
                  state === "now" ? "border-lamp font-semibold text-ink" : state === "done" ? "border-forest/50 text-forest" : "border-ink/10 text-ink/45"
                } ${onStep ? "hover:text-ink" : ""}`}
              >
                <span className="font-mono text-[11px]">{state === "done" ? "✓" : n}</span>
                {t}
              </button>
            </li>
          );
        })}
      </ol>
    );
  }
  return (
    <ol className="grid border-t border-ink/20 sm:grid-cols-2 lg:grid-cols-3">
      {PATH.map(([t, d], i) => (
        <li key={t} className="border-b border-ink/12 sm:[&:nth-child(odd)]:border-r lg:[&:nth-child(odd)]:border-r-0 lg:[&:not(:nth-child(3n))]:border-r">
          <button type="button" onClick={() => onStep?.(i + 1)} className="group flex h-full w-full gap-3 px-1 py-4 text-left sm:px-4">
            <span className="serif text-4xl leading-none text-lamp [text-shadow:0_1px_0_#a37a14]">{i + 1}</span>
            <span>
              <span className="block font-semibold group-hover:text-forest">{t}</span>
              <span className="block text-sm text-ink/60">{d}</span>
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}
