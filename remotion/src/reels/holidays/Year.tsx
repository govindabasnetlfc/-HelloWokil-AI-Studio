import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, ease, ramp } from "../traffic-jam/theme";
import { Chip, Digits, Glow, Sparks, T, devNum, keyed, sheet, sp } from "../internet-4g/EvParts";
import yr from "./year2083.json";
import { KARTIK, MonthPage, calH } from "./Cal";
import { Crop, Doc, L, Mark, Src } from "./kit";
import { at, scenes } from "./timing";

const CAPD = (n: string) => `reels/holidays/captures/${n}.png`;
const MN = ["वैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज", "कात्तिक", "मंसिर", "पुस", "माघ", "फागुन", "चैत"];
type Cell = { m: number; x: number; y: number; k: string; i: number };
const CW = 43.5, BW = 338, BH = 296;
const CELLS: Cell[] = (() => {
  const out: Cell[] = [];
  let w = 2, i = 0; // 1 Baisakh 2083 = Tuesday
  yr.months.forEach((n, m) => {
    const first = w;
    for (let d = 0; d < n; d++) {
      const p = first + d;
      out.push({ m, x: 40 + (m % 3) * BW + (p % 7) * CW, y: 316 + Math.floor(m / 3) * BH + 42 + Math.floor(p / 7) * 40, k: yr.days[i], i });
      i++;
    }
    w = (w + n) % 7;
  });
  return out;
})();

