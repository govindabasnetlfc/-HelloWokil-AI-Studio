import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { HAND } from "../traffic-jam/RigHand";
import { Hero, mixPose, type Pose } from "./HeroRig";
import { askHand, freeHang, phoneHigh, phoneNear, seek, spr, wave } from "./moves";
import { EX, HX, blinkAt, exprAt, speak, type Expr } from "./HeroFace";
import { Bird, Dusk, HomeOffice, Houses, PEOPLE, Participant, Tower, Washing, Waves, lerpCam, view, type Cam } from "./Sets";
import { L, Note, Pop, Zap, font } from "./kit";
import { WORDS, at, endOf, scenes } from "./timing";

// S01–S04, the opening film: a home-office meeting dies with the mains, he trusts his Data Pack,
// walks the flat, the balcony and the roof with it, and ends up eyeing the tower. Then Climb (the
// narrator's callback at the tower fence), the rooftop CTA and the logo outro.
// Every beat is on his spoken words (character lines have c = 1 in words.json).

export const filmCues = () => ({
  off: 18, // झ्याप्प
  zoom: 30,
  router: at("ए,"),
  gone: at("बत्ती गएछ"),
  smug: at("केही छैन"),
  data: at("Data छँदै"),
  four: at("छँदै छ"),
  phoneIn: at("Data छँदै") - 8,
  back: at("लौ,") - 2,
  balcony: at("यहाँ पनि") - 15,
  stop: at("यहाँ पनि") + 8,
  stairs: at("हैन,") - 11,
  roof: at("हैन,") + 1,
  tower: at("Tower मै"),
  wide: at("Data चलाउन") + 8,
  punch: endOf("कि क्या हो?") + 5,
  end: scenes().bought,
});

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- speech: mouth shapes from his word timings ----------
const HIS = WORDS.filter((w) => w.c);
const talk = (f: number, e: Expr): Expr => {
  const t = f / 30;
  const w = HIS.find((x) => t >= x.s - 0.03 && t <= x.e + 0.03);
  if (!w) return e;
  const syl = Math.max(1, Math.round((w.e - w.s) / 0.17));
  const p = (t - w.s) / Math.max(0.08, w.e - w.s);
  const o = 0.22 + 0.62 * Math.abs(Math.sin(p * Math.PI * syl));
  return speak(e, o, /[ोौुूOo]/.test(w.w) ? 0.75 : 0.1);
};

const REST: Pose = {
  yaw: 0.06, spine: 0, head: 0, headYaw: 0.05,
  armR: [8, -30, 0], armL: [-8, 30, 0],
  handR: HAND.relaxed, handL: { ...HAND.relaxed, side: -1 },
  legR: [2, 0, 0], legL: [-2, 0, 0],
  xR: { k: "rest" }, xL: { k: "rest" },
};

// ---------- S01–S02a: the flat ----------
const roomPose = (f: number): Pose => {
  const c = filmCues();
  const lean = ramp(f, 44, 56) * (1 - ramp(f, 80, 90));
  const look = ramp(f, c.router - 4, c.router + 6, ease.inOut) * (1 - ramp(f, c.smug - 6, c.smug + 4, ease.inOut));
  const up = spr(f, c.smug + 3);
  const base: Pose = {
    ...REST,
    yaw: 0.05 + 0.3 * look,
    spine: Math.sin(f / 30) * 0.6 + lean * 1.5 + look * 2,
    head: -lean * 3 + look * 4 + Math.sin(f / 17) * 0.8,
    headYaw: 0.02 + 0.5 * look - 0.1 * up,
    nod: lean * 5 + up * 4 * ramp(f, c.smug + 14, c.smug + 20),
    armR: [16, -70, 0],
    shoulderUp: ramp(f, 18, 23) * (1 - ramp(f, 30, 40)) * 9 + ramp(f, c.back + 6, c.back + 14) * 5,
  };
  const withWave: Pose = { ...base, ...wave(f, 45, 78) };
  const withPhone: Pose = { ...base, ...phoneNear(f, c.smug + 3, c.back + 9, c.back + 34) };
  return f < c.smug ? withWave : withPhone;
};
const roomExpr = (f: number): Expr => {
  const c = filmCues();
  const e = exprAt(f, [
    [0, HX.talk],
    [18, EX.startle, 2],
    [27, HX.worry, 5],
    [40, HX.lean, 6],
    [c.router, HX.whatthe, 5],
    [c.gone, HX.worry, 4],
    [c.smug, HX.smug, 7],
    [c.back, HX.smug, 3],
    [c.back + 6, HX.puzzled, 5],
    [c.back + 20, HX.annoyed, 6],
  ]);
  const gx = interpolate(f, [c.router - 4, c.router + 2, c.smug - 4, c.smug + 4, c.smug + 12, c.smug + 16], [0, 0.95, 0.95, 0, 0, 0.6], clamp);
  const gy = interpolate(f, [c.router, c.router + 3, c.smug, c.smug + 4, c.smug + 12, c.smug + 16], [0.15, 0.1, 0.1, 0, 0, 0.6], clamp);
  return { ...talk(f, e), gx, gy, lid: e.lid * blinkAt(f, 4, 20, (s) => s > 14 && s < 26) };
};
const Room: React.FC<{ f: number; cam: Cam; id: string }> = ({ f, cam, id }) => {
  const c = filmCues();
  const flick = [1, 0.25, 0.8, 0.1, 0.45, 0];
  const on = f < c.off ? 1 : flick[Math.min(5, f - c.off)];
  return (
    <HomeOffice f={f} on={on} cam={cam} id={id} lap={1}>
      <g transform="translate(500 1660) scale(2.2)">
        <Hero id={`${id}-hero`} pose={roomPose(f)} e={roomExpr(f)} f={f} hideLegs buds hairLag={Math.sin(f / 9) * 1.4} light={on > 0.5 ? 1 : -1} rim={on > 0.5 ? "#ffd9a8" : "#7fb2ff"} glow={0.05 + (1 - on) * 0.26} glowColor="#9cc8ff" />
      </g>
    </HomeOffice>
  );
};

