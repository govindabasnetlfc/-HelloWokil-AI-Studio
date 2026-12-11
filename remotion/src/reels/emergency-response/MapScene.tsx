import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { deg, lerpCam, makeProj, pathD, type Cam, type Pt } from "../traffic-jam/CityProj";
import { F, clamp, ease, ramp, rand } from "../traffic-jam/theme";
import nepal from "../women-safety/nepal-outline.json";
import dots from "../women-safety/nepal-dots.json";
import { at, scenes } from "./timing";
import { L, Num, Paper, Proposed, StepRow, usePop } from "./ui";

// Solution 1: one nationwide 100. Nepal as a 2.5D slab (Natural Earth outline with Nepal's official
// claim in the far west), projected in JS so pins, arcs and labels sit exactly on it. A call from
// Surkhet reaches the (proposed) national 100 hub, which hands it to Kathmandu police; three status
// chips follow the spoken words. Everything here is a proposal, labelled as such.

const parse = (d: string): Pt[] => (d.match(/-?[\d.]+,-?[\d.]+/g) ?? []).map((s) => s.split(",").map(Number) as Pt);
const OUTLINE = parse(nepal.path);
const CLAIM = parse(nepal.claim);
const DOTS = (dots.dots as Pt[]).filter((_, i) => i % 2 === 0);
const SUR: Pt = nepal.points.surkhet as Pt;
const KTM: Pt = nepal.points.kathmandu as Pt;
const HUB: Pt = [455, 225];
// The Himalaya along the northern border: one peak every ~22 units, set a little inside the border,
// heights from two slow waves (higher in the east), each with a lit face, a shaded face and snow.
const NORTH: [number, number, number][] = (() => {
  const pts = [...OUTLINE, ...CLAIM];
  const out: [number, number, number][] = [];
  for (let x = 24; x <= 980; x += 22) {
    let best = Infinity;
    for (const [px, py] of pts) if (Math.abs(px - x) < 13 && py < best) best = py;
    if (best === Infinity) continue;
    const h = 26 + 22 * (0.5 + 0.5 * Math.sin(x * 0.13)) + 16 * (0.5 + 0.5 * Math.sin(x * 0.051 + 1.3)) + (x > 560 && x < 860 ? 16 : 0);
    out.push([x + Math.sin(x) * 4, best + 20 + Math.cos(x * 0.7) * 5, h]);
  }
  return out.sort((a, b) => a[1] - b[1]);
})();


export const mapCues = () => {
  const s = scenes();
  return {
    from: s.map,
    to: s.sos,
    first: at("सबैभन्दा पहिले"),
    hundred: at("१०० लाई"),
    nation: at("nationwide"),
    central: at("centralized"),
    built: at("बनाऔँ"),
    surkhet: at("सुर्खेतबाट"),
    ktm: at("काठमाडौंमा"),
    problem: at("समस्या छ"),
    police: at("काठमाडौंको police"),
    coord: at("coordinate"),
    duty: at("जिम्मा"),
    own: at("प्रहरीकै"),
  };
};

// 3D quadratic arc between two ground points, lifted at the middle
const arcPts = (a: Pt, b: Pt, lift: number, n = 36): [number, number, number][] => {
  const out: [number, number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 4 * lift * t * (1 - t)]);
  }
  return out;
};

const Arc: React.FC<{ P: ReturnType<typeof makeProj>; a: Pt; b: Pt; lift: number; p: number; color: string; width?: number; packet?: number; id: string }> = ({ P, a, b, lift, p, color, width = 6, packet, id }) => {
  if (p <= 0) return null;
  const pts = arcPts(a, b, lift).map(([x, y, z]) => P.p(x, y, z));
  const n = Math.max(2, Math.round(pts.length * p));
  const d = pathD(pts.slice(0, n), false);
  const pk = packet !== undefined ? pts[Math.min(pts.length - 1, Math.round(((packet % 1) + 1) % 1 * (pts.length - 1)))] : null;
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={width + 8} strokeLinecap="round" opacity={0.15} />
      <path d={d} fill="none" stroke={`url(#${id})`} strokeWidth={width} strokeLinecap="round" />
      {pk && p >= 1 ? (
        <g>
          <circle cx={pk[0]} cy={pk[1]} r={14} fill={color} opacity={0.25} />
          <circle cx={pk[0]} cy={pk[1]} r={7} fill="#fff" stroke={color} strokeWidth={3} />
        </g>
      ) : null}
    </g>
  );
};