const P1: [number, number, number, number] = [20, 412, 1250, 236];
const P2: [number, number, number, number] = [20, 808, 1250, 366];
export const yearCues = () => ({ in: scenes().year, year: at("वर्षमा", 1), w104: at("१०४"), wk: at("Weekend।", 1), dup: at("दोहोरिएका"), off: at("हटाउँदा"), gor: at("गोरखापत्रको"), ana: at("विश्लेषणअनुसार"), kar: at("करिब"), n130: at("१३०"), end: scenes().kartik });
export const Year: React.FC = () => {
  const f = useCurrentFrame();
  const c = yearCues();
  const wk = (x: Cell) => c.w104 - 4 + x.i * 0.055;
  let hi = 0;
  const w104 = Math.round(104 * ramp(f, c.w104 - 4, c.w104 + 18, ease.out));
  const paper = sp(f, c.gor - 4, { damping: 17 }) * (f >= c.gor - 4 ? 1 : 0) * (1 - ramp(f, c.kar - 2, c.kar + 7, ease.in));
  const fin = ramp(f, c.n130 - 6, c.n130 + 4, ease.inOut);
  const n130 = Math.round(104 + 26 * ramp(f, c.n130 - 5, c.n130 + 6, ease.out));
  const R = 214, CIRC = 2 * Math.PI * R, share = 0.356 * ramp(f, c.n130 - 2, c.n130 + 20, ease.inOut);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(120% 70% at 50% 40%, #11305f 0%, #09172F 60%, #050b18 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.035 * ramp(f, c.in, c.n130)})`, filter: fin > 0 || paper > 0 ? `blur(${fin * 7 + paper * 2}px) brightness(${1 - 0.62 * fin - 0.35 * Math.max(0, paper)})` : undefined }}>
        {MN.map((m, i) => (
          <div key={m} style={{ position: "absolute", left: 40 + (i % 3) * BW, top: 316 + Math.floor(i / 3) * BH - 6, width: 7 * CW - 6, fontFamily: F.dev, fontWeight: 800, fontSize: 31, lineHeight: 1.2, color: L.yellow, opacity: ramp(f, c.in + i, c.in + i + 6) }}>{m}</div>
        ))}
        {CELLS.map((x) => {
          const p = ramp(f, c.in - 4 + (x.i % 31) * 0.5 + x.m * 1.1, c.in + 4 + (x.i % 31) * 0.5 + x.m * 1.1);
          if (p <= 0) return null;
          const we = x.k === "s" || x.k === "u";
          const a = we ? ramp(f, wk(x), wk(x) + 4) : 0;
          let r = 0;
          if (x.k === "h") { const t = c.off - 6 + hi++ * 1.05; r = f >= t ? sp(f, t, { damping: 9, stiffness: 260 }) : 0; }
          return <div key={x.i} style={{ position: "absolute", left: x.x, top: x.y, width: CW - 6, height: 34, borderRadius: 9, opacity: p, transform: `scale(${(0.4 + 0.6 * p) * (1 + (a > 0 && a < 1 ? 0.3 : 0)) * (r > 0 ? 0.6 + 0.55 * r : 1)})`, background: r > 0 ? L.red : a > 0 ? `rgba(110,167,255,${0.35 + 0.65 * a})` : "#dfe6f3", boxShadow: r > 0 ? "0 0 20px rgba(255,65,77,.8)" : undefined, zIndex: r > 0 ? 3 : 1 }} />;
        })}
      </div>
      {/* running header */}
      <div style={{ position: "absolute", left: 40, top: 104, width: 860, opacity: 1 - fin }}>
        {f < c.w104 - 3 ? (
          <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 148, lineHeight: 1.2, color: "#fff", opacity: ramp(f, c.year - 4, c.year), transform: `scale(${1.25 - 0.25 * sp(f, c.year - 4)})`, transformOrigin: "0 50%" }}>३६५ दिन</div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 26, whiteSpace: "nowrap" }}>
            <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 178, lineHeight: 1.15, color: L.week, transform: `scale(${1.4 - 0.4 * sp(f, c.w104 - 3)})`, transformOrigin: "0 50%" }}><Digits t={devNum(w104)} /></div>
            <div style={{ lineHeight: 1.15, opacity: ramp(f, c.w104 + 10, c.w104 + 16) }}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 60, color: "#fff" }}>दिन <span style={{ fontFamily: F.en, fontSize: 52 }}>WEEKEND</span></div>
              <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 36, color: L.text }}>५२ शनिबार + ५२ आइतबार</div>
            </div>
          </div>
        )}
      </div>
      <Chip t="+ दोहोरिएका हटाएर थप करिब २६ दिन" at={c.dup + 6} out={c.gor + 4} x={40} y={1496} w={1000} size={42} tone="red" />
      {/* the analysis itself */}
      {paper > 0 ? (
        <div style={{ position: "absolute", left: 44, top: 470, width: 992, transform: `translateY(${(1 - paper) * 1300}px) rotate(${-1.4 + (1 - paper) * 6}deg)`, ...sheet }}>
          <Doc src={CAPD("gorkha-title")} srcW={1290} srcH={1380} w={992} h={250} keys={[{ at: 0, r: [40, 40, 1210, 215] }]} />
          {/* two passages of the same paragraph; "…" marks the line left out */}
          <Crop src={CAPD("gorkha-130")} srcW={1290} crop={P1} w={992}>
            <Mark at={c.gor + 6} dur={5} k={992 / 1250} crop={P1} x={1132} y={418} w={113} h={92} color="rgba(90,160,255,.5)" />
            <Mark at={c.gor + 10} dur={12} k={992 / 1250} crop={P1} x={45} y={550} w={590} h={90} color="rgba(90,160,255,.5)" />
          </Crop>
          <div style={{ textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 40, lineHeight: "30px", height: 36, color: "#8b94a9" }}>…</div>
          <Crop src={CAPD("gorkha-130")} srcW={1290} crop={P2} w={992}>
            <Mark at={c.ana + 4} dur={10} k={992 / 1250} crop={P2} x={580} y={812} w={665} h={92} color="rgba(255,65,77,.45)" />
            <Mark at={c.ana + 18} dur={7} k={992 / 1250} crop={P2} x={522} y={1076} w={216} h={92} />
          </Crop>
          <div style={{ padding: "12px 26px 16px", background: "#f2f5fb", fontFamily: F.dev, fontWeight: 700, fontSize: 27, color: "#43506b" }}>स्रोत: गोरखापत्र अनलाइन, १४ मङ्सिर २०८३ · विश्लेषण: रामजी दाहाल</div>
        </div>
      ) : null}
      {fin > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: fin }}>
          <Glow x={540} y={640} r={640} c="rgba(255,65,77,.28)" />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <g transform="translate(540 590) rotate(-90)" fill="none" strokeWidth={58}>
              <circle r={R + 76} stroke="rgba(233,238,248,.16)" />
              <circle r={R + 76} stroke={L.red} strokeLinecap="round" strokeDasharray={`${share * CIRC * ((R + 76) / R)} 9999`} />
            </g>
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center", transform: `scale(${1.5 - 0.5 * sp(f, c.n130 - 3, { damping: 11 })})` }}>
            <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 48, lineHeight: 1, color: L.text }}>करिब</div>
            <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 250, lineHeight: 1.08, color: "#fff" }}><Digits t={devNum(n130)} /></div>
          </div>
          <T t="दिन बिदा" at={c.n130 + 6} y={908} size={150} color={L.red} />
          <T t="३५.६% · झन्डै ४ महिना!" at={c.n130 + 14} y={1102} size={70} color={L.yellow} mode="rise" />
          <div style={{ position: "absolute", left: 70, right: 70, top: 1236, display: "flex", gap: 24, opacity: ramp(f, c.n130 + 18, c.n130 + 24), transform: `translateY(${(1 - sp(f, c.n130 + 18)) * 60}px)` }}>
            {[["३६५", "वर्षका दिन", "#fff"], ["करिब २३५", "नियमित कार्यदिन", L.green]].map(([a, b, col]) => (
              <div key={b} style={{ flex: 1, padding: "16px 0 22px", borderRadius: 30, textAlign: "center", background: "rgba(255,255,255,.09)", border: "1.5px solid rgba(255,255,255,.2)", fontFamily: F.dev, fontWeight: 800 }}>
                <div style={{ fontSize: 84, lineHeight: 1.15, color: col }}>{a}</div>
                <div style={{ fontSize: 38, color: L.text }}>{b}</div>
              </div>
            ))}
          </div>
          <Src at={c.n130 + 18} style={{ position: "absolute", left: 0, right: 0, top: 1488, textAlign: "center", fontSize: 27 }}>सरकारी कार्यालयको सामान्य पात्रोअनुसार · स्रोत: गोरखापत्र</Src>
          <Sparks at={c.n130} x={540} y={590} n={34} c={L.red} v={26} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- S09: कात्तिक ----------
