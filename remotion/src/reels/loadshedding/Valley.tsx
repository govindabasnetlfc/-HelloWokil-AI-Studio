import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rand } from "../traffic-jam/theme";
import { L } from "./kit";

// The Kathmandu Valley at night, drawn as layered SVG so viewers know it at a glance:
// Swayambhu on its wooded hill (eyes, gold spire, light strings), the new Dharahara rising white above
// the roofs, Boudhanath's great dome with its eyes and flag lights, Pashupati's golden roofs, the
// brick pagodas of a Durbar Square, the Himalaya faint behind the rim hills. In between: painted
// concrete houses (pink, mint, yellow, sky blue) with black water tanks, rebar, railings and prayer
// flags on the roofs, and red-brick Newari houses with sloping tile roofs and carved wooden windows.
// Roads with streetlights and vehicles, haze, and a utility pole with a transformer and tangled
// wires in front. Every window, streetlight and landmark light belongs to one of eight neighbourhood
// clusters, so a scene can switch neighbourhoods off and on separately (lvl[c]: 1 lit … 0 dark).

export const CLUSTERS: [number, number][] = [
  [170, 905], // 0 far left (Swayambhu side)
  [530, 880], // 1 far centre (Dharahara)
  [900, 905], // 2 far right (Boudha)
  [240, 1150], // 3 mid left (Durbar Square)
  [760, 1130], // 4 mid right (Pashupati)
  [500, 1420], // 5 near centre (the camera pushes in here)
  [930, 1480], // 6 near right
  [120, 1560], // 7 near left
];
const NC = CLUSTERS.length;
const nearest = (x: number, y: number) => {
  let b = 0;
  let bd = Infinity;
  CLUSTERS.forEach(([cx, cy], i) => {
    const d = (x - cx) ** 2 + ((y - cy) * 1.6) ** 2;
    if (d < bd) {
      bd = d;
      b = i;
    }
  });
  return b;
};

type Bld = {
  x: number; y: number; w: number; h: number; s: number; row: number; cl: number;
  body: string; side: string; newari: boolean; tanks: number; tankC: string[]; rebar: boolean; rail: boolean; tin: boolean;
  balcony: number; flags: boolean; dish: boolean; floors: number;
};
type RowWin = { base: string; wood: string; lattice: string; warm: string[]; led: string[]; tv: string[]; inv: string[] };
type Geo = {
  blds: Bld[];
  rw: RowWin[]; // window layers per row (so nearer rows hide landmarks behind them)
  glowC: string[]; // warm windows per cluster, for the soft bloom
  lamps: { x: number; y: number; r: number; cl: number }[];
  roads: { y: number; s: number }[];
  hillLights: { x: number; y: number; r: number }[];
  stars: { x: number; y: number; r: number; a: number }[];
};

const ROWS = 15;
const rowY = (r: number) => 800 + 1220 * Math.pow(r / (ROWS - 1), 1.45);
const rowS = (r: number) => 0.17 + 0.95 * Math.pow(r / (ROWS - 1), 1.5);
const ROAD_ROWS = [4, 9]; // a road runs in front of these rows

// landmarks: base point, size, cluster, and the row they stand behind (drawn just before it)
const LM = {
  dharahara: { x: 566, y: 1004, k: 1.0, cl: 1, row: 4 },
  boudha: { x: 862, y: 1000, k: 1.0, cl: 2, row: 4 },
  pashupati: { x: 700, y: 1086, k: 1.15, cl: 4, row: 5 },
  durbar: { x: 250, y: 1236, k: 1.0, cl: 3, row: 7 },
};
// keep the houses directly in front of a landmark low, so it reads
const LOW: { x0: number; x1: number; r0: number; r1: number; max: number }[] = [
  { x0: 760, x1: 980, r0: 4, r1: 6, max: 2 },
  { x0: 620, x1: 790, r0: 5, r1: 6, max: 2 },
  { x0: 110, x1: 410, r0: 7, r1: 8, max: 2 },
  { x0: 530, x1: 610, r0: 4, r1: 5, max: 3 },
];

const PAINT = ["#d58f9f", "#8fc4aa", "#e0c873", "#8fb6e0", "#dcd8ca", "#e09c6a", "#bba5d6", "#9cd0c6", "#e8b9a0", "#c9d77f"];
const BRICK = "#9a4630";
const NIGHT = "#0b1122";
const HAZE = "#1f2a4a";

const mixHex = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (p: number, s: number) => (p >> s) & 255;
  const m = (s: number) => Math.round(ch(pa, s) + (ch(pb, s) - ch(pa, s)) * t);
  return `#${((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1)}`;
};