const Pin: React.FC<{ x: number; y: number; color: string; s: number; icon?: "phone" | "alert" | "shield" }> = ({ x, y, color, s, icon }) => {
  if (s <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={16} ry={6} fill="rgba(14,26,51,.25)" />
      <path d="M 0 0 C -10 -18 -30 -32 -30 -56 A 30 30 0 1 1 30 -56 C 30 -32 10 -18 0 0 Z" fill={color} stroke="#fff" strokeWidth={4} />
      <circle cx={0} cy={-56} r={17} fill="#fff" />
      {icon === "phone" ? (
        <path d="M -7 -64 c 2 -2 4 -2 5 0 l 2 4 c 1 2 0 3 -1 4 c 2 4 4 6 8 8 c 1 -1 2 -2 4 -1 l 4 2 c 2 1 2 3 0 5 c -3 3 -8 3 -12 0 c -5 -4 -9 -8 -12 -13 c -2 -4 -1 -7 2 -9 z" fill={color} />
      ) : icon === "alert" ? (
        <g>
          <rect x={-2.6} y={-68} width={5.2} height={14} rx={2} fill={color} />
          <circle cx={0} cy={-48} r={3} fill={color} />
        </g>
      ) : (
        <path d="M 0 -70 L 11 -65 L 11 -56 C 11 -49 6 -45 0 -42 C -6 -45 -11 -49 -11 -56 L -11 -65 Z" fill={color} />
      )}
    </g>
  );
};

const Ripple: React.FC<{ P: ReturnType<typeof makeProj>; c: Pt; f: number; color: string; on: number; r?: number }> = ({ P, c, f, color, on, r = 46 }) => {
  if (on <= 0) return null;
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const t = (((f / 34 + i / 3) % 1) + 1) % 1;
        const R = 8 + t * r;
        const ring: Pt[] = Array.from({ length: 28 }, (_, k) => {
          const a = (k / 28) * Math.PI * 2;
          return P.p(c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R, 0);
        });
        return <path key={i} d={pathD(ring)} fill="none" stroke={color} strokeWidth={3} opacity={(1 - t) * 0.7 * on} />;
      })}
    </g>
  );
};

