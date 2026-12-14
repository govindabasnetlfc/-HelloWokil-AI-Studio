import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { Flash } from "../traffic-jam/Chrome";
import { makeProj, pathD, deg, lerpCam, type Cam, type Pt } from "../traffic-jam/CityProj";
import { drawBuilding, newLayers } from "../traffic-jam/CityDraw";
import type { Building } from "../traffic-jam/CityWorld";
import { drawVehicle } from "../traffic-jam/VehTopDown";
import type { VKind, VSnap } from "../traffic-jam/CitySim";
import { A } from "./assets";
import { MediaAt, Slam, Tag, V, has } from "./kit";
import { at, scenes } from "./timing";

// S14 "हामीले चन्द्रमामा रकेट पठाइदिनुस् भनेका छैनौँ। एम्बुलेन्समा अस्पताल जाँदै गरेको मान्छे जाममै
// नअड्कियोस् भनेका हौँ।"  A rocket lifts off for the moon and is crossed out; then, from above, an
// ambulance stuck in Kathmandu traffic. The camera pulls back to show the jam; on "नअड्कियोस्"
// the cars move aside, a lane opens and the ambulance gets through. Illustration.
export const rocketCues = () => {
  const s = scenes();
  return {
    from: s.rocket,
    to: s.ending,
    moon: at("चन्द्रमामा"),
    rocket: at("रकेट"),
    pathai: at("पठाइदिनुस्"),
    chhainau: at("भनेका छैनौँ।"),
    amb: at("एम्बुलेन्समा"),
    aspatal: at("अस्पताल जाँदै"),
    manchhe: at("मान्छे"),
    jam: at("जाममै"),
    naad: at("नअड्कियोस्"),
    hau: at("भनेका हौँ।"),
  };
};

// ---------------------------------------------------------------- rocket
const Stars: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: 120 }, (_, i) => (
      <circle key={i} cx={rand(i * 3.3) * 1080} cy={rand(i * 7.1) * 1500} r={0.8 + rand(i) * 2.2} fill="#fff" opacity={0.3 + 0.6 * Math.abs(Math.sin(f / 20 + i))} />
    ))}
  </svg>
);

const RocketShip: React.FC<{ flame: number; f: number }> = ({ flame, f }) => (
  <svg width={260} height={700} viewBox="-130 -360 260 700" style={{ overflow: "visible" }}>
    {flame > 0 ? (
      <g>
        <ellipse cx={0} cy={250 + 40 * flame} rx={60 * flame} ry={(160 + 30 * Math.sin(f)) * flame} fill="#ffb45e" opacity={0.75} />
        <ellipse cx={0} cy={230 + 20 * flame} rx={34 * flame} ry={(100 + 20 * Math.sin(f * 1.7)) * flame} fill="#fff4c2" />
      </g>
    ) : null}
    <path d="M -46 150 L -100 230 L -46 210 Z" fill="#c0392b" />
    <path d="M 46 150 L 100 230 L 46 210 Z" fill="#c0392b" />
    <path d="M 0 -330 C 70 -240 60 -60 52 200 L -52 200 C -60 -60 -70 -240 0 -330 Z" fill="#eef2f7" stroke="#b9c2cf" strokeWidth={4} />
    <path d="M 0 -330 C 40 -280 50 -230 54 -190 L -54 -190 C -50 -230 -40 -280 0 -330 Z" fill="#c0392b" />
    <circle cx={0} cy={-90} r={30} fill="#2a64d6" stroke="#b9c2cf" strokeWidth={6} />
    <circle cx={-8} cy={-98} r={9} fill="#bfe0ff" />
    <rect x={-52} y={196} width={104} height={24} rx={6} fill="#6b7590" />
  </svg>
);