const buildGeo = (): Geo => {
  const blds: Bld[] = [];
  const rw: RowWin[] = Array.from({ length: ROWS }).map(() => ({ base: "", wood: "", lattice: "", warm: Array(NC).fill(""), led: Array(NC).fill(""), tv: Array(NC).fill(""), inv: Array(NC).fill("") }));
  const glowC: string[] = Array(NC).fill("");
  const lamps: Geo["lamps"] = [];
  const roads: Geo["roads"] = [];
  let seed = 11;
  const R = () => rand(seed++ * 1.37);
  const rect = (x: number, y: number, w: number, h: number) => `M${x.toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}v${h.toFixed(1)}h${(-w).toFixed(1)}Z`;
  for (let r = 0; r < ROWS; r++) {
    const y0 = rowY(r);
    const s = rowS(r);
    const depth = r / (ROWS - 1);
    const lit = rw[r];
    let x = -60 - R() * 80 * s;
    while (x < 1140) {
      const newari = r >= 3 && R() < 0.24;
      const w = (newari ? 100 + R() * 70 : 110 + R() * 110) * s;
      let floors = newari ? 3 + Math.floor(R() * 2) : 3 + Math.floor(R() * 4.2);
      for (const z of LOW) if (r >= z.r0 && r <= z.r1 && x + w > z.x0 && x < z.x1) floors = Math.min(floors, z.max);
      const fh = 62 * s;
      const h = floors * fh + 20 * s;
      const y = y0 + (R() - 0.5) * 18 * s;
      const cl = nearest(x + w / 2, y - h / 2);
      // night colours: the painted facade keeps its hue, darkened; far rows sink into the haze
      const dark = 0.6 + 0.26 * (1 - depth);
      const day = newari ? BRICK : PAINT[Math.floor(R() * PAINT.length)];
      const body = mixHex(mixHex(day, NIGHT, dark), HAZE, (1 - depth) * 0.55);
      const side = mixHex(body, "#000000", 0.38);
      const tankC = [R() < 0.7 ? "#0a0c12" : "#2c4f9a", R() < 0.75 ? "#0a0c12" : "#d8dce4"];
      blds.push({
        x, y, w, h, s, row: r, cl, body, side, newari, floors,
        tanks: !newari && R() < 0.65 ? 1 + Math.floor(R() * 2) : 0,
        tankC,
        rebar: !newari && R() < 0.45,
        rail: !newari && R() < 0.35,
        tin: !newari && R() < 0.1,
        balcony: !newari && R() < 0.5 ? 1 + Math.floor(R() * (floors - 1)) : -1,
        flags: r >= 4 && R() < 0.22,
        dish: !newari && r >= 6 && R() < 0.25,
      });
      // windows: newari = small, deep-set in carved frames, with one wide lattice window (aankhi jhyal)
      const cols = newari ? Math.max(2, Math.min(3, Math.round(w / (50 * s)))) : Math.max(2, Math.min(4, Math.round(w / (44 * s))));
      const ww = (newari ? 14 : 16) * s, wh = (newari ? 20 : 22) * s;
      const gap = (w - cols * ww) / (cols + 1);
      for (let fl = 0; fl < floors; fl++) {
        const wy = y - h + 24 * s + fl * fh + 14 * s;
        const wide = newari && fl === 1;
        for (let c = 0; c < cols; c++) {
          let wx = x + gap + c * (ww + gap);
          let wW = ww;
          if (wide) {
            if (c > 0) continue;
            wx = x + w * 0.2;
            wW = w * 0.6;
          }
          const rr = rect(wx, wy, wW, wh);
          lit.base += rr;
          if (newari && s > 0.3) {
            lit.wood += rect(wx - 3 * s, wy - 3 * s, wW + 6 * s, wh + 6 * s);
            if (wide) for (let q = 1; q < 6; q++) lit.lattice += `M${(wx + (wW * q) / 6).toFixed(1)} ${wy.toFixed(1)}v${wh.toFixed(1)}`;
            else lit.lattice += `M${(wx + wW / 2).toFixed(1)} ${wy.toFixed(1)}v${wh.toFixed(1)}`;
          }
          const k = R();
          if (k < (newari ? 0.42 : 0.34)) {
            lit.warm[cl] += rr;
            glowC[cl] += rr;
          }
          else if (k < 0.5) lit.led[cl] += rr;
          else if (k < 0.54) lit.tv[cl] += rr;
          else if (k < 0.575) lit.inv[cl] += rr; // dark in normal times; a faint inverter lamp in a blackout
        }
      }
      x += w + (R() < 0.1 ? 30 * s : 2 * s);
    }
    if (ROAD_ROWS.includes(r)) {
      roads.push({ y: y0 + 26 * s, s });
      for (let lx = 30 + R() * 60; lx < 1080; lx += 150 * s + 60 * s) lamps.push({ x: lx, y: y0 + 10 * s, r: 7 * s + 2, cl: nearest(lx, y0) });
    }
  }
  const hillLights = Array.from({ length: 46 }).map((_, i) => ({ x: 340 + rand(i * 4.1 + 2) * 740, y: 700 + rand(i * 2.9 + 5) * 60, r: 1.4 + rand(i + 9) * 1.6 }));
  const stars = Array.from({ length: 70 }).map((_, i) => ({ x: rand(i * 3.3 + 1) * 1080, y: rand(i * 6.1 + 3) * 520, r: 0.8 + rand(i * 1.7) * 1.4, a: 0.25 + rand(i * 8.3) * 0.6 }));
  return { blds, rw, glowC, lamps, roads, hillLights, stars };
};

// Light level per cluster from a list of [frame, target] switch events (flickers on each switch).
export const lightAt = (f: number, events: [number, number][], start = 1) => {
  let v = start;
  for (const [a, target] of events) {
    if (f < a) break;
    const k = f - a;
    if (k >= 7) {
      v = target;
      continue;
    }
    const pat = target < v ? [0.35, 0.9, 0.1, 0.6, 0.0, 0.25, 0.0] : [0.3, 0.0, 0.6, 0.2, 0.9, 0.7, 1];
    v = v + (target - v) * (target < v ? 1 - pat[k] : pat[k]);
    break;
  }
  return Math.max(0, Math.min(1, v));
};

export type Cam = { s: number; fx: number; fy: number; rot?: number };