const Spin: React.FC<{ f: number; r: number; color?: string; w?: number }> = ({ f, r, color = "#fff", w = 9 }) => (
  <g transform={`rotate(${f * 11})`}>
    <circle r={r} fill="none" stroke={color} strokeWidth={w} opacity={0.22} />
    <path d={`M 0 ${-r} A ${r} ${r} 0 0 1 ${r} 0`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
  </g>
);

const Meeting: React.FC = () => {
  const f = useCurrentFrame();
  const c = filmCues();
  const p = ramp(f, c.zoom, c.zoom + 13, ease.inOut);
  const dead = f >= c.off;
  const jolt = dead ? Math.exp(-(f - c.off) / 4) * Math.sin(f * 2.4) * 14 : 0;
  const R = { x: lerp(34, 0, p), y: lerp(214, 0, p), w: lerp(1012, 1080, p), h: lerp(900, 1920, p) };
  const V = { x: lerp(40, 0, p), y: lerp(690, 0, p), w: lerp(1000, 1080, p), h: lerp(889, 1920, p) };
  const push = 1 + 0.05 * ramp(f, 0, 30, (t) => t);
  const secs = 7 + Math.floor(Math.min(f, c.off) / 30);
  const frozen = Math.min(f, c.off + 1);
  const intro = spring({ frame: f + 5, fps: 30, config: { damping: 15, stiffness: 170 } });
  return (
    <AbsoluteFill style={{ background: "#0b1326", transform: `translate(${jolt}px, ${-jolt * 0.6}px)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="mt-main"><rect x={R.x} y={R.y} width={R.w} height={R.h} rx={34 * (1 - p)} /></clipPath>
          <linearGradient id="mt-bg" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#101b36" /><stop offset="1" stopColor="#070d1c" /></linearGradient>
          <filter id="mt-gray"><feColorMatrix type="saturate" values="0.12" /></filter>
        </defs>
        <rect width={1080} height={1920} fill="url(#mt-bg)" />
        <g opacity={1 - p} transform={`translate(0 ${-p * 90})`}>
          <circle cx={64} cy={150} r={11} fill={dead ? "#6b7488" : L.red} opacity={dead ? 1 : 0.6 + 0.4 * Math.sin(f / 3)} />
          <text x={92} y={163} fontFamily={F.en} fontWeight={800} fontSize={40} fill="#fff">Team Meeting</text>
          <text x={378} y={163} fontFamily={F.en} fontWeight={600} fontSize={36} fill="#8f9bb8">{`12:0${secs}`}</text>
        </g>
        {/* the three colleagues: live until the cut, then frozen */}
        <g transform={`translate(0 ${p * 760}) scale(1)`} opacity={1 - p * 0.6}>
          {PEOPLE.map((pp, i) => (
            <g key={i} transform={`translate(${34 + i * 344} ${1146 + (1 - intro) * 60})`}>
              <clipPath id={`mt-p${i}`}><rect width={324} height={392} rx={26} /></clipPath>
              <g clipPath={`url(#mt-p${i})`}>
                <g filter={dead ? "url(#mt-gray)" : undefined} opacity={dead ? 0.55 : 1}>
                  <g transform="translate(162 196) scale(1.26)"><Participant p={pp} f={frozen} id={`pp${i}`} /></g>
                </g>
                {dead && <rect width={324} height={392} fill="#0a1226" opacity={0.35} />}
                {dead && <g transform="translate(162 176)"><Spin f={f} r={44} /></g>}
                <rect x={14} y={338} width={pp.name.length * 19 + 34} height={42} rx={12} fill="#050a16" opacity={0.72} />
                <text x={31} y={368} fontFamily={F.en} fontWeight={600} fontSize={28} fill="#fff">{pp.name}</text>
              </g>
              {!dead && i === 1 && <rect width={324} height={392} rx={26} fill="none" stroke={L.green} strokeWidth={6} opacity={0.9} />}
            </g>
          ))}
        </g>
        {/* his own tile: keeps running, and becomes the room */}
        <g clipPath="url(#mt-main)">
          <svg x={R.x} y={R.y} width={R.w} height={R.h} viewBox={`${V.x} ${V.y} ${V.w} ${V.h}`} preserveAspectRatio="xMidYMid slice">
            <Room f={f} cam={{ x: 540, y: 960, z: push }} id="rm0" />
          </svg>
        </g>
        <g opacity={1 - p * 2 < 0 ? 0 : 1 - p * 2}>
          <rect x={R.x} y={R.y} width={R.w} height={R.h} rx={34} fill="none" stroke={dead ? "rgba(255,255,255,.16)" : L.cyan} strokeWidth={dead ? 3 : 7} />
          <rect x={60} y={1040} width={118} height={48} rx={14} fill="#050a16" opacity={0.72} />
          <text x={119} y={1074} textAnchor="middle" fontFamily={F.dev} fontWeight={700} fontSize={31} fill="#fff">तपाईं</text>
          {/* call controls */}
          {[["#24304e", 0], ["#24304e", 1], ["#24304e", 2], [L.red, 3]].map(([col, i]) => (
            <g key={i as number} transform={`translate(${288 + (i as number) * 168} 1836)`}>
              <circle r={46} fill={col as string} />
              {i === 0 && <g fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round"><rect x={-9} y={-24} width={18} height={30} rx={9} fill="#fff" stroke="none" /><path d="M -17 0 a 17 17 0 0 0 34 0 M 0 17 v 9" /></g>}
              {i === 1 && <path d="M -22 -14 h 28 a 5 5 0 0 1 5 5 v 18 a 5 5 0 0 1 -5 5 h -28 a 5 5 0 0 1 -5 -5 v -18 a 5 5 0 0 1 5 -5 Z M 14 -4 l 13 -8 v 24 l -13 -8 Z" fill="#fff" />}
              {i === 2 && <g fill="#fff"><circle cx={-15} r={5} /><circle r={5} /><circle cx={15} r={5} /></g>}
              {i === 3 && <path d="M -26 8 C -14 -10 14 -10 26 8 L 17 15 L 9 8 V 0 C 3 -2 -3 -2 -9 0 V 8 L -17 15 Z" fill="#fff" />}
            </g>
          ))}
        </g>
      </svg>
      <Zap at={c.off - 1} color="#fff0cc" max={0.5} dur={2} />
      {f >= c.off + 1 && f < c.zoom + 12 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, transform: "rotate(-7deg)", opacity: 1 - ramp(f, c.zoom + 4, c.zoom + 12) }}>
          <Pop text="झ्याप्प!" at={c.off + 1} size={286} color={L.yellow} glow="rgba(255,170,40,.55)" style={{ WebkitTextStroke: "10px #09172F", paintOrder: "stroke" }} />
        </div>
      )}
    </AbsoluteFill>
  );
};

const Toast: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => {
  if (f < a || f > b) return null;
  const p = ramp(f, a, a + 7), o = 1 - ramp(f, b - 6, b);
  return (
    <div style={{ position: "absolute", left: 60, top: 236, display: "flex", alignItems: "center", gap: 22, padding: "18px 34px 18px 24px", borderRadius: 26, background: "rgba(6,13,30,.72)", backdropFilter: "blur(18px)", border: "1.5px solid rgba(169,205,255,.3)", opacity: Math.min(p, o), transform: `translateY(${(1 - p) * -40}px)` }}>
      <svg width={60} height={60} viewBox="-30 -30 60 60"><Spin f={f} r={21} w={6} color={L.yellow} /></svg>
      <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 44, color: "#fff" }}>Reconnecting…</div>
    </div>
  );
};

