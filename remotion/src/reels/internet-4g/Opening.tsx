import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { Hero, type Pose } from "./HeroRig";
import { askHand, freeHang, gesture, phoneHigh, phoneNear, seek, spr } from "./moves";
import { EX, HX, blinkAt, exprAt } from "./HeroFace";
import { Dusk, HomeOffice, Houses, PEOPLE, Participant, Washing, lerpCam, view, type Cam } from "./Sets";
import { FgLeaves, FgPlant, REST, Rail, RoofWorld, SignalBubble, Spin, talk } from "./Film";
import { L, Pop } from "./kit";
import { at, endOf, scenes } from "./timing";

// The opening film (v2): the lamp is on and a meeting runs; the mains goes and everything really goes
// dark; he is glad about his Data Pack, waits, gets annoyed, tries outside, tries the roof, and ends up
// looking at the tower. Then the narrator asks "…यस्तै Situation भएको होला, हैन?" and every roof has one.
// Few shots, each held long enough to read; every beat sits on his spoken words (c = 1 in words.json).

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
let memo: ReturnType<typeof make> | null = null;
const make = () => {
  const s = scenes();
  const out = endOf("बाहिर चल्छ कि?"), roofline = at("यहाँ पनि… उही"), l3 = endOf("Data छ नि मसँग!");
  return {
    off: endOf("अहिल्यै पठाउँ—") - 2, // झ्याप्प
    hello: at("Hello? Sir?"),
    sir: at("Sir? ह्या"),
    hya: at("ह्या, बत्ती"),
    gayo: at("बत्ती गयो!"),
    tension: at("टेन्सन"),
    phoneIn: l3 - 8,
    data: at("Data छ नि") + 4,
    load: l3 + 1,
    phoneOut: l3 + 39,
    shit: at("Shit"),
    kasto: at("कस्तो नचल्या"),
    e: at("ए… बाहिर"),
    bahira: at("बाहिर चल्छ"),
    rise: at("बाहिर चल्छ") + 4,
    bal: out + 6,
    stop: out + 40,
    hya2: at("ह्या, यहाँ"),
    hya2e: endOf("पनि चल्दैन त!"),
    kausi: at("कौसीमा त"),
    stairs: endOf("पक्कै चल्छ!") - 2,
    roof: roofline - 27,
    roofline,
    uhi: at("उही हो"),
    tower: at("Tower त यहीँ"),
    wide: at("Tower त यहीँ") - 14,
    aba: at("अब यसैमा"),
    chadh: at("चढ्नुपर्ने हो कि"),
    kya: at("कि क्या हो?"),
    ask: s.ask,
    situ: at("Situation भएको"),
    haina: at("हैन?"),
    end: s.bought,
  };
};
export const filmCues = () => (memo ??= make());

// ---------- S01–S02: the room, one continuous shot ----------
const FLICK = [0.25, 0.95, 0.35, 0.8, 0.12, 0.42, 0.06];
const roomPose = (f: number): Pose => {
  const c = filmCues();
  const lampUp = ramp(f, c.off + 7, c.off + 14, ease.inOut) * (1 - ramp(f, c.hello - 9, c.hello, ease.inOut));
  const lean = ramp(f, c.hello - 6, c.hello + 8, ease.inOut) * (1 - ramp(f, c.hya - 4, c.hya + 8, ease.inOut));
  const sigh = ramp(f, c.hya - 10, c.hya + 2, ease.inOut) * (1 - ramp(f, c.tension - 8, c.tension + 4, ease.inOut));
  const router = ramp(f, c.gayo - 4, c.gayo + 8, ease.inOut) * (1 - ramp(f, c.tension - 8, c.tension + 2, ease.inOut));
  const near = ramp(f, c.tension + 8, c.tension + 20);
  const door = ramp(f, c.e, c.e + 12, ease.inOut);
  const jump = ramp(f, c.off + 1, c.off + 5) * (1 - ramp(f, c.off + 12, c.off + 26));
  const grr = f > c.shit && f < c.kasto + 14 ? Math.sin(f * 1.1) * 1.6 : 0;
  const base: Pose = {
    ...REST,
    yaw: 0.05 + 0.22 * router + 0.16 * lampUp + 0.42 * door,
    spine: Math.sin(f / 30) * 0.6 + lean * 2 + sigh * 2.5 - lampUp * 2 + grr * 0.4,
    head: -lean * 3 + router * 4 - lampUp * 4 + Math.sin(f / 17) * 0.8 + grr,
    headYaw: 0.02 + 0.34 * lampUp + 0.42 * router - 0.1 * near + 0.5 * door,
    nod: lean * 5 + sigh * 6 * (1 - router) - lampUp * 8 + near * 4 * (1 - door) + (f < c.off ? 2.5 * Math.sin(f / 6) : 0),
    armR: [16, -70, 0],
    shoulderUp: jump * 11 - sigh * 5,
  };
  return f < c.tension - 4 ? { ...base, ...gesture(f, 6, c.off + 2) } : { ...base, ...phoneNear(f, c.tension + 5, c.phoneOut + 16, c.shit - 2) };
};
const roomExpr = (f: number) => {
  const c = filmCues();
  const e = exprAt(f, [
    [0, HX.talk],
    [c.off + 1, EX.startle, 3],
    [c.off + 16, HX.worry, 7],
    [c.hello - 6, HX.lean, 7],
    [c.sir, HX.worry, 6],
    [c.hya - 12, EX.sigh, 7],
    [c.gayo - 2, HX.annoyed, 8],
    [c.tension - 5, HX.smug, 9],
    [c.data, HX.happy, 7],
    [c.phoneOut + 8, HX.smug, 6],
    [c.phoneOut + 16, HX.puzzled, 9],
    [c.shit - 5, HX.annoyed, 6],
    [c.kasto + 6, HX.whatthe, 7],
    [c.e - 3, HX.puzzled, 7],
    [c.bahira, HX.talk, 7],
  ]);
  const K = [c.off + 7, c.off + 12, c.hello - 8, c.hello - 2, c.gayo - 6, c.gayo, c.tension - 6, c.tension, c.tension + 10, c.tension + 16, c.e - 2, c.e + 6];
  const gx = interpolate(f, K, [0.1, 0.55, 0.55, 0, 0, 0.95, 0.95, 0, 0, 0.6, 0.6, 1], clamp);
  const gy = interpolate(f, K, [0.2, -1, -1, 0.35, 0.35, 0.1, 0.1, 0, 0, 0.6, 0.6, 0], clamp);
  return { ...talk(f, e), gx, gy, lid: e.lid * blinkAt(f, 4, 20, (s) => s > c.off - 4 && s < c.off + 16) };
};