export const Valley: React.FC<{ lvl: number[]; cam: Cam; spark?: number; poleShake?: number; showPole?: boolean; dim?: number; poleOut?: number }> = ({ lvl, cam, spark = -1, poleShake = 0, showPole = true, dim = 0, poleOut = 0 }) => {
  const f = useCurrentFrame();
  const g = useMemo(buildGeo, []);
  const mean = lvl.reduce((a, b) => a + b, 0) / lvl.length;
  const world = `translate(540 960) scale(${cam.s}) rotate(${cam.rot ?? 0}) translate(${-cam.fx} ${-cam.fy})`;
  // the foreground pole moves more than the city (parallax) and slides out on a push-in
  const ps = 1 + (cam.s - 1) * 1.5;
  const fore = `translate(${540 - poleOut * 520} ${960 + poleOut * 260}) scale(${ps}) translate(${-540 - (cam.fx - 540) * 1.35} ${-960 - (cam.fy - 960) * 0.2})`;
  const sk = spark >= 0 ? f - spark : -1;
  const landmarkAt = (row: number) => (
    <>
      {LM.dharahara.row === row ? <Dharahara {...LM.dharahara} lv={lvl[LM.dharahara.cl]} f={f} /> : null}
      {LM.boudha.row === row ? <Boudha {...LM.boudha} lv={lvl[LM.boudha.cl]} f={f} /> : null}
      {LM.pashupati.row === row ? <Pashupati {...LM.pashupati} lv={lvl[LM.pashupati.cl]} f={f} /> : null}
      {LM.durbar.row === row ? <Durbar {...LM.durbar} lv={lvl[LM.durbar.cl]} f={f} /> : null}
    </>
  );
  return (
    <AbsoluteFill style={{ background: L.night }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="vy-sky" x1={0} y1={0} x2={0} y2={1}>
            <stop offset="0" stopColor="#02050e" />
            <stop offset="0.5" stopColor="#0a1430" />
            <stop offset="0.78" stopColor="#1a2448" />
            <stop offset="1" stopColor="#2a2a48" />
          </linearGradient>
          <radialGradient id="vy-glow">
            <stop offset="0" stopColor="#ffb85c" stopOpacity={0.55} />
            <stop offset="0.5" stopColor="#ff9a3c" stopOpacity={0.16} />
            <stop offset="1" stopColor="#ff9a3c" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="vy-gold">
            <stop offset="0" stopColor="#ffd27a" stopOpacity={0.6} />
            <stop offset="1" stopColor="#ffb347" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="vy-white">
            <stop offset="0" stopColor="#eaf4ff" stopOpacity={0.5} />
            <stop offset="1" stopColor="#bcd8ff" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="vy-lamp">
            <stop offset="0" stopColor="#ffd59a" stopOpacity={1} />
            <stop offset="0.25" stopColor="#ffab4a" stopOpacity={0.55} />
            <stop offset="1" stopColor="#ff8a2a" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="vy-moon">
            <stop offset="0" stopColor="#fbf6e6" />
            <stop offset="0.6" stopColor="#e6e2d2" />
            <stop offset="1" stopColor="#cfcbb9" />
          </radialGradient>
          <radialGradient id="vy-halo">
            <stop offset="0" stopColor="#cfe0ff" stopOpacity={0.35} />
            <stop offset="1" stopColor="#cfe0ff" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="vy-haze" x1={0} y1={0} x2={0} y2={1}>
            <stop offset="0" stopColor="#3a3f63" stopOpacity={0} />
            <stop offset="0.35" stopColor="#3a3f63" stopOpacity={0.3} />
            <stop offset="1" stopColor="#141a33" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="vy-snow" x1={0} y1={0} x2={0} y2={1}>
            <stop offset="0" stopColor="#b7c6e6" stopOpacity={0.42} />
            <stop offset="0.4" stopColor="#4a5a86" stopOpacity={0.24} />
            <stop offset="1" stopColor="#1c2648" stopOpacity={0.1} />
          </linearGradient>
          <linearGradient id="vy-dome" x1={0} y1={0} x2={1} y2={0}>
            <stop offset="0" stopColor="#9aa6bf" />
            <stop offset="0.6" stopColor="#e9eef6" />
            <stop offset="1" stopColor="#c3cbdb" />
          </linearGradient>
          <linearGradient id="vy-goldv" x1={0} y1={0} x2={1} y2={0}>
            <stop offset="0" stopColor="#8a5a16" />
            <stop offset="0.5" stopColor="#f2c24e" />
            <stop offset="1" stopColor="#b07a22" />
          </linearGradient>
          <filter id="vy-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={5} />
          </filter>
        </defs>
        <g transform={world}>
          {/* sky, stars, moon */}
          <rect x={-800} y={-900} width={2680} height={1760} fill="url(#vy-sky)" />
          {g.stars.map((st, i) => (
            <circle key={i} cx={st.x} cy={st.y} r={st.r} fill="#dfe8ff" opacity={st.a * (0.7 + 0.3 * Math.sin(f / 9 + i))} />
          ))}
          <circle cx={860} cy={300} r={110} fill="url(#vy-halo)" />
          <circle cx={860} cy={300} r={34} fill="url(#vy-moon)" />
          {/* Himalaya in moonlight: snow faces lit from the left */}
          <path d="M -200 700 L -60 640 L 20 600 L 90 560 L 130 585 L 190 520 L 240 560 L 300 540 L 360 470 L 420 530 L 470 515 L 540 560 L 600 505 L 650 470 L 700 520 L 770 500 L 830 455 L 890 525 L 960 540 L 1020 500 L 1100 560 L 1280 610 L 1280 760 L -200 760 Z" fill="url(#vy-snow)" />
          <path d="M 190 520 L 214 546 L 200 552 L 176 538 Z M 360 470 L 392 506 L 372 512 L 346 488 Z M 650 470 L 676 500 L 660 506 L 636 486 Z M 830 455 L 862 494 L 842 500 L 816 474 Z M 1020 500 L 1046 528 L 1030 534 L 1006 514 Z" fill="#dfe8ff" opacity={0.28} />
          {/* rim hills (Shivapuri / Chandragiri) with scattered village lights */}
          <path d="M -200 760 C -40 690 80 700 200 670 C 320 640 420 690 540 680 C 660 670 760 640 880 662 C 980 680 1080 690 1280 700 L 1280 880 L -200 880 Z" fill="#0c142a" />
          {g.hillLights.map((h, i) => (
            <circle key={i} cx={h.x} cy={h.y + (h.x > 540 ? -10 : 0)} r={h.r} fill="#ffd28a" opacity={0.55 + 0.3 * Math.sin(f / 13 + i)} />
          ))}
          <path d="M -200 800 C 0 760 160 770 300 752 C 460 732 600 770 760 758 C 900 748 1020 770 1280 780 L 1280 900 L -200 900 Z" fill="#0e1730" />
          {/* Swayambhu on its wooded hill */}
          <Swayambhu x={150} y={718} k={1.12} lv={lvl[0]} f={f} />
          {/* city sky-glow: dims as neighbourhoods go dark */}
          <ellipse cx={540} cy={830} rx={900} ry={170} fill="url(#vy-glow)" opacity={0.25 + 0.75 * mean} />
          {/* buildings, far to near; landmarks behind their row; a road in front of the road rows */}
          {g.blds.map((b, i) => {
            const firstOfRow = i === 0 || g.blds[i - 1].row !== b.row;
            const lastOfRow = i + 1 === g.blds.length || g.blds[i + 1].row !== b.row;
            const road = lastOfRow && ROAD_ROWS.includes(b.row) ? g.roads[ROAD_ROWS.indexOf(b.row)] : null;
            return (
              <React.Fragment key={i}>
                {firstOfRow ? landmarkAt(b.row) : null}
                <Building b={b} lv={lvl[b.cl]} f={f} />
                {lastOfRow ? <RowWindows w={g.rw[b.row]} lvl={lvl} f={f} /> : null}
                {road ? <Road y={road.y} s={road.s} f={f} lamps={g.lamps.filter((l) => Math.abs(l.y - (road.y - 16 * road.s)) < 40)} lvl={lvl} /> : null}
              </React.Fragment>
            );
          })}
          {/* soft bloom of the warm windows */}
          {lvl.map((v, c) =>
            v > 0 ? (
              <g key={c} filter="url(#vy-blur)" opacity={v * 0.6}>
                <path d={g.glowC[c]} fill="#ffb347" />
              </g>
            ) : null,
          )}
          {/* neighbourhood glow */}
          {CLUSTERS.map(([cx, cy], c) => (
            <ellipse key={c} cx={cx} cy={cy} rx={300 * (0.6 + (cy - 800) / 1400)} ry={120 * (0.6 + (cy - 800) / 1400)} fill="url(#vy-glow)" opacity={0.36 * lvl[c]} style={{ mixBlendMode: "screen" }} />
          ))}
          {/* haze drifting over the city */}
          <rect x={-800} y={760 + Math.sin(f / 60) * 10} width={2680} height={520} fill="url(#vy-haze)" opacity={0.8 - dim * 0.3} />
        </g>
        {/* foreground: utility pole, transformer, wires (silhouette with a faint rim) */}
        {showPole ? (
          <g transform={`${fore} translate(${poleShake * Math.sin(f * 2.3)} 0)`}>
            <Pole f={f} spark={sk} />
          </g>
        ) : null}
        {/* a short spark burst at the transformer */}
        {sk >= 0 && sk < 8 ? (
          <g transform={fore}>
            {Array.from({ length: 12 }).map((_, i) => {
              const a = rand(i * 3.3 + spark) * Math.PI * 2;
              const d = (8 + sk * 9) * (0.5 + rand(i + spark));
              return <circle key={i} cx={128 + Math.cos(a) * d} cy={1222 + Math.sin(a) * d + sk * sk * 0.8} r={2.6 - sk * 0.25} fill={i % 2 ? "#e9fbff" : L.cyan} opacity={1 - sk / 8} />;
            })}
            <circle cx={128} cy={1222} r={40 + sk * 6} fill={L.cyanHi} opacity={(1 - sk / 8) * 0.5} filter="url(#vy-blur)" />
          </g>
        ) : null}
      </svg>
      {dim ? <AbsoluteFill style={{ background: L.night, opacity: dim }} /> : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- houses
const RowWindows: React.FC<{ w: RowWin; lvl: number[]; f: number }> = ({ w, lvl, f }) => (
  <g>
    <path d={w.base} fill="#16203a" />
    {lvl.map((v, c) => (
      <g key={c}>
        {w.inv[c] ? <path d={w.inv[c]} fill="#dfe9ff" opacity={(1 - v) * 0.42 * (0.9 + 0.1 * Math.sin(f / 7 + c))} /> : null}
        {v > 0 && w.warm[c] ? <path d={w.warm[c]} fill={L.warm} opacity={v} /> : null}
        {v > 0 && w.led[c] ? <path d={w.led[c]} fill={L.led} opacity={v * 0.92} /> : null}
        {v > 0 && w.tv[c] ? <path d={w.tv[c]} fill="#7fb4ff" opacity={v * (0.55 + 0.35 * Math.abs(Math.sin(f * 0.9 + c * 2)))} /> : null}
      </g>
    ))}
    {w.wood ? <path d={w.wood} fill="none" stroke="#3a2214" strokeWidth={3} strokeLinejoin="round" /> : null}
    {w.lattice ? <path d={w.lattice} fill="none" stroke="#3a2214" strokeWidth={2} /> : null}
  </g>
);

const Building: React.FC<{ b: Bld; lv: number; f: number }> = ({ b, lv, f }) => {
  const { x, y, w, h, s } = b;
  const top = y - h;
  const sideW = 14 * s;
  const near = s > 0.42;
  const fh = 62 * s;
  return (
    <g>
      {/* side face */}
      <path d={`M${x + w} ${top} l${sideW} ${-6 * s} V${y} H${x + w} Z`} fill={b.side} />
      <rect x={x} y={top} width={w} height={h + 4} fill={b.body} />
      {/* faint warm wash from the street when lit */}
      <rect x={x} y={y - h * 0.4} width={w} height={h * 0.4 + 4} fill="#ff9a3c" opacity={lv * 0.07} />
      {b.newari ? (
        <g>
          {/* brick courses + a wooden band between floors */}
          {near ? <path d={Array.from({ length: b.floors }).map((_, k) => `M${x} ${(top + 20 * s + k * fh + fh - 4 * s).toFixed(1)}h${w.toFixed(1)}`).join("")} stroke="#2b160f" strokeWidth={3 * s} /> : null}
          {/* sloping tile roof with overhang and struts */}
          <path d={`M${x - 18 * s} ${top + 6 * s} L${x + w * 0.5} ${top - 30 * s} L${x + w + 18 * s} ${top + 6 * s} Z`} fill={mixHex("#3a221c", "#0b1122", 0.35)} />
          <path d={`M${x - 18 * s} ${top + 6 * s} L${x + w + 18 * s} ${top + 6 * s}`} stroke="#160c09" strokeWidth={3 * s} />
          {near ? [0.12, 0.5, 0.88].map((q, k) => <path key={k} d={`M${x + w * q} ${top + 6 * s} l${(q - 0.5) * 18 * s} ${16 * s}`} stroke="#2b160f" strokeWidth={3 * s} />) : null}
        </g>
      ) : (
        <g>
          {/* parapet */}
          <rect x={x - 2 * s} y={top - 4 * s} width={w + 4 * s} height={6 * s} fill={mixHex(b.body, "#ffffff", 0.08)} />
          {/* a balcony slab with railing */}
          {near && b.balcony > 0 ? (
            <g>
              <rect x={x - 6 * s} y={top + 20 * s + b.balcony * fh} width={w + 12 * s} height={5 * s} fill={mixHex(b.body, "#ffffff", 0.1)} />
              <path d={`M${x - 6 * s} ${top + 20 * s + b.balcony * fh - 16 * s} h${w + 12 * s}`} stroke={mixHex(b.body, "#000000", 0.3)} strokeWidth={2 * s} />
            </g>
          ) : null}
          {b.tin ? <path d={`M${x + w * 0.12} ${top - 4 * s} L${x + w * 0.12} ${top - 30 * s} L${x + w * 0.7} ${top - 40 * s} L${x + w * 0.7} ${top - 4 * s} Z`} fill={mixHex("#4a6a8a", NIGHT, 0.55)} /> : null}
          {/* water tanks (black Sintex, some blue or white) */}
          {!b.tin && b.tanks
            ? Array.from({ length: b.tanks }).map((_, k) => {
                const tx = x + w * (0.16 + k * 0.4);
                return (
                  <g key={k}>
                    <rect x={tx} y={top - 32 * s} width={24 * s} height={28 * s} rx={6 * s} fill={mixHex(b.tankC[k], NIGHT, 0.35)} />
                    <rect x={tx + 3 * s} y={top - 36 * s} width={18 * s} height={6 * s} rx={3 * s} fill={mixHex(b.tankC[k], NIGHT, 0.35)} />
                    <path d={`M${tx + 4 * s} ${top - 24 * s} h${16 * s} M${tx + 4 * s} ${top - 14 * s} h${16 * s}`} stroke="#000" strokeWidth={1.5 * s} opacity={0.4} />
                  </g>
                );
              })
            : null}
          {/* rebar left for the next floor */}
          {b.rebar ? (
            <g stroke="#3a4462" strokeWidth={2 * s}>
              {[0.06, 0.94].map((q, k) => (
                <path key={k} d={`M${x + w * q} ${top - 4 * s} l${-2 * s} ${-26 * s} M${x + w * q + 5 * s} ${top - 4 * s} l${2 * s} ${-24 * s}`} />
              ))}
            </g>
          ) : null}
          {b.rail && near ? <path d={`M${x + 4 * s} ${top - 4 * s} v${-16 * s} h${w - 8 * s} v${16 * s}`} fill="none" stroke="#2a3350" strokeWidth={2.4 * s} /> : null}
          {b.dish ? (
            <g>
              <ellipse cx={x + w * 0.8} cy={top - 16 * s} rx={10 * s} ry={13 * s} fill="#9aa3b5" opacity={0.6} transform={`rotate(-25 ${x + w * 0.8} ${top - 16 * s})`} />
              <path d={`M${x + w * 0.8} ${top - 6 * s} v${-8 * s}`} stroke="#444" strokeWidth={2 * s} />
            </g>
          ) : null}
        </g>
      )}
      {/* prayer flags strung from the roof */}
      {b.flags ? <Flags x0={x + w * 0.05} x1={x + w * 0.95} y={top - (b.newari ? 26 : 30) * s} s={s} f={f} /> : null}
      {/* no street or window light on the walls in a blackout */}
      {lv < 1 ? <rect x={x - 3 * s} y={top - 44 * s} width={w + sideW + 6 * s} height={h + 48 * s} fill="#040811" opacity={(1 - lv) * 0.5} /> : null}
    </g>
  );
};

const FLAG_C = ["#3b6fd1", "#e9ecf2", "#d33a2f", "#2f9a5a", "#e8c23a"];
const Flags: React.FC<{ x0: number; x1: number; y: number; s: number; f: number }> = ({ x0, x1, y, s, f }) => {
  const n = Math.max(5, Math.round((x1 - x0) / (9 * s)));
  const sag = 12 * s;
  return (
    <g>
      <path d={`M${x0} ${y - 10 * s} v${12 * s} M${x1} ${y - 10 * s} v${12 * s}`} stroke="#2a2a35" strokeWidth={2 * s} />
      <path d={`M${x0} ${y - 10 * s} Q${(x0 + x1) / 2} ${y - 10 * s + sag * 2} ${x1} ${y - 10 * s}`} fill="none" stroke="#5a5a66" strokeWidth={1 * s} />
      {Array.from({ length: n }).map((_, i) => {
        const t = (i + 0.5) / n;
        const fx = x0 + (x1 - x0) * t;
        const fy = y - 10 * s + sag * 2 * 2 * t * (1 - t);
        const flap = Math.sin(f / 5 + i) * 1.5 * s;
        return <rect key={i} x={fx - 3 * s} y={fy} width={6 * s} height={8 * s + flap} fill={mixHex(FLAG_C[i % 5], NIGHT, 0.45)} />;
      })}
    </g>
  );
};

const Road: React.FC<{ y: number; s: number; f: number; lamps: Geo["lamps"]; lvl: number[] }> = ({ y, s, f, lamps, lvl }) => {
  const cars = Array.from({ length: 7 }).map((_, i) => {
    const dir = i % 2 ? 1 : -1;
    const speed = (2.2 + rand(i * 2.1) * 1.6) * s * 2;
    const x = (((rand(i * 7.3) * 1400 + f * speed * dir) % 1400) + 1400) % 1400 - 160;
    return { x, dir, lane: dir > 0 ? 0 : 1, bike: i % 3 === 0 };
  });
  return (
    <g>
      <rect x={-200} y={y - 22 * s} width={1480} height={30 * s} fill="#0b0f1a" />
      <rect x={-200} y={y - 8 * s} width={1480} height={1.5 * s} fill="#2a3048" opacity={0.6} />
      {lamps.map((l, i) => {
        const v = lvl[l.cl];
        return (
          <g key={i}>
            <line x1={l.x} y1={l.y} x2={l.x} y2={l.y - 46 * s} stroke="#141a2c" strokeWidth={3 * s} />
            <circle cx={l.x} cy={l.y - 46 * s} r={l.r * 5} fill="url(#vy-lamp)" opacity={v * 0.9} />
            <circle cx={l.x} cy={l.y - 46 * s} r={l.r * 0.6} fill={v > 0.2 ? "#fff1d0" : "#30364a"} />
          </g>
        );
      })}
      {cars.map((c, i) => {
        const cy = y - 14 * s + c.lane * 10 * s;
        const len = c.bike ? 10 : 16;
        return (
          <g key={i}>
            <rect x={c.x - len * s} y={cy - 6 * s} width={len * 2 * s} height={10 * s} rx={3 * s} fill="#05070c" />
            <circle cx={c.x + c.dir * len * s} cy={cy} r={2.6 * s + 0.6} fill={c.dir > 0 ? "#fff6dc" : "#ff4a3a"} />
            {c.dir > 0 ? <path d={`M${c.x + len * s} ${cy - 2 * s} l${60 * s} ${-8 * s} v${18 * s} Z`} fill="#fff3d0" opacity={0.18} /> : null}
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- landmarks
// Buddha eyes on a gold harmika (two eyes, the third eye, the "1"-shaped nose).
const Eyes: React.FC<{ cx: number; cy: number; w: number }> = ({ cx, cy, w }) => (
  <g>
    <path d={`M${cx - w * 0.42} ${cy} q${w * 0.17} ${-w * 0.12} ${w * 0.34} 0 q${-w * 0.17} ${w * 0.08} ${-w * 0.34} 0 Z`} fill="#0d0d12" />
    <path d={`M${cx + w * 0.08} ${cy} q${w * 0.17} ${-w * 0.12} ${w * 0.34} 0 q${-w * 0.17} ${w * 0.08} ${-w * 0.34} 0 Z`} fill="#0d0d12" />
    <circle cx={cx - w * 0.25} cy={cy - w * 0.005} r={w * 0.035} fill="#2a4bd0" />
    <circle cx={cx + w * 0.25} cy={cy - w * 0.005} r={w * 0.035} fill="#2a4bd0" />
    <path d={`M${cx - w * 0.44} ${cy - w * 0.14} q${w * 0.19} ${-w * 0.08} ${w * 0.36} 0 M${cx + w * 0.08} ${cy - w * 0.14} q${w * 0.19} ${-w * 0.08} ${w * 0.36} 0`} fill="none" stroke="#0d0d12" strokeWidth={w * 0.04} />
    <path d={`M${cx - w * 0.03} ${cy + w * 0.06} q${w * 0.07} ${-w * 0.02} ${w * 0.03} ${w * 0.1} q${-w * 0.02} ${w * 0.06} ${w * 0.04} ${w * 0.08}`} fill="none" stroke="#c23a2a" strokeWidth={w * 0.04} />
    <circle cx={cx} cy={cy - w * 0.2} r={w * 0.03} fill="#c23a2a" />
  </g>
);

// 13-step gold spire and umbrella (shared by both stupas)
const Spire: React.FC<{ cx: number; base: number; w: number; h: number }> = ({ cx, base, w, h }) => (
  <g>
    <path d={`M${cx - w / 2} ${base} L${cx - w * 0.14} ${base - h} L${cx + w * 0.14} ${base - h} L${cx + w / 2} ${base} Z`} fill="url(#vy-goldv)" />
    {Array.from({ length: 12 }).map((_, i) => {
      const t = (i + 1) / 13;
      const ww = w / 2 - (w / 2 - w * 0.14) * t;
      return <path key={i} d={`M${cx - ww} ${base - h * t} h${ww * 2}`} stroke="#6b440f" strokeWidth={Math.max(1, w * 0.03)} opacity={0.8} />;
    })}
    <path d={`M${cx - w * 0.42} ${base - h - w * 0.04} Q${cx} ${base - h - w * 0.32} ${cx + w * 0.42} ${base - h - w * 0.04} Z`} fill="url(#vy-goldv)" />
    <path d={`M${cx} ${base - h - w * 0.22} l${w * 0.05} ${-w * 0.3} l${w * 0.05} ${w * 0.3} Z`} transform={`translate(${-w * 0.05} 0)`} fill="#f2c24e" />
  </g>
);

const LightStrings: React.FC<{ top: [number, number]; ends: [number, number][]; lv: number; f: number; w?: number }> = ({ top, ends, lv, f, w = 2 }) => (
  <g opacity={lv}>
    {ends.map(([ex, ey], i) => (
      <path key={i} d={`M${top[0]} ${top[1]} Q${(top[0] + ex) / 2} ${(top[1] + ey) / 2 + 20} ${ex} ${ey}`} fill="none" stroke={i % 2 ? "#ffe28a" : "#ffcf6a"} strokeWidth={w} strokeDasharray={`${w} ${w * 2.4}`} strokeDashoffset={-f * 0.3} />
    ))}
  </g>
);

const Swayambhu: React.FC<{ x: number; y: number; k: number; lv: number; f: number }> = ({ x, y, k, lv, f }) => (
  <g>
    {/* wooded hill */}
    <path d={`M${x - 260} ${y + 120} C${x - 200} ${y + 30} ${x - 110} ${y - 6} ${x - 40} ${y - 14} C${x} ${y - 20} ${x + 40} ${y - 18} ${x + 80} ${y - 8} C${x + 150} ${y + 10} ${x + 220} ${y + 60} ${x + 300} ${y + 140} Z`} fill="#112a2c" />
    <path d={`M${x - 200} ${y + 50} C${x - 120} ${y + 4} ${x - 60} ${y - 10} ${x} ${y - 14} C${x + 60} ${y - 10} ${x + 140} ${y + 8} ${x + 220} ${y + 60}`} fill="none" stroke="#5a7aa0" strokeWidth={2} opacity={0.35} />
    <path d={Array.from({ length: 18 }).map((_, i) => { const tx = x - 210 + i * 26; const ty = y + 40 - Math.sin((i / 17) * Math.PI) * 52; return `M${tx} ${ty} a14 12 0 1 1 26 0 Z`; }).join("")} fill="#163538" />
    {/* the long stairway lit with lamps */}
    {Array.from({ length: 9 }).map((_, i) => (
      <circle key={i} cx={x + 20 + i * 11} cy={y + 2 + i * 12} r={2.2} fill="#ffd28a" opacity={0.85 * lv} />
    ))}
    <ellipse cx={x} cy={y - 60 * k} rx={110 * k} ry={90 * k} fill="url(#vy-gold)" opacity={0.6 * lv} />
    {/* platform, white dome, harmika with eyes, spire */}
    <rect x={x - 62 * k} y={y - 18 * k} width={124 * k} height={10 * k} fill={lv > 0.3 ? "#cfd6e4" : "#3a4258"} />
    <path d={`M${x - 52 * k} ${y - 18 * k} Q${x - 52 * k} ${y - 74 * k} ${x} ${y - 76 * k} Q${x + 52 * k} ${y - 74 * k} ${x + 52 * k} ${y - 18 * k} Z`} fill={lv > 0.3 ? "url(#vy-dome)" : "#3a4258"} />
    <rect x={x - 17 * k} y={y - 100 * k} width={34 * k} height={26 * k} fill="url(#vy-goldv)" />
    <Eyes cx={x} cy={y - 88 * k} w={30 * k} />
    <Spire cx={x} base={y - 100 * k} w={30 * k} h={62 * k} />
    <LightStrings top={[x, y - 160 * k]} ends={[[x - 120 * k, y - 10], [x - 70 * k, y - 14], [x + 70 * k, y - 14], [x + 120 * k, y - 10]]} lv={lv} f={f} w={1.6} />
  </g>
);

const Dharahara: React.FC<{ x: number; y: number; k: number; lv: number; f: number }> = ({ x, y, k, lv, f }) => {
  const H = 360 * k;
  const b = 30 * k;
  const t = 19 * k;
  const lit = lv > 0.3;
  const body = lit ? "#e9eef6" : "#2c3550";
  const shade = lit ? "#b9c3d6" : "#202840";
  return (
    <g>
      <ellipse cx={x} cy={y - H * 0.55} rx={70 * k} ry={H * 0.6} fill="url(#vy-white)" opacity={0.7 * lv} />
      {/* plinth */}
      <rect x={x - 48 * k} y={y - 26 * k} width={96 * k} height={26 * k} fill={shade} />
      <rect x={x - 40 * k} y={y - 40 * k} width={80 * k} height={16 * k} fill={body} />
      {/* tapering octagonal shaft: lit face + shaded face, bands, small windows */}
      <path d={`M${x - b} ${y - 40 * k} L${x - t} ${y - H} L${x + t} ${y - H} L${x + b} ${y - 40 * k} Z`} fill={body} />
      <path d={`M${x + b * 0.35} ${y - 40 * k} L${x + t * 0.35} ${y - H} L${x + t} ${y - H} L${x + b} ${y - 40 * k} Z`} fill={shade} />
      {Array.from({ length: 7 }).map((_, i) => {
        const yy = y - 40 * k - ((H - 40 * k) * (i + 1)) / 8;
        const ww = b - ((b - t) * (i + 1)) / 8;
        return <rect key={i} x={x - ww - 1} y={yy} width={ww * 2 + 2} height={3 * k} fill={lit ? "#c9d1e0" : "#1a2036"} />;
      })}
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={i} x={x - 4 * k} y={y - 70 * k - i * 42 * k} width={6 * k} height={12 * k} rx={2} fill={lit ? "#ffd27a" : "#141a2c"} opacity={0.9} />
      ))}
      {/* the viewing gallery, then the bell-shaped crown and pinnacle */}
      <rect x={x - t - 10 * k} y={y - H - 6 * k} width={(t + 10 * k) * 2} height={8 * k} fill={body} />
      <rect x={x - t - 6 * k} y={y - H - 22 * k} width={(t + 6 * k) * 2} height={16 * k} fill={lit ? "#8fa2c8" : "#1a2036"} />
      {[-1, 0, 1].map((d) => (
        <rect key={d} x={x + d * 10 * k - 3 * k} y={y - H - 20 * k} width={6 * k} height={12 * k} fill={lit ? "#fff2c8" : "#10162a"} />
      ))}
      <rect x={x - t - 10 * k} y={y - H - 26 * k} width={(t + 10 * k) * 2} height={6 * k} fill={body} />
      <path d={`M${x - t} ${y - H - 26 * k} C${x - t} ${y - H - 56 * k} ${x - 6 * k} ${y - H - 70 * k} ${x} ${y - H - 74 * k} C${x + 6 * k} ${y - H - 70 * k} ${x + t} ${y - H - 56 * k} ${x + t} ${y - H - 26 * k} Z`} fill={lit ? "url(#vy-goldv)" : "#3a3420"} />
      <path d={`M${x} ${y - H - 74 * k} l${-3 * k} ${-6 * k} l${3 * k} ${-26 * k} l${3 * k} ${26 * k} Z`} fill="#f2c24e" />
      <circle cx={x} cy={y - H - 104 * k} r={3.5 * k} fill="#ff4a3a" opacity={0.4 + 0.6 * Math.max(0, Math.sin(f / 6))} />
    </g>
  );
};

const Boudha: React.FC<{ x: number; y: number; k: number; lv: number; f: number }> = ({ x, y, k, lv, f }) => {
  const lit = lv > 0.3;
  const R = 112 * k;
  return (
    <g>
      <ellipse cx={x} cy={y - 90 * k} rx={190 * k} ry={130 * k} fill="url(#vy-white)" opacity={0.5 * lv} />
      {/* three terraced mandala platforms */}
      {[0, 1, 2].map((i) => (
        <rect key={i} x={x - (170 - i * 20) * k} y={y - (14 + i * 12) * k} width={(340 - i * 40) * k} height={12 * k} fill={lit ? ["#b9c1d2", "#cdd4e2", "#dde3ee"][i] : "#2e3650"} />
      ))}
      {/* dome */}
      <path d={`M${x - R} ${y - 50 * k} Q${x - R} ${y - 50 * k - R * 0.95} ${x} ${y - 50 * k - R * 0.98} Q${x + R} ${y - 50 * k - R * 0.95} ${x + R} ${y - 50 * k} Z`} fill={lit ? "url(#vy-dome)" : "#323a54"} />
      {/* saffron splash pattern on the dome (painted arcs) */}
      <path d={`M${x - R * 0.7} ${y - 70 * k} q${R * 0.2} ${-R * 0.5} ${R * 0.38} ${-R * 0.6} M${x + R * 0.7} ${y - 70 * k} q${-R * 0.2} ${-R * 0.5} ${-R * 0.38} ${-R * 0.6}`} fill="none" stroke="#e0a43a" strokeWidth={5 * k} opacity={lit ? 0.6 : 0.2} />
      {/* harmika with eyes */}
      <rect x={x - 26 * k} y={y - 50 * k - R * 0.98 - 34 * k} width={52 * k} height={36 * k} fill={lit ? "url(#vy-goldv)" : "#4a4024"} />
      <Eyes cx={x} cy={y - 50 * k - R * 0.98 - 18 * k} w={46 * k} />
      <Spire cx={x} base={y - 50 * k - R * 0.98 - 34 * k} w={44 * k} h={92 * k} />
      {/* strings of prayer-flag lights from the spire to the platform */}
      <LightStrings top={[x, y - 50 * k - R * 0.98 - 120 * k]} ends={[[x - 168 * k, y - 16 * k], [x - 110 * k, y - 20 * k], [x - 50 * k, y - 26 * k], [x + 50 * k, y - 26 * k], [x + 110 * k, y - 20 * k], [x + 168 * k, y - 16 * k]]} lv={lv} f={f} w={2.2} />
    </g>
  );
};

// A tiered pagoda (brick body, dark tile roofs with gold edge, gold gajur on top).
const Pagoda: React.FC<{ x: number; y: number; k: number; tiers: number; roof: string; lv: number; plinth?: number }> = ({ x, y, k, tiers, roof, lv, plinth = 0 }) => {
  const lit = lv > 0.3;
  const body = lit ? "#7a3324" : "#2a1c1c";
  let yy = y;
  const parts: React.ReactNode[] = [];
  for (let i = 0; i < plinth; i++) {
    const w = (120 - i * 14) * k;
    parts.push(<rect key={`p${i}`} x={x - w / 2} y={yy - 12 * k} width={w} height={12 * k} fill={lit ? "#8e4a32" : "#2a1c1c"} />);
    yy -= 12 * k;
  }
  for (let i = 0; i < tiers; i++) {
    const bw = (58 - i * 12) * k;
    const bh = (30 - i * 3) * k;
    parts.push(<rect key={`b${i}`} x={x - bw / 2} y={yy - bh} width={bw} height={bh} fill={body} />);
    if (i === 0) parts.push(<rect key="door" x={x - 7 * k} y={yy - bh + 8 * k} width={14 * k} height={bh - 8 * k} fill={lit ? "#ffcf6a" : "#141018"} opacity={0.9} />);
    yy -= bh;
    const rw = (96 - i * 18) * k;
    parts.push(<path key={`r${i}`} d={`M${x - rw / 2} ${yy + 4 * k} Q${x} ${yy - 20 * k} ${x + rw / 2} ${yy + 4 * k} L${x + bw * 0.36} ${yy - 14 * k} H${x - bw * 0.36} Z`} fill={lit ? roof : "#1a1418"} />);
    parts.push(<path key={`e${i}`} d={`M${x - rw / 2} ${yy + 4 * k} Q${x} ${yy - 2 * k} ${x + rw / 2} ${yy + 4 * k}`} fill="none" stroke={lit ? "#e8b84a" : "#3a3020"} strokeWidth={2 * k} />);
    yy -= 14 * k;
  }
  parts.push(<path key="g" d={`M${x} ${yy - 30 * k} l${5 * k} ${24 * k} h${-10 * k} Z`} fill={lit ? "#f2c24e" : "#3a3020"} />);
  return <g>{parts}</g>;
};

const Pashupati: React.FC<{ x: number; y: number; k: number; lv: number; f: number }> = ({ x, y, k, lv }) => (
  <g>
    <ellipse cx={x} cy={y - 60 * k} rx={120 * k} ry={90 * k} fill="url(#vy-gold)" opacity={0.75 * lv} />
    {/* golden two-tier roofs over a square brick shrine */}
    <Pagoda x={x} y={y} k={k * 1.25} tiers={2} roof="url(#vy-goldv)" lv={lv} plinth={2} />
  </g>
);

const Durbar: React.FC<{ x: number; y: number; k: number; lv: number; f: number }> = ({ x, y, k, lv }) => (
  <g>
    <ellipse cx={x + 40 * k} cy={y - 90 * k} rx={190 * k} ry={110 * k} fill="url(#vy-gold)" opacity={0.55 * lv} />
    {/* a tall temple on a stepped plinth, two smaller ones beside it */}
    <Pagoda x={x - 90 * k} y={y + 4 * k} k={k * 0.9} tiers={2} roof="#4a2a22" lv={lv} plinth={2} />
    <Pagoda x={x + 130 * k} y={y + 8 * k} k={k * 0.85} tiers={2} roof="#4a2a22" lv={lv} plinth={1} />
    <Pagoda x={x + 20 * k} y={y} k={k * 1.15} tiers={3} roof="#3e231c" lv={lv} plinth={5} />
  </g>
);

// Utility pole (Kathmandu style): concrete pole, crossarms, a cylindrical transformer, and a mess of
// sagging wires and cable bundles crossing the frame. Wires sway slightly.
const Pole: React.FC<{ f: number; spark: number }> = ({ f, spark }) => {
  const sway = Math.sin(f / 40) * 4 + (spark >= 0 && spark < 20 ? Math.sin(spark * 1.4) * (20 - spark) * 0.6 : 0);
  const wire = (y0: number, y1: number, sag: number, w: number, c = "#04060c") => (
    <path d={`M 128 ${y0} Q 640 ${y0 + sag + sway} 1220 ${y1}`} fill="none" stroke={c} strokeWidth={w} />
  );
  return (
    <g>
      {wire(1086, 1010, 120, 3)}
      {wire(1102, 1040, 150, 3)}
      {wire(1150, 1100, 170, 5)}
      {wire(1168, 1130, 190, 7, "#05070d")}
      {wire(1180, 1160, 160, 4)}
      <path d={`M 128 1176 Q 420 ${1300 + sway} 760 1340 T 1240 1300`} fill="none" stroke="#05070d" strokeWidth={10} />
      <path d={`M 128 1190 Q 360 ${1330 + sway} 640 1400 T 1240 1380`} fill="none" stroke="#05070d" strokeWidth={6} />
      {/* a coil of spare cable hanging on the pole */}
      <ellipse cx={150} cy={1330} rx={34} ry={18} fill="none" stroke="#05070d" strokeWidth={7} />
      <ellipse cx={146} cy={1338} rx={30} ry={15} fill="none" stroke="#05070d" strokeWidth={5} />
      {/* pole */}
      <path d="M 110 1060 L 146 1060 L 160 1940 L 96 1940 Z" fill="#070a12" />
      <path d="M 141 1060 L 146 1060 L 160 1940 L 154 1940 Z" fill="#2a3656" opacity={0.6} />
      <rect x={40} y={1080} width={180} height={12} fill="#070a12" />
      <rect x={60} y={1140} width={140} height={10} fill="#070a12" />
      {[52, 92, 170, 206].map((x, i) => (
        <rect key={i} x={x - 4} y={1068} width={8} height={14} rx={2} fill="#1b2236" />
      ))}
      {/* transformer */}
      <rect x={96} y={1190} width={64} height={70} rx={10} fill="#0b0f1a" />
      <rect x={96} y={1190} width={64} height={70} rx={10} fill="none" stroke="#33415f" strokeWidth={2} />
      <rect x={104} y={1182} width={48} height={10} rx={3} fill="#0b0f1a" />
      {[112, 128, 144].map((x, i) => (
        <rect key={i} x={x - 3} y={1168} width={6} height={16} rx={2} fill="#1b2236" />
      ))}
      <rect x={102} y={1236} width={52} height={10} rx={3} fill="#121828" />
    </g>
  );
};
