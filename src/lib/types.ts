/** A point or box uses Gemini's 0 to 1000 scale. Points are [y, x]. Boxes are [ymin, xmin, ymax, xmax]. */
export type Point = [number, number];
export type Box = [number, number, number, number];

export type Part = {
  id: string;
  name: string;
  /** A spot on the structure itself, where the hotspot glows. */
  point: Point;
  /** Where the printed label text sits on the page. Null when the AI guessed the part. */
  labelBox: Box | null;
  labelSource: "printed" | "guessed";
  /** The printed label, when it was wrong and Pagelight replaced it with the real name. */
  printedAs?: string;
  oneLine: string;
  /** 1, 2, 3... for process diagrams. Null when the part is not in the flow. */
  flowOrder: number | null;
  flowCaption: string | null;
};

export type Diagram = {
  title: string;
  subject: string;
  isProcess: boolean;
  parts: Part[];
  /** A short explanation, for diagrams Pagelight drew itself. */
  summary?: string;
  /** True when the picture's title or labels did not match what is drawn. */
  labelsWrong?: boolean;
  /** True when Pagelight drew the diagram for a typed topic. */
  drawn?: boolean;
  /** Where a found picture came from, shown under it. */
  credit?: { title: string; artist: string; license: string; url: string; source: string };
};

export type LoadedDiagram = {
  diagram: Diagram;
  imageSrc: string;
  /** width / height of the image */
  aspect: number;
  sampleId?: string;
  /** Ready-made Catch the Lie rounds (samples only). */
  lie?: LieRound[];
};

export const TRICKS = ["Wrong side", "Wrong order", "Swapped jobs", "Mixed-up rule", "Made-up fact"] as const;
export type Trick = (typeof TRICKS)[number];

/** One round of Catch the Lie. The truth and the lie are both about this diagram. */
export type LieRound = {
  question: string;
  truth: string;
  lie: string;
  trick: Trick;
  /** The part the student must tap to prove the truth. */
  proofPartId: string;
  fix: string;
};
