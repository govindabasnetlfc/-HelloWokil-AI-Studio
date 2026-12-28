import React from "react";
import { AbsoluteFill, Img, useCurrentFrame } from "remotion";
import { Doc, F, L, boing, ease, ramp, url, type Fx, type Rect } from "./kit";
import { Big, Tag, np, type Cut } from "./Days";
import { S, atFrom } from "./timing";

// Scene 08: point 29 of the hundred-point agenda, from the real PDF, and the question that follows it.
const w = (p: string) => atFrom(p, S.agenda), T = { sark: w("सरकारले"), n100: w("१००"), bunda: w("बुँदा"), n29: w("२९"), n60: w("६०"), din: w("दिनभित्र"), auto: w("Auto-fill"), lak: w("लक्ष्य"), tyas: w("त्यसको"), prog: w("Progress"), kaha: w("कहाँ"), pug: w("पुग्यो") };
const C = "photocopy/cap/", Y = "rgba(255,212,0,.62)";
const Paper: React.FC = () => {
  const f = useCurrentFrame(), a = S.agenda, turn = ramp(f, T.bunda - 7, T.bunda + 7, ease.inOut), inn = ramp(f, a - 8, a + 10, ease.out), W = 984, H = 1076;
  const page: React.CSSProperties = { borderRadius: 14, boxShadow: "0 50px 110px -36px rgba(0,0,0,.8)" };
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#0b1f42,#1a3d74 60%,#0c2145)" }}>
      <Img src={url("loadshedding/stills/kathmandu-singha-durbar-western-gate-vertical-2026.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", opacity: 0.2, filter: "blur(5px)" }} />
      <div style={{ position: "absolute", left: 48, top: 408, width: W, height: H, transform: `perspective(2400px) translateY(${(1 - inn) * 400}px) rotateX(${(1 - inn) * 18}deg)` }}>
        <Doc src={C + "agenda-p29.png"} sw={2040} sh={2640} w={W} h={H} style={{ ...page, position: "absolute", inset: 0 }}
          keys={[{ at: 0, r: [220, 700, 1700, 1980] }, { at: T.bunda + 2, r: [270, 990, 1570, 1000], dur: 16 }, { at: T.n60 - 8, r: [280, 1020, 1180, 420], dur: 18 }, { at: T.auto - 6, r: [560, 1010, 1080, 420], dur: 16 }, { at: T.auto + 24, r: [270, 1010, 1580, 480], dur: 20 }]}
          marks={[{ at: T.n29 - 2, r: [300, 1040, 72, 42], color: Y }, { at: T.n60 - 1, r: [608, 1175, 210, 50] }, { at: T.auto - 1, r: [918, 1108, 356, 54] }, { at: T.lak - 4, r: [940, 1174, 860, 46], color: "rgba(120,230,170,.55)" }, { at: T.lak + 4, r: [384, 1252, 1420, 46], color: "rgba(120,230,170,.55)" }, { at: T.lak + 13, r: [384, 1324, 154, 42], color: "rgba(120,230,170,.55)" }]} dimAt={T.n29} dimAmt={0.3} />
        {turn < 1 && <div style={{ position: "absolute", inset: 0, transformOrigin: "0 50%", transform: `perspective(2600px) rotateY(${-118 * turn}deg)`, filter: `brightness(${1 - 0.4 * turn})`, opacity: turn > 0.9 ? (1 - turn) * 10 : 1 }}>
          <Doc src={C + "agenda-p1.png"} sw={1700} sh={2200} w={W} h={H} style={{ ...page, position: "absolute", inset: 0 }} keys={[{ at: 0, r: [130, 120, 1440, 1660] }, { at: T.sark, r: [220, 170, 1260, 560], dur: 24 }]} marks={[{ at: T.n100 - 2, r: [762, 264, 292, 50], color: Y }]} /></div>}
      </div>
      <Big rows={[[["१०० बुँदे", T.n100 - 2, L.yellow], ["कार्यसूची", T.n100 + 14]]]} top={224} size={124} out={T.bunda - 4} st="flip" />
      <Big rows={[[["बुँदा", T.bunda - 1], ["२९", T.n29 - 2, L.yellow]]]} top={206} size={150} out={T.n60 - 5} st="flip" />
      <Big rows={[[["६० दिनभित्र", T.n60 - 2, L.yellow]]]} top={206} size={150} out={T.auto - 5} st="flip" />
      <Big rows={[[["Auto-fill", T.auto - 2, L.yellow], ["System", T.auto + 14]]]} top={216} size={136} st="flip" />
      <Tag style={{ left: 48, top: 1500 }} size={24}>स्रोत: १०० बुँदे कार्यसूची (२०८२ चैत १३), PDF: Bizmandu</Tag>
    </AbsoluteFill>
  );
};
const Progress: React.FC = () => {
  const f = useCurrentFrame(), a = T.tyas - 4, day = Math.round(60 * ramp(f, a - 4, a + 20, ease.out)), q = boing(f, T.kaha - 2, 16), sw = Math.sin(f / 5.5);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%,#20498a 0%,#0c2145 58%,#060f20 100%)" }}>
      {/* sixty boxes fill up; the progress bar has no number, because there is no official one */}
      <div style={{ position: "absolute", left: 90, right: 90, top: 236, display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: F.dev, fontWeight: 800, color: "#fff" }}><span style={{ fontSize: 88 }}>६० दिनको लक्ष्य</span><span style={{ fontSize: 88, color: L.yellow }}>{np(day)}</span></div>
      <div style={{ position: "absolute", left: 82, top: 380, width: 930, display: "flex", flexWrap: "wrap", gap: 12 }}>{Array.from({ length: 60 }).map((_, i) => <div key={i} style={{ width: 49, height: 49, borderRadius: 10, background: i < day ? L.yellow : "rgba(255,255,255,.12)", border: "2px solid rgba(255,255,255,.2)", boxSizing: "border-box", transform: `scale(${i < day ? 1 : 0.92})` }} />)}</div>
      <Big rows={[[["हालको", T.prog - 8], ["Progress?", T.prog - 2, L.yellow]]]} top={654} size={122} st="echo" />
      <div style={{ position: "absolute", left: 90, right: 90, top: 862, height: 96, borderRadius: 48, border: "6px solid rgba(255,255,255,.75)", boxSizing: "border-box", overflow: "hidden", opacity: ramp(f, T.prog, T.prog + 8) }}><div style={{ position: "absolute", inset: 8, borderRadius: 40, backgroundImage: "repeating-linear-gradient(-45deg,rgba(169,205,255,.55) 0 28px,rgba(169,205,255,.18) 28px 56px)", backgroundPositionX: f * 3 }} /></div>
      {q > 0 && <div style={{ position: "absolute", left: 540 + sw * 330 - 90, top: 800, width: 180, height: 220, transform: `scale(${q})`, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 60, background: L.red, color: "#fff", fontFamily: F.en, fontWeight: 800, fontSize: 170, boxShadow: "0 26px 60px -16px rgba(0,0,0,.7)" }}>?</div>}
      {/* the latest report found: in process */}
      <div style={{ position: "absolute", left: 60, top: 1096, width: 960, borderRadius: 30, overflow: "hidden", background: "#fff", boxShadow: "0 40px 90px -30px rgba(0,0,0,.8)", transform: `translateY(${(1 - ramp(f, T.kaha, T.kaha + 12, ease.out)) * 240}px)`, opacity: ramp(f, T.kaha, T.kaha + 8) }}>
        <div style={{ background: L.navy, color: "#fff", fontFamily: F.dev, fontWeight: 700, fontSize: 36, padding: "10px 30px 14px" }}>समाचार: रातोपाटी, असार २०८३</div>
        <Doc src={C + "pr-ratopati-29.jpg"} sw={1290} sh={2796} w={960} h={290} keys={[{ at: 0, r: [0, 1262, 1290, 300] as Rect }]} marks={[{ at: T.pug - 2, r: [36, 1459, 430, 56] }]} />
      </div>
    </AbsoluteFill>
  );
};
export const agendaShots = (): Cut[] => [
  { a: S.agenda, how: "sheet", type: "flip", punch: [T.n29, T.n60, T.auto], el: <Paper /> },
  { a: T.tyas - 4, how: "fold", type: "echo", punch: [T.prog], half: 7, el: <Progress /> },
];
export const agendaFx = (): Fx[] => [
  { f: S.agenda, s: "paper", v: 0.6 }, { f: T.n100, s: "marker", v: 0.8 }, { f: T.bunda - 4, s: "flip", v: 0.8 }, { f: T.n29, s: "stamp", v: 0.6 }, { f: T.n60, s: "marker", v: 0.8 }, { f: T.auto, s: "marker", v: 0.8 }, { f: T.lak - 2, s: "marker", v: 0.6 },
  ...[0, 5, 10, 15, 20].map((k) => ({ f: T.tyas - 4 + k, s: "tick", v: 0.5 })), { f: T.prog, s: "pop", v: 0.6 }, { f: T.kaha, s: "paper", v: 0.5 }, { f: T.pug, s: "marker", v: 0.7 },
];