const WORK = [9, 10, 11, 12, 13, 16, 17, 18, 19, 20, 27];
export const kartikCues = () => ({ in: scenes().kartik, kar: at("कात्तिकमा"), off: at("सरकारी कार्यालय"), total: at("जम्मा"), n11: at("११", 3), open: at("खुलेछन्"), end: scenes().citizen });
export const Kartik: React.FC = () => {
  const f = useCurrentFrame();
  const c = kartikCues();
  const redAt = (d: number) => c.kar - 6 + KARTIK.red.indexOf(d) * 1.15;
  const workAt = (d: number) => c.off + 8 + WORK.indexOf(d) * 1.2;
  const big = ramp(f, c.n11 - 5, c.n11 + 3, ease.inOut);
  const z = keyed(f, [[c.in - 7, 1.12], [c.in - 6, 0.99, 20], [c.n11 - 6, 1.06, 12]]);
  const strip = sp(f, c.off - 2, { damping: 17 });
  const nr = KARTIK.red.filter((d) => f >= redAt(d)).length;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(110% 70% at 50% 30%, #5a1226 0%, #2a0d24 48%, #0a0c1c 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, perspective: 1700, filter: big > 0 ? `blur(${big * 9}px) brightness(${1 - 0.55 * big})` : undefined }}>
        <div style={{ position: "absolute", left: 40, top: 250, width: 1000, height: calH(KARTIK, 142), transform: `scale(${z}) rotateX(${keyed(f, [[0, 20], [c.in - 4, 4, 22]])}deg) rotateZ(${keyed(f, [[0, 4], [c.in - 4, -0.6, 22]])}deg)` }}>
          <MonthPage m={KARTIK} rowH={142} redAt={redAt} workAt={workAt} dim={0.45 * ramp(f, c.off + 6, c.off + 14)} />
        </div>
        <div style={{ position: "absolute", left: 44, top: 1238, width: 992, transform: `translateY(${(1 - strip) * 700}px)`, opacity: f >= c.off - 2 ? 1 : 0, ...sheet }}>
          <Doc src={CAPD("gorkha-kartik")} srcW={1290} srcH={1110} w={992} h={208} keys={[{ at: 0, r: [20, 810, 1250, 262] }]} marks={[{ at: c.off + 6, r: [266, 822, 979, 118], dur: 14 }, { at: c.off + 20, r: [45, 954, 106, 104], dur: 4 }]} />
          <div style={{ padding: "8px 26px 12px", background: "#f2f5fb", fontFamily: F.dev, fontWeight: 700, fontSize: 25, color: "#43506b" }}>स्रोत: गोरखापत्र, १४ मङ्सिर २०८३ · पात्रो मिलान: Hamro Patro</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 40, top: 112, fontFamily: F.dev, fontWeight: 800, fontSize: 74, lineHeight: 1.2, color: "#fff", whiteSpace: "nowrap", opacity: (1 - big) * ramp(f, c.kar - 8, c.kar - 2) }}>३० मध्ये <span style={{ color: "#ff8089" }}><Digits t={devNum(nr)} /> दिन बिदा</span></div>
      {big > 0 ? (
        <>
          <Glow x={540} y={800} r={680} c="rgba(55,233,176,.32)" o={big} />
          <T t="कात्तिक · ३० दिन" at={c.n11 - 3} y={330} size={82} color={L.text} mode="rise" />
          <T t="११" at={c.n11 - 2} y={430} size={660} color={L.green} glow="rgba(55,233,176,.35)" style={{ lineHeight: 1 }} />
          <T t="दिन मात्र काम!" at={c.n11 + 8} y={1094} size={156} color="#fff" />
          <Chip t="१९ दिन बिदा" at={c.n11 + 14} y={1316} size={62} tone="red" />
          <Sparks at={c.n11 - 1} x={540} y={800} n={40} c={L.green} v={30} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};
