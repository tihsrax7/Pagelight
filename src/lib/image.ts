/** Shrinks a photo to at most `max` px on its longest side and returns a JPEG data URL. */
export async function shrinkImage(file: File, max = 1280): Promise<{ dataUrl: string; aspect: number }> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not open that image."));
      el.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale);
    const h = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Your browser could not process the image.");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return { dataUrl: canvas.toDataURL("image/jpeg", 0.85), aspect: w / h };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-IN";
  u.rate = 0.95;
  window.speechSynthesis.speak(u);
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Could not open the picture."));
    el.src = src;
  });
}

function ring(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.lineWidth = Math.max(2, r / 5);
  ctx.strokeStyle = "#ff0000";
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = Math.max(1, r / 9);
  ctx.beginPath();
  ctx.moveTo(x - r * 0.45, y);
  ctx.lineTo(x + r * 0.45, y);
  ctx.moveTo(x, y - r * 0.45);
  ctx.lineTo(x, y + r * 0.45);
  ctx.stroke();
}

/**
 * Draws a red ring where the student tapped (y, x on a 0 to 1000 scale).
 * Returns the whole picture and a zoomed-in crop around the tap, both as JPEG data URLs.
 */
export async function markTap(src: string, y: number, x: number): Promise<{ full: string; zoom: string }> {
  const img = await loadImage(src);
  const W = img.naturalWidth;
  const H = img.naturalHeight;
  const px = (x / 1000) * W;
  const py = (y / 1000) * H;

  const scale = Math.min(1, 1024 / Math.max(W, H));
  const c1 = document.createElement("canvas");
  c1.width = Math.round(W * scale);
  c1.height = Math.round(H * scale);
  const a = c1.getContext("2d");
  if (!a) throw new Error("Your browser could not process the picture.");
  a.fillStyle = "#fff";
  a.fillRect(0, 0, c1.width, c1.height);
  a.drawImage(img, 0, 0, c1.width, c1.height);
  ring(a, px * scale, py * scale, Math.max(10, Math.max(c1.width, c1.height) * 0.025));

  // Zoom: a square about a quarter of the picture wide, centred on the tap.
  const side = Math.max(60, Math.min(W, H, Math.max(W, H) * 0.28));
  const sx = Math.min(Math.max(0, px - side / 2), Math.max(0, W - side));
  const sy = Math.min(Math.max(0, py - side / 2), Math.max(0, H - side));
  const c2 = document.createElement("canvas");
  c2.width = 512;
  c2.height = 512;
  const b = c2.getContext("2d");
  if (!b) throw new Error("Your browser could not process the picture.");
  b.fillStyle = "#fff";
  b.fillRect(0, 0, 512, 512);
  b.drawImage(img, sx, sy, side, side, 0, 0, 512, 512);
  const k = 512 / side;
  ring(b, (px - sx) * k, (py - sy) * k, 22);

  return { full: c1.toDataURL("image/jpeg", 0.85), zoom: c2.toDataURL("image/jpeg", 0.85) };
}

/** Turns the SVG that Pagelight drew into a JPEG, so it works like a photo everywhere. */
export async function svgToJpeg(svg: string): Promise<{ dataUrl: string; aspect: number }> {
  const src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svg)));
  const img = await loadImage(src);
  const w = img.naturalWidth || 1540;
  const h = img.naturalHeight || 780;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not draw the picture.");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return { dataUrl: canvas.toDataURL("image/jpeg", 0.9), aspect: w / h };
}

/** Re-saves any picture (data URL) as a JPEG of at most `max` px. */
export async function toJpeg(src: string, max = 1600): Promise<{ dataUrl: string; aspect: number }> {
  const img = await loadImage(src);
  const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not process the picture.");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return { dataUrl: canvas.toDataURL("image/jpeg", 0.88), aspect: w / h };
}