export const MapScene: React.FC = () => {
  const f = useCurrentFrame();
  const c = mapCues();
  const rise = ramp(f, c.from, c.from + 26, ease.out);
  const out = interpolate(f, [c.to - 8, c.to], [1, 0], clamp);

  // camera: rises in, leans west for Surkhet, east for Kathmandu, settles for the chips
  const base: Cam = { tx: 500, ty: 290, yaw: deg(-3), pitch: deg(40), dist: 2600, zoom: 0.97, sx: 540, sy: 930 };
  const intro: Cam = { ...base, pitch: deg(24), zoom: 0.78, sy: 1000 };
  const west: Cam = { ...base, tx: 470, zoom: 0.99, yaw: deg(-1.5) };
  const east: Cam = { ...base, tx: 530, zoom: 0.99, yaw: deg(-4) };
  const wide: Cam = { ...base, zoom: 0.96, sy: 910 };
  let cam = lerpCam(intro, base, rise);
  cam = lerpCam(cam, west, ramp(f, c.surkhet - 6, c.surkhet + 18, ease.inOut));
  cam = lerpCam(cam, east, ramp(f, c.ktm - 4, c.ktm + 20, ease.inOut));
  cam = lerpCam(cam, wide, ramp(f, c.duty - 10, c.duty + 20, ease.inOut));
  cam = { ...cam, yaw: cam.yaw + Math.sin(f / 60) * deg(0.6) };
  const P = makeProj(cam);

  const H = 26; // slab thickness
  const layers = 9;
  const outline = (z: number) => pathD(OUTLINE.map(([x, y]) => P.p(x, y, z)));
  const claim = (z: number) => pathD(CLAIM.map(([x, y]) => P.p(x, y, z)));

  // nationwide: dots light up in a wave from the hub
  const nat = f - c.nation;
  const hubOn = ramp(f, c.central, c.central + 12, ease.snap);
  const surOn = ramp(f, c.surkhet, c.surkhet + 10, ease.snap);
  const callArc = ramp(f, c.surkhet + 8, c.ktm - 2);
  const ktmOn = ramp(f, c.ktm, c.ktm + 10, ease.snap);
  const dispArc = ramp(f, c.coord - 4, c.coord + 16);
  const policeOn = ramp(f, c.police, c.police + 10, ease.snap);
  const team = ramp(f, c.own, c.own + 20, ease.inOut);

  const hubG = P.p(HUB[0], HUB[1], 0);
  const hubT = P.p(HUB[0], HUB[1], 150 * hubOn);
  const surS = P.p(SUR[0], SUR[1], 0);
  const ktmS = P.p(KTM[0], KTM[1], 0);
  // 20 spokes to spread-out district dots
  const SP = Array.from({ length: 20 }, (_, i) => DOTS[Math.floor(rand(i * 7 + 3) * DOTS.length)]);

  const card = usePop(c.surkhet + 4, true);
  const cardP = card;
  const chips = ramp(f, c.surkhet + 6, c.surkhet + 18);

  return (
    <AbsoluteFill style={{ opacity: Math.min(ramp(f, c.from, c.from + 8), out) }}>
      <Paper drift={(f - c.from) * 0.5} />
      <div style={{ position: "absolute", left: 60, top: 236 }}>
        <Num n={1} of={3} at={c.first} label="एउटै १००, पूरै देश" />
      </div>
      <div style={{ position: "absolute", left: 60, top: 330, display: "flex", gap: 14 }}>
        {[
          ["NATIONWIDE", c.nation],
          ["CENTRALIZED", c.central],
        ].map(([t, a]) => {
          const p = ramp(f, a as number, (a as number) + 10, ease.snap);
          return (
            <div key={t as string} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px)`, fontFamily: F.en, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: L.blue, background: L.blueSoft, padding: "8px 18px", borderRadius: 999 }}>
              {t}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 60, top: 408 }}>
        <Proposed at={c.first + 6} />
      </div>

      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="mp-top" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#f3ead6" />
          </linearGradient>
          <linearGradient id="mp-call" x1="0" x2="1">
            <stop offset="0" stopColor={L.red} />
            <stop offset="1" stopColor={L.blue} />
          </linearGradient>
          <linearGradient id="mp-disp" x1="0" x2="1">
            <stop offset="0" stopColor={L.blue} />
            <stop offset="1" stopColor={L.green} />
          </linearGradient>
          <linearGradient id="mp-spoke" x1="0" x2="1">
            <stop offset="0" stopColor={L.blue} stopOpacity={0.7} />
            <stop offset="1" stopColor={L.blue} stopOpacity={0.15} />
          </linearGradient>
          <filter id="mp-soft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="18" />
          </filter>
        </defs>
        <g opacity={rise}>
          {/* ground shadow */}
          <path d={outline(-H - 4)} fill="rgba(14,26,51,.32)" filter="url(#mp-soft)" transform="translate(0 26)" />
          {/* the slab wall: stacked outlines from the bottom up */}
          {Array.from({ length: layers }, (_, i) => {
            const z = -H + (H * i) / (layers - 1);
            const col = i === 0 ? "#8a6a2c" : i < layers - 1 ? "#b58a3f" : "#c99a49";
            return (
              <g key={i}>
                <path d={outline(z)} fill={col} />
                <path d={claim(z)} fill={col} />
              </g>
            );
          })}
          {/* top face */}
          <path d={outline(0)} fill="url(#mp-top)" stroke={L.gold} strokeWidth={3} strokeLinejoin="round" />
          <path d={claim(0)} fill="url(#mp-top)" stroke={L.gold} strokeWidth={3} strokeLinejoin="round" />
          {/* district dots */}
          {DOTS.map(([x, y], i) => {
            const q = P.p(x, y, 0);
            const dist = Math.hypot(x - HUB[0], y - HUB[1]);
            const w = nat >= 0 ? ramp(nat, dist / 22, dist / 22 + 8) : 0;
            const r = (1.6 + w * 1.1) * (P.scaleAt(x, y) / 1.0);
            return <circle key={i} cx={q[0]} cy={q[1]} r={r} fill={w > 0.05 ? L.blue : "#b9b3a3"} opacity={0.35 + w * 0.5} />;
          })}
          {/* the Himalaya */}
          {NORTH.map(([x, y, h], i) => {
            const g = ramp(f, c.from + 4 + i * 0.4, c.from + 18 + i * 0.4, ease.out);
            if (g <= 0) return null;
            const w = 17;
            const top = P.p(x, y, h * g), bl = P.p(x - w, y, 0), br = P.p(x + w, y, 0), bm = P.p(x + 2, y + 6, 0);
            const k = 0.36;
            const sl = [top[0] + (bl[0] - top[0]) * k, top[1] + (bl[1] - top[1]) * k];
            const sm = [top[0] + (bm[0] - top[0]) * k * 1.15, top[1] + (bm[1] - top[1]) * k * 1.15];
            const sr = [top[0] + (br[0] - top[0]) * k, top[1] + (br[1] - top[1]) * k];
            const pt = (q: number[]) => `${q[0]} ${q[1]}`;
            return (
              <g key={i}>
                <path d={`M ${pt(bl)} L ${pt(top)} L ${pt(bm)} Z`} fill="#9c8a6d" />
                <path d={`M ${pt(bm)} L ${pt(top)} L ${pt(br)} Z`} fill="#7c6c55" />
                <path d={`M ${pt(sl)} L ${pt(top)} L ${pt(sm)} L ${(sl[0] + sm[0]) / 2} ${(sl[1] + sm[1]) / 2 - 3} Z`} fill="#fbf8f1" />
                <path d={`M ${pt(sm)} L ${pt(top)} L ${pt(sr)} L ${(sm[0] + sr[0]) / 2} ${(sm[1] + sr[1]) / 2 - 2} Z`} fill="#d6dbe4" />
              </g>
            );
          })}
          {/* spokes: every part of the country to one 100 */}
          {SP.map((d, i) => (
            <Arc key={i} id="mp-spoke" P={P} a={d} b={HUB} lift={60} p={ramp(f, c.central + 4 + i, c.central + 18 + i)} color={L.blue} width={2.6} />
          ))}
          {/* Surkhet ripples, Kathmandu ripples */}
          <Ripple P={P} c={SUR} f={f} color={L.red} on={surOn} />
          <Ripple P={P} c={KTM} f={f} color={L.red} on={ktmOn * (1 - team)} />
          <Ripple P={P} c={KTM} f={f} color={L.green} on={team} r={60} />
          {/* the call: Surkhet → hub; the hand-off: hub → Kathmandu police */}
          <Arc id="mp-call" P={P} a={SUR} b={HUB} lift={170} p={callArc} color={L.red} width={7} packet={(f - c.surkhet) / 30} />
          <Arc id="mp-disp" P={P} a={HUB} b={KTM} lift={170} p={dispArc} color={L.green} width={7} packet={(f - c.coord) / 30} />
          {/* hub: a beam up to a floating 100 disc */}
          {hubOn > 0 ? (
            <g>
              <ellipse cx={hubG[0]} cy={hubG[1]} rx={34 * hubOn} ry={12 * hubOn} fill={L.blue} opacity={0.25} />
              <line x1={hubG[0]} y1={hubG[1]} x2={hubT[0]} y2={hubT[1]} stroke={L.blue} strokeWidth={4} strokeDasharray="6 6" />
              <g transform={`translate(${hubT[0]} ${hubT[1]}) scale(${hubOn})`}>
                <circle r={74} fill={L.blue} opacity={0.12} />
                <circle r={56} fill={L.ink} stroke="#fff" strokeWidth={5} />
                <text y={16} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={50} fill="#fff">१००</text>
                <g transform="translate(0 92)">
                  <rect x={-150} y={-24} width={300} height={44} rx={22} fill="#fff" stroke={L.blue} strokeWidth={2.5} />
                  <text y={8} textAnchor="middle" fontFamily={F.dev} fontWeight={700} fontSize={25} fill={L.ink}>राष्ट्रिय समन्वय केन्द्र</text>
                </g>
              </g>
            </g>
          ) : null}
          {/* pins */}
          <Pin x={surS[0]} y={surS[1]} color={L.red} s={surOn} icon="phone" />
          <Pin x={ktmS[0]} y={ktmS[1]} color={team > 0.5 ? L.green : L.red} s={ktmOn} icon={policeOn > 0.5 ? "shield" : "alert"} />
          {surOn > 0 ? (
            <text x={surS[0]} y={surS[1] + 40} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={32} fill={L.ink} opacity={surOn}>सुर्खेत</text>
          ) : null}
          {ktmOn > 0 ? (
            <text x={ktmS[0]} y={ktmS[1] + 40} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={32} fill={L.ink} opacity={ktmOn}>काठमाडौं</text>
          ) : null}
        </g>
      </svg>

      {/* the caller's phone, floating over Surkhet */}
      {cardP > 0 ? (
        <div style={{ position: "absolute", left: Math.max(40, surS[0] - 150), top: surS[1] - 420, width: 300, transform: `translateY(${(1 - cardP) * 30}px) scale(${0.85 + 0.15 * cardP})`, opacity: Math.min(1, cardP * 1.4) * (1 - ramp(f, c.duty, c.duty + 10)) }}>
          <div style={{ borderRadius: 34, padding: "20px 22px 22px", background: "rgba(255,253,248,.94)", border: "1.5px solid rgba(14,26,51,.12)", boxShadow: "0 30px 60px -24px rgba(14,26,51,.45)" }}>
            <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 22, color: L.sub }}>कल गर्दै · सुर्खेतबाट</div>
            <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 64, color: L.ink, lineHeight: 1.05 }}>१००</div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6 }}>
              <span style={{ width: 14, height: 14, borderRadius: 99, background: L.green }} />
              <span style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 26, color: L.green }}>केन्द्रमा जोडियो</span>
            </div>
          </div>
          <div style={{ width: 2, height: 90, margin: "0 auto", background: "linear-gradient(180deg, rgba(14,26,51,.35), rgba(14,26,51,0))" }} />
        </div>
      ) : null}

      {/* status chips */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 1230, opacity: chips }}>
        <div style={{ padding: "26px 30px", borderRadius: 30, background: "rgba(255,253,248,.92)", border: "1.5px solid rgba(14,26,51,.1)", boxShadow: "0 30px 70px -30px rgba(14,26,51,.45)", display: "flex", flexDirection: "column", gap: 18 }}>
          <StepRow label="खबर प्राप्त भयो" on={c.surkhet + 6} done={c.ktm} size={34} />
          <StepRow label="सम्बन्धित टोलीलाई जानकारी" on={c.surkhet + 9} done={c.coord + 8} size={34} />
          <StepRow label="सहयोगका लागि टोली खटियो" on={c.surkhet + 12} done={c.own + 6} size={34} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