const Room: React.FC = () => {
  const f = useCurrentFrame();
  const c = filmCues();
  const k = f - c.off;
  const on = k < 0 ? 1 : FLICK[k] ?? 0;
  const ember = k < 0 ? 1 : Math.exp(-Math.max(0, k - 5) / 12);
  const wide: Cam = { x: 540, y: 950, z: 1.02 + 0.05 * ramp(f, 0, c.off, (t) => t) };
  let cam = lerpCam(wide, { x: 560, y: 965, z: 1.14 }, ramp(f, c.hello - 8, c.hello + 26, ease.inOut));
  cam = lerpCam(cam, { x: 590, y: 1000, z: 1.32 + 0.1 * ramp(f, c.phoneOut, c.e, (t) => t) }, ramp(f, c.tension - 6, c.tension + 22, ease.inOut));
  cam = lerpCam(cam, { x: 580, y: 960, z: 1.05 }, ramp(f, c.e - 2, c.e + 26, ease.inOut));
  // he gets up and walks out to the right
  const up = ramp(f, c.rise, c.rise + 13, ease.inOut), go = interpolate(f, [c.rise + 8, c.bal - 1], [0, 1], { ...clamp, easing: (t) => t * t * (1.7 - 0.7 * t) });
  const step = go > 0 ? Math.abs(Math.sin((f - c.rise) * 0.34)) * 12 : 0;
  const ring = ramp(f, c.gayo - 2, c.gayo + 9, ease.inOut) * (1 - ramp(f, c.tension - 8, c.tension, ease.inOut));
  const call = spr(f, -8, 16, 150);
  const callOut = ramp(f, c.gayo - 12, c.gayo + 2, ease.inOut);
  const dead = k >= 0;
  const secs = 7 + Math.floor(Math.min(f, c.off) / 30);
  // the router's place on screen (shelf is a layer at depth 0.82)
  const zz = 1 + (cam.z - 1) * (0.35 + 0.65 * 0.82);
  const rx = 540 + zz * (802 - 540 - (cam.x - 540) * 0.82), ry = 960 + zz * (950 - 960 - (cam.y - 960) * 0.82);
  return (
    <AbsoluteFill style={{ background: "#060c1c" }}>
      <svg width={1080} height={1920}>
        <defs><filter id="call-gray"><feColorMatrix type="saturate" values="0.1" /></filter></defs>
        <HomeOffice f={f} on={on} ember={ember} cam={cam} id="rm" lap={1}>
          <g transform={`translate(${500 + go * 900} ${1660 - up * 150 - step}) scale(2.2)`}>
            <Hero id="rm-hero" pose={roomPose(f)} e={roomExpr(f)} f={f} hideLegs buds hairLag={Math.sin(f / 9) * 1.4} light={on > 0.5 ? 1 : -1} rim={on > 0.5 ? "#ffd9a8" : "#7fb2ff"} glow={0.05 + (1 - on) * 0.3} glowColor="#9cc8ff" />
          </g>
        </HomeOffice>
        {/* the call he is in: small, in the corner, so the room stays the picture */}
        <g transform={`translate(0 ${-(1 - call) * 60 - callOut * 80})`} opacity={call * (1 - callOut)}>
          <rect x={36} y={108} width={660} height={304} rx={36} fill="#071022" opacity={0.62} />
          <circle cx={74} cy={150} r={10} fill={dead ? "#6b7488" : L.red} opacity={dead ? 1 : 0.6 + 0.4 * Math.sin(f / 4)} />
          <text x={98} y={162} fontFamily={F.en} fontWeight={800} fontSize={36} fill="#fff">{dead ? "Reconnecting…" : "Team Meeting"}</text>
          {!dead && <text x={352} y={162} fontFamily={F.en} fontWeight={600} fontSize={32} fill="#a9b4cf">{`12:0${secs}`}</text>}
          {PEOPLE.map((pp, i) => (
            <g key={i} transform={`translate(${56 + i * 210} 188)`}>
              <clipPath id={`cl-p${i}`}><rect width={200} height={204} rx={22} /></clipPath>
              <g clipPath={`url(#cl-p${i})`}>
                <g filter={dead ? "url(#call-gray)" : undefined} opacity={dead ? 0.5 : 1}><g transform="translate(100 96) scale(.76)"><Participant p={pp} f={Math.min(f, c.off + 1)} id={`cp${i}`} /></g></g>
                {dead && <rect width={200} height={204} fill="#0a1226" opacity={0.4} />}
                {dead && <g transform="translate(100 96)"><Spin f={f} r={30} w={7} /></g>}
                <rect x={8} y={164} width={pp.name.length * 15 + 26} height={33} rx={10} fill="#050a16" opacity={0.72} />
                <text x={21} y={188} fontFamily={F.en} fontWeight={600} fontSize={23} fill="#fff">{pp.name}</text>
              </g>
              {!dead && i === 0 && <rect width={200} height={204} rx={22} fill="none" stroke={L.green} strokeWidth={5} opacity={0.9} />}
            </g>
          ))}
        </g>
        {ring > 0 && (
          <g transform={`translate(${rx} ${ry}) scale(${(1.25 - 0.25 * ring) * zz})`} opacity={ring}>
            <ellipse rx={150} ry={112} fill="none" stroke={L.red} strokeWidth={8} strokeDasharray="860" strokeDashoffset={860 * (1 - ring)} />
            <g transform="translate(0 158)"><rect x={-118} y={-34} width={236} height={64} rx={18} fill={L.red} /><text y={13} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={39} fill="#fff">Wi-Fi OFF</text></g>
          </g>
        )}
      </svg>
      {f >= c.off + 5 && f < c.hello + 4 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 470, transform: "rotate(-6deg)", opacity: 1 - ramp(f, c.hello - 8, c.hello + 3) }}>
          <Pop text="झ्याप्प!" at={c.off + 5} size={250} color={L.yellow} glow="rgba(255,170,40,.45)" style={{ WebkitTextStroke: "10px #09172F", paintOrder: "stroke" }} />
        </div>
      )}
      {f >= c.data - 2 && f < c.phoneIn + 14 && (
        <div style={{ position: "absolute", left: 560, top: 372, width: 470, boxSizing: "border-box", padding: "24px 30px", borderRadius: 40, background: L.green, color: "#06203b", display: "flex", alignItems: "center", gap: 22, transform: `scale(${spr(f, c.data - 2, 13, 190)})`, transformOrigin: "55% 130%", opacity: 1 - ramp(f, c.phoneIn + 4, c.phoneIn + 13), boxShadow: "0 0 90px rgba(55,233,176,.45)" }}>
          <svg width={84} height={84} viewBox="-42 -42 84 84"><path d="M -15 27 V -25 M -30 -11 L -15 -26 L 0 -11 M 16 -27 V 25 M 1 11 L 16 26 L 31 11" fill="none" stroke="#06203b" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 50, lineHeight: 1.12, whiteSpace: "nowrap" }}>Mobile Data<div style={{ display: "flex", alignItems: "flex-end", gap: 7, height: 56 }}><span style={{ marginRight: 14 }}>ON</span>{[18, 28, 38, 48].map((h, i) => <i key={h} style={{ width: 11, height: h * spr(f, c.data + 6 + i * 3, 13, 200), borderRadius: 3, background: "#06203b", marginBottom: 4 }} />)}<span style={{ marginLeft: 6 }}>4G</span></div></div>
        </div>
      )}
      {f >= c.phoneOut + 6 && f < c.e + 6 && <div style={{ opacity: 1 - ramp(f, c.e - 4, c.e + 5) }}><SignalBubble x={806} y={500} at={c.phoneOut + 9} f={f} /></div>}
      {f >= c.phoneIn && f < c.phoneOut + 15 && <PhoneFull />}
    </AbsoluteFill>
  );
};

