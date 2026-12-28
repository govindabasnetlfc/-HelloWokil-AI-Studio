import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Clip, Dark, F, L, boing, ease, ramp, rand, shake, type Fx } from "./kit";
import { FACE, FolderInHand, Person, mixFace, mixPose, ps, walk } from "./Person";
import { Clock, FLOOR, NoticeBoard, hipY } from "./Sets";
import { Big, Svg, Tag, Tx, type Cut } from "./Days";
import { S, atFrom } from "./timing";

// Scene 05: late tax gets a fine at once; a late file gets nothing. Then the back of the line again.
const w = (p: string, m = S.fine - 4) => atFrom(p, m);
const T = { hami: w("हामीले"), sar: w("सरकारलाई"), tax: w("Tax"), tirna: w("तिर्न"), dhilo: w("ढिलो"), fine: w("Fine"), lag: w("लाग्छ"), sarle: w("सरकारले"), kaam: w("काम"), garna: w("गर्न"), dhilo2: w("ढिलो", w("काम")), gare2: w("गरे", w("काम")), ni: w("नि") , arko: w("अर्को", S.again - 6), din: w("दिन", S.again - 6), feri: w("फेरि", S.again - 6), line: w("लाइन", S.again - 6), lagchha: w("लाग्छ", S.again - 6) };

// ---------- 1. from us to the government: real streets, the real Singha Durbar ----------
const TaxFlow: React.FC = () => {
  const f = useCurrentFrame(), low = ramp(f, T.sar - 7, T.sar + 4, ease.inOut), rib = ramp(f, T.tax - 3, T.tax + 6, ease.out);
  return (
    <AbsoluteFill style={{ background: L.navy }}>
      <Clip src="loadshedding/kathmandu-market-street-shoppers-overhead-wires.mp4" a={S.fine - 10} b={T.dhilo + 12} from={1.5} zoom={[1.02, 1.1]} />
      <Dark top={0.35} bottom={0.2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, height: 960, transform: `translateY(${(1 - low) * 970}px)`, overflow: "hidden", borderTop: `10px solid ${L.white}` }}>
        <div style={{ position: "absolute", left: 0, top: -480, width: 1080, height: 1920 }}><Clip src="loadshedding/stills/kathmandu-singha-durbar-pm-office-facade-2014.jpg" a={S.fine - 10} b={T.dhilo + 12} zoom={[1.02, 1.1]} pan={[24, -24]} grade="day" style={{ top: 480, height: 960 }} /></div>
        <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(5,11,24,.1),rgba(5,11,24,.55))" }} />
      </div>
      <Big rows={[[["हामी", T.hami, L.white]]]} top={300} size={210} st="rise" />
      <Big rows={[[["सरकार", T.sar + 2, L.white]]]} top={1210} size={190} st="rise" />
      {/* tax goes down the arrow */}
      <Svg>
        <g opacity={rib}><path d="M 540 620 V 1130" stroke={L.yellow} strokeWidth={26} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - rib} /><path d="M 468 1096 L 540 1186 L 612 1096" fill="none" stroke={L.yellow} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" opacity={ramp(f, T.tax + 3, T.tax + 7)} /></g>
        {f >= T.tax && [0, 1, 2, 3].map((i) => { const u = (((f - T.tax) / 16 - i * 0.25) % 1 + 1) % 1; return f - T.tax < i * 4 ? null : <g key={i} transform={`translate(${540 + Math.sin(u * 6 + i) * 18} ${620 + u * 520}) rotate(${Math.sin(u * 7 + i) * 9})`} opacity={Math.min(1, u * 6, (1 - u) * 6)}><rect x={-66} y={-34} width={132} height={68} rx={8} fill="#dff3e6" stroke="#2c8a5c" strokeWidth={5} /><circle r={19} fill="none" stroke="#2c8a5c" strokeWidth={5} /><Tx x={0} y={10} s={26} c="#2c8a5c">रु</Tx></g>; })}
      </Svg>
      {f >= T.tax - 1 && <div style={{ position: "absolute", left: 640, top: 822, transformOrigin: "0 50%", transform: `scale(${boing(f, T.tax - 1, 13)}) rotate(-4deg)`, background: L.yellow, color: L.ink, borderRadius: 20, padding: "4px 40px 10px", fontFamily: F.en, fontWeight: 800, fontSize: 120, letterSpacing: -3, boxShadow: "0 24px 50px -18px rgba(0,0,0,.6)" }}>Tax</div>}
      <Tag a={T.sar + 4} style={{ left: 54, top: 1838 }} size={25}>सिंहदरबार · तस्बिर: Krish Dulal, CC BY-SA 3.0</Tag>
    </AbsoluteFill>
  );
};

