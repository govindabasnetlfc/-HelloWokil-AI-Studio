import { AbsoluteFill } from "remotion";
import { fonts } from "../../brand";
import { PAPER_H, PAPER_W, Paper, fullPaper } from "./Paper";
import { colors, lerp, pop, ramp, rampIO, rampOut, type Moments } from "./layout";

// 4. "बाहिर … तीन–चार ब्रान्ड": four same-size packets with no names or logos (symbolic).
//    Just before "अस्पतालभित्र…" one packet grows to exactly the size and place of the
//    empty tray at the pharmacy counter, and the picture cuts to that tray (World.tsx).
export const TRAY_SCREEN = { cx: 540, cy: 860, w: 435, h: 150 }; // tray (128 x 44 world) at camera 3.4
const PACK = { w: 200, h: 80, y: 1010 };
const XS = [185, 415, 645, 875];
const TONES = [
  ["#3e5e8c", "#2f4a72"],
  ["#5f8f8a", "#4a7470"],
  ["#9a5a62", "#7f474f"],
  ["#b08a4a", "#8f6f38"],
];
const GROW = 1; // the packet that becomes the tray

const Packet: React.FC<{ tone: string[] }> = ({ tone }) => (
  <div style={{ position: "absolute", inset: 0, borderRadius: 10, background: `linear-gradient(180deg, ${tone[0]}, ${tone[1]})`, boxShadow: "inset 0 2px 0 rgba(255,255,255,.25), 0 16px 30px -14px rgba(0,0,0,.7)" }}>
    <div style={{ position: "absolute", left: "8%", top: "22%", width: "46%", height: "56%", borderRadius: 6, backgroundColor: "rgba(255,255,255,.9)" }}>
      <div style={{ position: "absolute", left: "12%", top: "30%", width: "70%", height: "12%", borderRadius: 3, backgroundColor: "#c9ced8" }} />
      <div style={{ position: "absolute", left: "12%", top: "58%", width: "46%", height: "12%", borderRadius: 3, backgroundColor: "#dde1e8" }} />
    </div>
    <div style={{ position: "absolute", right: "8%", top: "30%", width: "22%", height: "40%", borderRadius: "50%", border: "3px solid rgba(255,255,255,.55)" }} />
  </div>
);

export const Packets: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  if (f < m.shelfAt - 6 || f >= m.cutAt) return null;
  const inS = rampOut(f, m.shelfAt - 6, m.shelfAt + 8);
  const grow = rampIO(f, m.cutAt - 12, m.cutAt);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(70% 45% at 50% 40%, ${colors.ink700} 0%, ${colors.ink900} 60%, ${colors.ink950} 100%)` }} />
      {/* the same prescription, small, in the corner */}
      <div
        style={{
          position: "absolute",
          left: 220 - PAPER_W / 2,
          top: 410 - PAPER_H / 2,
          width: PAPER_W,
          height: PAPER_H,
          scale: "0.3",
          rotate: "-5deg",
          opacity: 1 - grow,
        }}
      >
        <Paper s={fullPaper} />
      </div>
      {/* shelf outside */}
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 700,
          width: 960,
          height: 470,
          borderRadius: 34,
          backgroundColor: "rgba(255,255,255,.08)",
          border: "1px solid rgba(255,255,255,.2)",
          boxShadow: "0 40px 80px -30px rgba(0,0,0,.6)",
          opacity: inS * (1 - grow),
          translate: `0px ${(1 - inS) * 60}px`,
        }}
      >
        <div style={{ position: "absolute", left: 34, top: 26, fontFamily: fonts.sans, fontSize: 40, fontWeight: 700, color: "#fff" }}>बाहिर</div>
        <div style={{ position: "absolute", left: 34, top: 82, fontFamily: fonts.sans, fontSize: 28, fontWeight: 600, color: colors.muted }}>सांकेतिक: नामबिनाका उस्तै प्याकेट</div>
        <div style={{ position: "absolute", left: 20, right: 20, top: 372, height: 16, borderRadius: 8, backgroundColor: "rgba(255,255,255,.28)" }} />
      </div>
      {XS.map((x, i) => {
        const p = pop(f, m.packs[i], 11);
        if (p <= 0) return null;
        const isGrow = i === GROW;
        const g = isGrow ? grow : 0;
        const w = lerp(PACK.w, TRAY_SCREEN.w, g);
        const h = lerp(PACK.h, TRAY_SCREEN.h, g);
        const cx = lerp(x, TRAY_SCREEN.cx, g);
        const cy = lerp(PACK.y, TRAY_SCREEN.cy, g);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: cx - w / 2,
              top: cy - h / 2,
              width: w,
              height: h,
              scale: String(Math.min(1.08, p)),
              translate: `0px ${(1 - Math.min(1, p)) * 40}px`,
              opacity: isGrow ? 1 : 1 - grow,
            }}
          >
            <Packet tone={TONES[i]} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// c12: what the hospital administration pointed to (KTM Post), small, no quotation marks
export const ProcNote: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  if (f < m.procAt || f > m.finalAt + 10) return null;
  const p = rampOut(f, m.procAt, m.procAt + 10);
  const o = 1 - ramp(f, m.finalAt, m.finalAt + 10);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", opacity: p * o, translate: `0px ${(1 - p) * 20}px` }}>
      <div
        style={{
          padding: "16px 34px 20px",
          borderRadius: 26,
          backgroundColor: "rgba(11,20,40,.86)",
          border: "1px solid rgba(255,255,255,.18)",
          textAlign: "center",
          fontFamily: fonts.sans,
        }}
      >
        <div style={{ fontSize: 46, fontWeight: 800, color: "#fff" }}>खरिद र आपूर्तिमा समस्या</div>
        <div style={{ fontSize: 27, fontWeight: 600, color: colors.muted, marginTop: 4 }}>वीर अस्पताल प्रशासन · स्रोत: The Kathmandu Post</div>
      </div>
    </div>
  );
};
