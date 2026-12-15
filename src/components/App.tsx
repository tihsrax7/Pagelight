"use client";

import { useState } from "react";
import Home from "./Home";
import Scan from "./Scan";
import DiagramView from "./DiagramView";
import TopicView from "./TopicView";
import { shrinkImage } from "@/lib/image";
import { SAMPLES } from "@/lib/samples";
import type { LoadedDiagram } from "@/lib/types";

type Screen =
  | { name: "home" }
  | { name: "scan"; imageSrc: string; aspect: number; error?: string }
  | { name: "diagram"; loaded: LoadedDiagram }
  | { name: "topic"; topic: string; subject?: string };

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [lastFile, setLastFile] = useState<File | null>(null);

  async function readPhoto(file: File) {
    setLastFile(file);
    let shrunk: { dataUrl: string; aspect: number };
    try {
      shrunk = await shrinkImage(file, 1600);
    } catch (e) {
      alertError(e instanceof Error ? e.message : "Could not open that image.");
      return;
    }
    setScreen({ name: "scan", imageSrc: shrunk.dataUrl, aspect: shrunk.aspect });
    try {
      const res = await fetch("/api/read", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ image: shrunk.dataUrl }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.diagram) throw new Error(data.error || "Something went wrong. Please try again.");
      setScreen({ name: "diagram", loaded: { diagram: data.diagram, imageSrc: shrunk.dataUrl, aspect: shrunk.aspect } });
    } catch (e) {
      const message = e instanceof Error && e.message !== "Failed to fetch" ? e.message : "No internet connection. Please try again.";
      setScreen({ name: "scan", imageSrc: shrunk.dataUrl, aspect: shrunk.aspect, error: message });
    }
  }

  function alertError(message: string) {
    setScreen({ name: "scan", imageSrc: "", aspect: 1, error: message });
  }

  async function openSample(id: string) {
    const s = SAMPLES.find((x) => x.id === id);
    if (!s) return;
    setScreen({ name: "scan", imageSrc: s.src, aspect: s.aspect });
    await wait(1400);
    setScreen({ name: "diagram", loaded: { diagram: s.diagram, imageSrc: s.src, aspect: s.aspect, sampleId: s.id, lie: s.lie } });
  }

  const goHome = () => {
    setScreen({ name: "home" });
    window.scrollTo({ top: 0 });
  };
  const openTopic = (topic: string, subject?: string) => {
    setScreen({ name: "topic", topic, subject });
    window.scrollTo({ top: 0 });
  };

  if (screen.name === "home") return <Home onPhoto={readPhoto} onSample={openSample} onTopic={openTopic} />;
  if (screen.name === "topic")
    return <TopicView key={screen.topic} topic={screen.topic} subject={screen.subject} onHome={goHome} onSnap={goHome} />;
  if (screen.name === "scan")
    return (
      <Scan
        imageSrc={screen.imageSrc}
        aspect={screen.aspect}
        error={screen.error}
        onRetry={lastFile ? () => readPhoto(lastFile) : undefined}
        onHome={goHome}
      />
    );
  return <DiagramView key={screen.loaded.imageSrc.slice(-40)} loaded={screen.loaded} onHome={goHome} />;
}