// ---------- 2. two clocks: our delay runs at full speed, the file's delay gathers dust; both stop on "नि?" ----------
const Alert: React.FC<{ a: number; f: number; x: number; y: number; r: number; t: string; h?: number; w?: number; red?: boolean }> = ({ a, f, x, y, r, t, h = 104, w: wd = 600, red }) => {
  const k = f - a; if (k < 0) return null;
  const p = Math.min(1, k / 6), b = k > 6 ? Math.exp(-(k - 6) / 3) * Math.sin((k - 6) * 1.5) * 12 : 0;
  return <div style={{ position: "absolute", left: x, top: y - (1 - p * p) * 900 - b, width: wd, height: h, transform: `rotate(${r}deg)`, borderRadius: 26, background: red ? L.red : "#fff", color: red ? "#fff" : L.ink, display: "flex", alignItems: "center", gap: 22, padding: "0 28px", boxSizing: "border-box", fontFamily: F.en, fontWeight: 800, fontSize: 50, letterSpacing: -1, whiteSpace: "nowrap", boxShadow: "0 22px 44px -18px rgba(0,0,0,.6)" }}><svg width={54} height={54} viewBox="0 0 54 54" style={{ flex: "none" }}><circle cx={27} cy={27} r={25} fill={red ? "#fff" : L.red} /><path d="M 27 13 V 30 M 27 39 V 40" stroke={red ? L.red : "#fff"} strokeWidth={7} strokeLinecap="round" /></svg>{t}</div>;
};
const Cobweb: React.FC<{ p: number }> = ({ p }) => <g stroke="rgba(255,255,255,.62)" strokeWidth={3} fill="none">{[0, 18, 38, 60, 80].map((d) => { const r = (d * Math.PI) / 180; return <path key={d} d={`M 0 0 L ${-Math.cos(r) * 330 * p} ${Math.sin(r) * 330 * p}`} />; })}{[90, 160, 230, 300].filter((r) => r < 330 * p).map((r) => <path key={r} d={[0, 18, 38, 60, 80].map((d, i) => { const q = (d * Math.PI) / 180, m = i ? ((([0, 18, 38, 60, 80][i - 1] + d) / 2) * Math.PI) / 180 : 0; return i ? `Q ${-Math.cos(m) * r * 0.86} ${Math.sin(m) * r * 0.86} ${-Math.cos(q) * r} ${Math.sin(q) * r}` : `M ${-r} 0`; }).join(" ")} />)}</g>;
const TwoClocks: React.FC = () => {
  const real = useCurrentFrame(), f = Math.min(real, T.ni), stop = ramp(real, T.ni - 1, T.ni + 4), up = ramp(f, T.sarle - 6, T.sarle + 9, ease.inOut), a = T.dhilo, clr = 1 - ramp(real, T.dhilo2 - 5, T.dhilo2 + 1);
  const beat = Math.max(0, Math.sin((f - a) * 0.75)), day = 0.5 + 0.5 * Math.sin((f - T.sarle) * 0.42), age = ramp(f, T.sarle, T.ni, (t) => t), dots = Math.max(0, Math.floor((f - T.sarle) / 14)) % 4;
  return (
    <AbsoluteFill style={{ background: "#3a0510" }}>
      <AbsoluteFill style={{ filter: stop > 0 ? `grayscale(${stop * 0.85}) brightness(${1 - stop * 0.42})` : undefined }}>
        {/* our side: red and fast */}
        <AbsoluteFill style={{ background: `radial-gradient(900px 700px at 50% 26%, rgba(240,38,58,${0.75 + 0.25 * beat}), #6d0b1b 70%, #3a0510)` }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, ...shake(f, a, 18) }}>
            <Svg>{f >= T.fine + 6 && Array.from({ length: 7 }).map((_, i) => { const u = ((f - T.fine) / 26 + i / 7) % 1; return <g key={i} opacity={Math.sin(u * Math.PI)}><Tx x={130 + ((i * 397) % 830)} y={620 - u * 430} s={96} c="#ffd1d6" en>+</Tx></g>; })}</Svg>
            {[0, 1, 2, 3, 4, 5].map((i) => <Alert key={i} f={f} a={T.fine - 14 + i * 5} x={i % 2 ? 430 : 40 + i * 12} y={1452 - i * 88} r={(rand(i + 4) - 0.5) * 13} t={["Reminder", "Late Fee", "Reminder", "OVERDUE", "Late Fee", "Reminder", "OVERDUE"][i]} red={i % 3 === 1} />)}
            <div style={{ position: "absolute", left: 60, top: 246, width: 960, height: 250, borderRadius: 34, background: "#fff", boxShadow: "0 40px 80px -26px rgba(0,0,0,.7)", transform: `scale(${1.9 - 0.9 * Math.min(1, ramp(f, a - 2, a + 4, ease.in))})`, opacity: ramp(f, a - 2, a + 2), overflow: "hidden" }}>
              <div style={{ height: 66, background: L.red, color: "#fff", fontFamily: F.dev, fontWeight: 700, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 30px" }}><span>सूचना</span><span style={{ fontSize: 29 }}>काल्पनिक उदाहरण</span></div>
              <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 97, letterSpacing: -4, textAlign: "center", color: L.red, lineHeight: "172px", whiteSpace: "nowrap" }}>PAYMENT OVERDUE</div>
            </div>
            {[["Fine", T.fine, 60, 420, L.yellow], ["Late Fee", T.lag, 510, 510, "#fff"]].map(([t, q, x, wd, c]) => { const k = (f - (q as number)) % 15, p = boing(f, q as number, 12) * (1 + (f - (q as number) > 14 ? 0.09 * Math.exp(-k / 3) : 0)); return p <= 0 ? null : <div key={t as string} style={{ position: "absolute", left: x as number, top: 530, width: wd as number, height: 214, borderRadius: 34, background: c as string, transform: `scale(${p}) rotate(${(x as number) < 100 ? -2.5 : 2}deg)`, color: L.ink, fontFamily: F.en, fontWeight: 800, fontSize: 104, letterSpacing: -4, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, whiteSpace: "nowrap", boxShadow: "0 30px 60px -22px rgba(0,0,0,.6)" }}><span style={{ color: L.red }}>+</span>{t as string}</div>; })}
          </div>
          <Svg><Clock x={150} y={858} r={70} m={(f - a) * 34 + 300} /></Svg>
          <div style={{ position: "absolute", left: 262, top: 806, fontFamily: F.dev, fontWeight: 800, fontSize: 66, color: "#fff", opacity: up * clr, whiteSpace: "nowrap" }}>हामी ढिलो → Fine</div>
        </AbsoluteFill>
        {/* the file's side: slow, day after day */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 960, height: 960, transform: `translateY(${(1 - up) * 980}px)`, overflow: "hidden", borderTop: "10px solid #fff", boxShadow: "0 -30px 60px rgba(0,0,0,.45)", background: "#8f8672" }}>
          <svg width={1080} height={950} viewBox="0 0 1080 950" style={{ position: "absolute", inset: 0 }}>
            <rect width={1080} height={950} fill="#a39a84" /><rect y={470} width={1080} height={480} fill="#7d5c3c" /><rect y={470} width={1080} height={16} fill="#5d4229" />
            <path d={`M ${-500 + ((f - T.sarle) * 24) % 1700} 0 h 330 l 240 950 h -330 Z`} fill="#fff3c9" opacity={0.2} />
            {/* the same file, never opened, tied in red tape */}
            <g transform="translate(540 432)"><ellipse cx={0} cy={138} rx={410} ry={28} fill="rgba(30,20,10,.35)" />{[4, 3, 2, 1, 0].map((i) => <rect key={i} x={-330 + rand(i + 2) * 16} y={96 - i * 30} width={650} height={34} rx={5} fill={["#d9b98a", "#e8dcc0", "#c9a873", "#e8dcc0", "#d3b27e"][i]} stroke="#8a6a48" strokeWidth={3} />)}
              <path d="M -340 -30 L -300 -76 H 300 L 340 -30 Z" fill="#c9a873" stroke="#8a6a48" strokeWidth={3} /><path d="M -60 -76 L -76 -30 V 130 M 76 -76 L 84 -30 V 130" stroke={L.red} strokeWidth={15} fill="none" /><path d="M 4 -54 c -44 -42 -78 -10 -8 6 c 70 -16 46 -50 8 -6 l 26 40 m -30 -40 l -26 42" stroke={L.red} strokeWidth={11} fill="none" strokeLinecap="round" />
              <rect x={-196} y={8} width={392} height={74} rx={8} fill="#fffaf0" stroke="#8a6a48" strokeWidth={3} /><Tx x={0} y={62} s={52}>सेवाग्राहीको File</Tx>
              <path d={`M -338 -34 C -200 ${-54 - age * 12} -120 -34 -20 ${-46 - age * 10} C 90 ${-60 - age * 8} 200 -36 338 -34 L 300 -78 C 100 ${-92 - age * 12} -140 ${-88 - age * 10} -300 -78 Z`} fill="#d8d2c2" opacity={0.75 * age} /></g>
            <g transform="translate(1080 0)"><Cobweb p={0.25 + 0.75 * age} /></g>
            <g transform={`translate(846 ${40 + age * 150 + Math.sin(f * 0.13) * 6})`}><path d="M 0 -300 V 0" stroke="rgba(255,255,255,.6)" strokeWidth={2.4} /><ellipse rx={15} ry={19} fill="#2b2620" /><circle cy={20} r={9} fill="#2b2620" />{[-1, 1].map((m) => [0, 1, 2, 3].map((i) => <path key={`${m}${i}`} d={`M ${m * 10} ${-8 + i * 7} q ${m * 20} ${-14 + i * 5} ${m * 30} ${4 + i * 8 + Math.sin(f * 0.4 + i) * 3}`} stroke="#2b2620" strokeWidth={3.6} fill="none" strokeLinecap="round" />))}</g>
            {Array.from({ length: 46 }).map((_, i) => <circle key={i} cx={rand(i * 1.3) * 1080 + Math.sin(f * 0.05 + i) * 18} cy={((rand(i * 2.1) * 620 + (f - T.sarle) * (0.7 + rand(i) * 0.8)) % 620)} r={2.4 + rand(i * 3) * 3.6} fill="#fff8e6" opacity={0.35 + 0.35 * rand(i * 5)} />)}
            <rect width={1080} height={950} fill="#0b1430" opacity={0.42 * (1 - day)} />
          </svg>
          <div style={{ position: "absolute", left: 54, top: 34, padding: "4px 34px 12px", borderRadius: 24, background: "rgba(20,17,12,.74)", color: "#efe7d2", fontFamily: F.en, fontWeight: 800, fontSize: 88, letterSpacing: -3, whiteSpace: "nowrap" }}>PROCESSING<span style={{ display: "inline-block", width: 80 }}>{".".repeat(dots)}</span></div>
          <div style={{ position: "absolute", left: 58, top: 192, fontFamily: F.dev, fontWeight: 800, fontSize: 66, color: "#fff", textShadow: "0 4px 16px rgba(20,14,6,.8)", opacity: clr, whiteSpace: "nowrap" }}>सरकार ढिलो → <span style={{ color: L.yellow }}>?</span></div>
        </div>
      </AbsoluteFill>
      <Big rows={[[["ढिलो", T.dhilo2], ["गरे", T.gare2]], [["नि?", T.ni, L.yellow]]]} top={742} size={[132, 300]} st="slam" lh={1.12} />
    </AbsoluteFill>
  );
};