// ---------- his phone: grows out of his hand, loads, loads, and goes back into it ----------
const PhoneFull: React.FC = () => {
  const f = useCurrentFrame();
  const c = filmCues();
  const a = c.phoneIn;
  const grow = ramp(f, a, a + 15, ease.inOut) * (1 - ramp(f, c.phoneOut, c.phoneOut + 14, ease.inOut));
  const waited = Math.min(20, 1 + Math.floor(Math.max(0, f - c.load) / 1.75)); // seconds, shown as a time-lapse
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(900px 900px at 50% 40%, #1b3a70, #060c1c 75%)", opacity: grow }} />
      <AbsoluteFill style={{ transformOrigin: "800px 1010px", transform: `scale(${0.12 + 0.88 * grow})`, opacity: Math.min(1, grow * 5) }}>
      <div style={{ position: "absolute", left: 106, top: 236, width: 868, height: 1318, borderRadius: 96, background: "#05080f", border: "7px solid #3f4a63", boxShadow: "0 60px 140px rgba(0,0,0,.7), inset 0 0 0 10px #0b0f1a", transform: `perspective(1600px) rotateX(${(1 - grow) * 10}deg) rotateY(${-4 + Math.sin(f / 20) * 3}deg) scale(${1 + (f - a) * 0.0005})`, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 14, borderRadius: 78, overflow: "hidden", background: "linear-gradient(165deg,#1c3566,#0a1533 60%,#0c1027)" }}>
          {/* status bar */}
          <div style={{ position: "absolute", left: 52, right: 52, top: 28, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: F.en, fontWeight: 800, fontSize: 38, color: "#fff" }}>
            <span>5:24</span>
            <span style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 42 }}>
              {[14, 22, 31, 40].map((h) => <i key={h} style={{ width: 9, height: h, borderRadius: 2, background: "#fff" }} />)}
              <b style={{ marginLeft: 8, lineHeight: "38px", color: L.green }}>4G</b>
            </span>
          </div>
          {/* …and then nothing opens */}
          <div style={{ position: "absolute", inset: 0, top: 110, background: "#f4f6fb" }}>
            <div style={{ margin: "26px 30px 0", height: 84, borderRadius: 42, background: "#e2e7f0", display: "flex", alignItems: "center", padding: "0 34px", fontFamily: F.en, fontWeight: 600, fontSize: 36, color: "#5b6680" }}>Team Meeting</div>
            <div style={{ height: 8, margin: "18px 0 0", background: "#dbe2ee" }}><div style={{ height: "100%", width: `${8 + 10 * ramp(f, c.load + 6, c.load + 40)}%`, background: L.cyan }} /></div>
            <svg width={840} height={620} viewBox="-420 -310 840 620"><Spin f={f} r={118} w={24} color="#3185FF" /></svg>
            <div style={{ textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 68, color: "#0b1a35", marginTop: -30 }}>Loading{".".repeat(1 + (Math.floor(f / 7) % 3))}</div>
            <div style={{ display: "flex", justifyContent: "center", marginTop: 26 }}><div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 56, color: waited > 12 ? "#d8232f" : "#5b6680", background: "#e2e7f0", borderRadius: 30, padding: "8px 38px" }}>{`0:${String(waited).padStart(2, "0")}`}</div></div>
          </div>
        </div>
      </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- S03: outside ----------