const RoomShot: React.FC = () => {
  const f = useCurrentFrame();
  const c = filmCues();
  const A: Cam = { x: 540, y: 960, z: 1.05 };
  const near: Cam = { x: 512, y: 985, z: 1.2 };
  const rt: Cam = { x: 742, y: 940, z: 1.36 };
  const face: Cam = { x: 590, y: 1000, z: 1.34 };
  let cam = lerpCam(A, near, ramp(f, 43, 66, ease.inOut));
  cam = lerpCam(cam, rt, ramp(f, c.router - 1, c.router + 12, ease.inOut));
  cam = lerpCam(cam, face, ramp(f, c.smug - 8, c.smug + 6, ease.inOut));
  if (f >= c.back) cam = { x: 585, y: 1000, z: 1.42 + (f - c.back) * 0.0026 };
  const ring = ramp(f, c.gone, c.gone + 7);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}><Room f={f} cam={cam} id="rm1" /></svg>
      <Toast f={f} a={44} b={c.router} />
      {f >= c.gone - 2 && f < c.smug && (
        <div style={{ position: "absolute", left: 90, right: 90, top: 330, textAlign: "center" }}>
          <Pop text={"बत्ती गयो!"} at={c.gone - 1} size={150} color="#fff" glow="rgba(49,133,255,.6)" out={c.smug - 6} />
        </div>
      )}
      {ring > 0 && f < c.smug - 3 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${752} ${1030}) scale(${1.3 - 0.3 * ring})`} opacity={ring}>
            <ellipse rx={196} ry={136} fill="none" stroke={L.red} strokeWidth={9} strokeDasharray="1000" strokeDashoffset={1000 * (1 - ring)} />
            <g transform="translate(0 196)">
              <rect x={-128} y={-37} width={256} height={70} rx={18} fill={L.red} />
              <text x={0} y={13} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={42} fill="#fff">Wi-Fi OFF</text>
            </g>
          </g>
        </svg>
      )}
      {f >= c.back && <SignalBubble x={800} y={560} at={c.back + 3} f={f} />}
    </AbsoluteFill>
  );
};

// The honest joke of the whole film: full 4G bars, and a spinner that never lands.
export const SignalBubble: React.FC<{ x: number; y: number; at: number; f: number; s?: number }> = ({ x, y, at: a, f, s = 1 }) => {
  const p = spring({ frame: f - a, fps: 30, config: { damping: 12, stiffness: 200 } });
  if (f < a) return null;
  return (
    <div style={{ position: "absolute", left: x - 135, top: y - 80, width: 270, transform: `scale(${p * s}) translateY(${Math.sin(f / 8) * 5}px)`, padding: "18px 24px", borderRadius: 30, background: "rgba(6,13,30,.8)", border: "2px solid rgba(169,205,255,.35)", backdropFilter: "blur(14px)", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 20px 50px rgba(0,0,0,.45)" }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 52 }}>
        {[18, 28, 39, 52].map((h) => <div key={h} style={{ width: 11, height: h, borderRadius: 3, background: L.green }} />)}
        <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 44, lineHeight: "50px", color: "#fff", marginLeft: 8 }}>4G</div>
      </div>
      <svg width={62} height={62} viewBox="-31 -31 62 62"><Spin f={f} r={22} w={7} color={L.yellow} /></svg>
    </div>
  );
};

// ---------- S02b: his phone, full screen ----------
const PhoneFull: React.FC = () => {
  const f = useCurrentFrame();
  const c = filmCues();
  const a = c.phoneIn;
  const inP = spring({ frame: f - a, fps: 30, config: { damping: 16, stiffness: 180 } });
  const tog = (k: number) => ramp(f, k, k + 5, ease.inOut);
  const load = ramp(f, c.four + 9, c.four + 14);
  const tile = (x: number, y: number, on: number, label: string, sub: string, icon: React.ReactNode, col: string) => (
    <div style={{ position: "absolute", left: x, top: y, width: 372, height: 178, borderRadius: 44, background: on > 0.5 ? col : "rgba(255,255,255,.1)", transform: `scale(${1 + 0.07 * Math.sin(Math.min(1, on) * Math.PI)})`, color: on > 0.5 ? "#06203b" : "#dfe7f6", padding: "28px 30px", boxSizing: "border-box", display: "flex", gap: 22, alignItems: "center", boxShadow: on > 0.5 ? `0 14px 50px ${col}66` : "none" }}>
      <svg width={76} height={76} viewBox="-38 -38 76 76">{icon}</svg>
      <div>
        <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 36, lineHeight: 1.1, whiteSpace: "nowrap" }}>{label}</div>
        <div style={{ fontFamily: F.en, fontWeight: 600, fontSize: 30, opacity: 0.8, marginTop: 6 }}>{sub}</div>
      </div>
    </div>
  );
  const dataOn = tog(c.data), hot = tog(c.four + 3);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(900px 900px at 50% 40%, #1b3a70, #060c1c 75%)" }}>
      {/* speed lines of the push-in */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 1 - ramp(f, a, a + 12) }}>
        {Array.from({ length: 26 }).map((_, i) => {
          const an = (i / 26) * Math.PI * 2, r0 = 420 + rand(i) * 240 + (f - a) * 46;
          return <path key={i} d={`M ${540 + Math.cos(an) * r0} ${900 + Math.sin(an) * r0} L ${540 + Math.cos(an) * (r0 + 420)} ${900 + Math.sin(an) * (r0 + 420)}`} stroke="#a9cdff" strokeWidth={4 + rand(i + 3) * 6} opacity={0.5} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 106, top: 236, width: 868, height: 1318, borderRadius: 96, background: "#05080f", border: "7px solid #3f4a63", boxShadow: "0 60px 140px rgba(0,0,0,.7), inset 0 0 0 10px #0b0f1a", transform: `perspective(1600px) rotateX(${(1 - inP) * 24}deg) rotateY(${-4 + Math.sin(f / 16) * 3}deg) scale(${0.52 + 0.48 * inP + (f - a) * 0.0006})`, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 14, borderRadius: 78, overflow: "hidden", background: "linear-gradient(165deg,#1c3566,#0a1533 60%,#0c1027)" }}>
          {/* status bar */}
          <div style={{ position: "absolute", left: 52, right: 52, top: 28, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: F.en, fontWeight: 800, fontSize: 38, color: "#fff" }}>
            <span>6:12</span>
            <span style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 42 }}>
              {[14, 22, 31, 40].map((h, i) => <i key={h} style={{ width: 9, height: h, borderRadius: 2, background: dataOn > i / 4 ? "#fff" : "rgba(255,255,255,.28)" }} />)}
              <b style={{ marginLeft: 8, lineHeight: "38px", opacity: dataOn, color: L.green, transform: `scale(${1 + 0.8 * (1 - ramp(f, c.four, c.four + 6))})` }}>4G</b>
            </span>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 118, opacity: 1 - load, transform: `translateY(${-load * 60}px)` }}>
            {tile(33, 0, 0, "Wi-Fi", "Off", <g fill="none" stroke="#dfe7f6" strokeWidth={6} strokeLinecap="round"><path d="M -28 -8 C -14 -24 14 -24 28 -8 M -17 5 C -8 -5 8 -5 17 5" /><circle cy={16} r={4} fill="#dfe7f6" /><path d="M -26 24 L 26 -26" stroke={L.red} strokeWidth={8} /></g>, L.cyan)}
            {tile(431, 0, dataOn, "Mobile Data", dataOn > 0.5 ? "On" : "Off", <g fill="none" stroke={dataOn > 0.5 ? "#06203b" : "#dfe7f6"} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round"><path d="M -14 24 V -22 M -26 -10 L -14 -23 L -2 -10 M 14 -24 V 22 M 2 10 L 14 23 L 26 10" /></g>, L.green)}
            {tile(33, 206, hot, "Hotspot", hot > 0.5 ? "On" : "Off", <g fill="none" stroke={hot > 0.5 ? "#06203b" : "#dfe7f6"} strokeWidth={6} strokeLinecap="round"><circle r={6} fill={hot > 0.5 ? "#06203b" : "#dfe7f6"} /><path d="M -17 14 A 22 22 0 1 1 17 14 M -26 24 A 35 35 0 1 1 26 24" /></g>, L.yellow)}
            {tile(431, 206, 0, "Bluetooth", "Off", <path d="M -14 -14 L 14 14 L 0 28 V -28 L 14 -14 L -14 14" fill="none" stroke="#dfe7f6" strokeWidth={6} strokeLinejoin="round" />, L.cyan)}
            <div style={{ position: "absolute", left: 33, right: 33, top: 424, borderRadius: 44, padding: "30px 40px 34px", background: "rgba(255,255,255,.1)", border: "2px solid rgba(255,255,255,.12)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 46, color: "#fff" }}>DATA PACK</span>
                <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 32, color: "#06203b", background: L.green, borderRadius: 16, padding: "7px 22px" }}>ACTIVE</span>
              </div>
              <div style={{ height: 24, borderRadius: 12, background: "rgba(255,255,255,.14)", marginTop: 26, overflow: "hidden" }}><div style={{ width: `${92 * ramp(f, a + 4, a + 20)}%`, height: "100%", borderRadius: 12, background: `linear-gradient(90deg,${L.cyan},${L.green})` }} /></div>
              <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 36, color: "#C9D3E6", marginTop: 18 }}>पुरै बाँकी छ</div>
            </div>
          </div>
          {/* …and then nothing opens */}
          <div style={{ position: "absolute", inset: 0, top: 110, opacity: load, background: "#f4f6fb" }}>
            <div style={{ margin: "26px 30px 0", height: 84, borderRadius: 42, background: "#e2e7f0", display: "flex", alignItems: "center", padding: "0 34px", fontFamily: F.en, fontWeight: 600, fontSize: 36, color: "#5b6680" }}>Team Meeting</div>
            <div style={{ height: 8, margin: "18px 0 0", background: "#dbe2ee" }}><div style={{ height: "100%", width: `${8 + 10 * ramp(f, c.four + 12, c.four + 40)}%`, background: L.cyan }} /></div>
            <svg width={840} height={620} viewBox="-420 -310 840 620"><Spin f={f} r={118} w={24} color="#3185FF" /></svg>
            <div style={{ textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 68, color: "#0b1a35", marginTop: -30 }}>Reconnecting{".".repeat(1 + (Math.floor(f / 5) % 3))}</div>
          </div>
        </div>
      </div>
      <Pop text="DATA ON!" at={c.data + 2} out={c.four + 8} size={118} color={L.green} glow="rgba(55,233,176,.55)" style={{ position: "absolute", left: 0, right: 0, top: 1290, WebkitTextStroke: "8px #09172F", paintOrder: "stroke" }} />
    </AbsoluteFill>
  );
};

// ---------- S03: the balcony ----------
const Rail: React.FC<{ x0: number; x1: number; y: number; h: number }> = ({ x0, x1, y, h }) => (
  <g>
    {Array.from({ length: Math.floor((x1 - x0) / 46) }).map((_, i) => <rect key={i} x={x0 + i * 46} y={y} width={9} height={h} fill={i % 6 === 0 ? "#39445f" : "#55617f"} />)}
    <rect x={x0} y={y - 16} width={x1 - x0} height={22} rx={8} fill="#6d7a99" />
    <rect x={x0} y={y - 14} width={x1 - x0} height={5} rx={2} fill="#dfe8fa" opacity={0.5} />
    <rect x={x0} y={y + h - 14} width={x1 - x0} height={14} fill="#39445f" />
  </g>
);
const FgPlant: React.FC<{ x: number; f: number; s: number; seed: number }> = ({ x, f, s, seed }) => (
  <g transform={`translate(${x} 1930) scale(${s})`} opacity={0.96}>
    {Array.from({ length: 9 }).map((_, i) => {
      const a = ((-60 + i * 15 + Math.sin(f / 19 + i + seed) * 4) * Math.PI) / 180;
      const len = 190 + rand(i * 2.1 + seed) * 130;
      const tx = Math.sin(a) * len, ty = -Math.cos(a) * len;
      return <path key={i} d={`M -9 0 Q ${tx * 0.45 - 30} ${ty * 0.6} ${tx} ${ty} Q ${tx * 0.55 + 34} ${ty * 0.55} 9 0 Z`} fill={i % 2 ? "#17324a" : "#1d3f55"} />;
    })}
  </g>
);

const Balcony: React.FC = () => {
  const f = useCurrentFrame();
  const c = filmCues();
  const a = c.balcony;
  const travel = interpolate(f, [a - 4, c.stop + 4], [0, 760], { ...clamp, easing: ease.out });
  const mov = 1 - ramp(f, c.stop - 8, c.stop + 4);
  const step = (f - a) * 0.42;
  const bob = -Math.abs(Math.sin(step)) * 15 * mov;
  const cam: Cam = { x: 540 + Math.sin(f / 21) * 8, y: 960, z: 1.02 + 0.13 * ramp(f, c.stop, c.stop + 22, ease.inOut) };
  const look = ramp(f, c.stop + 2, c.stop + 12, ease.inOut);
  const hi = spr(f, c.stop - 2, 14, 120);
  const arms = { ...phoneHigh(f, (k) => seek(k, c.stop + 4, 14, 9) * ramp(k, c.stop, c.stop + 8), hi, -372), ...(f < c.stop + 2 ? freeHang(f, Math.sin(step) * 24 * mov, Math.cos(step) * mov) : askHand(f, c.stop + 2, c.stop + 34)) };
  const pose: Pose = {
    ...REST,
    yaw: lerp(0.42, 0.14, look),
    spine: lerp(4.5, -1.5, look) + Math.sin(step) * 1.6 * mov,
    head: lerp(3, -4, look),
    headYaw: lerp(0.45, 0.2, look),
    ...arms,
    legR: [Math.sin(step) * -17 * mov, 6, 0],
    legL: [Math.sin(step) * 17 * mov, 6, 0],
  };
  const e = exprAt(f, [[0, HX.lean], [c.stop - 6, HX.puzzled, 6], [c.stop + 14, HX.whatthe, 6], [c.stop + 30, HX.annoyed, 5]]);
  const ex = { ...talk(f, e), gx: 0.6, gy: lerp(-0.1, -0.5, look), lid: e.lid * blinkAt(f, 9, a) };
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <Dusk f={f} id="bal" cam={{ ...cam, x: cam.x + travel }} dawn={0.72} lights={0.05} />
        <g transform={view({ ...cam, x: cam.x + travel }, 0.34)}><Houses f={f} seed={21} y={1330} n={16} w={210} h={[250, 520]} lights={0.06} x0={-420} k={0.4} /></g>
        <g transform={view({ ...cam, x: cam.x + travel }, 0.62)}>
          <Houses f={f} seed={47} y={1560} n={14} w={300} h={[300, 610]} lights={0.05} x0={-500} k={0.26} />
          <g fill="none" stroke="#121a30" strokeWidth={5}><path d="M -400 830 Q 500 1010 1900 800" /><path d="M -400 862 Q 600 1060 1900 846" strokeWidth={3} /><path d="M -400 905 Q 640 1130 1900 860" strokeWidth={4} /></g>
          <g transform="translate(980 1560)"><rect x={-11} y={-860} width={22} height={900} fill="#5e6472" /><rect x={-110} y={-800} width={220} height={14} fill="#4b515f" /><rect x={-38} y={-760} width={76} height={92} rx={8} fill="#717a8c" /></g>
        </g>
        {/* the balcony itself */}
        <g transform={view({ ...cam, x: cam.x + travel }, 1)}>
          <path d="M -900 1640 H 2600 V 2300 H -900 Z" fill="#8a7f78" />
          <path d="M -900 1640 H 2600" stroke="#c9bdae" strokeWidth={8} />
          <Rail x0={-900} x1={2600} y={1270} h={380} />
          {/* the flat's wall and door he comes out of */}
          <rect x={-900} y={-300} width={980} height={2300} fill="#8c4a35" />
          {Array.from({ length: 34 }).map((_, r) => <path key={r} d={`M -900 ${-300 + r * 60} H 80 ${Array.from({ length: 9 }).map((__, k) => `M ${-900 + (r % 2) * 55 + k * 112} ${-300 + r * 60} v 60`).join(" ")}`} stroke="#6b3424" strokeWidth={4} opacity={0.6} />)}
          <rect x={-330} y={470} width={330} height={1180} fill="#0c1428" /><rect x={-352} y={448} width={374} height={1206} fill="none" stroke="#e9dcc4" strokeWidth={26} />
          <Washing f={f} x0={330} x1={1260} y={560} wind={0.8} />
          <g transform="translate(1520 1650)"><path d="M -60 0 L -72 -110 H 72 L 60 0 Z" fill="#b5653f" /><FgLeaves f={f} /></g>
        </g>
        <g transform={view(cam, 1)}>
          <ellipse cx={470} cy={1300} rx={280} ry={420} fill="#ffb27a" opacity={0.07} />
          <g transform={`translate(${lerp(400, 470, look)} ${1540 + bob}) scale(2.05)`}>
            <Hero id="balh" pose={pose} e={ex} f={f} hideLegs={false} buds hairLag={-6 * mov + Math.sin(f / 6) * 2.4} light={1} rim="#ffc08a" glow={0.3} cordSway={Math.sin(step * 2) * 4 * mov} />
          </g>
        </g>
        <g transform={view({ ...cam, x: cam.x + travel }, 1.7)}><FgPlant x={760} f={f} s={1.5} seed={3} /><FgPlant x={1560} f={f} s={1.25} seed={8} /></g>
      </svg>
      <SignalBubble x={800} y={372} at={c.stop + 6} f={f} s={0.95} />
    </AbsoluteFill>
  );
};
const FgLeaves: React.FC<{ f: number }> = ({ f }) => (
  <g transform="translate(0 -106)">{Array.from({ length: 9 }).map((_, i) => { const a = ((-64 + i * 16 + Math.sin(f / 17 + i) * 3) * Math.PI) / 180; const l = 120 + rand(i + 4) * 80; return <path key={i} d={`M -5 0 Q ${Math.sin(a) * l * 0.4 - 16} ${-Math.cos(a) * l * 0.6} ${Math.sin(a) * l} ${-Math.cos(a) * l} Q ${Math.sin(a) * l * 0.5 + 18} ${-Math.cos(a) * l * 0.5} 5 0 Z`} fill={i % 2 ? "#3f7d4a" : "#2f6238"} />; })}</g>
);

// ---------- stairs: a cutaway whip up to the roof ----------
const Stairs: React.FC = () => {
  const f = useCurrentFrame();
  const c = filmCues();
  const p = interpolate(f, [c.stairs, c.roof], [0, 1], { ...clamp, easing: ease.inOut });
  const y = lerp(0, 2300, p);
  return (
    <AbsoluteFill style={{ background: "#7c3b28" }}>
      <svg width={1080} height={1920} style={{ filter: `blur(${2.2 * Math.sin(p * Math.PI)}px)` }}>
        <g transform={`translate(0 ${y - 700})`}>
          <rect x={0} y={-2200} width={1080} height={4600} fill="#d9b78e" />
          {[0, 1, 2, 3, 4].map((k) => {
            const y0 = 1700 - k * 760, dir = k % 2 ? -1 : 1;
            return (
              <g key={k}>
                <rect x={0} y={y0} width={1080} height={56} fill="#6b4a38" /><rect x={0} y={y0} width={1080} height={10} fill="#f1dcbd" />
                <rect x={dir > 0 ? 780 : 90} y={y0 - 560} width={200} height={250} fill="#f0e7d6" /><rect x={(dir > 0 ? 780 : 90) + 14} y={y0 - 546} width={172} height={222} fill="#41588c" />
                {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={540 + dir * (-420 + i * 70) - 38} y={y0 - 63 * (i + 1)} width={76} height={64} fill={i % 2 ? "#a9826a" : "#b99377"} />)}
                <path d={`M ${540 - dir * 440} ${y0 - 230} L ${540 + dir * 380} ${y0 - 980}`} stroke="#2f3b57" strokeWidth={16} strokeLinecap="round" />
              </g>
            );
          })}
        </g>
        <g transform={`translate(${470 + Math.sin(f * 0.7) * 26} ${1450 - 46 * Math.abs(Math.sin(f * 0.62))}) scale(1.5)`}>
          <Hero id="sth" f={f} e={{ ...HX.lean, gx: 0.6, gy: -0.6 }} buds pose={{ ...REST, yaw: 0.4, headYaw: 0.42, spine: 9, head: -6, ...phoneNear(f), armR: [30 * Math.sin(f * 0.62), -62 - 14 * Math.sin(f * 0.62), -14 * Math.cos(f * 0.62)], xR: { k: "rest", curl: 0.7, lag: -12 * Math.cos(f * 0.62) }, legR: [-34 - 22 * Math.sin(f * 0.62), 54, 0], legL: [-34 + 22 * Math.sin(f * 0.62), 54, 0] }} shoes hairLag={8} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- S04: the roof ----------
export const RoofWorld: React.FC<{ f: number; cam: Cam; id: string; dawn?: number; lights?: number; tower?: { x: number; y: number; h: number }; towerOn?: number; waves?: boolean; children?: React.ReactNode; warm?: number }> = ({ f, cam, id, dawn = 0.62, lights = 0.05, tower = { x: 800, y: 1392, h: 1010 }, towerOn = 1, waves = true, children, warm = 0 }) => (
  <g>
    <Dusk f={f} id={`${id}d`} cam={cam} dawn={dawn} lights={lights} dy={40} />
    <Bird f={f} x={200 + ((f * 3.1) % 900)} y={330 + Math.sin(f / 13) * 26} s={1.1} /><Bird f={f + 9} x={150 + ((f * 3.1) % 900)} y={372 + Math.sin(f / 13) * 26} s={0.8} />
    <g transform={view(cam, 0.36)}><Houses f={f} seed={63} y={1330} n={15} w={150} h={[150, 330]} lights={lights} x0={-520} k={0.5} /></g>
    <g transform={view(cam, 0.6)}>
      <Houses f={f} seed={81} y={1470} n={12} w={220} h={[170, 400]} lights={lights} x0={-620} k={0.34} />
      <g fill="none" stroke="#121a30" strokeWidth={4}><path d="M -500 900 Q 300 1040 1700 850" /><path d="M -500 930 Q 420 1090 1700 890" strokeWidth={3} /></g>
    </g>
    <g transform={view(cam, 0.8)}>
      <g transform={`translate(${tower.x} ${tower.y})`}>
        <Tower f={f} h={tower.h} id={`${id}t`} on={towerOn} />
        {waves && <g transform={`translate(0 ${-tower.h * 0.86})`}><Waves f={f} r={270} color="#7fb6ff" o={0.8 * towerOn} /></g>}
      </g>
      <Houses f={f} seed={95} y={1520} n={4} w={250} h={[96, 190]} lights={lights} x0={560} k={0.24} />
    </g>
    <g transform={view(cam, 1)}>
      {/* parapet, floor, tank, solar heater, washing */}
      <path d="M -900 1330 H 2000 V 1470 H -900 Z" fill="#a2543a" />
      {Array.from({ length: 5 }).map((_, r) => <path key={r} d={`M -900 ${1352 + r * 25} H 2000`} stroke="#7c3b28" strokeWidth={3} opacity={0.7} />)}
      <path d="M -900 1318 H 2000 V 1342 H -900 Z" fill="#e6d8bf" />
      <path d="M -900 1470 H 2000 V 2700 H -900 Z" fill="#8d8a92" />
      <path d="M -900 1470 H 2000 V 1490 H -900 Z" fill="#5f5b67" opacity={0.6} />
      {[1560, 1680, 1850].map((y) => <path key={y} d={`M -900 ${y} H 2000`} stroke="#6c6873" strokeWidth={3} opacity={0.5} />)}
      {[-600, -240, 160, 560, 980, 1400].map((x) => <path key={x} d={`M ${540 + (x - 540) * 0.82} 1470 L ${540 + (x - 540) * 1.5} 2200`} stroke="#6c6873" strokeWidth={3} opacity={0.4} />)}
      <g transform="translate(-60 1500)">
        <path d="M -70 0 V -130 M 70 0 V -130 M -70 -60 H 70" stroke="#59606f" strokeWidth={13} />
        <rect x={-100} y={-360} width={200} height={234} rx={26} fill="#15171f" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M -100 ${-316 + i * 48} H 100`} stroke="#2f3442" strokeWidth={6} />)}
        <rect x={-52} y={-388} width={104} height={32} rx={10} fill="#23262f" /><path d="M -84 -340 V -150" stroke="#fff" strokeWidth={8} opacity={0.12} />
      </g>
      <g transform="translate(1010 1530)"><path d="M -62 0 L -72 -92 H 72 L 62 0 Z" fill="#b5653f" /><g transform="translate(0 14) scale(.86)"><FgLeaves f={f} /></g></g>
      {children}
    </g>
    {warm > 0 && <rect width={1080} height={1920} fill="#ffb867" opacity={0.12 * warm} style={{ mixBlendMode: "screen" }} />}
  </g>
);

