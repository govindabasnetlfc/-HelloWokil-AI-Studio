// Shared narration timing for reels.
//
// A reel's narration.json holds the exact script, the ElevenLabs voice/model and
// "cues": phrases (with which occurrence) that scenes start on. Timing comes from
// ElevenLabs' character alignment when audio has been generated, otherwise from a
// rough estimate, so scenes move automatically once real audio exists.

export type Alignment = {
  characters: string[];
  character_start_times_seconds: number[];
  character_end_times_seconds: number[];
};

// words: also time each word of the phrase. chars: also time each character (code point).
export type PhraseRef = { phrase: string; occurrence?: number; words?: boolean; chars?: boolean };

export type NarrationSpec = {
  slug: string;
  composition: string;
  voice: {
    name: string;
    voiceId: string;
    modelId: string;
    languageCode: string | null;
    outputFormat: string;
    seed: number | null;
    settings: Record<string, unknown> | null;
  };
  text: string;
  cues: Record<string, PhraseRef>;
  captions: { say: string; show?: string; occurrence?: number }[];
};

export type TimedWord = { text: string; start: number; end: number }; // frames
export type Cue = { start: number; end: number; words?: TimedWord[]; chars?: number[] }; // frames
export type CueFrames = Record<string, Cue>;

// One caption page (at most two lines). words is null when the shown text differs from
// what is said (for example "HelloWokil" shown for spoken "हेलो वकिल").
export type TimedCaption = {
  text: string;
  startMs: number;
  endMs: number;
  words: { text: string; startMs: number; endMs: number }[] | null;
};

export type ResolvedTiming = {
  source: "audio" | "estimate";
  audio: string | null;
  cues: CueFrames;
  captions: TimedCaption[];
  speechEndSec: number;
};

// Same key as scripts/narration.mjs: audio is reused only if all of these match.
export const narrationKey = (n: NarrationSpec) =>
  JSON.stringify([
    n.text,
    n.voice.voiceId,
    n.voice.modelId,
    n.voice.languageCode ?? null,
    n.voice.outputFormat,
    n.voice.seed ?? null,
    n.voice.settings ?? null,
  ]);

export const sha256Hex = async (s: string) => {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
};

// Rough speaking-time estimate, used only until real audio exists.
export const estimateAlignment = (text: string): Alignment => {
  const base = 1 / 14; // seconds per letter
  const characters = Array.from(text);
  const starts: number[] = [];
  const ends: number[] = [];
  let t = 0.2;
  for (const ch of characters) {
    let d = base;
    if (ch === " ") d = base * 0.7;
    else if (ch === "\n") d = 0.12;
    else if (ch === "।" || ch === "?") d = 0.45;
    else if (ch === ",") d = 0.22;
    else if ("‘’“”".includes(ch)) d = 0.02;
    else if (/\p{M}/u.test(ch)) d = base * 0.45; // vowel signs, virama, anusvara
    starts.push(t);
    t += d;
    ends.push(t);
  }
  return {
    characters,
    character_start_times_seconds: starts,
    character_end_times_seconds: ends,
  };
};

// Index helpers over the alignment's joined text.
const indexAlignment = (a: Alignment) => {
  const joined = a.characters.join("");
  const offsets: number[] = [];
  let o = 0;
  for (const c of a.characters) {
    offsets.push(o);
    o += c.length;
  }
  const entryAt = (strIndex: number) => {
    let lo = 0;
    let hi = offsets.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (offsets[mid] <= strIndex) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  };
  const span = (from: number, length: number) => ({
    start: a.character_start_times_seconds[entryAt(from)],
    end: a.character_end_times_seconds[entryAt(from + length - 1)],
  });
  return { joined, entryAt, span };
};

const findPhrase = (joined: string, ref: PhraseRef) => {
  let idx = -1;
  for (let i = 0; i < (ref.occurrence ?? 1); i++) {
    idx = joined.indexOf(ref.phrase, idx + 1);
    if (idx < 0) {
      throw new Error(`Narration phrase not found: "${ref.phrase}" (occurrence ${ref.occurrence ?? 1})`);
    }
  }
  return idx;
};