const RocketPart: React.FC = () => {
  const f = useCurrentFrame();
  const c = rocketCues();
  const lift = interpolate(f, [c.rocket, c.chhainau + 6], [0, 1], { ...clamp, easing: ease.in });
  const flame = ramp(f, c.rocket - 6, c.rocket + 4);
  const freeze = f >= c.chhainau + 6;
  const ly = lift * 900;
  const no = ramp(f, c.chhainau, c.chhainau + 8, ease.snap);
  const moonGlow = ramp(f, c.moon, c.moon + 12);
  const real = has(A.rocket) && f >= c.rocket - 2;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #02040c 0%, #0a1430 65%, #1a2a50 100%)", overflow: "hidden" }}>
      <Stars f={f} />
      {/* moon */}
      <div style={{ position: "absolute", right: 90, top: 300, width: 260, height: 260, borderRadius: 999, background: "radial-gradient(circle at 38% 36%, #fffbe8, #d9d3bd 60%, #a8a28c 100%)", boxShadow: `0 0 ${60 + 80 * moonGlow}px rgba(255,248,214,${0.3 + 0.4 * moonGlow})` }}>
        {[[70, 80, 30], [150, 140, 22], [110, 190, 16], [180, 70, 14]].map(([x, y, r], i) => (
          <div key={i} style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: 99, background: "rgba(150,140,115,.35)" }} />
        ))}
      </div>
      {/* launch pad + smoke */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 360, background: "linear-gradient(#232c3f, #141a28)" }} />
      {flame > 0 ? (
        <svg width={1080} height={600} style={{ position: "absolute", left: 0, top: 1360 }}>
          {Array.from({ length: 16 }, (_, i) => {
            const t = Math.min(1, (f - c.rocket) / 40);
            const x = 540 + (i - 7.5) * 40 * (0.6 + t);
            return <circle key={i} cx={x} cy={160 - Math.abs(i - 7.5) * 6} r={40 + 50 * t * rand(i)} fill="#dfe3ea" opacity={0.6 * flame * (1 - t * 0.4)} />;
          })}
        </svg>
      ) : null}
      <div style={{ position: "absolute", left: 410, top: 850 - ly, filter: freeze ? "grayscale(.6) brightness(.8)" : undefined }}>
        <RocketShip flame={flame * (freeze ? 0.4 : 1)} f={f} />
      </div>
      {/* the real launch (NASA, public domain) from "रकेट", greyed once it is crossed out */}
      {real ? (
        <AbsoluteFill style={{ filter: freeze ? `grayscale(${0.7 * ramp(f, c.chhainau + 6, c.chhainau + 14)}) brightness(${1 - 0.25 * ramp(f, c.chhainau + 6, c.chhainau + 14)})` : undefined }}>
          <MediaAt a={c.rocket - 2} b={c.amb} src={A.rocket} grade="day" zoom={[1.0, 1.12]} panY={[0, 120]} from={1.6} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,6,16,.55) 0%, rgba(2,6,16,0) 30%, rgba(2,6,16,0) 65%, rgba(2,6,16,.6) 100%)" }} />
          <Tag at={c.rocket} top={1520} left={40}>NASA · सार्वजनिक डोमेन फुटेज</Tag>
        </AbsoluteFill>
      ) : null}
      {real ? <Flash at={c.rocket - 2} /> : null}
      {/* crossed out */}
      {no > 0 ? (
        <>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <path d={`M 300 ${640 - ly * 0.3} L 780 ${1240 - ly * 0.3}`} stroke={V.red} strokeWidth={28} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - no} />
            <path d={`M 780 ${640 - ly * 0.3} L 300 ${1240 - ly * 0.3}`} stroke={V.red} strokeWidth={28} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(f, c.chhainau + 4, c.chhainau + 12, ease.snap)} />
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center", opacity: ramp(f, c.chhainau + 6, c.chhainau + 14) }}>
            <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 84, color: "#fff", textShadow: "0 8px 30px rgba(0,0,0,.7)" }}>चन्द्रमासम्म <span style={{ color: "#ff7a70" }}>होइन।</span></span>
          </div>
        </>
      ) : null}
      <Slam text="चन्द्रमामा" at={c.moon} size={96} top={600} color="#fffbe8" out={c.rocket - 2} />
      <Slam text="रकेट?" at={c.rocket} size={120} top={600} color="#fff" out={c.chhainau - 2} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- road (top-down)
