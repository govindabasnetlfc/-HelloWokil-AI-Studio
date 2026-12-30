import script from "./script.json";

// HelloWokil tutorial v6 (owner's script v6, 24 Dec 2026): one full video and nine feature videos,
// all built from the same pieces (greeting, overview, "आज … सिकौँ" lines, bridges, bodies, endings).
// script.json holds each piece's words with times in seconds from the piece's start. Until the
// owner's takes arrive the times are estimated (make-v6-timing.py); then the real word times
// replace them and every scene below follows, because every cue is a spoken phrase.
export const FPS = 30;
export const W = 1920;
export const H = 1080;

export type Word = { w: string; s: number; e: number; ui?: boolean };
export type Seg = { dur: number; words: Word[]; audio?: { file: string; from: number; to: number } };
const DATA = script as unknown as { estimated?: boolean; segments: Record<string, Seg> };
export const ESTIMATED = !!DATA.estimated;
export const seg = (id: string): Seg => {
  const s = DATA.segments[id];
  if (!s) throw new Error(`No piece ${id} in script.json`);
  return s;
};

export const BODIES = ["login", "home", "najir", "niti", "laws", "draft", "cases", "notes", "company", "tools"] as const;
export type BodyId = (typeof BODIES)[number];
export type IconName = BodyId;

export const PARTS: Record<BodyId, { title: string; sub: string }> = {
  login: { title: "Login", sub: "app.hellowokil.com मा भित्र जाने" },
  home: { title: "आज page", sub: "पेशी, तारेख र म्याद एकै page मा" },
  najir: { title: "नजिर खोज", sub: "आफ्नै शब्दमा फैसला" },
  niti: { title: "नीति AI", sub: "प्रश्न, उत्तर र कागजात" },
  laws: { title: "कानून", sub: "सिधै दफासम्म" },
  draft: { title: "मस्यौदा", sub: "तीन तरिकाले" },
  cases: { title: "मुद्दा र पेशी", sub: "तारेख, म्याद, सेवाग्राही" },
  notes: { title: "नोट्स", sub: "बहसको तयारी" },
  company: { title: "कम्पनी दर्ता", sub: "प्रबन्धपत्र र नियमावली" },
  tools: { title: "उपकरण", sub: "हिसाब, म्याद, भाषा" },
};

export type VideoId = "full" | "01" | "02" | "03" | "04" | "05" | "06" | "07" | "08" | "09";
export type Video = { title: string; file: string; bodies: BodyId[]; open?: string; chips?: string[] };
export const VIDEOS: Record<VideoId, Video> = {
  full: { title: "पूरा tutorial", file: "HelloWokil-Tutorial-Full", bodies: [...BODIES] },
  "01": { title: "Login र आज page", file: "HelloWokil-Tutorial-01-Login-Aaja", bodies: ["login", "home"], open: "open-1", chips: ["Free Trial", "Ctrl + K खोज", "आजका पेशी र म्याद", "१०३ अदालतको पेशी सूची"] },
  "02": { title: "नजिर खोज", file: "HelloWokil-Tutorial-02-Najir", bodies: ["najir"], open: "open-2", chips: ["English अक्षरमा खोज", "धेरै उद्धृत पहिले", "सङ्ख्यासहित filter", "तुलना र research"] },
  "03": { title: "नीति AI र कागजात", file: "HelloWokil-Tutorial-03-Niti-AI", bodies: ["niti"], open: "open-3", chips: ["दफा र नजिरसहित उत्तर", "कागजातको सार", "तुलना · अनुवाद", "मुद्दासँग जोडेर सोध्ने"] },
  "04": { title: "कानून", file: "HelloWokil-Tutorial-04-Kanun", bodies: ["laws"], open: "open-4", chips: ["अपराध २०० → सिधै दफा", "बुकमार्क · मेरा कानून", "अर्थ बदल्ने शब्द चिन्ह", "मूल PDF छेउमै"] },
  "05": { title: "मस्यौदा", file: "HelloWokil-Tutorial-05-Masyauda", bodies: ["draft"], open: "open-5", chips: ["नीति AI सँग", "प्रश्नको जवाफ दिँदै", "१५४ तयार ढाँचा", "मेरा मस्यौदा"] },
  "06": { title: "मुद्दा र पेशी", file: "HelloWokil-Tutorial-06-Mudda-Peshi", bodies: ["cases"], open: "open-6", chips: ["पक्षको नामबाट खोज", "तारेख र म्याद", "Viber · WhatsApp · SMS", "पात्रो र कागजात"] },
  "07": { title: "नोट्स", file: "HelloWokil-Tutorial-07-Notes", bodies: ["notes"], open: "open-7", chips: ["बोलेर लेख्ने", "AI सार", "ट्याग र पिन", "आफैँ save"] },
  "08": { title: "कम्पनी दर्ता", file: "HelloWokil-Tutorial-08-Company", bodies: ["company"], open: "open-8", chips: ["AI ले फाराम भर्छ", "तीन step", "शेयर बराबर बाँड्ने", "Word मा डाउनलोड"] },
  "09": { title: "उपकरण", file: "HelloWokil-Tutorial-09-Upakaran", bodies: ["tools"], open: "open-9", chips: ["अदालती शुल्क", "ब्याज · जग्गा", "म्याद · मिति", "स्क्यान · टाइपिङ · शब्दकोश"] },
};

