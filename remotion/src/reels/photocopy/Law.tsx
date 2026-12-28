import React from "react";
import { AbsoluteFill, Freeze, Img, staticFile, useCurrentFrame } from "remotion";
import { Clip, Dark, F, L, boing, ease, ramp, url, type Fx, type Rect } from "./kit";
import { Big, Tag, type Cut } from "./Days";
import { S, atFrom } from "./timing";

// Scene 06: one HelloWokil window with the logo on it. Inside is the app's own text of section 25(5) of the Act, then of rule 14(5);
// nothing moves except the marker on the words being spoken, and one slide from the Act to the Rules.
const w = (p: string) => atFrom(p, S.law), T = { p25: w("२५"), n14: w("१४"), ks: w("क्षतिपूर्ति"), sewa: w("सेवामा"), uchit: w("उचित"), dhilai: w("ढिलाइ"), wast: w("वास्तविक"), nok: w("नोक्सानी"), jach: w("जाँचबुझपछि"), paach: w("पाँच"), samma: w("रुपैयाँसम्म"), ks2: atFrom("क्षतिपूर्ति", w("रुपैयाँसम्म")), paun: w("पाउन") };
export const LAW_WINDOW: [number, number] = [S.law, S.who]; // the logo is inside the window here, so the corner logo rests
// captures are 390 px wide pages at 3x; positions below are in page px, measured in the app when it was recorded
const X0 = 19, PW = 352, W = 984, U = W / PW, HEAD = 40;
type Mark = [number, Rect]; type Page = { img: string; head: string; hy: number; y: number; h: number; hm: Mark; marks: Mark[] };
const SLIDE = T.wast - 13;
const ACT: Page = { img: "act-10-section", head: "act-08-enter", hy: 255, y: 314, h: 217, hm: [T.p25 - 6, [26, 259, 61, 32]], marks: [[T.ks, [114, 464, 152, 28]], [T.sewa - 2, [60, 361, 149, 28]], [T.uchit - 2, [60, 327, 117, 28]], [T.dhilai - 2, [127, 396, 127, 28]]] };
const RULE: Page = { img: "rules-10-section", head: "rules-08-enter", hy: 279, y: 284, h: 281, hm: [SLIDE - 20, [26, 283, 70, 32]], marks: [[T.wast + 8, [211, 361, 88, 28]], [T.nok + 2, [60, 396, 53, 28]], [T.jach, [60, 327, 78, 28]], [T.paach - 2, [261, 430, 102, 28]], [T.samma, [60, 464, 61, 28]], [T.ks2, [126, 464, 50, 28]], [T.paun, [313, 498, 37, 28]], [T.paun + 6, [60, 532, 69, 28]]] };
const Crop: React.FC<{ img: string; y: number; h: number; top: number; marks: Mark[] }> = ({ img, y, h, top, marks }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 0, top, width: W, height: h * U, overflow: "hidden" }}>
      <Img src={url(`photocopy/app/${img}.jpg`)} style={{ position: "absolute", left: -X0 * U, top: -y * U, width: 390 * U, height: 844 * U }} />
      {marks.map(([a, r], i) => <div key={i} style={{ position: "absolute", left: (r[0] - X0 - 2) * U, top: (r[1] - y - 1) * U, height: (r[3] + 2) * U, width: (r[2] + 4) * U * ramp(f, a, a + 14, ease.inOut), background: "rgba(255,212,0,.62)", mixBlendMode: "multiply", borderRadius: 10 }} />)}
    </div>
  );
};
const PageView: React.FC<{ p: Page }> = ({ p }) => <><Crop img={p.head} y={p.hy} h={HEAD} top={16} marks={[p.hm]} /><Crop img={p.img} y={p.y} h={p.h} top={16 + HEAD * U} marks={p.marks} /></>;
const pageH = (p: Page) => 16 + (HEAD + p.h) * U + 14;
const Pill: React.FC<{ t: string; n: string; on: number }> = ({ t, n, on }) => <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: F.dev, fontWeight: 800, fontSize: 38, color: L.ink, opacity: 0.45 + 0.55 * on, whiteSpace: "nowrap" }}>{t}<span style={{ borderRadius: 14, padding: "0 16px 5px", background: `rgba(255,212,71,${on})`, boxShadow: `inset 0 0 0 3px ${on > 0.5 ? L.yellow : "#c8ced9"}` }}>{n}</span></div>;
const Law: React.FC = () => {
  const f = useCurrentFrame(), inn = ramp(f, S.law - 8, S.law + 14, ease.out), sl = ramp(f, SLIDE, SLIDE + 22, ease.inOut), h = pageH(ACT) + (pageH(RULE) - pageH(ACT)) * sl, top = 292 - 86 * sl, bar = 118, row = 78;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 36%,#1e4583 0%,#0d2347 55%,#060f20 100%)" }}>
      <div style={{ position: "absolute", left: 48, top, width: W, borderRadius: 40, overflow: "hidden", background: "#fff", boxShadow: "0 50px 110px -34px rgba(0,0,0,.85), 0 0 0 6px rgba(255,255,255,.16)", transform: `translateY(${(1 - inn) * 70}px)` }}>
        <div style={{ height: bar, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 34px 0 30px", background: "#f3f6fc", borderBottom: "2px solid #dfe5f0" }}>
          <Img src={staticFile("brand/hello-wokil-logo-clear.png")} style={{ height: 96, width: "auto" }} />
          <div style={{ fontFamily: F.en, fontWeight: 700, fontSize: 34, color: "#33415f", background: "#fff", border: "2px solid #dfe5f0", borderRadius: 30, padding: "8px 30px 10px" }}>app.hellowokil.com</div>
        </div>
        <div style={{ height: row, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 30px", borderBottom: "2px solid #e6ebf4" }}><Pill t="सुशासन ऐन" n="दफा २५(५)" on={ramp(f, T.p25 - 6, T.p25 + 4) * (1 - 0.75 * sl)} /><Pill t="नियमावली" n="नियम १४(५)" on={ramp(f, T.n14 - 8, T.n14 + 2)} /></div>
        <div style={{ position: "relative", height: h, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: h, transform: `translateX(${-sl * W}px)` }}><PageView p={ACT} /></div>
          {sl > 0 && <div style={{ position: "absolute", left: 0, top: 0, width: W, height: h, transform: `translateX(${(1 - sl) * W}px)` }}><PageView p={RULE} /></div>}
        </div>
      </div>
      <Tag style={{ right: 48, top: top + bar + row + h + 16 }} size={25} b={T.paach - 14}>HelloWokil App को साँचो पाठ</Tag>
      {/* the amount: "up to" is as big as the number */}
      <Big rows={[[["रु. ५,०००", T.paach - 2, L.yellow], ["सम्म", T.samma - 2, L.yellow], ["क्षतिपूर्ति", T.ks2 - 2]]]} top={1396} left={0} right={0} size={110} st="rise" gap={0.22} />
    </AbsoluteFill>
  );
};

// ---------- who has had it? ----------
const wh = (p: string) => atFrom(p, S.who), W1 = { tara: wh("तर"), paeko: wh("पाएको"), manche: wh("मान्छे"), tapai: wh("तपाईंले"), chin: wh("चिन्नुभएको") };
const Who: React.FC = () => {
  const f = useCurrentFrame(), z = W1.manche + 2, k = ramp(f, z, z + 7), g = Math.min(f, z), sx = 540 + Math.sin(g / 8.5) * 300, sy = 1010 + Math.cos(g / 6.3) * 190, q = boing(f, z, 18);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: `grayscale(${0.95 * k}) contrast(${1 + 0.12 * k})` }}><Freeze frame={z} active={f >= z}><Clip src="photocopy/kathmandu-bus-stop-crowd-vertical.mp4" a={S.who - 10} b={S.estonia + 14} from={0.6} zoom={[1.05, 1.32]} pos="40% 70%" /></Freeze></AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle 300px at ${sx}px ${sy}px, rgba(5,11,24,0) 0%, rgba(5,11,24,.12) 70%, rgba(5,11,24,${0.8 - 0.1 * k}) 100%)` }} />
      <div style={{ position: "absolute", left: sx - 300, top: sy - 300, width: 600, height: 600, borderRadius: 300, border: `7px solid ${L.yellow}`, boxSizing: "border-box", opacity: 0.9 }} />
      <Dark top={0.6} bottom={0.5} all={0} />
      <Big rows={[[["यस्तो क्षतिपूर्ति", wh("यस्तो") - 2]], [["पाएको मान्छे", W1.paeko - 2, L.yellow]]]} top={236} size={[132, 158]} st="blur" />
      {q > 0 && <div style={{ position: "absolute", left: 0, right: 0, top: sy - 330, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 620, lineHeight: 1, color: L.yellow, transform: `translateX(${sx - 540}px) scale(${q}) rotate(${6 * Math.sin(f / 9)}deg)`, textShadow: "0 24px 60px rgba(0,0,0,.65)" }}>?</div>}
      <Tag a={W1.chin} style={{ left: "50%", marginLeft: -330, width: 660, textAlign: "center", boxSizing: "border-box", top: 1476 }} size={42} tone="light">पाउनुभएको भए Comment मा सुनाउनुस्</Tag>
    </AbsoluteFill>
  );
};
export const lawShots = (): Cut[] => [
  { a: S.law, how: "fade", half: 9, el: <Law /> },
  { a: S.who, how: "fade", half: 9, type: "blur", punch: [W1.manche + 2], el: <Who /> },
];
export const lawFx = (): Fx[] => [
  { f: S.law + 2, s: "confirm", v: 0.5 }, { f: T.p25 - 4, s: "marker", v: 0.7 }, { f: T.n14 - 4, s: "tick", v: 0.6 }, { f: T.ks, s: "marker", v: 0.5 }, { f: T.uchit - 2, s: "marker", v: 0.6 }, { f: SLIDE + 2, s: "flip", v: 0.6 }, { f: T.nok, s: "marker", v: 0.6 }, { f: T.jach, s: "marker", v: 0.5 },
  { f: T.paach, s: "stamp", v: 0.7 }, { f: T.ks2, s: "marker", v: 0.5 },
  { f: W1.manche + 2, s: "thud", v: 0.9 },
];
