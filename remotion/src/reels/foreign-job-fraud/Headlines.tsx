import { interpolate } from "remotion";
import { colors, fonts, glass } from "../../brand";
import { CUT, ramp, shots, type Shot } from "./layout";
import { ShotView, type MarkDraw } from "./parts";

// Three hard cuts of real news headlines (masthead, headline, date), one per 24 frames.
// Each cut punches in, then a yellow marker sweeps the key words. The Nepali chip names
// what the report says (arrest, accused, task force): none of them is a conviction.
type Cut = {
  parts: { shot: Shot; marks?: string[][] }[];
  chip: string;
  width: number;
};

const CUTS: Cut[] = [
  {
    parts: [
      { shot: shots["news-a-mast"] },
      { shot: shots["news-a-head"], marks: [["arrested"], ["false foreign employment promises"]] },
      { shot: shots["news-a-date"] },
    ],
    chip: "४ जना पक्राउ",
    width: 940,
  },
  {
    parts: [{ shot: shots["news-b"], marks: [["47 Accused"], ["Bank Accounts Threatened"]] }],
    chip: "४७ जना आरोपित",
    width: 920,
  },
  {
    parts: [{ shot: shots["news-c"], marks: [["special task force"], ["foreign employment fraud"]] }],
    chip: "सरकार: विशेष कार्यदलको तयारी",
    width: 900,
  },
];

const TOP_MIN = 330;
const BOTTOM_MAX = 1480;

export const Headlines: React.FC<{ f: number }> = ({ f }) => {
  const i = Math.floor(f / CUT);
  if (i < 0 || i > 2) return null;
  const cut = CUTS[i];
  const lf = f - i * CUT;
  const s = cut.width / 390;
  const h = cut.parts.reduce((a, p) => a + p.shot.h * s, 0);
  const top = Math.max(TOP_MIN, TOP_MIN + (BOTTOM_MAX - TOP_MIN - h) / 2);
  // punch in on the cut, then a slow push
  const scale = interpolate(lf, [0, 3, CUT], [1.06, 1, 1.03], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chipIn = ramp(lf, 1, 6);
  let y = 0;
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 196,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: chipIn,
          translate: `0px ${(1 - chipIn) * 16}px`,
        }}
      >
        <div
          style={{
            ...glass,
            backgroundColor: "rgba(179,38,62,.92)",
            border: "1px solid rgba(255,255,255,.3)",
            borderRadius: 18,
            padding: "6px 30px 14px",
            fontFamily: fonts.sans,
            fontWeight: 700,
            fontSize: 60,
            color: "#fff",
            whiteSpace: "nowrap",
          }}
        >
          {cut.chip}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: (1080 - cut.width) / 2,
          top,
          width: cut.width,
          height: h,
          borderRadius: 26,
          overflow: "hidden",
          backgroundColor: "#fff",
          boxShadow: "0 40px 90px -30px rgba(0,0,0,.8)",
          scale: String(scale),
        }}
      >
        {cut.parts.map((p, k) => {
          const ph = p.shot.h * s;
          const marks: MarkDraw[] = (p.marks ?? []).map((names, j) => ({
            rects: names.flatMap((n) => p.shot.marks[n]),
            p: ramp(lf, 3 + j * 5, 9 + j * 5),
          }));
          const el = (
            <div key={k} style={{ position: "absolute", left: 0, top: y, width: cut.width, height: ph }}>
              <ShotView shot={p.shot} cam={{ y: 0, zoom: 1 }} w={cut.width} h={ph} marks={marks} />
            </div>
          );
          y += ph;
          return el;
        })}
      </div>
      <div
        style={{
          position: "absolute",
          top: 1500,
          left: 80,
          right: 80,
          textAlign: "center",
          fontFamily: fonts.sans,
          fontWeight: 600,
          fontSize: 30,
          color: colors.onInk2,
        }}
      >
        समाचार शीर्षक · पक्राउ वा आरोप भनेको दोष ठहर होइन
      </div>
    </>
  );
};
