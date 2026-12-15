"use client";

import { useState } from "react";
import Home from "./Home";
import Scan from "./Scan";
import DiagramView from "./DiagramView";
import TopicView from "./TopicView";
import TestView from "./TestView";
import StudyRoom from "./StudyRoom";
import DoubtDesk from "./DoubtDesk";
import { addRecent } from "@/lib/recent";
import { shrinkImage } from "@/lib/image";
import { SAMPLES } from "@/lib/samples";
import type { LoadedDiagram } from "@/lib/types";

type Screen =
  | { name: "home" }
  | { name: "scan"; imageSrc: string; aspect: number; error?: string }
  | { name: "diagram"; loaded: LoadedDiagram }
  | { name: "topic"; topic: string; subject?: string }
  | { name: "test"; topic: string; subject?: string }
  | { name: "room" };

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [lastFile, setLastFile] = useState<File | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [seed, setSeed] = useState<{ text: string; id: number }>();
  // The topic the student is working through, so the diagram can lead on to its test.
  const [pathTopic, setPathTopic] = useState<{ topic: string; subject?: string }>();
  const ask = (text?: string) => {
    if (text) setSeed({ text, id: Date.now() });
    setChatOpen(true);
  };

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
    addRecent({ kind: "sample", title: s.label, sampleId: s.id });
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
    setPathTopic({ topic, subject });
    addRecent({ kind: "topic", title: topic, subject });
    window.scrollTo({ top: 0 });
  };

  const openTest = (topic: string, subject?: string) => {
    setScreen({ name: "test", topic, subject: subject ?? (pathTopic?.topic === topic ? pathTopic.subject : undefined) });
    window.scrollTo({ top: 0 });
  };
  const openRoom = () => {
    setScreen({ name: "room" });
    window.scrollTo({ top: 0 });
  };

  const context =
    screen.name === "diagram"
      ? screen.loaded.diagram.title
      : screen.name === "topic" || screen.name === "test"
        ? screen.topic
        : undefined;

  let page: React.ReactNode;
  if (screen.name === "home")
    page = (
      <Home
        onPhoto={readPhoto}
        onSample={openSample}
        onTopic={openTopic}
        onTest={openTest}
        onRoom={openRoom}
        onAsk={() => ask()}
      />
    );
  else if (screen.name === "topic")
    page = (
      <TopicView
        key={screen.topic}
        topic={screen.topic}
        subject={screen.subject}
        onHome={goHome}
        onPhoto={readPhoto}
        onTest={openTest}
        onAsk={() => ask()}
      />
    );
  else if (screen.name === "test")
    page = <TestView key={screen.topic} topic={screen.topic} subject={screen.subject} onHome={goHome} onAsk={ask} />;
  else if (screen.name === "room") page = <StudyRoom onHome={goHome} />;
  else if (screen.name === "scan")
    page = (
      <Scan
        imageSrc={screen.imageSrc}
        aspect={screen.aspect}
        error={screen.error}
        onRetry={lastFile ? () => readPhoto(lastFile) : undefined}
        onHome={goHome}
      />
    );
  else
    page = (
      <DiagramView
        key={screen.loaded.imageSrc.slice(-40)}
        loaded={screen.loaded}
        topic={screen.loaded.sampleId ? undefined : pathTopic?.topic}
        onHome={goHome}
        onTest={openTest}
        onAsk={() => ask()}
      />
    );

  return (
    <>
      {page}
      {screen.name !== "room" && <DoubtDesk context={context} open={chatOpen} onOpenChange={setChatOpen} seed={seed} />}
    </>
  );
}
