import { Img, staticFile } from "remotion";
import { fonts } from "../../brand";
import { Mark } from "./News";
import { colors, lerp, ramp, rampIO, rampOut, shots, type Moments, type Rect } from "./layout";

// Part 3: HelloWokil. Real screenshots of hellowokil.com/acts (phone view 390x844, captured
// 6 Dec 2026, public pages, no login): typing the Act's name, the search result, the Act's page
// and its section list. The camera then closes in on sections 7 and 8 until they are readable,
// and that window stays at the top while the invitation answers below.

const P = (n: string) => staticFile(`reels/wedding-51/${n}`);
const K = 1.4; // phone screen scale (CSS px -> frame px)
const SCR = { x: (1080 - 390 * K) / 2, y: 150, w: 390 * K, h: 844 * K }; // bottom clears the captions
const BEZEL = 16;

// the law window at the top (part 3), and the part of the section list it shows (CSS px):
// rows 7 and 8 from their own "7 –" / "8 –" (the page's extra list number on the left stays out)
const WIN = { x: 60, y: 318, w: 960, h: 281 };
const ROWS = { x: 30, y: 294, w: 266, h: 78 };
const TEXT_END = 224; // where the words of rows 7 and 8 end (measured on the capture, CSS px)

const TYPE_STEPS = ["type-01", "type-02", "type-03", "type-04", "type-05", "type-06", "type-07", "type-08", "type-09", "type-10"];

const screenAt = (f: number, m: Moments): string => {
  if (f < m.typeFrom) return "type-00";
  if (f < m.typeTo) return TYPE_STEPS[Math.min(TYPE_STEPS.length - 1, Math.floor(((f - m.typeFrom) / (m.typeTo - m.typeFrom)) * TYPE_STEPS.length))];
  if (f < m.goAt + 5) return "type-go";
  if (f < m.openAt + 5) return "results";
  if (f < m.sectionsAt) return "act-top";
  return "act-sections";
};

const Tap: React.FC<{ f: number; at: number; r: Rect; k: number }> = ({ f, at, r, k }) => {
  const p = ramp(f, at - 2, at + 10);
  if (p <= 0 || p >= 1) return null;
  const cx = (r.x + r.w / 2) * k;
  const cy = (r.y + r.h / 2) * k;
  return (
    <div
      style={{
        position: "absolute",
        left: cx - 50,
        top: cy - 50,
        width: 100,
        height: 100,
        borderRadius: 50,
        border: `5px solid ${colors.red}`,
        backgroundColor: "rgba(200,33,58,.18)",
        scale: String(lerp(0.3, 1.4, p)),
        opacity: 1 - p,
      }}
    />
  );
};

export const PhoneSearch: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  if (f < m.phoneAt - 2 || f > m.lawOut + 16) return null;
  const inA = rampOut(f, m.phoneAt, m.phoneAt + 14);
  const toWin = rampIO(f, m.lawAt - 10, m.lawAt + 10); // phone -> law window
  const out = rampIO(f, m.lawOut, m.lawOut + 14);
  const name = screenAt(f, m);
  const shot = shots[name];
  // page scroll from the Act's top to its section list (a short real-feel scroll)
  const scrollIn = name === "act-sections" ? 1 - rampOut(f, m.sectionsAt, m.sectionsAt + 8) : 0;

  // container: phone screen -> window
  const kWin = WIN.w / ROWS.w;
  const box = {
    x: lerp(SCR.x, WIN.x, toWin),
    y: lerp(SCR.y, WIN.y, toWin),
    w: lerp(SCR.w, WIN.w, toWin),
    h: lerp(SCR.h, WIN.h, toWin),
  };
  const k = lerp(K, kWin, toWin);
  const img = {
    x: lerp(0, -ROWS.x * kWin, toWin),
    y: lerp(scrollIn * 220 * K, (WIN.h - ROWS.h * kWin) / 2 - ROWS.y * kWin, toWin),
  };
  const s7 = ramp(f, m.s7Mark[0], m.s7Mark[1]);
  const s8 = ramp(f, m.s8Mark[0], m.s8Mark[1]);
  const focus8 = rampIO(f, m.s8At - 4, m.s8At + 8);
  // the marker covers the words only, not the whole link row
  const words = (r?: Rect) => (r ? { ...r, w: TEXT_END - r.x } : undefined);
  const r7 = words(shot.rects.s7);
  const r8 = words(shot.rects.s8);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: inA * (1 - out), translate: `0px ${(1 - inA) * 200 - out * 80}px` }}>
      {/* source label over the window */}
      {toWin > 0 ? (
        <div
          style={{
            position: "absolute",
            left: WIN.x,
            top: WIN.y - 70,
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontFamily: fonts.sans,
            fontSize: 28,
            fontWeight: 600,
            color: colors.muted,
            opacity: toWin,
          }}
        >
          <span style={{ color: "#fff", backgroundColor: colors.red, borderRadius: 20, padding: "2px 16px 5px", fontWeight: 700 }}>HelloWokil</span>
          <span>सामाजिक व्यवहार (सुधार) ऐन, २०३३ · दफा सूची</span>
        </div>
      ) : null}
      {/* phone body (fades as the camera closes in) */}
      <div
        style={{
          position: "absolute",
          left: SCR.x - BEZEL,
          top: SCR.y - BEZEL,
          width: SCR.w + BEZEL * 2,
          height: SCR.h + BEZEL * 2,
          borderRadius: 64,
          backgroundColor: "#06080f",
          boxShadow: "0 60px 120px -30px rgba(0,0,0,.9), inset 0 0 0 2px #2b3142",
          opacity: 1 - ramp(toWin, 0, 0.5),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          overflow: "hidden",
          borderRadius: lerp(48, 24, toWin),
          backgroundColor: "#fbf8f2",
          boxShadow: toWin > 0 ? `0 40px 90px -30px rgba(0,0,0,${0.8 * toWin})` : undefined,
        }}
      >
        <div style={{ position: "absolute", left: img.x, top: img.y, width: 390 * k, height: 844 * k }}>
          <Img src={P(shot.file)} style={{ width: 390 * k, height: 844 * k, display: "block" }} />
          {name === "type-go" && shot.rects.button ? <Tap f={f} at={m.goAt} r={shot.rects.button} k={k} /> : null}
          {name === "results" && shot.rects.card ? <Tap f={f} at={m.openAt} r={shot.rects.card} k={k} /> : null}
          {r7 ? <Mark r={r7} s={k} p={s7} /> : null}
          {r8 ? <Mark r={r8} s={k} p={s8} /> : null}
          {/* dim the other line so the spoken one leads */}
          {r7 && r8 && toWin > 0.5 ? (
            <>
              <div style={{ position: "absolute", left: 0, width: 390 * k, top: (r8.y - 3) * k, height: (r8.h + 6) * k, backgroundColor: "#fbf8f2", opacity: 0.55 * (1 - focus8) * (1 - s8) }} />
              <div style={{ position: "absolute", left: 0, width: 390 * k, top: (r7.y - 3) * k, height: (r7.h + 6) * k, backgroundColor: "#fbf8f2", opacity: 0.45 * focus8 }} />
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};
