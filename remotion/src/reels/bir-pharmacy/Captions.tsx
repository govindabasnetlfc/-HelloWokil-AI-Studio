import { interpolate } from "remotion";
import { fonts } from "../../brand";
import type { CueFrames } from "../narration-timing";
import { CAPTION_BOTTOM, clamp } from "./layout";

// Captions: at most two lines, whole words (never split into letters, so matras stay intact).
// Each word lights up when it is spoken. Only दसवटा, दुईटा and आजै get extra weight (the reel's १०, २ and आजै), at the
// moment they are said.
export type CaptionPage = { cue: string; show: string; map?: number[][] };
const EMPH: Record<string, string> = { "दसवटा": "#ff8a98", "दुईटा": "#ff8a98", "आजै": "#ff8a98" };
const bare = (w: string) => w.replace(/[।,?!]/g, "");

type Word = { text: string; start: number; end: number };

export const timedPages = (pages: CaptionPage[], C: CueFrames) =>
  pages.map((p) => {
    const spoken = C[p.cue]?.words ?? [];
    const shown = p.show.split(/\s+/).filter(Boolean);
    const words: Word[] = shown.map((text, i) => {
      const idx = p.map ? p.map[i] : [i];
      const a = spoken[idx[0]];
      const b = spoken[idx[idx.length - 1]];
      return { text, start: a?.start ?? 0, end: b?.end ?? 0 };
    });
    return { cue: p.cue, words, start: words[0]?.start ?? 0, end: words[words.length - 1]?.end ?? 0 };
  });

export const Captions: React.FC<{ f: number; pages: ReturnType<typeof timedPages>; hide?: (cue: string, f: number) => boolean; bottom?: number }> = ({
  f,
  pages,
  hide,
  bottom = CAPTION_BOTTOM,
}) => {
  const i = pages.findIndex((p, k) => f >= p.start - 3 && f < (pages[k + 1] ? pages[k + 1].start - 3 : p.end + 16));
  if (i < 0) return null;
  const page = pages[i];
  if (hide?.(page.cue, f)) return null;
  const a = interpolate(f, [page.start - 3, page.start], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div
        style={{
          maxWidth: 840,
          padding: "10px 30px 18px",
          borderRadius: 28,
          backgroundColor: "rgba(6,12,28,.88)",
          boxShadow: "0 20px 50px -20px rgba(0,0,0,.6)",
          textAlign: "center",
          fontFamily: fonts.sans,
          fontWeight: 700,
          fontSize: 50,
          lineHeight: 1.42,
          opacity: a,
          translate: `0px ${(1 - a) * 10}px`,
        }}
      >
        {page.words.map((w, k) => {
          const on = interpolate(f, [w.start - 2, w.start + 2], [0, 1], clamp);
          const emph = EMPH[bare(w.text)];
          const pop = emph ? interpolate(f, [w.start - 1, w.start + 4, w.start + 10], [1, 1.2, 1.06], clamp) : 1;
          return (
            <span
              key={k}
              style={{
                display: "inline-block",
                marginRight: k < page.words.length - 1 ? "0.24em" : 0,
                color: emph && on > 0.5 ? emph : "#fff",
                opacity: 0.34 + 0.66 * on,
                translate: `0px ${(1 - on) * 6}px`,
                scale: String(pop),
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
