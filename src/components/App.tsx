"use client";

import { useEffect, useState } from "react";
import Home from "./Home";
import TopBar from "./TopBar";
import QuickSearch from "./QuickSearch";
import Workspace, { type StudyState } from "./Workspace";
import StudyRoom from "./StudyRoom";
import DoubtDesk from "./DoubtDesk";
import Revise, { type ReviseTab } from "./Revise";
import { PATH } from "./StudyPath";
import { addRecent } from "@/lib/recent";
import { shrinkImage, svgToJpeg, toJpeg } from "@/lib/image";
import type { LoadedDiagram } from "@/lib/types";
import { SAMPLES } from "@/lib/samples";

type Screen = { name: "home" } | StudyState | { name: "room" } | { name: "revise"; tab: ReviseTab };

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function App() {
  // A simple history, so the Back button and the browser's back both work.
  const [nav, setNav] = useState<{ stack: Screen[]; i: number }>({ stack: [{ name: "home" }], i: 0 });
  const [lastFile, setLastFile] = useState<File | null>(null);
  const [homeChat, setHomeChat] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const screen = nav.stack[nav.i];

  useEffect(() => {
    history.replaceState({ i: 0 }, "");
    const onPop = (e: PopStateEvent) => {
      const i = typeof e.state?.i === "number" ? e.state.i : 0;
      setNav((n) => ({ ...n, i: Math.min(i, n.stack.length - 1) }));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  function push(s: Screen) {
    setNav((n) => {
      const i = n.i + 1;
      history.pushState({ i }, "");
      return { stack: [...n.stack.slice(0, i), s], i };
    });
    window.scrollTo({ top: 0 });
  }
  /** Change the current page in place (used while a photo is being read). */
  function patchStudy(patch: Partial<StudyState>) {
    setNav((n) => {
      const cur = n.stack[n.i];
      if (cur.name !== "study") return n;
      const stack = [...n.stack];
      stack[n.i] = { ...cur, ...patch };
      return { ...n, stack };
    });
  }
  function patchRevise(tab: ReviseTab) {
    setNav((n) => {
      const stack = [...n.stack];
      stack[n.i] = { name: "revise", tab };
      return { ...n, stack };
    });
  }
  function goStudy(patch: Partial<StudyState>) {
    const cur = screen.name === "study" ? screen : ({ name: "study", step: 2, level: "learn" } as StudyState);
    push({ ...cur, ...patch });
  }

  const goHome = () => push({ name: "home" });
  const goRoom = () => push({ name: "room" });
  const goRevise = (tab: ReviseTab = "today") => push({ name: "revise", tab });
  const back = () => (nav.i > 0 ? history.back() : goHome());

  const openTopic = (topic: string, subject?: string) => {
    addRecent({ kind: "topic", title: topic, subject });
    push({ name: "study", topic, subject, step: 2, level: "learn" });
  };
  const goLibrary = () => {
    if (screen.name !== "home") push({ name: "home" });
    setTimeout(() => document.getElementById("library")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  };
  const snap = () => push({ name: "study", step: 3, level: "learn", topic: screen.name === "study" ? screen.topic : undefined });

  async function openSample(id: string) {
    const s = SAMPLES.find((x) => x.id === id);
    if (!s) return;
    addRecent({ kind: "sample", title: s.label, sampleId: s.id });
    if (screen.name !== "study") push({ name: "study", step: 3, level: "learn" });
    patchStudy({ scan: { imageSrc: s.src, aspect: s.aspect }, step: 3, level: "learn" });
    await wait(1200);
    patchStudy({ scan: undefined, loaded: { diagram: s.diagram, imageSrc: s.src, aspect: s.aspect, sampleId: s.id, lie: s.lie } });
  }

  async function drawTopic(topic: string, subject?: string) {
    patchStudy({ scan: { imageSrc: "", aspect: 4 / 3, drawing: true }, loaded: undefined, step: 3, level: "learn" });
    const key = `pagelight:drawn:${topic.toLowerCase()}`;
    const fail = (e: unknown, imageSrc = "", aspect = 4 / 3) => {
      const message = e instanceof Error && e.message !== "Failed to fetch" ? e.message : "No internet connection. Please try again.";
      patchStudy({ scan: { imageSrc, aspect, drawing: true, error: message } });
    };
    type Cached = { imageSrc: string; aspect: number; diagram: LoadedDiagram["diagram"] };
    try {
      const hit = JSON.parse(localStorage.getItem(key) ?? "null") as Cached | null;
      if (hit?.imageSrc && hit.diagram) {
        patchStudy({ scan: undefined, loaded: { diagram: hit.diagram, imageSrc: hit.imageSrc, aspect: hit.aspect } });
        return;
      }
    } catch {}
    const save = (c: Cached) => {
      try {
        localStorage.setItem(key, JSON.stringify(c));
      } catch {}
    };

    let data: {
      image?: string;
      summary?: string;
      svg?: string;
      diagram?: LoadedDiagram["diagram"];
      credit?: LoadedDiagram["diagram"]["credit"];
      error?: string;
    } = {};
    // 1. Look for a real, free-to-use diagram first.
    try {
      const res = await fetch("/api/find", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      const found = await res.json().catch(() => ({}));
      if (res.ok && found.image) data = { image: found.image, credit: found.credit };
    } catch {}
    // 2. Nothing good found: let the AI draw one.
    if (!data.image) {
      try {
        const res = await fetch("/api/draw", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ topic, subject }),
        });
        data = await res.json().catch(() => ({}));
        if (!res.ok || (!data.image && !data.svg)) throw new Error(data.error || "Something went wrong. Please try again.");
      } catch (e) {
        return fail(e);
      }
    }

    if (data.svg && data.diagram) {
      try {
        const pic = await svgToJpeg(data.svg);
        const diagram = { ...data.diagram, drawn: true };
        save({ imageSrc: pic.dataUrl, aspect: pic.aspect, diagram });
        patchStudy({ scan: undefined, loaded: { diagram, imageSrc: pic.dataUrl, aspect: pic.aspect } });
      } catch (e) {
        fail(e);
      }
      return;
    }

    // A real picture: show it, then read its labels like a photo.
    let pic: { dataUrl: string; aspect: number };
    try {
      pic = await toJpeg(data.image!, 1600);
    } catch (e) {
      return fail(e);
    }
    patchStudy({ scan: { imageSrc: pic.dataUrl, aspect: pic.aspect, drawing: true } });
    try {
      const res = await fetch("/api/read", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ image: pic.dataUrl }),
      });
      const read = await res.json().catch(() => ({}));
      if (!res.ok || !read.diagram) throw new Error(read.error || "Something went wrong. Please try again.");
      const diagram = data.credit
        ? { ...read.diagram, credit: data.credit }
        : { ...read.diagram, summary: data.summary || undefined, drawn: true };
      save({ imageSrc: pic.dataUrl, aspect: pic.aspect, diagram });
      patchStudy({ scan: undefined, loaded: { diagram, imageSrc: pic.dataUrl, aspect: pic.aspect } });
    } catch (e) {
      fail(e, pic.dataUrl, pic.aspect);
    }
  }

  async function readPhoto(file: File) {
    setLastFile(file);
    let shrunk: { dataUrl: string; aspect: number };
    try {
      shrunk = await shrinkImage(file, 1600);
    } catch (e) {
      patchStudy({ scan: { imageSrc: "", aspect: 1, error: e instanceof Error ? e.message : "Could not open that image." } });
      return;
    }
    patchStudy({ scan: { imageSrc: shrunk.dataUrl, aspect: shrunk.aspect }, loaded: undefined, level: "learn" });
    try {
      const res = await fetch("/api/read", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ image: shrunk.dataUrl }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.diagram) throw new Error(data.error || "Something went wrong. Please try again.");
      patchStudy({ scan: undefined, loaded: { diagram: data.diagram, imageSrc: shrunk.dataUrl, aspect: shrunk.aspect } });
    } catch (e) {
      const message = e instanceof Error && e.message !== "Failed to fetch" ? e.message : "No internet connection. Please try again.";
      patchStudy({ scan: { imageSrc: shrunk.dataUrl, aspect: shrunk.aspect, error: message } });
    }
  }

  let crumbs: { label: string; onClick?: () => void }[] = [];
  if (screen.name === "room") crumbs = [{ label: "Study Room" }];
  if (screen.name === "revise") crumbs = [{ label: "Revise and see progress" }];
  if (screen.name === "study") {
    const t = screen.topic ?? screen.loaded?.diagram.title ?? "New diagram";
    crumbs = [{ label: t, onClick: screen.step !== 2 && screen.topic ? () => goStudy({ step: 2 }) : undefined }, { label: screen.step === 7 ? "Flash cards" : PATH[screen.step - 1][0] }];
  }

  return (
    <>
      <TopBar
        canBack={nav.i > 0}
        onBack={back}
        onHome={goHome}
        onRoom={goRoom}
        onRevise={() => goRevise()}
        onDiagram={snap}
        onLibrary={goLibrary}
        onSearch={() => setSearchOpen(true)}
        active={screen.name === "study" ? (screen.step === 3 || screen.step === 4 ? "diagram" : "study") : screen.name}
        crumbs={crumbs}
      />
      <QuickSearch
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onTopic={openTopic}
        actions={[
          { label: "Open the Study Room", hint: "Your PDFs and notes", run: goRoom },
          { label: "Snap a diagram", hint: "Diagram Lab", run: snap },
          { label: "Revise today", hint: "Revise", run: () => goRevise("today") },
          { label: "Flash cards", hint: "Revise", run: () => goRevise("cards") },
          { label: "My progress", hint: "Revise", run: () => goRevise("progress") },
          { label: "Ask a doubt", hint: "AI tutor", run: () => (screen.name !== "home" && push({ name: "home" }), setHomeChat(true)) },
        ]}
      />
      {screen.name === "home" && (
        <>
          <Home
            onTopic={openTopic}
            onSnap={snap}
            onSample={openSample}
            onRoom={goRoom}
            onRevise={goRevise}
            onSearch={() => setSearchOpen(true)}
            onAsk={() => setHomeChat(true)}
          />
          <DoubtDesk open={homeChat} onOpenChange={setHomeChat} />
        </>
      )}
      {screen.name === "study" && (
        <Workspace
          s={screen}
          go={goStudy}
          onPhoto={readPhoto}
          onSample={openSample}
          onRetry={screen.scan?.drawing && screen.topic ? () => drawTopic(screen.topic!, screen.subject) : lastFile ? () => readPhoto(lastFile) : undefined}
          onChangeTopic={goHome}
          onDraw={(t) => drawTopic(t, screen.subject)}
        />
      )}
      {screen.name === "room" && <StudyRoom />}
      {screen.name === "revise" && (
        <Revise
          tab={screen.tab}
          onTab={(tab) => patchRevise(tab)}
          onOpen={(topic, subject, step) => {
            addRecent({ kind: "topic", title: topic, subject });
            push({ name: "study", topic, subject, step, level: "learn" });
          }}
        />
      )}
    </>
  );
}