type Car = { id: number; kind: VKind; lane: number; y: number; tint: number };
const LANES = [-42, 0, 42];
const CARS: Car[] = (() => {
  const out: Car[] = [];
  let id = 1;
  const kinds: VKind[] = ["car", "bike", "micro", "car", "scooter", "suv", "bike2", "tempo", "car", "bus", "bike", "car", "micro"];
  LANES.forEach((_, li) => {
    let y = 260;
    let k = li * 5;
    while (y > -1500) {
      const kind = kinds[k % kinds.length];
      const len = kind === "bus" ? 100 : kind === "micro" ? 50 : kind === "suv" ? 45 : kind === "car" ? 40 : kind === "tempo" ? 30 : 20;
      if (!(li === 1 && y < 60 && y > -40)) out.push({ id: id++, kind, lane: li, y: y - len / 2, tint: rand(id * 3.7) });
      y -= len + 10 + rand(id) * 12;
      k++;
    }
  });
  return out;
})();
const BUILDINGS: Building[] = (() => {
  const walls = ["#d9c9a8", "#e6d3b3", "#c9b597", "#efe2c6", "#b8a07c", "#d6c2a0"];
  const out: Building[] = [];
  let id = 1;
  for (const side of [-1, 1]) {
    for (let y = 400; y > -1800; y -= 70 + rand(y) * 30) {
      const w = 60 + rand(y * 3 + side) * 30;
      const floors = 3 + Math.floor(rand(y * 5 + side) * 4);
      out.push({ id: id++, cx: side * (115 + w / 2), cy: y, w, d: 60, rot: 0, h: floors * 30 + 6, floors, wall: rand(y + side * 9) < 0.2 ? "#a2543a" : walls[Math.floor(rand(y * 2 + side) * walls.length)], trim: "#8f8578", brick: false, roof: (["tank", "rebar", "terrace", "flat", "solar"] as const)[Math.floor(rand(y * 7 + side) * 5)], shops: null, near: true, seed: id * 13 });
    }
  }
  return out;
})();