// Seconds for a phrase, matched on the full phrase and its occurrence so that
// repeated words ("अंशबण्डा", "कुन प्रकरण") land on the right spoken instance.
export const phraseTime = (a: Alignment, ref: PhraseRef) => {
  const { joined, span } = indexAlignment(a);
  return span(findPhrase(joined, ref), ref.phrase.length);
};

// Each space-separated word of the phrase, in seconds.
const phraseWords = (a: Alignment, ref: PhraseRef) => {
  const { joined, span } = indexAlignment(a);
  const at = findPhrase(joined, ref);
  const out: { text: string; start: number; end: number }[] = [];
  let pos = 0;
  for (const w of ref.phrase.split(/\s+/).filter(Boolean)) {
    const i = ref.phrase.indexOf(w, pos);
    out.push({ text: w, ...span(at + i, w.length) });
    pos = i + w.length;
  }
  return out;
};

// Start time of each code point of the phrase, in seconds.
const phraseChars = (a: Alignment, ref: PhraseRef) => {
  const { joined, span } = indexAlignment(a);
  const at = findPhrase(joined, ref);
  const out: number[] = [];
  let i = 0;
  for (const ch of Array.from(ref.phrase)) {
    out.push(span(at + i, ch.length).start);
    i += ch.length;
  }
  return out;
};

export const resolveTiming = (
  n: NarrationSpec,
  a: Alignment,
  fps: number,
  source: "audio" | "estimate",
  audio: string | null,
): ResolvedTiming => {
  const f = (s: number) => Math.round(s * fps);
  const cues: CueFrames = {};
  for (const [id, ref] of Object.entries(n.cues)) {
    const t = phraseTime(a, ref);
    const cue: Cue = { start: f(t.start), end: f(t.end) };
    if (ref.words) cue.words = phraseWords(a, ref).map((w) => ({ text: w.text, start: f(w.start), end: f(w.end) }));
    if (ref.chars) cue.chars = phraseChars(a, ref).map(f);
    cues[id] = cue;
  }

  const spans = n.captions.map((c) => {
    const ref = { phrase: c.say, occurrence: c.occurrence };
    return { text: c.show ?? c.say, ...phraseTime(a, ref), words: c.show ? null : phraseWords(a, ref) };
  });
  const ms = (s: number) => Math.round(s * 1000);
  const captions: TimedCaption[] = spans.map((s, i) => {
    const next = spans[i + 1];
    // Hold a little after the phrase ends, but never into the next caption.
    const end = Math.min(s.end + 0.35, next ? next.start - 0.05 : s.end + 0.6);
    return {
      text: s.text,
      startMs: ms(s.start),
      endMs: ms(Math.max(end, s.end)),
      words: s.words ? s.words.map((w) => ({ text: w.text, startMs: ms(w.start), endMs: ms(w.end) })) : null,
    };
  });
  const speechEndSec = Math.max(...a.character_end_times_seconds);
  return { source, audio, cues, captions, speechEndSec };
};

// Loads public/narration/<slug>/ if its key matches the script and voice, else estimates.
export const loadNarrationTiming = async (
  n: NarrationSpec,
  fps: number,
  staticFile: (p: string) => string,
): Promise<ResolvedTiming & { audioDurationSec: number; note: string }> => {
  const dir = `narration/${n.slug}/`;
  try {
    const metaRes = await fetch(staticFile(dir + "meta.json"));
    if (metaRes.ok) {
      const meta = await metaRes.json();
      const key = await sha256Hex(narrationKey(n));
      if (meta.key === key) {
        const al = await (await fetch(staticFile(dir + "alignment.json"))).json();
        const timing = resolveTiming(n, al.alignment as Alignment, fps, "audio", staticFile(dir + meta.audioFile));
        return { ...timing, audioDurationSec: meta.durationSec ?? 0, note: "ElevenLabs audio and timestamps" };
      }
      return {
        ...resolveTiming(n, estimateAlignment(n.text), fps, "estimate", null),
        audioDurationSec: 0,
        note: "Saved audio does not match the current script/voice; using estimated timing without audio",
      };
    }
  } catch {
    // No narration generated yet.
  }
  return {
    ...resolveTiming(n, estimateAlignment(n.text), fps, "estimate", null),
    audioDurationSec: 0,
    note: "No narration audio yet; estimated timing (silent motion preview)",
  };
};
