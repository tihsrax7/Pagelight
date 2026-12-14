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
};

export type LoadedDiagram = {
  diagram: Diagram;
  imageSrc: string;
  /** width / height of the image */
  aspect: number;
  sampleId?: string;
};