const RoadPart: React.FC = () => {
  const f = useCurrentFrame();
  const c = rocketCues();
  const pull = ramp(f, c.amb + 4, c.jam, ease.inOut);
  const clear = ramp(f, c.naad - 4, c.naad + 16, ease.inOut);
  const go = Math.max(0, f - (c.naad + 10));
  const ambY = -(go * go) * 0.09;
  const near: Cam = { tx: 0, ty: -20, yaw: deg(0), pitch: deg(32), dist: 2200, zoom: 3.2, sx: 540, sy: 1060, };
  const far: Cam = { tx: 0, ty: -300, yaw: deg(0), pitch: deg(36), dist: 2200, zoom: 1.65, sx: 540, sy: 980 };
  let cam = lerpCam(near, far, pull);
  cam = { ...cam, ty: cam.ty + ambY * 0.6 * clear };
  const P = makeProj(cam);
  const L = newLayers();
  const cull = (q: Pt) => q[0] > -200 && q[0] < 1280 && q[1] > -300 && q[1] < 2200;
  // ground
  const road = (x0: number, x1: number, y0: number, y1: number) => pathD([P.p(x0, y0), P.p(x1, y0), P.p(x1, y1), P.p(x0, y1)]);
  BUILDINGS.forEach((b) => drawBuilding(P, b, 1, 0, L, cull));
  const flash = Math.floor(f / 6) % 2 === 0;
  CARS.forEach((v) => {
    const ahead = v.y < 0;
    // making way: the middle lane steps aside (alternately), the outer lanes squeeze to the kerbs
    let dx = 0;
    if (ahead) {
      if (v.lane === 1) dx = (v.id % 2 ? -1 : 1) * 30 * clear;
      else dx = (v.lane === 0 ? -1 : 1) * 16 * clear;
    }
    const jitter = Math.sin(f * 0.2 + v.id) * 0.4 * (1 - clear);
    const snap: VSnap = { id: v.id, kind: v.kind, x: LANES[v.lane] + dx + jitter, y: v.y, h: -Math.PI / 2 + (dx ? Math.sign(dx) * 0.25 * Math.sin(clear * Math.PI) : 0), v: 0, lat: 0, brake: true, arm: 0, out: false, tint: v.tint, born: 0, fade: 1, ring: false };
    if (cull(P.p(snap.x, snap.y))) drawVehicle(P, snap, f, 0, L, 1);
  });
  // the ambulance: a white micro + red cross and a light bar
  const amb: VSnap = { id: 999, kind: "micro", x: 0, y: ambY, h: -Math.PI / 2, v: go > 0 ? 3 : 0, lat: 0, brake: go === 0, arm: 0, out: false, tint: 0.02, born: 0, fade: 1, ring: false };
  drawVehicle(P, amb, f, 0, L, 1);
  const roof = 19;
  const q = (x: number, y: number) => P.p(x, ambY + y, roof);
  const bar = [q(-8, -14), q(8, -14), q(8, -8), q(-8, -8)];
  L.top.push(
    <g key="amb-top">
      <path d={pathD([q(-6, 6), q(6, 6), q(6, 20), q(-6, 20)])} fill="#fff" />
      <path d={pathD([q(-1.6, 9), q(1.6, 9), q(1.6, 17), q(-1.6, 17)])} fill={V.red} />
      <path d={pathD([q(-5, 11.4), q(5, 11.4), q(5, 14.6), q(-5, 14.6)])} fill={V.red} />
      <path d={pathD(bar)} fill={flash ? "#ff2d2d" : "#2d6bff"} />
      <circle cx={(bar[0][0] + bar[2][0]) / 2} cy={(bar[0][1] + bar[2][1]) / 2} r={30 * P.scaleAt(0, ambY) / 2} fill={flash ? "rgba(255,45,45,.35)" : "rgba(45,107,255,.35)"} />
    </g>,
  );
  L.props.sort((a, b) => b.d - a.d);
  const sirenR = 60 + ((f * 5) % 120);
  const ambS = P.p(0, ambY, roof);
  const hospital = P.p(0, -1450, 0);
  return (
    <AbsoluteFill style={{ background: "#b7ab95", overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={road(-110, 110, 600, -2400)} fill="#cbc3b3" />
        <path d={road(-72, 72, 600, -2400)} fill="#41454d" />
        {[-21, 21].map((x) => Array.from({ length: 40 }, (_, i) => <path key={`${x}-${i}`} d={road(x - 1.2, x + 1.2, 560 - i * 70, 530 - i * 70)} fill="#f2f0e6" opacity={0.7} />))}
        {clear > 0 ? <path d={road(-14, 14, ambY - 20, -1500)} fill={V.green} opacity={0.22 * clear} /> : null}
        <g fill="#1b2030" opacity={0.3}>{L.shadow}</g>
        <g>{L.props.map((p) => p.el)}</g>
        <g>{L.top}</g>
        {/* siren rings */}
        <circle cx={ambS[0]} cy={ambS[1]} r={sirenR * cam.zoom * 0.5} fill="none" stroke={flash ? "#ff4d4d" : "#4d7dff"} strokeWidth={4} opacity={0.6 * (1 - ((f * 5) % 120) / 120)} />
        {/* hospital at the end of the road */}
        <g transform={`translate(${hospital[0]} ${hospital[1]}) scale(${Math.max(0.4, P.scaleAt(0, -1450) * 0.9)})`} opacity={pull}>
          <rect x={-70} y={-120} width={140} height={110} rx={14} fill="#fff" stroke="#1f9d61" strokeWidth={6} />
          <rect x={-14} y={-104} width={28} height={78} fill="#1f9d61" />
          <rect x={-40} y={-78} width={80} height={28} fill="#1f9d61" />
        </g>
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 50%, rgba(0,0,0,0) 60%, rgba(4,8,20,.45) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", opacity: ramp(f, c.amb, c.amb + 8) }}>
        <span style={{ padding: "8px 26px 14px", borderRadius: 18, background: "rgba(10,20,40,.7)", fontFamily: F.dev, fontWeight: 800, fontSize: 54, color: "#fff" }}>{clear > 0.5 ? "बाटो खुल्यो" : "एम्बुलेन्स · जाममा"}</span>
      </div>
      {f >= c.hau ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center", opacity: ramp(f, c.hau, c.hau + 8) }}>
          <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 84, color: "#fff", textShadow: "0 8px 30px rgba(0,0,0,.7)" }}>समयमै <span style={{ color: V.greenHi }}>अस्पतालसम्म।</span></span>
        </div>
      ) : null}
      <Tag at={c.amb + 6} top={1500} left={60}>प्रतिनिधिमूलक दृश्य</Tag>
    </AbsoluteFill>
  );
};

export const Rocket: React.FC = () => {
  const f = useCurrentFrame();
  const c = rocketCues();
  const cut = c.amb - 4;
  return (
    <AbsoluteFill>
      {f < cut ? <RocketPart /> : <RoadPart />}
      <Flash at={cut} dur={8} max={0.8} />
    </AbsoluteFill>
  );
};