// ---------- 3. a copy of yesterday: he walks to the very back of the line ----------
const Q = ["didi", "worker", "baje", "student", "dev", "didi", "worker", "baje"] as const;
const BackAgain: React.FC = () => {
  const f = useCurrentFrame(), a = S.again - 8, s = 1.42, turn = S.law - 11, steps = (Math.min(f, turn) - a) / 8.2, x = 1130 - steps * 78 * s, cam = 430 - 520 * ramp(f, a, turn + 4, ease.inOut), done = f >= turn;
  const legs = walk(steps, { lean: 5, nod: 13, n: { x: 34, y: 150, b: -1, h: "grip", a: -14 } }), stand = ps({ lean: -3, nod: 14, hy: 6, tilt: 4, n: { x: 30, y: 160, b: -1, h: "grip", a: -10 } });
  return (
    <AbsoluteFill style={{ background: "#bfe0f2" }}>
      <Svg>
        {/* the long veranda of the office, seen from the yard */}
        <g transform={`translate(${-cam * 0.25} 0)`}><path d="M -300 760 L 0 560 L 260 690 L 560 480 L 900 680 L 1200 540 L 1700 740 V 1000 H -300 Z" fill="#9fc3d8" /></g>
        <g transform={`translate(${-cam} 60)`}>
          <rect x={-500} y={520} width={2600} height={980} fill={L.cream} /><rect x={-500} y={1040} width={2600} height={460} fill={L.mint} /><rect x={-500} y={1028} width={2600} height={14} fill={L.mintDeep} /><path d="M -560 520 L -480 400 H 2100 V 540 H -560 Z" fill="#a9523a" /><rect x={-560} y={516} width={2700} height={26} fill="#8a3f2c" />
          {[-220, 260, 740, 1220, 1700].map((dx, i) => <g key={dx}>{i % 2 ? <g><rect x={dx} y={760} width={210} height={740} fill={L.woodDeep} /><rect x={dx + 14} y={776} width={182} height={724} fill="#8a5430" /><rect x={dx + 26} y={690} width={158} height={54} rx={6} fill="#1c4f94" /><Tx x={dx + 105} y={730} s={34} c="#fff">{`कोठा ${"०१२३४५"[i + 1]}`}</Tx></g> : <g><rect x={dx} y={740} width={230} height={250} fill={L.woodDeep} /><rect x={dx + 14} y={754} width={202} height={222} fill="#9cc3d6" /><path d={`M ${dx + 115} 754 V 976 M ${dx + 14} 850 H ${dx + 216}`} stroke={L.woodDeep} strokeWidth={9} /></g>}</g>)}
          <NoticeBoard x={1010} y={760} w={190} />
          {[-60, 520, 1000, 1500].map((px) => <g key={px}><rect x={px} y={540} width={38} height={960} fill="#f3e7d0" /><rect x={px + 26} y={540} width={12} height={960} fill="#d8c7a6" /><rect x={px - 12} y={1470} width={62} height={34} fill="#d8c7a6" /></g>)}
          <rect x={-500} y={FLOOR - 6} width={2600} height={40} fill="#b9a688" /><rect x={-500} y={FLOOR + 34} width={2600} height={500} fill="#c9b594" />
          {Q.map((k, i) => <Person key={i} id={`q-${i}`} look={k} f={f} seed={i * 3 + 2} x={712 + i * 172} y={hipY(1.2)} s={1.2} pose={ps({ lean: Math.sin(f / (7 + (i % 3)) + i * 2) * 2.4, nod: 5 + 6 * Math.sin(f / 11 + i), n: i % 3 === 1 ? { x: 44, y: 118, b: -1, h: "grip", a: -158 } : { x: -6, y: 222, b: -1, h: "rest" } })} face={i % 2 ? FACE.annoyed : FACE.tired} headFlip={Math.abs(x - (712 + i * 172)) < 90 && i < 5} />)}
          <g transform="translate(226 1500)"><rect x={-7} y={-330} width={14} height={360} fill="#6b5b4d" /><rect x={-134} y={-418} width={268} height={104} rx={12} fill={L.yellow} stroke={L.ink} strokeWidth={5} /><Tx x={0} y={-350} s={48}>लाइनको अन्त्य</Tx></g>
          <Person id="ag" f={f} x={done ? x + 4 : x} y={hipY(s, FLOOR + 56)} s={s} flip={!done} pose={done ? mixPose(legs, stand, ramp(f, turn, turn + 7)) : legs} face={done ? FACE.tired : mixFace(FACE.annoyed, FACE.tired, ramp(f, a, a + 30))} propN={<FolderInHand n={5} />} />
        </g>
      </Svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 760, background: "linear-gradient(180deg,rgba(9,23,47,.9) 0 58%,rgba(9,23,47,0))" }} />
      <Big rows={[[["अर्को", T.arko], ["दिन", T.din]], [["फेरि", T.feri, L.yellow], ["लाइन!", T.line, L.yellow]]]} top={228} size={[104, 150]} st="echo" />
    </AbsoluteFill>
  );
};