export type Kind = "greet" | "intro" | "open" | "bridge" | "body" | "endOne" | "endFull";
export type Item = { id: string; kind: Kind; body?: BodyId; from: number; len: number };

// Extra frames after each piece's voice, so cards and results stay readable.
const EXTRA: Record<Kind, number> = { greet: 12, intro: 18, open: 20, bridge: 26, body: 14, endOne: 24, endFull: 24 };
const GAP = 6;

export const timeline = (v: VideoId) => {
  const vid = VIDEOS[v];
  const list: { id: string; kind: Kind; body?: BodyId }[] = [{ id: "greet", kind: "greet" }];
  if (v === "full") {
    list.push({ id: "full-intro", kind: "intro" });
    for (const b of vid.bodies) list.push({ id: `bridge-${b}`, kind: "bridge", body: b }, { id: `body-${b}`, kind: "body", body: b });
    list.push({ id: "end-full", kind: "endFull" });
  } else {
    list.push({ id: vid.open!, kind: "open" });
    for (const b of vid.bodies) list.push({ id: `body-${b}`, kind: "body", body: b });
    list.push({ id: "end-one", kind: "endOne" });
  }
  let t = 0;
  const items: Item[] = list.map((x) => {
    const len = Math.round(seg(x.id).dur * FPS) + EXTRA[x.kind];
    const it = { ...x, from: t, len };
    t += len + GAP;
    return it;
  });
  return { items, end: t };
};

export type AbsWord = { w: string; s: number; e: number; ui?: boolean; item: number };
export const absWords = (items: Item[]): AbsWord[] =>
  items.flatMap((it, k) => seg(it.id).words.map((w) => ({ w: w.w, ui: w.ui, s: it.from + Math.round(w.s * FPS), e: it.from + Math.round(w.e * FPS), item: k })));

const norm = (s: string) => s.replace(/[।?!,.:;"“”‘’]/g, "").trim();
// Phrase lookups inside one piece; frames from the start of the video.
export const phrases = (it: Item) => {
  const words = seg(it.id).words;
  const find = (phrase: string, nth = 1) => {
    const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
    let seen = 0;
    for (let i = 0; i + toks.length <= words.length; i++) {
      let ok = true;
      for (let k = 0; k < toks.length; k++) if (norm(words[i + k].w) !== toks[k]) { ok = false; break; }
      if (ok && ++seen === nth) return { s: words[i].s, e: words[i + toks.length - 1].e };
    }
    return null;
  };
  const get = (p: string, nth = 1) => {
    const r = find(p, nth);
    if (!r) throw new Error(`Phrase not in ${it.id}: ${p}`);
    return r;
  };
  return {
    at: (p: string, nth = 1) => it.from + Math.round(get(p, nth).s * FPS),
    end: (p: string, nth = 1) => it.from + Math.round(get(p, nth).e * FPS),
    has: (p: string) => !!find(p),
    start: it.from,
    stop: it.from + it.len,
  };
};
export type Phr = ReturnType<typeof phrases>;

const DIG = "०१२३४५६७८९";
export const np = (n: number) => String(n).replace(/\d/g, (d) => DIG[+d]);
