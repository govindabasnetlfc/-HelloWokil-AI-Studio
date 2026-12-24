import cases from "./clips/cases.json"; import closing from "./clips/closing.json"; import company from "./clips/company.json"; import draftask from "./clips/draftask.json"; import draftedit from "./clips/draftedit.json";
import draftwrite from "./clips/draftwrite.json"; import law from "./clips/law.json"; import najir from "./clips/najir.json"; import niti from "./clips/niti.json"; import notes from "./clips/notes.json";
import today from "./clips/today.json"; import tooldate from "./clips/tooldate.json"; import tooldead from "./clips/tooldead.json"; import toolfee from "./clips/toolfee.json"; import tools from "./clips/tools.json";

export type Box = { x: number; y: number; w: number; h: number };
export type ClipMeta = { fps: number; frames: number; from: number; clicks: number[]; marks: Record<string, number>; rects: Record<string, Box & { f: number }>; cursor: number[][] };
const raw = { cases, closing, company, draftask, draftedit, draftwrite, law, najir, niti, notes, today, tooldate, tooldead, toolfee, tools };
export type ClipName = keyof typeof raw;
/** `from`: where frame 0 sits in the video (seconds); recordings play at their natural speed */
export const CLIPS = raw as unknown as Record<ClipName, ClipMeta>;