const Roof: React.FC = () => {
  const f = useCurrentFrame();
  const c = filmCues();
  const close: Cam = { x: 400, y: 800, z: 1.62 };
  const wide: Cam = { x: 540, y: 960, z: 1 };
  let cam = lerpCam({ ...close, y: close.y + 60 }, close, ramp(f, c.roof - 2, c.roof + 10));
  cam = lerpCam(cam, wide, ramp(f, c.wide, c.wide + 26, ease.inOut));
  cam = { ...cam, x: cam.x + Math.sin(f / 23) * 5, z: cam.z * (1 + 0.0009 * Math.max(0, f - c.wide - 20)) };
  const toTower = ramp(f, c.tower - 3, c.tower + 9, ease.inOut);
  const toCam = ramp(f, c.punch - 14, c.punch - 6, ease.inOut);
  const side = (k: number) => seek(k, c.roof - 4, 19, 11);
  const wag = side(f - 2); // the body follows the hand
  const reach = 1 - 0.55 * toCam;
  const pose: Pose = {
    ...REST,
    yaw: lerp(0.1 + 0.12 * wag, 0.4, toTower) * (1 - toCam) + 0.1 * toCam,
    spine: 5 * wag * reach - 1,
    head: lerp(-3, -6, toTower) * (1 - toCam),
    headYaw: lerp(0.25 * wag, 0.52, toTower) * (1 - toCam),
    ...phoneHigh(f, (k) => side(k) * reach, 1, lerp(-432, -396, toCam)),
    ...(f < c.punch - 18 ? freeHang(f, -7 * wag, (side(f + 1) - side(f - 2)) * -3) : askHand(f, c.punch - 18, c.end + 20)),
    legR: [5, 0, 0], legL: [-6, 0, 0],
    shoulderUp: 5 + 5 * Math.sin(f / 7) * (1 - toCam),
  };
  const e = exprAt(f, [[0, HX.annoyed], [c.tower, HX.whatthe, 6], [c.punch - 12, HX.flat, 7]]);
  const ex = {
    ...talk(f, e),
    gx: lerp(lerp(0.3 + 0.5 * wag, 0.9, toTower), 0, toCam),
    gy: lerp(lerp(-0.8, -0.95, toTower), 0, toCam),
    lid: e.lid * blinkAt(f, 12, c.roof),
  };
  const shake = f >= c.punch ? Math.exp(-(f - c.punch) / 3.4) * Math.sin(f * 2.1) * 16 : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.5}px)` }}>
      <svg width={1080} height={1920}>
        <defs><linearGradient id="roofdim" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#09172F" stopOpacity={0.75} /><stop offset="1" stopColor="#09172F" stopOpacity={0} /></linearGradient></defs>
        <RoofWorld f={f} cam={cam} id="rf" lights={0.04}>
          <Washing f={f} x0={-330} x1={210} y={1010} wind={1.3} />
          <ellipse cx={336} cy={1548} rx={180} ry={19} fill="#2a2734" opacity={0.45} />
          <g transform="translate(330 1086) scale(1.12)">
            <Hero id="rfh" pose={pose} e={ex} f={f} shoes buds hairLag={-5 + Math.sin(f / 5) * 4} light={1} rim="#ffbf86" glow={0.12} cordSway={Math.sin(f / 5) * 5} />
          </g>
        </RoofWorld>
        {f >= c.punch - 2 && <rect width={1080} height={900} fill="url(#roofdim)" opacity={ramp(f, c.punch - 2, c.punch + 4)} />}
      </svg>
      {f < c.punch - 8 && <SignalBubble x={lerp(812, 620, ramp(f, c.wide, c.wide + 26))} y={lerp(330, 420, ramp(f, c.wide, c.wide + 26, ease.inOut))} at={c.roof + 6} f={f} s={lerp(1, 0.82, ramp(f, c.wide, c.wide + 26))} />}
      <div style={{ position: "absolute", left: 60, right: 60, top: 250, textAlign: "center" }}>
        <Pop text="4G FULL" at={c.punch} size={150} color={L.green} glow="rgba(55,233,176,.5)" />
        <Pop text="INTERNET खै?" at={c.punch + 8} size={154} color={L.yellow} glow="rgba(255,160,40,.55)" style={{ marginTop: 6, WebkitTextStroke: "8px #09172F", paintOrder: "stroke", whiteSpace: "nowrap" }} />
      </div>
    </AbsoluteFill>
  );
};

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const c = filmCues();
  if (f < c.zoom + 13) return <Meeting />;
  if (f < c.phoneIn) return <RoomShot />;
  if (f < c.back) return <PhoneFull />;
  if (f < c.balcony) return <RoomShot />;
  if (f < c.stairs) return <Balcony />;
  if (f < c.roof) return <Stairs />;
  return <Roof />;
};

// ---------- S06b: the callback — at the tower's fence, with a very serious manual ----------
export const climbCues = () => ({
  a: scenes().climb,
  tower: at("Tower मै", 2),
  s1: at("Data चलाउन", 3) - 6,
  s2: at("Tower मै", 2) - 2,
  s3: at("चढ्नुपर्ने", 2) + 2,
  no: at("कि क्या हो", 2) - 1,
  end: scenes().validity,
});
export const Climb: React.FC = () => {
  const f = useCurrentFrame();
  const c = climbCues();
  const tilt = ramp(f, c.a + 4, c.a + 34, ease.inOut);
  const man = spring({ frame: f - c.s1, fps: 30, config: { damping: 15, stiffness: 150 } });
  const cam: Cam = { x: 540 + Math.sin(f / 25) * 6, y: lerp(1150, 960, tilt), z: lerp(1.28, 1, tilt) + (f - c.a) * 0.0006 };
  const e = exprAt(f, [[0, HX.puzzled], [c.tower, HX.whatthe, 6], [c.no, HX.flat, 6]]);
  const toCam = ramp(f, c.no - 2, c.no + 6, ease.inOut);
  const steps: [number, string, string, boolean][] = [
    [c.s1 + 2, "१", "Data Pack किन्नुस्", true],
    [c.s2, "२", "कौसीमा जानुस्", true],
    [c.s3, "३", "Tower चढ्नुस्", false],
  ];
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <Dusk f={f} id="cl" cam={cam} dawn={0.5} lights={0.1} dy={260} />
        <g transform={view(cam, 0.5)}><Houses f={f} seed={33} y={1500} n={9} w={240} h={[150, 330]} lights={0.06} x0={-420} k={0.42} /></g>
        <g transform={view(cam, 0.85)}>
          <g transform="translate(400 1530)"><Tower f={f} h={1420} id="clt" /><g transform="translate(0 -1230)"><Waves f={f} r={330} color="#7fb6ff" o={0.8} /></g></g>
        </g>
        <g transform={view(cam, 1)}>
          <path d="M -400 1520 H 1500 V 2300 H -400 Z" fill="#4c4a56" /><path d="M -400 1520 H 1500" stroke="#8c8996" strokeWidth={7} />
          {/* fence, wire and the sign: nobody is climbing anything */}
          <g stroke="#93a0ba" strokeWidth={3} opacity={0.75}>{Array.from({ length: 40 }).map((_, i) => <path key={i} d={`M ${-300 + i * 46} 1180 L ${-300 + i * 46 + 340} 1520 M ${-300 + i * 46 + 340} 1180 L ${-300 + i * 46} 1520`} />)}</g>
          {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={-280 + i * 220} y={1130} width={16} height={400} fill="#6d7890" />)}
          <path d="M -400 1184 H 1500 M -400 1518 H 1500" stroke="#7d89a4" strokeWidth={11} />
          <path d={`M -400 1144 ${Array.from({ length: 32 }).map((_, i) => `q 15 -34 30 0 t 30 0`).join(" ")}`} fill="none" stroke="#a9b4c9" strokeWidth={4} />
          <g transform="translate(690 1300) rotate(-2)"><rect x={-156} y={-74} width={312} height={148} rx={14} fill="#fff" /><rect x={-146} y={-64} width={292} height={128} rx={9} fill={L.red} /><text y={-2} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={54} fill="#fff">प्रवेश निषेध</text><text y={44} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={32} fill="#fff">NO ENTRY</text></g>
          <ellipse cx={262} cy={1916} rx={215} ry={24} fill="#1d1c26" opacity={0.5} />
          <g transform="translate(262 1352) scale(1.4)">
            <Hero id="clh" f={f} e={{ ...e, gx: lerp(0.5, 0, toCam), gy: lerp(-1, 0, toCam), lid: e.lid * blinkAt(f, 6, c.a) }} buds shoes light={1} rim="#ffbf86" glow={0.15}
              pose={{ ...REST, yaw: lerp(0.34, 0.08, toCam), headYaw: lerp(0.4, 0, toCam), head: lerp(-9, 3, toCam), nod: lerp(-7, 0, toCam), ...phoneNear(f), ...askHand(f, c.no - 6, c.end + 30), spine: lerp(-3, 0, toCam) + Math.sin(f / 20), shoulderUp: 9 * toCam }} hairLag={Math.sin(f / 7) * 3} />
          </g>
        </g>
      </svg>
      <div style={{ position: "absolute", left: 60, width: 800, top: 236, borderRadius: 34, background: "rgba(255,253,248,.97)", boxShadow: "0 40px 100px rgba(0,0,0,.55)", padding: "28px 38px 30px", boxSizing: "border-box", transform: `perspective(1500px) translateX(${(1 - man) * -980}px) rotateY(${(1 - man) * 40 + 5}deg) rotate(-1.6deg)`, opacity: f < c.s1 ? 0 : 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: "4px solid #0b1a35", paddingBottom: 14 }}>
          <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 56, color: "#0b1a35" }}>Data चलाउने तरिका</span>
          <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 28, color: "#6b7894" }}>MANUAL</span>
        </div>
        {steps.map(([a, n, t, ok]) => {
          const p = spring({ frame: f - a, fps: 30, config: { damping: 13, stiffness: 210 } });
          const m = spring({ frame: f - (ok ? a + 7 : c.no), fps: 30, config: { damping: 10, stiffness: 240 } });
          return (
            <div key={n} style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 20, opacity: f < a ? 0 : 1, transform: `translateX(${(1 - p) * 90}px)` }}>
              <div style={{ width: 74, height: 74, borderRadius: 22, background: ok ? "#0b1a35" : L.red, color: "#fff", fontFamily: F.dev, fontWeight: 800, fontSize: 48, display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>{n}</div>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 54, color: "#0b1a35", flex: 1, whiteSpace: "nowrap" }}>{t}</div>
              <svg width={74} height={74} viewBox="-37 -37 74 74" style={{ transform: `scale(${f < (ok ? a + 7 : c.no) ? 0 : m})` }}>
                <circle r={35} fill={ok ? L.green : L.red} />
                <path d={ok ? "M -15 1 L -4 13 L 17 -12" : "M -14 -14 L 14 14 M 14 -14 L -14 14"} fill="none" stroke={ok ? "#06203b" : "#fff"} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          );
        })}
        <div style={{ marginTop: 18, fontFamily: F.dev, fontWeight: 700, fontSize: 34, color: "#b81a28", opacity: ramp(f, c.no + 3, c.no + 9) }}>मजाक हो है! Tower चढ्नु खतरनाक हुन्छ।</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- CTA: the roof at night, and the power comes back ----------
export const ctaCues = () => {
  const s = scenes();
  return {
    a: s.cta,
    ntc: at("NTC चल्छ"),
    ncell: at("कि Ncell"),
    both: at("कि दुवै"),
    power: at("बत्ती आउने"),
    area: at("Area सहित"),
    comment: at("Comment गर्नुस्"),
    hw: at("अनि HelloWokil"),
    follow: at("Follow गर्नुस्"),
    end: s.outro,
  };
};
const TYPED = "तपाईंको Area + NTC / Ncell";
export const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const c = ctaCues();
  const pw = ramp(f, c.power, c.power + 16, (t) => t);
  const flick = f < c.power ? 0 : [0.7, 0.2, 0.9, 0.5][f - c.power] ?? 1;
  const cam: Cam = { x: 560 + Math.sin(f / 30) * 8, y: 960, z: 1.05 + 0.05 * ramp(f, c.a, c.end, (t) => t) };
  const e = exprAt(f, [[0, HX.flat], [c.both, HX.puzzled, 6], [c.power + 4, EX.startle, 4], [c.power + 16, HX.happy, 7]]);
  const joy = ramp(f, c.power + 12, c.power + 22);
  const opt = (a: number, k: string, t: string, col: string, i: number) => {
    const p = spring({ frame: f - a, fps: 30, config: { damping: 14, stiffness: 190 } });
    return (
      <div key={k} style={{ display: "flex", alignItems: "center", gap: 26, height: 128, borderRadius: 34, padding: "0 30px", background: "rgba(8,18,42,.72)", border: `3px solid ${col}`, backdropFilter: "blur(16px)", opacity: f < a ? 0 : 1, transform: `perspective(1200px) translateX(${(1 - p) * (i % 2 ? 320 : -320)}px) rotateY(${(1 - p) * 30}deg) scale(${1 + 0.05 * Math.exp(-Math.max(0, f - a - 6) / 5)})`, boxShadow: `0 18px 50px rgba(0,0,0,.4), 0 0 ${26 + 10 * Math.sin(f / 6)}px ${col}55` }}>
        <span style={{ width: 80, height: 80, borderRadius: 24, background: col, color: "#06203b", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.en, fontWeight: 800, fontSize: 52 }}>{k}</span>
        <span style={{ fontFamily: font(t), fontWeight: 800, fontSize: 62, color: "#fff", whiteSpace: "nowrap" }}>{t}</span>
      </div>
    );
  };
  const typed = Math.floor(interpolate(f, [c.area, c.comment + 4], [0, TYPED.length], clamp));
  const box = spring({ frame: f - (c.area - 6), fps: 30, config: { damping: 15, stiffness: 180 } });
  const fol = spring({ frame: f - (c.hw - 2), fps: 30, config: { damping: 14, stiffness: 180 } });
  const done = f >= c.follow + 5;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <defs><linearGradient id="ctad" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#050b18" stopOpacity={0.7} /><stop offset="0.6" stopColor="#050b18" stopOpacity={0.1} /><stop offset="1" stopColor="#050b18" stopOpacity={0.35} /></linearGradient></defs>
        <RoofWorld f={f} cam={cam} id="ct" dawn={0.12} lights={0.03 + 0.97 * flick * pw} tower={{ x: 210, y: 1392, h: 830 }} warm={pw}>
          {/* fairy lights along the parapet come on with the mains */}
          <path d="M -300 1240 Q 60 1330 420 1240 T 1140 1240 T 1800 1240" fill="none" stroke="#1a2036" strokeWidth={5} />
          {Array.from({ length: 24 }).map((_, i) => { const x = -240 + i * 72; return <g key={i} transform={`translate(${x} ${1262 + 26 * Math.sin((i * 72) / 115)})`}><circle r={24} fill="#ffcf7e" opacity={0.3 * flick * pw} /><circle r={9} fill={pw * flick > 0.4 ? "#ffe9b0" : "#3a4258"} /></g>; })}
          <g transform={`translate(660 ${1716 - 16 * Math.abs(Math.sin((f - c.power) / 7)) * joy * (1 - ramp(f, c.power + 46, c.power + 60))}) scale(1.62)`}>
            <Hero id="cth" f={f} e={{ ...e, gx: lerp(-0.2, -0.1, joy), gy: lerp(0.35, -0.25, joy) * (1 - ramp(f, c.area, c.area + 8)), lid: e.lid * blinkAt(f, 15, c.a) }} buds light={pw > 0.5 ? -1 : 1} rim={pw > 0.5 ? "#ffd08a" : "#7fb2ff"} glow={0.3 * (1 - pw) + 0.1}
              pose={{ ...REST, yaw: -0.1, headYaw: -0.12, head: Math.sin(f / 18) * 1.6, nod: lerp(4, 0, pw), spine: Math.sin(f / 26), ...phoneHigh(f, (k) => 0.35 * Math.sin((k - c.power) / 4.2) * joy, spr(f, c.power + 11, 11, 150) - spr(f, c.area - 4, 16, 110), -322), ...(f < c.power ? askHand(f, c.ncell - 4, c.power - 2) : freeHang(f)), shoulderUp: 6 * joy }} hairLag={Math.sin(f / 8) * 3} />
          </g>
        </RoofWorld>
        <rect width={1080} height={1920} fill="url(#ctad)" />
        {pw > 0 && f < c.power + 44 && (
          <g transform="translate(960 1104) scale(0.8)" opacity={1 - ramp(f, c.power + 36, c.power + 44)}>
            {[0, 1, 2].map((i) => <path key={i} d={`M ${-34 - i * 26} ${-12 - i * 24} A ${46 + i * 36} ${46 + i * 36} 0 0 1 ${34 + i * 26} ${-12 - i * 24}`} fill="none" stroke={L.green} strokeWidth={15} strokeLinecap="round" opacity={ramp(f, c.power + 8 + i * 4, c.power + 12 + i * 4)} />)}
            <circle cy={18} r={13} fill={L.green} />
          </g>
        )}
      </svg>
      <div style={{ position: "absolute", left: 60, right: 250, top: 236, fontFamily: F.dev, fontWeight: 800, fontSize: 82, lineHeight: 1.12, color: "#fff", textShadow: "0 8px 34px rgba(0,0,0,.7)" }}>
        <Pop text="तपाईंको Area मा" at={c.a + 3} size={78} color={L.yellow} style={{ textAlign: "left" }} />
        <Pop text="कुन चल्छ?" at={c.a + 24} size={112} style={{ textAlign: "left" }} />
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 486, display: "flex", flexDirection: "column", gap: 20 }}>
        {opt(c.ntc, "A", "NTC", L.cyanHi, 0)}
        {opt(c.ncell, "B", "Ncell", L.yellow, 1)}
        {opt(c.both, "C", "बत्ती आएपछि दुवै!", L.green, 2)}
      </div>
      {f >= c.area - 6 && f < c.hw + 4 && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1404, height: 130, borderRadius: 65, background: "#fff", display: "flex", alignItems: "center", padding: "0 22px 0 44px", gap: 20, boxShadow: "0 26px 70px rgba(0,0,0,.55)", opacity: 1 - ramp(f, c.hw - 4, c.hw + 3), transform: `translateY(${(1 - box) * 220}px)` }}>
          <span style={{ flex: 1, fontFamily: F.dev, fontWeight: 700, fontSize: 50, color: "#0b1a35", whiteSpace: "nowrap" }}>{TYPED.slice(0, typed)}<span style={{ opacity: f % 14 < 8 ? 1 : 0, color: L.cyan }}>|</span></span>
          <span style={{ width: 92, height: 92, borderRadius: 46, background: L.cyan, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${f > c.comment + 6 ? 1 + 0.18 * Math.exp(-(f - c.comment - 6) / 4) : 1})` }}><svg width={48} height={48} viewBox="0 0 48 48"><path d="M 5 7 L 45 24 L 5 41 L 11 26 L 28 24 L 11 22 Z" fill="#fff" /></svg></span>
        </div>
      )}
      {f >= c.hw - 2 && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1384, height: 158, borderRadius: 44, background: "rgba(8,18,42,.86)", border: "2px solid rgba(169,205,255,.4)", backdropFilter: "blur(18px)", display: "flex", alignItems: "center", padding: "0 32px", gap: 26, transform: `translateY(${(1 - fol) * 240}px)`, boxShadow: "0 26px 70px rgba(0,0,0,.55)" }}>
          <Img src={staticFile("brand/hello-wokil-logo.png")} style={{ width: 128, filter: "drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1.5px #fff)" }} />
          <span style={{ flex: 1, fontFamily: F.en, fontWeight: 800, fontSize: 56, color: "#fff" }}>HelloWokil</span>
          <span style={{ borderRadius: 26, padding: "20px 38px 22px", background: done ? L.green : L.cyan, color: done ? "#06203b" : "#fff", fontFamily: F.en, fontWeight: 800, fontSize: 44, transform: `scale(${f >= c.follow ? 1 - 0.14 * Math.sin(Math.min(1, (f - c.follow) / 9) * Math.PI) : 1})` }}>{done ? "Following ✓" : "Follow"}</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- outro ----------
