import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, ease, ramp } from "../traffic-jam/theme";
import { Chip, Digits, Glow, GridFloor, Rays, Sparks, T, devNum, keyed, sheet, sp } from "../internet-4g/EvParts";
import geo from "./globe.json";
import { Flag, NepalFlag } from "./Flags";
import { Crop, Doc, L, Mark, Src } from "./kit";
import { at, endOf, scenes } from "./timing";

const CAPD = (n: string) => `reels/holidays/captures/${n}.png`;
const LAND = (geo as unknown as { land: [number, number][] }).land;
const NEP = (geo as unknown as { nepal: [number, number][] }).nepal;
const rad = Math.PI / 180;

// Dotted globe (Natural Earth land), orthographic; Nepal is a real outline.
export const Globe: React.FC<{ cx: number; cy: number; r: number; lon: number; lat: number; nepal?: number; pin?: number }> = ({ cx, cy, r, lon, lat, nepal = 0, pin = 0 }) => {
  const pr = (lo: number, la: number) => {
    const a = la * rad, b = (lo - lon) * rad, c = lat * rad;
    return [Math.cos(a) * Math.sin(b), Math.cos(c) * Math.sin(a) - Math.sin(c) * Math.cos(a) * Math.cos(b), Math.sin(c) * Math.sin(a) + Math.cos(c) * Math.cos(a) * Math.cos(b)];
  };
  let near = "", far = "";
  for (const [lo, la] of LAND) {
    const [x, y, z] = pr(lo, la);
    if (z < 0.02) continue;
    const p = `M${(cx + x * r).toFixed(1)} ${(cy - y * r).toFixed(1)}h.01`;
    if (z > 0.5) near += p;
    else far += p;
  }
  const np = NEP.map(([lo, la], i) => { const [x, y] = pr(lo, la); return `${i ? "L" : "M"}${(cx + x * r).toFixed(1)} ${(cy - y * r).toFixed(1)}`; }).join("") + "Z";
  const [nx, ny] = pr(84.1, 28.3);
  const d = Math.max(3, r * 0.021);
  return (
    <g>
      <defs>
        <radialGradient id="hgA" cx="0.36" cy="0.3" r="0.85"><stop offset="0" stopColor="#2458a8" /><stop offset="0.55" stopColor="#0f2c5e" /><stop offset="1" stopColor="#071430" /></radialGradient>
        <radialGradient id="hgB" cx="0.5" cy="0.5" r="0.5"><stop offset="0.8" stopColor="#3185FF" stopOpacity={0.5} /><stop offset="1" stopColor="#3185FF" stopOpacity={0} /></radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r * 1.2} fill="url(#hgB)" />
      <circle cx={cx} cy={cy} r={r} fill="url(#hgA)" stroke="rgba(169,205,255,.5)" strokeWidth={2.5} />
      <path d={far} stroke="#5f93df" strokeWidth={d * 0.72} strokeLinecap="round" opacity={0.65} />
      <path d={near} stroke="#bfe0ff" strokeWidth={d} strokeLinecap="round" />
      {nepal > 0 ? <path d={np} fill={L.red} stroke="#fff" strokeWidth={2.5} opacity={nepal} strokeLinejoin="round" /> : null}
      {pin > 0 ? <circle cx={cx + nx * r} cy={cy - ny * r} r={r * 0.09 * (1 + ((pin * 7) % 1) * 1.6)} fill="none" stroke={L.red} strokeWidth={5} opacity={1 - ((pin * 7) % 1)} /> : null}
    </g>
  );
};

