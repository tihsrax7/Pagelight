# Pagelight

**Snap any textbook diagram. It lights up, tests you, then tries to fool you.**

Built for Ryze Hacks 2026, theme: AI in Education.

## What it does

1. **Learn it.** Snap or upload a photo of a labelled diagram. Gemini reads the printed labels and finds every part. Glowing dots appear on each part. Tap one to see (and hear) what it does. Process diagrams, like blood flow through the heart or current in a circuit, can play their flow step by step.
2. **Test it.** The labels fly off the page into a tray. Drag each one back to its blank. You get a score and see which ones you mixed up.
3. **Catch the Lie** (boss level). Two AI tutors explain your diagram. One is lying, using a mistake real students make. Pick who is right and prove it by tapping the part. Code, not AI, picks which tutor lies and checks your proof against the parts on the page. At the end you see which kinds of tricks fooled you.

Also:

- **Type a topic.** No diagram? Type any school topic and get AI short notes, key words, a common trap students fall for, and a 3-question quick check.
- **Library.** Pick a subject, then a lesson, and get short notes to revise. Only the lesson names are stored; the notes are written by AI in its own words and saved on your device.

**Trust rule:** a label printed on your page shows solid. Anything the AI guessed shows dotted and says "AI guess, check your book".

Three sample diagrams (heart, electric circuit, plant cell) load instantly without calling the AI, so judges can try it with no photo. Their parts were read by Gemini from the images, then checked by hand. The Catch the Lie rounds for the samples were written by us.

## Image credits

The sample images are not ours. They are used only as demo inputs for this student project:

- Human heart: "The Human Heart, Anatomy and Blood Flow" illustration found on Pinterest (original creator unknown).
- Electric circuit: Orchids The International School (orchidsinternationalschool.com).
- Plant cell: made on kuraplan.com.

## Tech

- Next.js (App Router), TypeScript, Tailwind CSS
- Google Gemini API (Gemini 3.5 Flash, vision with structured JSON output), called only from the server route `src/app/api/read/route.ts`
- Hosted on Vercel. No database and no login.

## Run it yourself

```bash
npm install
cp .env.example .env.local   # then paste your Gemini API key
npm run dev
```

Get a free key at Google AI Studio. The key lives only in `.env.local` or in Vercel environment variables. It is never in this repo.

## AI tools used

- **Gemini** powers the app: it reads the diagram photo.
- **Claude** (Anthropic) helped us plan the idea and write the code.