const FEATURES = ["नजिर खोज", "Legal Research", "Legal Drafting", "Case Management"];
export const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const a = scenes().outro;
  const logo = spring({ frame: f - a, fps: 30, config: { damping: 13, stiffness: 170 } });
  const sh = interpolate(f, [a + 10, a + 34], [-60, 160], clamp);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(760px 620px at 50% 30%, rgba(49,133,255,.42), rgba(0,0,0,0)), linear-gradient(180deg,#0b1f42,#050b18)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform="translate(540 560)">{[0, 1, 2, 3].map((i) => { const p = ((f - a) / 40 + i / 4) % 1; return <circle key={i} r={210 + p * 520} fill="none" stroke={L.cyan} strokeWidth={5 * (1 - p)} opacity={0.5 * (1 - p)} />; })}</g>
      </svg>
      <div style={{ position: "absolute", left: 270, top: 330, width: 540, transform: `scale(${0.7 + 0.3 * logo})`, opacity: Math.min(1, logo * 1.6) }}>
        <Img src={staticFile("brand/hello-wokil-logo.png")} style={{ width: "100%", filter: "drop-shadow(0 0 2px #fff) drop-shadow(0 0 2px #fff) drop-shadow(0 0 30px rgba(169,205,255,.5))" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${sh - 14}%, rgba(255,255,255,.75) ${sh}%, transparent ${sh + 14}%)`, WebkitMaskImage: `url(${staticFile("brand/hello-wokil-logo.png")})`, WebkitMaskSize: "100% 100%", maskImage: `url(${staticFile("brand/hello-wokil-logo.png")})`, maskSize: "100% 100%" }} />
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 800, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {FEATURES.map((t, i) => {
          const p = spring({ frame: f - (a + 7 + i * 4), fps: 30, config: { damping: 13, stiffness: 210 } });
          return <div key={t} style={{ height: 118, borderRadius: 32, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,.08)", border: "2px solid rgba(169,205,255,.4)", color: "#fff", fontFamily: font(t), fontWeight: 800, fontSize: 44, whiteSpace: "nowrap", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 60}px)` }}>{t}</div>;
        })}
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1120, display: "flex", flexDirection: "column", gap: 24 }}>
        {[["14 Days Free Trial", L.yellow, "#0b1a35"], ["Book a Free Demo", "transparent", "#fff"]].map(([t, bg, fg], i) => {
          const p = spring({ frame: f - (a + 24 + i * 6), fps: 30, config: { damping: 11, stiffness: 220 } });
          return <div key={t} style={{ height: 130, borderRadius: 40, display: "flex", alignItems: "center", justifyContent: "center", background: bg, border: i ? "3px solid rgba(255,255,255,.7)" : "none", color: fg, fontFamily: F.en, fontWeight: 800, fontSize: 60, transform: `scale(${f < a + 24 + i * 6 ? 0 : p})`, boxShadow: i ? "none" : "0 0 60px rgba(255,212,71,.45)" }}>{t}</div>;
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1470, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 80, color: "#fff", opacity: ramp(f, a + 32, a + 42), textShadow: "0 0 36px rgba(49,133,255,.8)" }}>hellowokil.com</div>
    </AbsoluteFill>
  );
};
void Note; void mixPose;