export const worldCues = () => ({ n193: at("१९३"), n168: at("१६८"), sat: at("Saturday"), sun: at("Sunday"), wk: at("Weekend छ"), nepal: endOf("Weekend छ") - 4, end: scenes().rank });
const COLS = 17;
export const World: React.FC = () => {
  const f = useCurrentFrame();
  const s = scenes(), c = worldCues();
  const m = ramp(f, c.n168 - 9, c.n168 + 7, ease.inOut); // globe → dot chart
  const z = ramp(f, c.nepal, c.end + 4, ease.in);
  const lon = keyed(f, [[s.world - 8, -40], [s.world - 7, 60, 84], [c.nepal - 14, 84, 20]]);
  const n193 = Math.round(193 * ramp(f, c.n193 - 9, c.n193 + 10, ease.out));
  const fill = (i: number) => c.n168 - 2 + (i % COLS) * 1.1 + Math.floor(i / COLS) * 1.5;
  const lit = Math.round(168 * ramp(f, c.n168 - 4, c.n168 + 18, ease.out));
  const r = 415 - 200 * m, cy = 830 - 402 * m, cx = 540 - 270 * m;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(120% 70% at 50% 40%, #123064 0%, #09172F 58%, #050b18 100%)", overflow: "hidden" }}>
      <GridFloor top={1120} o={0.5 * (1 - m)} color="rgba(49,133,255,.35)" />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + z * 0.35 + 0.03 * ramp(f, s.world, c.end)})`, transformOrigin: "25% 23%" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Globe cx={cx} cy={cy} r={r} lon={lon} lat={18} nepal={ramp(f, c.wk - 6, c.wk)} pin={f > c.wk - 4 ? (f - c.wk + 4) / 90 : 0} /></svg>
      </div>
      {/* १९३ देश → the chart's title number */}
      {f >= c.n193 - 9 ? (
        <div style={{ position: "absolute", left: 0, width: 1080, top: 1262 - 0 * m, textAlign: "center", opacity: ramp(f, c.n193 - 9, c.n193 - 4) * (1 - ramp(f, c.n168 - 8, c.n168 - 2)), transform: `scale(${0.7 + 0.3 * sp(f, c.n193 - 6)})` }}>
          <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 250, lineHeight: 1, color: "#fff", textShadow: "0 14px 50px rgba(0,0,0,.6)" }}><Digits t={devNum(n193)} /></span>
          <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 120, color: L.yellow, marginLeft: 26 }}>देश</span>
        </div>
      ) : null}
      {m > 0 ? (
        <>
          <div style={{ position: "absolute", left: 512, top: 236, width: 540, opacity: m }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 16, transform: `scale(${1.25 - 0.25 * sp(f, c.n168)})`, transformOrigin: "0 60%" }}>
              <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 204, lineHeight: 1, color: L.yellow, textShadow: "0 12px 40px rgba(0,0,0,.55)" }}><Digits t={devNum(lit)} /></span>
              <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 74, color: "#fff" }}>देश</span>
            </div>
            <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 41, color: L.cyanHi, whiteSpace: "nowrap", marginTop: 6 }}>
              <span style={{ opacity: f >= c.sat ? 1 : 0.25, color: f >= c.sat ? "#fff" : undefined }}>SATURDAY</span> <span style={{ color: L.yellow }}>+</span> <span style={{ opacity: f >= c.sun ? 1 : 0.25, color: f >= c.sun ? "#fff" : undefined }}>SUNDAY</span>
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, top: 700, width: 1080, height: 700, opacity: ramp(f, c.n168 - 8, c.n168 + 2) }}>
            {Array.from({ length: 193 }).map((_, i) => {
              const k = sp(f, fill(i), { damping: 12, stiffness: 260 });
              const on = f >= fill(i);
              const col = i < 168 ? "linear-gradient(180deg,#5ea2ff,#2467dd)" : i < 186 ? L.yellow : "#8f9bb8";
              return <div key={i} style={{ position: "absolute", left: 82 + (i % COLS) * 54.5, top: Math.floor(i / COLS) * 48.5, width: 44, height: 38, borderRadius: 11, background: on ? col : "rgba(169,205,255,.13)", transform: `scale(${on ? 0.55 + 0.45 * k : 0.86})`, boxShadow: on && i < 168 ? "0 0 16px rgba(49,133,255,.35)" : undefined }} />;
            })}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1306, display: "flex", justifyContent: "center", gap: 34, fontFamily: F.dev, fontWeight: 800, fontSize: 34, color: "#fff", opacity: ramp(f, c.n168 + 14, c.n168 + 22), whiteSpace: "nowrap" }}>
            {[["#3d86f5", "१६८ शनि + आइत"], [L.yellow, "१८ शुक्र + शनि"], ["#8f9bb8", "७ अन्य"]].map(([b, t]) => (
              <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: 12 }}><i style={{ width: 28, height: 26, borderRadius: 7, background: b }} />{t}</span>
            ))}
          </div>
          <Chip t="१९३ मध्ये करिब ८७%" at={c.wk - 2} x={60} y={1384} w={960} size={50} tone="yellow" />
        </>
      ) : null}
      <Src style={{ position: "absolute", left: 0, right: 0, top: 1494, textAlign: "center", fontFamily: F.en, fontSize: 25 }} at={c.n168}>Source: CityViking | 193-country calendar analysis</Src>
    </AbsoluteFill>
  );
};

// ---------- the published ranking ----------
export const rankCues = () => ({ wpr: at("World"), y26: at("२०२६"), list: at("सूचीअनुसार"), most: at("सबैभन्दा धेरै"), holiday: at("Public Holiday"), nepal: at("नेपाल विश्वमै"), first: at("विश्वमै"), end: scenes().bars });
export const Rank: React.FC = () => {
  const f = useCurrentFrame();
  const c = rankCues(), s = scenes();
  const k = 972 / 1290;
  const a = ramp(f, c.list - 6, c.list + 8, ease.inOut); // WPR sheet goes back, the Nepali report comes in
  const big = ramp(f, c.first - 7, c.first + 3, ease.inOut);
  const push = 1 + 0.05 * ramp(f, s.rank, c.list) ;
  const sc = 1.0;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 30%, #16356d 0%, #09172F 60%, #050b18 100%)", overflow: "hidden" }}>
      <Glow x={200} y={420} r={620} c="rgba(49,133,255,.35)" />
      <Glow x={940} y={1300} r={620} c="rgba(255,65,77,.22)" />
      <div style={{ position: "absolute", inset: 0, filter: big > 0 ? `blur(${big * 12}px) brightness(${1 - 0.5 * big})` : undefined, transform: `scale(${1 + big * 0.16})`, perspective: 1800 }}>
        {/* the ranking page itself */}
        <div style={{ position: "absolute", left: 54, top: 236, width: 972, transform: `translate(${-a * 60}px, ${(1 - sp(f, s.rank - 2, { damping: 17 })) * 500 - a * 40}px) scale(${push * (1 - a * 0.12)}) rotateY(${6 - 6 * ramp(f, s.rank, s.rank + 24)}deg)`, transformOrigin: "50% 20%", filter: a > 0 ? `brightness(${1 - a * 0.45})` : undefined, ...sheet }}>
          <Crop src={CAPD("wpr-logo")} srcW={1290} crop={[0, 0, 1290, 165]} w={972} />
          <Crop src={CAPD("wpr-ranking")} srcW={1290} crop={[0, 100, 1290, 1480]} w={972}>
            <Mark at={c.wpr + 14} dur={14} k={k} x={36} y={146} w={870} h={96} crop={[0, 100, 1290, 1480]} />
            <Mark at={c.y26} dur={8} k={k} x={918} y={146} w={140} h={96} crop={[0, 100, 1290, 1480]} color="rgba(255,65,77,.4)" />
          </Crop>
        </div>
        {/* the Nepali report on it */}
        {f >= c.list - 6 ? (
          <div style={{ position: "absolute", left: 40, top: 268, width: 1000, transform: `translateY(${(1 - a) * 1500}px) rotate(${(1 - a) * 5}deg) scale(${sc})`, ...sheet }}>
            <Crop src={CAPD("singha-logo")} srcW={1290} crop={[0, 0, 1290, 300]} w={1000} />
            <Doc src={CAPD("singha-headline")} srcW={1290} srcH={1758} w={1000} h={930}
              keys={[{ at: 0, r: [0, 0, 1290, 1200] }, { at: c.holiday + 4, r: [30, 1130, 640, 600], dur: 22 }]}
              marks={[
                { at: c.most - 2, r: [45, 26, 1105, 98], dur: 20 },
                { at: c.holiday - 4, r: [262, 140, 352, 96], dur: 10 },
                { at: c.nepal - 5, r: [48, 1362, 560, 40], ring: true, dur: 8 },
              ]} />
          </div>
        ) : null}
        <Src at={c.list + 8} style={{ position: "absolute", left: 0, right: 0, top: 1452, textAlign: "center", fontSize: 26 }}>स्रोत: World Population Review 2026 · singhadarbar.com, २३ कार्तिक २०८३</Src>
      </div>
      {big > 0 ? (
        <>
          <AbsoluteFill style={{ background: "radial-gradient(90% 60% at 50% 45%, rgba(90,10,24,.55), rgba(5,11,24,.86))", opacity: big }} />
          <Rays cy={820} c="rgba(255,65,77,.13)" o={big} speed={0.9} />
          <div style={{ position: "absolute", left: 104, top: 392, transform: `scale(${sp(f, c.first - 5, { damping: 11 })}) rotate(${-4 + 2 * Math.sin(f / 7)}deg)`, transformOrigin: "20% 90%", filter: "drop-shadow(0 26px 50px rgba(0,0,0,.6))" }}><NepalFlag h={430} wave={Math.sin(f / 5) * 2.2} /></div>
          <T t="#1" at={c.first - 2} x={470} w={560} y={360} size={400} color={L.yellow} weight={800} glow="rgba(255,212,71,.3)" />
          <T t="नेपाल विश्वमै पहिलो" at={c.first + 3} y={890} size={118} />
          <T t="PUBLIC HOLIDAYS" at={c.first + 8} y={1056} size={72} color={L.yellow} mode="rise" />
          <Chip t="World Population Review को सूची" at={c.first + 12} y={1186} size={42} tone="white" />
          <Sparks at={c.first - 1} x={740} y={560} n={34} v={30} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- 11 / 11 / 8–10 / 35: every tile is one day ----------
export const barCues = () => ({ us: at("अमेरिकामा"), us11: at("११ दिन", 1), sg: at("Singapore"), sg11: at("११ दिन", 2), uk: at("बेलायतमा"), uk8: at("८ देखि"), uk10: at("१० दिन"), np: at("नेपालमा चाहिँ"), np35: at("३५"), end: scenes().year });
const TH = 27.5; // one day
const BASE = 1392;
export const Bars: React.FC = () => {
  const f = useCurrentFrame();
  const c = barCues(), s = scenes();
  const col = [
    { x: 84, at: c.us, num: c.us11, n: 11, half: 0, t: "अमेरिका", sub: "Federal", v: "११", c: ["#8cbcff", "#3d7fe0"], fl: <Flag c="us" w={132} /> },
    { x: 322, at: c.sg, num: c.sg11, n: 11, half: 0, t: "सिंगापुर", sub: "National", v: "११", c: ["#7ff2d0", "#1fae83"], fl: <Flag c="sg" w={132} /> },
    { x: 560, at: c.uk, num: c.uk8, n: 8, half: 2, t: "बेलायत", sub: "Bank holidays", v: f >= c.uk10 ? "८–१०" : "८", c: ["#ffe58a", "#e0a81c"], fl: <Flag c="uk" w={132} /> },
    { x: 798, at: c.np, num: c.np35, n: 35, half: 0, t: "नेपाल", sub: "Public", v: "३५", c: ["#ff7b84", "#e01f2e"], fl: <NepalFlag h={100} /> },
  ];
  // the first three bars fill the frame; Nepal's column climbs out of it and the camera has to pull back
  const z = keyed(f, [[0, 1.85], [c.sg - 4, 1.66, 14], [c.uk - 4, 1.42, 16], [c.np35 - 8, 1, 16]]);
  const px = keyed(f, [[0, 190], [c.sg - 4, 330, 16], [c.uk - 4, 470, 18], [c.np35 - 8, 540, 16]]);
  const py = keyed(f, [[0, 1210], [c.np35 - 8, 900, 16]]);
  const shake = f >= c.np35 + 8 && f < c.np35 + 18 ? Math.sin(f * 2.7) * 12 * (1 - (f - c.np35 - 8) / 10) : 0;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#0b1d3f 0%,#09172F 55%,#061022 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${540 - px * z + shake}px, ${900 - py * z}px) scale(${z})`, transformOrigin: "0 0" }}>
        {[0, 10, 20, 30].map((g) => (
          <div key={g} style={{ position: "absolute", left: 0, width: 1080, top: BASE - g * TH, height: 2, background: g ? "rgba(169,205,255,.16)" : "rgba(255,255,255,.75)" }}>
            {g ? <span style={{ position: "absolute", left: 18, top: -30, fontFamily: F.dev, fontWeight: 700, fontSize: 24, color: "#8fa5cc" }}>{devNum(g)}</span> : null}
          </div>
        ))}
        {col.map((b, j) => {
          const speed = j === 3 ? 0.62 : 1.5;
          const start = j === 3 ? b.at + 2 : b.at + 3;
          const shown = Math.max(0, (f - start) / speed);
          const tot = b.n + b.half;
          const top = Math.min(shown, tot);
          return (
            <React.Fragment key={b.t}>
              {Array.from({ length: tot }).map((_, i) => {
                const p = Math.max(0, Math.min(1, shown - i));
                if (p <= 0) return null;
                const ghost = i >= b.n;
                if (ghost && f < c.uk10 - 4) return null;
                const e = 1 - (1 - p) * (1 - p);
                return (
                  <div key={i} style={{ position: "absolute", left: b.x, top: BASE - (i + 1) * TH + 3 - (1 - e) * 60, width: 198, height: TH - 4, borderRadius: 7, opacity: e, background: ghost ? "repeating-linear-gradient(45deg, rgba(255,212,71,.75) 0 9px, rgba(255,212,71,.2) 9px 18px)" : `linear-gradient(180deg, ${b.c[0]}, ${b.c[1]})`, boxShadow: "inset 0 2px 0 rgba(255,255,255,.4)" }}>
                    <i style={{ position: "absolute", left: 26, top: -3, width: 7, height: 11, borderRadius: 3, background: "#e8eefb" }} />
                    <i style={{ position: "absolute", right: 26, top: -3, width: 7, height: 11, borderRadius: 3, background: "#e8eefb" }} />
                  </div>
                );
              })}
              {f >= b.num - 2 ? (
                <div style={{ position: "absolute", left: b.x - 60, width: 318, top: BASE - Math.max(j === 3 ? 0 : b.n + (f >= c.uk10 ? b.half : 0), j === 3 ? top : 0) * TH - (j === 3 ? 186 : 132), textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: j === 3 ? 176 : j === 2 && f >= c.uk10 ? 96 : 112, lineHeight: 1, color: j === 3 ? "#fff" : "#fff", textShadow: j === 3 ? "0 0 40px rgba(255,65,77,.9), 0 8px 26px rgba(0,0,0,.6)" : "0 8px 26px rgba(0,0,0,.6)", transform: `scale(${1.5 - 0.5 * sp(f, b.num - 2, { damping: 11 })})`, whiteSpace: "nowrap" }}>{b.v}</div>
              ) : null}
              <div style={{ position: "absolute", left: b.x, width: 198, top: BASE + 14, display: "flex", flexDirection: "column", alignItems: "center", opacity: ramp(f, b.at - 3, b.at + 3), transform: `translateY(${(1 - sp(f, b.at - 3)) * 60}px)` }}>
                <div style={{ height: 88, display: "flex", alignItems: "center" }}>{b.fl}</div>
                <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 40, lineHeight: 1.2, color: "#fff", whiteSpace: "nowrap", marginTop: 0 }}>{b.t}</div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 250, background: "linear-gradient(180deg,rgba(6,14,31,.9) 35%,rgba(6,14,31,0))" }} />
      <div style={{ position: "absolute", left: 60, top: 112, opacity: ramp(f, s.bars, s.bars + 8) }}>
        <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 60, color: L.yellow, letterSpacing: -1 }}>PUBLIC HOLIDAYS</div>
        <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 38, color: L.text, marginTop: 2 }}>१ खण्ड = १ दिन · Weekend छुट्टै</div>
      </div>
      <Sparks at={c.np35 + 9} x={896} y={330} n={36} c={L.red} v={28} />
      <Src at={c.us + 10} style={{ position: "absolute", left: 0, right: 0, top: 1772, textAlign: "center", fontSize: 24 }}>स्रोत: OPM (Federal) · MOM (Gazetted) · GOV.UK (Bank) · World Population Review, 2026</Src>
    </AbsoluteFill>
  );
};
