import cases from "./clips/cases.json"; import closing from "./clips/closing.json"; import company from "./clips/company.json"; import draftask from "./clips/draftask.json";
import draftedit from "./clips/draftedit.json"; import draftwrite from "./clips/draftwrite.json"; import law from "./clips/law.json"; import najir from "./clips/najir.json";
import niti from "./clips/niti.json"; import nitians from "./clips/nitians.json"; import notes from "./clips/notes.json"; import today from "./clips/today.json";
import tooldate from "./clips/tooldate.json"; import tooldead from "./clips/tooldead.json"; import toolfee from "./clips/toolfee.json"; import tools from "./clips/tools.json";

export type Box = { x: number; y: number; w: number; h: number };
export type ClipMeta = { fps: number; frames: number; clicks: number[]; marks: Record<string, number>; rects: Record<string, Box & { f: number }>; texts?: Record<string, { f: number; lines: Box[] }>; cursor: number[][] };
const raw = { cases, closing, company, draftask, draftedit, draftwrite, law, najir, niti, nitians, notes, today, tooldate, tooldead, toolfee, tools };
export type ClipName = keyof typeof raw;
/** where frame 0 of each recording sits in the video (seconds); recordings play at natural speed */
export const FROM: Record<ClipName, number> = { today: 22.8, niti: 30.6, nitians: 37.4, cases: 41.1, draftask: 50.6, draftwrite: 57.9, draftedit: 60, company: 62.9, najir: 69, law: 81.1, notes: 87, tools: 91.8, toolfee: 94, tooldead: 94.3, tooldate: 94.6, closing: 101.5 };
export const CLIPS = raw as unknown as Record<ClipName, ClipMeta>;
/** video time of a mark inside a recording */
export const markAt = (c: ClipName, m: string) => FROM[c] + CLIPS[c].marks[m] / 30;