const Balcony: React.FC = () => {
  const f = useCurrentFrame();
  const c = filmCues();
  const a = c.bal;
  const travel = interpolate(f, [a - 14, c.stop + 6], [-460, 240], { ...clamp, easing: (t) => t < 0.75 ? t * 1.12 : 0.84 + 0.16 * (1 - (1 - (t - 0.75) * 4) ** 2) });
  const mov = 1 - ramp(f, c.stop - 8, c.stop + 4);
  const step = (f - a) * 0.34;
  const bob = -Math.abs(Math.sin(step)) * 15 * mov;
  const cam: Cam = { x: 540 + Math.sin(f / 21) * 8, y: 960, z: 1.02 + 0.13 * ramp(f, c.stop, c.stop + 40, ease.inOut) };
  const look = ramp(f, c.stop + 2, c.stop + 18, ease.inOut);
  const up = ramp(f, c.kausi - 6, c.kausi + 6, ease.inOut); // the stairs to the roof are up there
  const hi = spr(f, c.stop - 2, 14, 120);
  const arms = { ...phoneHigh(f, (k) => seek(k, c.stop + 10, 22, 13) * ramp(k, c.stop, c.stop + 8), hi, -372), ...(f < c.stop + 2 ? freeHang(f, Math.sin(step) * 24 * mov, Math.cos(step) * mov) : f < c.kausi - 6 ? askHand(f, c.hya2 + 4, c.hya2e + 4) : askHand(f, c.kausi - 2, c.stairs + 30)) };
  const pose: Pose = {
    ...REST,
    yaw: lerp(0.42, 0.14, look),
    spine: lerp(4.5, -1.5, look) + Math.sin(step) * 1.6 * mov,
    head: lerp(3, -4, look) - 5 * up,
    headYaw: lerp(lerp(0.45, 0.2, look), 0.55, up),
    ...arms,
    legR: [Math.sin(step) * -17 * mov, 6, 0],
    legL: [Math.sin(step) * 17 * mov, 6, 0],
  };
  const e = exprAt(f, [[0, HX.talk], [c.stop + 8, HX.lean, 8], [c.hya2 - 14, HX.puzzled, 8], [c.hya2 - 2, EX.sigh, 5], [c.hya2 + 12, HX.annoyed, 7], [c.kausi - 5, HX.smug, 8]]);
  const ex = { ...talk(f, e), gx: lerp(0.6, 0.9, up), gy: lerp(lerp(-0.1, -0.6, look), -1, up), lid: e.lid * blinkAt(f, 9, a) };
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <Dusk f={f} id="bal" cam={{ ...cam, x: cam.x + travel }} dawn={0.72} lights={0.05} />
        <g transform={view({ ...cam, x: cam.x + travel }, 0.34)}><Houses f={f} seed={21} y={1330} n={16} w={210} h={[250, 520]} lights={0.06} x0={-420} k={0.4} /></g>
        <g transform={view({ ...cam, x: cam.x + travel }, 0.62)}>
          <Houses f={f} seed={47} y={1560} n={14} w={300} h={[300, 610]} lights={0.05} x0={-500} k={0.26} />
          <g fill="none" stroke="#121a30" strokeWidth={5}><path d="M -400 830 Q 500 1010 1900 800" /><path d="M -400 862 Q 600 1060 1900 846" strokeWidth={3} /><path d="M -400 905 Q 640 1130 1900 860" strokeWidth={4} /></g>
          <g transform="translate(658 1560)"><rect x={-11} y={-860} width={22} height={900} fill="#5e6472" /><rect x={-110} y={-800} width={220} height={14} fill="#4b515f" /><rect x={-38} y={-760} width={76} height={92} rx={8} fill="#717a8c" /></g>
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
          <Washing f={f} x0={-190} x1={740} y={560} wind={0.8} />
          <g transform="translate(1000 1650)"><path d="M -60 0 L -72 -110 H 72 L 60 0 Z" fill="#b5653f" /><FgLeaves f={f} /></g>
        </g>
        <g transform={view(cam, 1)}>
          <ellipse cx={470} cy={1300} rx={280} ry={420} fill="#ffb27a" opacity={0.07} />
          <g transform={`translate(${lerp(400, 470, look)} ${1540 + bob}) scale(2.05)`}>
            <Hero id="balh" pose={pose} e={ex} f={f} hideLegs={false} buds hairLag={-6 * mov + Math.sin(f / 6) * 2.4} light={1} rim="#ffc08a" glow={0.3} cordSway={Math.sin(step * 2) * 4 * mov} />
          </g>
        </g>
        <g transform={view({ ...cam, x: cam.x + travel }, 1.7)}><FgPlant x={-124} f={f} s={1.5} seed={3} /><FgPlant x={676} f={f} s={1.25} seed={8} /></g>
      </svg>
      <SignalBubble x={800} y={372} at={c.stop + 14} f={f} s={0.95} />
    </AbsoluteFill>
  );
};
// ---------- stairs: two flights at a run, and daylight at the top ----------
const SW = 158, SH = 102, SN = 6; // step width, height, and how many he takes
const Stairs: React.FC = () => {
  const f = useCurrentFrame();
  const c = filmCues();
  const q = interpolate(f, [c.stairs - 12, c.roof + 3], [-0.5, SN], { ...clamp, easing: (t) => t * (1.12 - 0.12 * t) });
  const p = (q + 0.5) / (SN + 0.5), k = 1.36, hip = 392;
  const bob = 11 * Math.cos(q * Math.PI * 2);
  const rx = SW * q + 26, ry = -SH * q - hip - 34 + bob;
  // a foot stands on its step while the body passes, then swings two steps up
  const foot = (ph: number): [number, number, number] => {
    const u = (q + 0.75 + ph) / 2, n = Math.floor(u), t = Math.max(0, (u - n - 0.42) / 0.58), m = t * t * (3 - 2 * t), up = Math.min(1, t * 1.6);
    const x = SW * (2 * n - ph + 2 * m), y = -SH * (2 * n - ph + 2 * up * up * (3 - 2 * up)) - 26 * Math.sin(Math.PI * t);
    return [(x - 12 - rx) / k, (y - 34 - ry) / k, -1];
  };
  const sw = Math.sin(q * Math.PI);
  const sky = "#f0b796";
  return (
    <AbsoluteFill style={{ background: "#171426" }}>
      <svg width={1080} height={1920}>
        <defs>
          <linearGradient id="st-wall" x1={0} x2={1} y1={1} y2={0}><stop offset="0" stopColor="#1a1629" /><stop offset="0.55" stopColor="#3a2b3a" /><stop offset="1" stopColor="#7a5250" /></linearGradient>
          <linearGradient id="st-sky" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#5a5f96" /><stop offset="0.55" stopColor="#d99a92" /><stop offset="1" stopColor="#ffd0a0" /></linearGradient>
          <linearGradient id="st-ray" x1={1} x2={0} y1={0} y2={0.75}><stop offset="0" stopColor="#ffc79a" stopOpacity={0.62} /><stop offset="1" stopColor="#ffc79a" stopOpacity={0} /></linearGradient>
          <linearGradient id="st-step" gradientUnits="userSpaceOnUse" x1={-400} x2={SW * SN} y1={0} y2={0}><stop offset="0" stopColor="#4a3a48" /><stop offset="1" stopColor="#c08c74" /></linearGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#st-wall)" />
        <g transform={`translate(${lerp(400, 560, p) - SW * q} ${lerp(1500, 1440, p) + SH * q})`}>
          {/* window on the way, still dusk outside */}
          {[-3.4, 1.6].map((w) => <g key={w} transform={`translate(${SW * w} ${-SH * w - 1010})`}><rect x={-12} y={-12} width={224} height={304} fill="#8a6b62" /><rect width={200} height={280} fill="url(#st-sky)" opacity={0.85} /><path d="M 100 0 V 280 M 0 120 H 200" stroke="#8a6b62" strokeWidth={10} /></g>)}
          {/* the open door to the roof */}
          <g transform={`translate(${SW * (SN + 0.35)} ${-SH * SN})`}>
            <rect x={-26} y={-846} width={452} height={846} fill="#5b4038" /><rect x={0} y={-820} width={400} height={820} fill="url(#st-sky)" />
            <path d="M 0 -250 L 90 -330 L 170 -280 L 260 -360 L 400 -270 V 0 H 0 Z" fill="#7d6a8c" opacity={0.75} /><rect y={-150} width={400} height={150} fill="#a2543a" /><rect y={-160} width={400} height={16} fill="#f0c9a4" />
          </g>
          {/* stair flight in section */}
          <path d={`M -1600 900 L ${SW * -8.5} ${SH * 8} ${Array.from({ length: SN + 9 }).map((_, i) => { const n = i - 8; return `L ${SW * (n - 0.5)} ${-SH * n} L ${SW * (n + 0.5)} ${-SH * n}`; }).join(" ")} L 3000 ${-SH * SN} V 1800 H -1600 Z`} fill="#241c2c" />
          {Array.from({ length: SN + 9 }).map((_, i) => { const n = i - 8; return <g key={n}><rect x={SW * (n - 0.5) - 8} y={-SH * n} width={n === SN ? 2400 : SW + 8} height={15} fill="url(#st-step)" /><rect x={SW * (n - 0.5)} y={-SH * n + 15} width={9} height={SH - 15} fill="#6d4f52" opacity={0.7} /></g>; })}
          <path d={`M ${SW * (SN + 0.35)} ${-SH * SN - 800} L ${SW * (SN + 0.35)} ${-SH * SN} L ${-SW * 3} ${SH * 3} L ${-SW * 3} ${SH * 3 - 420} Z`} fill="url(#st-ray)" style={{ mixBlendMode: "screen" }} />
          <g transform={`translate(${rx} ${ry}) scale(${k})`}>
            <Hero id="sth" f={f} e={{ ...HX.talk, mcL: 0, mcR: 0, gx: 0.8, gy: -0.7, mo: 2.4 + 1.6 * Math.sin(f / 3) }} buds shoes walk hairLag={7 + 3 * sw} light={-1} rim={sky} glow={0.3} glowColor={sky} cordSway={8 * sw}
              pose={{ ...REST, yaw: 0.46, headYaw: 0.5, spine: 11 + 2 * sw, head: -8, ...phoneNear(f), armR: [26 * sw, -64 - 14 * sw, -12 * sw], xR: { k: "rest", curl: 0.7, lag: -10 * sw }, legR: [0, 0, 4], legL: [0, 0, 4], ikLegR: foot(0), ikLegL: foot(1) }} />
          </g>
          {/* handrail in front */}
          <path d={`M ${-SW * 9} ${SH * 9 - 330} L ${SW * (SN - 0.2)} ${-SH * (SN - 0.2) - 330}`} stroke="#0e0c18" strokeWidth={20} strokeLinecap="round" />
          {Array.from({ length: SN + 8 }).map((_, i) => { const n = i - 8; return <path key={n} d={`M ${SW * n} ${-SH * n} v -330`} stroke="#0e0c18" strokeWidth={9} />; })}
        </g>
        <rect width={1080} height={1920} fill={sky} opacity={0.92 * ramp(f, c.roof - 9, c.roof - 1, ease.inOut)} />
      </svg>
    </AbsoluteFill>
  );
};