export const fineShots = (): Cut[] => [
  { a: S.fine, how: "fade", el: <TaxFlow /> },
  { a: T.dhilo - 4, how: "dive", at: [540, 1000], half: 6, punch: [T.ni], el: <TwoClocks /> },
  { a: S.again, how: "scan", half: 8, el: <BackAgain /> },
];
export const fineFx = (): Fx[] => [
  { f: T.sar - 5, s: "thud", v: 0.5 }, { f: T.tax, s: "pay", v: 0.8 }, { f: T.tirna + 3, s: "coin", v: 0.6 },
  { f: T.dhilo, s: "error", v: 0.8 }, { f: T.fine, s: "stamp", v: 0.9 }, { f: T.lag, s: "stamp", v: 0.7 }, ...[4, 8, 12, 16, 20, 24].map((d) => ({ f: T.fine + d, s: "pop", v: 0.4 })), { f: T.fine + 10, s: "buzz", v: 0.5 },
  ...[0, 14, 28, 42].map((d) => ({ f: T.sarle + d, s: "tick", v: 0.5 })), { f: T.ni, s: "thud" },
  { f: S.again - 8, s: "copier", v: 0.8 }, ...[0, 1, 2, 3, 4, 5].map((i) => ({ f: Math.round(S.again - 4 + i * 8.2), s: "step", v: 0.6 })),
];
