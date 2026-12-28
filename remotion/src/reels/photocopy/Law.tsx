import React from "react";
import { AbsoluteFill, Freeze, Img, useCurrentFrame } from "remotion";
import { Clip, Dark, F, L, Tick, boing, ease, ramp, shake, url, type Fx, type Rect } from "./kit";
import { Big, Tag, type Cut } from "./Days";
import { S, atFrom } from "./timing";

// Scene 06: the real HelloWokil app finds section 25 of the Act and rule 14 of the Rules. Screens are captures of the app; only the camera, the tap and the marker are ours.
const w = (p: string) => atFrom(p, S.law), T = { dafa: w("दफा"), p25: w("२५"), niyamawali: w("नियमावलीको"), niyam: w("नियम "), n14: w("१४"), ks: w("क्षतिपूर्ति"), lagu: w("लागू"), sewa: w("सेवामा"), uchit: w("उचित"), dhilai: w("ढिलाइ"), wast: w("वास्तविक"), nok: w("नोक्सानी"), jach: w("जाँचबुझपछि"), paach: w("पाँच"), samma: w("रुपैयाँसम्म"), ks2: atFrom("क्षतिपूर्ति", w("रुपैयाँसम्म")), paun: w("पाउन") };
const app = (n: string) => `photocopy/app/${n}.jpg`, A0 = S.law - 8, P2 = (n: number) => String(n).padStart(2, "0");
// what the screen shows, frame by frame
const SCREENS: [number, string][] = [
  [A0, "act-00-laws"], ...[1, 2, 3, 4, 5, 6, 7, 8].map((i) => [S.law + 4 + i * 2, `act-02-type-${i}`] as [number, string]), [S.law + 23, "act-03-suggest"], [S.law + 33, "act-04-act"], [T.dafa - 6, "act-06-sec-1"], [T.dafa - 3, "act-06-sec-2"], [T.dafa, "act-07-sec-suggest"], [T.p25 - 2, "act-08-enter"],
  [T.niyamawali - 2, "rules-04-act"], [T.niyam - 12, "rules-06-sec-1"], [T.niyam - 9, "rules-06-sec-2"], [T.niyam - 5, "rules-07-sec-suggest"], [T.n14 - 4, "rules-08-enter"], ...[1, 2, 3, 4, 5, 6, 7].map((i) => [T.ks - 18 + i * 2.4, `rules-09-scroll-${P2(i)}`] as [number, string]),
  [T.uchit - 6, "act-10-section"], [T.wast - 5, "rules-10-section"],
];
const px = (x: number, y: number, W: number, h: number): Rect => [x * 3, y * 3, W * 3, h * 3];
type M = { at: number; to: number; r: Rect };
const ACT5 = T.wast - 5, MARKS: M[] = [
  { at: T.p25 - 1, to: T.niyamawali - 2, r: px(24, 258, 252, 33) }, { at: T.n14 - 2, to: T.ks - 16, r: px(24, 282, 312, 34) }, { at: T.ks, to: T.uchit - 6, r: [250, 1598, 630, 78] },
  { at: T.uchit - 2, to: ACT5, r: px(58, 325, 121, 31) }, { at: T.dhilai - 2, to: ACT5, r: px(58, 428, 166, 31) },
  { at: T.wast - 1, to: 99999, r: px(209, 359, 92, 31) }, { at: T.nok - 3, to: 99999, r: px(58, 394, 57, 31) }, { at: T.jach - 1, to: 99999, r: px(58, 325, 82, 31) },
  { at: T.paach - 2, to: 99999, r: px(259, 428, 106, 31) }, { at: T.samma - 1, to: 99999, r: px(58, 462, 120, 31) }, { at: T.paun - 2, to: 99999, r: px(311, 496, 41, 31) }, { at: T.paun + 5, to: 99999, r: px(58, 530, 73, 31) },
];
const TAPS: [number, number, number][] = [[S.law + 3, 480, 440], [S.law + 30, 480, 780], [T.p25 - 6, 500, 620], [T.n14 - 8, 500, 690]];
// camera: source rects in capture pixels
const CAM: [number, Rect, number][] = [
  [A0, [0, 0, 1170, 1260], 1], [S.law + 12, [0, 280, 1000, 1080], 14], [S.law + 33, [0, 0, 1170, 1260], 10], [T.dafa, [0, 330, 1100, 1180], 10], [T.p25, [0, 620, 1060, 1140], 14], [T.niyamawali - 2, [0, 60, 1170, 1260], 8], [T.n14, [0, 700, 1090, 1170], 12],
  [T.ks - 14, [0, 700, 1170, 1260], 10], [T.ks + 2, [60, 1180, 1000, 1070], 16], [T.uchit - 6, [0, 780, 1170, 1218], 1], [T.uchit + 6, [50, 880, 1090, 1134], 18], [T.dhilai, [50, 980, 1090, 1134], 14], [ACT5, [0, 800, 1170, 1218], 1], [T.wast + 4, [50, 890, 1090, 1134], 14], [T.paach - 4, [130, 1130, 1010, 1050], 14],
];
const VW = 984, VH = 1024;
const CHIPS: [string, number][] = [["तोकिएको सेवा", T.sewa], ["उचित कारणबिना ढिलाइ", T.uchit + 8], ["वास्तविक नोक्सानी", T.wast], ["जाँचबुझपछि", T.jach]];
const Search: React.FC = () => {
  const f = useCurrentFrame(), sh = [...SCREENS].filter((s) => f >= s[0]).pop() ?? SCREENS[0];
  let r = CAM[0][1]; for (const [a, k, d] of CAM.slice(1)) { const p = ramp(f, a, a + d, ease.inOut); if (p > 0) r = r.map((v, i) => v + (k[i] - v) * p) as Rect; }
  const small = ramp(f, T.paach - 8, T.paach + 4, ease.inOut), vh = VH - 330 * small, s = VW / r[2], ty = -r[1] * s - (VH - vh) * 0.12 * small, act = f < T.niyamawali - 2 || (f >= T.uchit - 6 && f < ACT5), live = MARKS.filter((m) => f >= m.at && f < m.to), dim = live.length ? 0.2 * ramp(f, live[0].at, live[0].at + 8) : 0;
  const inn = ramp(f, A0, A0 + 16, ease.out);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 36%,#1e4583 0%,#0d2347 55%,#060f20 100%)" }}>
      <div style={{ position: "absolute", left: 48, top: 214, display: "flex", gap: 16, alignItems: "center", fontFamily: F.dev, fontWeight: 800, color: "#fff", whiteSpace: "nowrap" }}>
        <span key={act ? "a" : "r"} style={{ fontSize: 46 }}>{act ? "सुशासन ऐन, २०६४" : "सुशासन नियमावली, २०६५"}</span>
        {f >= (act ? T.p25 - 2 : T.n14 - 2) && <span style={{ fontSize: 44, background: L.yellow, color: L.ink, borderRadius: 16, padding: "0 22px 6px" }}>{act ? (f > T.uchit - 8 ? "दफा २५(५)" : "दफा २५") : f >= ACT5 ? "नियम १४(५)" : f >= T.ks - 2 ? "नियम १४(२)(ङ)" : "नियम १४"}</span>}
      </div>
      <div style={{ position: "absolute", left: 48, top: 306, width: VW, height: vh, borderRadius: 40, overflow: "hidden", background: "#fff", boxShadow: "0 50px 110px -34px rgba(0,0,0,.85), 0 0 0 6px rgba(255,255,255,.14)", transform: `perspective(2200px) translateY(${(1 - inn) * 500}px) rotateX(${(1 - inn) * 24}deg)` }}>
        <div style={{ position: "absolute", left: -r[0] * s, top: ty, width: 1170 * s, height: 2532 * s }}>
          <Img src={url(app(sh[1]))} style={{ width: "100%", height: "100%", display: "block" }} />
          {dim > 0 && <svg width={1170 * s} height={2532 * s} style={{ position: "absolute", inset: 0 }}><path fillRule="evenodd" fill={`rgba(9,20,44,${dim})`} d={`M 0 0 H ${1170 * s} V ${2532 * s} H 0 Z ` + live.map((m) => `M ${m.r[0] * s} ${m.r[1] * s} v ${m.r[3] * s} h ${m.r[2] * s} v ${-m.r[3] * s} Z`).join(" ")} /></svg>}
          {live.map((m, i) => <div key={i} style={{ position: "absolute", left: m.r[0] * s, top: m.r[1] * s, height: m.r[3] * s, width: m.r[2] * s * ramp(f, m.at, m.at + 9, ease.inOut), background: "rgba(255,212,0,.62)", mixBlendMode: "multiply", borderRadius: 7 }} />)}
          {TAPS.map(([a, x, y], i) => { const p = ramp(f, a - 8, a, ease.inOut), q = ramp(f, a, a + 9); return f < a - 8 || f > a + 10 ? null : <React.Fragment key={i}><div style={{ position: "absolute", left: x * s - 60 * q - 10, top: y * s - 60 * q - 10, width: 20 + 120 * q, height: 20 + 120 * q, borderRadius: 99, border: `6px solid ${L.red}`, opacity: f >= a ? 1 - q : 0, boxSizing: "border-box" }} /><svg width={70} height={80} viewBox="0 0 70 80" style={{ position: "absolute", left: x * s + (1 - p) * 160 - 8, top: y * s + (1 - p) * 200 - 4, transform: `scale(${1 - 0.14 * Math.max(0, 1 - Math.abs(f - a) / 3)})`, filter: "drop-shadow(0 6px 8px rgba(0,0,0,.4))" }}><path d="M 6 4 L 6 58 L 20 46 L 29 68 L 41 63 L 32 42 L 50 40 Z" fill="#fff" stroke="#0b1a35" strokeWidth={4.5} strokeLinejoin="round" /></svg></React.Fragment>; })}
        </div>
      </div>
      <Tag style={{ right: 48, top: 306 + vh + 14 }} size={24} b={T.sewa - 6}>HelloWokil App को साँचो स्क्रिन</Tag>
      {/* the amount: "up to" stays as big as the number */}
      {f > T.paach - 6 && <div style={{ position: "absolute", left: 40, right: 40, top: 1016, height: 300, ...shake(f, T.samma + 3, 10, 9) }}>
        <Big rows={[[["रु. ५,०००", T.paach - 2, L.yellow], ["सम्म", T.samma - 2, "#fff"]]]} top={0} left={0} right={0} size={176} st="slam" gap={0.2} />
        <Big rows={[[["क्षतिपूर्ति", T.ks2 - 2]]]} top={176} left={0} right={0} size={122} st="slam" /></div>}
      <div style={{ position: "absolute", left: 48, right: 48, top: 1352, display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center" }}>{CHIPS.map(([t, a]) => { const p = boing(f, a - 2, 14); return p <= 0 ? null : <div key={t} style={{ display: "flex", alignItems: "center", gap: 14, transform: `scale(${p})`, background: "rgba(255,253,248,.97)", borderRadius: 26, padding: "10px 28px 14px 16px", fontFamily: F.dev, fontWeight: 800, fontSize: 45, color: L.ink, whiteSpace: "nowrap", boxShadow: "0 18px 40px -18px rgba(0,0,0,.7)" }}><Tick a={a + 2} s={48} />{t}</div>; })}</div>
    </AbsoluteFill>
  );
};

// ---------- who has had it? ----------
const wh = (p: string) => atFrom(p, S.who), W = { tara: wh("तर"), paeko: wh("पाएको"), manche: wh("मान्छे"), tapai: wh("तपाईंले"), chin: wh("चिन्नुभएको") };
const Who: React.FC = () => {
  const f = useCurrentFrame(), z = W.manche + 2, k = ramp(f, z, z + 7), g = Math.min(f, z), sx = 540 + Math.sin(g / 8.5) * 300, sy = 1010 + Math.cos(g / 6.3) * 190, q = boing(f, z, 18);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: `grayscale(${0.95 * k}) contrast(${1 + 0.12 * k})` }}><Freeze frame={z} active={f >= z}><Clip src="photocopy/kathmandu-bus-stop-crowd-vertical.mp4" a={S.who - 10} b={S.estonia + 14} from={0.6} zoom={[1.05, 1.32]} pos="40% 70%" /></Freeze></AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle 300px at ${sx}px ${sy}px, rgba(5,11,24,0) 0%, rgba(5,11,24,.12) 70%, rgba(5,11,24,${0.8 - 0.1 * k}) 100%)` }} />
      <div style={{ position: "absolute", left: sx - 300, top: sy - 300, width: 600, height: 600, borderRadius: 300, border: `7px solid ${L.yellow}`, boxSizing: "border-box", opacity: 0.9 }} />
      <Dark top={0.6} bottom={0.5} all={0} />
      <Big rows={[[["यस्तो क्षतिपूर्ति", wh("यस्तो") - 2]], [["पाएको मान्छे", W.paeko - 2, L.yellow]]]} top={236} size={[132, 158]} st="blur" />
      {q > 0 && <div style={{ position: "absolute", left: 0, right: 0, top: sy - 330, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 620, lineHeight: 1, color: L.yellow, transform: `translateX(${sx - 540}px) scale(${q}) rotate(${6 * Math.sin(f / 9)}deg)`, textShadow: "0 24px 60px rgba(0,0,0,.65)" }}>?</div>}
      <Tag a={W.chin} style={{ left: "50%", marginLeft: -330, width: 660, textAlign: "center", boxSizing: "border-box", top: 1476 }} size={42} tone="light">पाउनुभएको भए Comment मा सुनाउनुस्</Tag>
    </AbsoluteFill>
  );
};
export const lawShots = (): Cut[] => [
  { a: S.law, how: "stack", type: "slam", punch: [T.p25, T.n14, T.samma + 2], el: <Search /> },
  { a: S.who, how: "iris", at: [540, 1000], type: "blur", punch: [W.manche + 2], el: <Who /> },
];
export const lawFx = (): Fx[] => [
  { f: S.law + 3, s: "click", v: 0.7 }, { f: S.law + 5, s: "key", v: 0.8 }, { f: S.law + 15, s: "key", v: 0.7 }, { f: S.law + 30, s: "click", v: 0.8 }, { f: T.p25 - 6, s: "click", v: 0.8 }, { f: T.p25, s: "marker", v: 0.8 }, { f: T.niyamawali - 2, s: "scroll", v: 0.5 }, { f: T.n14 - 8, s: "click", v: 0.8 }, { f: T.n14, s: "marker", v: 0.8 },
  { f: T.ks - 16, s: "scroll", v: 0.6 }, { f: T.ks, s: "marker", v: 0.7 }, { f: T.sewa, s: "tick", v: 0.6 }, { f: T.uchit, s: "marker", v: 0.7 }, { f: T.uchit + 8, s: "tick", v: 0.6 }, { f: T.wast, s: "marker", v: 0.7 }, { f: T.jach, s: "marker", v: 0.6 }, { f: T.paach, s: "stamp", v: 0.8 }, { f: T.samma, s: "stamp", v: 0.7 }, { f: T.ks2, s: "stamp", v: 0.6 }, { f: T.paun, s: "marker", v: 0.6 },
  { f: W.manche + 2, s: "thud", v: 0.9 },
];