const Roof: React.FC = () => {
  const f = useCurrentFrame();
  const c = filmCues();
  const close: Cam = { x: 400, y: 800, z: 1.62 };
  const wide: Cam = { x: 540, y: 960, z: 1 };
  let cam = lerpCam({ ...close, y: close.y + 60 }, close, ramp(f, c.roof - 2, c.roof + 24, ease.inOut));
  cam = lerpCam(cam, wide, ramp(f, c.wide, c.wide + 40, ease.inOut));
  cam = { ...cam, x: cam.x + Math.sin(f / 23) * 5, z: cam.z * (1 + 0.0009 * Math.max(0, f - c.wide - 20)) };
  const toTower = ramp(f, c.tower - 8, c.tower + 8, ease.inOut);
  const toCam = ramp(f, c.kya - 8, c.kya + 4, ease.inOut);
  const puff = (1 - ramp(f, c.tower - 20, c.tower)) * Math.sin(f / 4.2); // out of breath from the stairs
  const lift = spr(f, c.roof + 4, 15, 90);
  const side = (k: number) => seek(k, c.roof + 8, 24, 14);
  const wag = side(f - 2); // the body follows the hand
  const reach = 1 - 0.55 * toCam;
  const pose: Pose = {
    ...REST,
    yaw: lerp(0.1 + 0.12 * wag, 0.4, toTower) * (1 - toCam) + 0.1 * toCam,
    spine: 5 * wag * reach - 1 + 5 * (1 - lift) + puff * 1.6,
    head: lerp(-3, -6, toTower) * (1 - toCam),
    headYaw: lerp(0.25 * wag, 0.52, toTower) * (1 - toCam),
    ...phoneHigh(f, (k) => side(k) * reach, lift, lerp(-432, -396, toCam)),
    ...(f < c.aba - 4 ? freeHang(f, -7 * wag, (side(f + 1) - side(f - 2)) * -3) : askHand(f, c.aba - 4, c.end + 30)),
    legR: [5, 0, 0], legL: [-6, 0, 0],
    shoulderUp: 5 + 4 * puff + 3 * Math.sin(f / 9) * (1 - toCam),
  };
  const e = exprAt(f, [[0, HX.lean], [c.roofline - 4, HX.puzzled, 6], [c.uhi, HX.annoyed, 6], [c.tower - 4, HX.whatthe, 8], [c.chadh, HX.puzzled, 7], [c.kya - 6, HX.flat, 7]]);
  const ex = {
    ...talk(f, e),
    gx: lerp(lerp(0.3 + 0.5 * wag, 0.9, toTower), 0, toCam),
    gy: lerp(lerp(-0.8, -0.95, toTower), 0, toCam),
    lid: e.lid * blinkAt(f, 12, c.roof),
  };
  
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <defs><linearGradient id="roofdim" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#09172F" stopOpacity={0.75} /><stop offset="1" stopColor="#09172F" stopOpacity={0} /></linearGradient></defs>
        <RoofWorld f={f} cam={cam} id="rf" lights={0.04}>
          <Washing f={f} x0={-330} x1={210} y={1010} wind={1.3} />
          <ellipse cx={336} cy={1548} rx={180} ry={19} fill="#2a2734" opacity={0.45} />
          <g transform="translate(330 1086) scale(1.12)">
            <Hero id="rfh" pose={pose} e={ex} f={f} shoes buds hairLag={-5 + Math.sin(f / 5) * 4} light={1} rim="#ffbf86" glow={0.12} cordSway={Math.sin(f / 5) * 5} />
          </g>
        </RoofWorld>
        <rect width={1080} height={900} fill="url(#roofdim)" opacity={0.9 * ramp(f, c.aba - 6, c.aba + 8)} />
        <rect width={1080} height={1920} fill="#f0b796" opacity={0.92 * (1 - ramp(f, c.roof - 1, c.roof + 11, ease.inOut))} />
      </svg>
      {f < c.aba - 2 && <SignalBubble x={lerp(812, 620, ramp(f, c.wide, c.wide + 40, ease.inOut))} y={lerp(330, 420, ramp(f, c.wide, c.wide + 40, ease.inOut))} at={c.roof + 16} f={f} s={lerp(1, 0.82, ramp(f, c.wide, c.wide + 40, ease.inOut))} />}
      <div style={{ position: "absolute", left: 50, right: 50, top: 212, textAlign: "center" }}>
        <Pop text="Tower मै चढ्नु?" at={c.chadh - 2} size={132} color={L.yellow} glow="rgba(255,160,40,.5)" style={{ WebkitTextStroke: "10px #09172F", paintOrder: "stroke" }} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- "तपाईंलाई नि यस्तै Situation भएको होला, हैन?": a phone in the air on every roof ----------
// roof edges of a Houses row (same maths as the set), so people can stand on them
const roofs = (seed: number, y: number, n: number, w: number, h: [number, number], x0: number) => {
  let x = x0;
  return Array.from({ length: n }).map((_, i) => {
    const bw = w * (0.75 + rand(seed + i * 3.3) * 0.6), bh = h[0] + rand(seed + i * 7.1) * (h[1] - h[0]);
    const r = { x: x + bw * 0.62, y: y - bh - 10 };
    x += bw - 4;
    return r;
  });
};
const FOLK = [
  { top: "#c8506a", low: "#3c2a45", skin: "#b9794f", hair: "bun" },
  { top: "#e8c24a", low: "#2b3350", skin: "#a96a43", hair: "short" },
  { top: "#dfe5f0", low: "#4a4f5e", skin: "#b9794f", hair: "topi" },
  { top: "#4f9a6a", low: "#26304c", skin: "#c48a60", hair: "short" },
  { top: "#7a5cc0", low: "#33294f", skin: "#b9794f", hair: "bun" },
  { top: "#d9693c", low: "#2a3147", skin: "#a96a43", hair: "short" },
];
const Neighbour: React.FC<{ x: number; y: number; s: number; k: number; f: number; a: number }> = ({ x, y, s, k, f, a }) => {
  const p = FOLK[k % FOLK.length];
  const up = spr(f, a, 14, 110), sw = Math.sin(f / 13 + k * 2.1) * 9;
  const an = ((lerp(24, 168, up) + sw * up) * Math.PI) / 180, hx = 22 + Math.sin(an) * 62, hy = -118 + Math.cos(an) * 62;
  const flip = k % 2 ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * flip} ${s})`}>
      <ellipse cx={0} cy={0} rx={34} ry={5} fill="#0a1226" opacity={0.4} />
      <path d={p.hair === "bun" ? "M -25 -70 L -33 -4 H 33 L 25 -70 Z" : "M -20 -72 L -19 -2 H -4 L 0 -54 L 4 -2 H 19 L 20 -72 Z"} fill={p.low} />
      <path d="M -26 -128 C -30 -100 -26 -84 -24 -66 H 24 C 26 -84 30 -100 26 -128 C 14 -138 -14 -138 -26 -128 Z" fill={p.top} />
      <path d={`M -23 -122 Q -40 -96 -33 -${66 + sw * 0.3}`} fill="none" stroke={p.top} strokeWidth={13} strokeLinecap="round" />
      <circle cx={-33} cy={-62} r={7} fill={p.skin} />
      <rect x={-7} y={-146} width={14} height={18} fill={p.skin} />
      <g transform={`rotate(${-5 * up} 0 -146)`}>
        <ellipse cx={0} cy={-164} rx={18} ry={21} fill={p.skin} />
        <path d="M -19 -164 C -22 -190 22 -190 19 -164 C 12 -178 -10 -178 -19 -164 Z" fill="#17131a" />
        <path d="M 2 -168 h 5 M 11 -168 h 4" stroke="#1a1218" strokeWidth={3.4} strokeLinecap="round" /><path d="M 0 -174 l 7 -2 M 11 -176 l 6 1" stroke="#1a1218" strokeWidth={2.2} strokeLinecap="round" /><path d={`M 4 -${153 + up} q 4 -3 8 0`} fill="none" stroke="#5a2a22" strokeWidth={2.4} strokeLinecap="round" /><path d="M 9 -165 q 3 5 -1 6" fill="none" stroke="#00000055" strokeWidth={1.8} />
        {p.hair === "bun" && <circle cx={-15} cy={-184} r={10} fill="#17131a" />}
        {p.hair === "topi" && <path d="M -20 -172 L -15 -200 L 17 -196 L 20 -172 Z" fill="#a12a2d" />}
      </g>
      <path d={`M 22 -120 L ${hx} ${hy}`} stroke={p.top} strokeWidth={13} strokeLinecap="round" />
      <circle cx={hx} cy={hy} r={8} fill={p.skin} />
      <g transform={`translate(${hx} ${hy}) rotate(${(-an * 180) / Math.PI + 180})`}>
        <circle cy={-14} r={34} fill="#8fc0ff" opacity={0.28 * up} />
        <rect x={-10} y={-34} width={20} height={38} rx={4} fill="#0e1526" stroke="#9cc8ff" strokeWidth={2} /><rect x={-7} y={-30} width={14} height={29} rx={2} fill="#bfe0ff" opacity={0.95} />
      </g>
    </g>
  );
};
export const Neighbours: React.FC = () => {
  const f = useCurrentFrame();
  const c = filmCues();
  const p = ramp(f, c.ask - 12, c.end, (t) => t);
  const cam: Cam = { x: 540 + 24 * p, y: lerp(1010, 950, ramp(f, c.ask - 12, c.ask + 30, ease.inOut)), z: 1.12 - 0.07 * p };
  const far = roofs(63, 1120, 9, 210, [300, 420], -330), mid = roofs(82, 1500, 8, 270, [420, 600], -420), near = roofs(95, 2060, 6, 360, [560, 760], -420);
  const inX = (r: { x: number }) => r.x > 90 && r.x < 990;
  const row = (rs: { x: number; y: number }[], depth: number, s: number, k0: number, t0: number) => rs.filter(inX).map((r, i) => ({ ...r, depth, s, k: k0 + i, a: c.ask + t0 + i * 7 }));
  const all = [...row(far, 0.45, 0.62, 0, 26), ...row(mid, 0.68, 0.92, 2, 12), ...row(near, 1, 1.5, 4, -2)];
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <defs><linearGradient id="nb-dim" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#09172F" stopOpacity={0.72} /><stop offset="0.32" stopColor="#09172F" stopOpacity={0} /></linearGradient></defs>
        <Dusk f={f} id="nb" cam={cam} dawn={0.5} lights={0.02} dy={-10} />
        {([[0.45, 63, 1120, 9, 210, [300, 420], -330, 0.5], [0.68, 82, 1500, 8, 270, [420, 600], -420, 0.38], [1, 95, 2060, 6, 360, [560, 760], -420, 0.24]] as [number, number, number, number, number, [number, number], number, number][]).map(([d, seed, y, n, w, h, x0, k]) => (
          <g key={seed} transform={view(cam, d)}>
            <Houses f={f} seed={seed} y={y} n={n} w={w} h={h} lights={0} x0={x0} k={k} />
            <rect x={-600} y={y + 36} width={2600} height={900} fill="#1b2747" />
            {all.filter((q) => q.depth === d).map((q) => q.k === 5 && d === 1 ? (
              <g key={q.k} transform={`translate(${q.x} ${q.y - 410 * 0.44}) scale(0.44)`}>
                <Hero id="nbh" f={f} e={{ ...HX.annoyed, gx: 0.5, gy: -0.8, lid: HX.annoyed.lid * blinkAt(f, 6, c.ask - 20) }} shoes buds light={1} rim="#ffbf86" glow={0.12} hairLag={Math.sin(f / 5) * 4} pose={{ ...REST, headYaw: 0.25, head: -4, ...phoneHigh(f, (k2) => 0.5 * Math.sin(k2 / 14), 1, -424), ...freeHang(f), legR: [5, 0, 0], legL: [-6, 0, 0] }} />
              </g>
            ) : <Neighbour key={q.k} x={q.x} y={q.y} s={q.s} k={q.k} f={f} a={q.a} />)}
            {all.filter((q) => q.depth === d).map((q) => {
              const b = spr(f, q.a + 9, 11, 200);
              return b > 0.01 && (
                <g key={q.k} transform={`translate(${Math.max(180, Math.min(900, q.x + (q.k === 5 && d === 1 ? 66 : (q.k % 2 ? -30 : 30) * q.s)))} ${q.y - (q.k === 5 && d === 1 ? 302 : 262) * q.s + Math.sin(f / 9 + q.k) * 4}) scale(${b * q.s * 0.95})`}>
                  <rect x={-74} y={-30} width={148} height={60} rx={20} fill="#060d1e" opacity={0.86} stroke="#a9cdff" strokeOpacity={0.4} strokeWidth={2} />
                  {[12, 19, 26, 34].map((h2, i) => <rect key={h2} x={-58 + i * 11} y={17 - h2} width={8} height={h2} rx={2} fill={L.green} />)}
                  <text x={-10} y={12} fontFamily={F.en} fontWeight={800} fontSize={31} fill="#fff">4G</text><g transform="translate(52 0)"><Spin f={f + q.k * 7} r={13} w={5} color={L.yellow} /></g>
                </g>
              );
            })}
          </g>
        ))}
        <rect width={1080} height={1920} fill="url(#nb-dim)" />
      </svg>
      <div style={{ position: "absolute", left: 50, right: 50, top: 262, textAlign: "center" }}>
        <Pop text="तपाईंलाई नि?" at={c.ask + 8} size={156} color="#fff" glow="rgba(49,133,255,.5)" style={{ WebkitTextStroke: "10px #09172F", paintOrder: "stroke" }} />
      </div>
    </AbsoluteFill>
  );
};

// Shots overlap for half a second so the eye can follow him from one place to the next.
export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const c = filmCues();
  const side = ramp(f, c.bal - 14, c.bal + 6, ease.inOut); // the camera goes out of the door with him
  const rise = ramp(f, c.stairs - 12, c.stairs + 6, ease.inOut); // … and up the stairs
  return (
    <AbsoluteFill style={{ background: "#060c1c" }}>
      {f < c.bal + 6 && <AbsoluteFill style={{ transform: `translateX(${-1120 * side}px)` }}><Room /></AbsoluteFill>}
      {f >= c.bal - 14 && f < c.stairs + 6 && <AbsoluteFill style={{ transform: `translate(${1120 * (1 - side)}px, ${1920 * rise}px)` }}><div style={{ position: "absolute", left: -40, top: 0, width: 40, height: 1920, background: "#1a100c" }} /><Balcony /></AbsoluteFill>}
      {f >= c.stairs - 12 && f < c.roof && <AbsoluteFill style={{ transform: `translateY(${-1920 * (1 - rise)}px)` }}><Stairs /></AbsoluteFill>}
      {f >= c.roof && <Roof />}
    </AbsoluteFill>
  );
};
