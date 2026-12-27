import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { wordAt } from "./Agri";
import { Crop, Doc, L, Mark, Note, Pop, Src } from "./kit";
import { Browser, Kinetic, Stage } from "./Props";
import { endOf, scenes } from "./timing";

// 08 Tribhuvan University's Business Incubation Center (tubic.tu.edu.np, real captures of 27 December 2026):
// its training, workshop and certificates; the two pages with no entries; then the open question.
type R = [number, number, number, number];

const Tick: React.FC<{ at: number; f: number; s?: number }> = ({ at: a, f, s = 64 }) => (
  <svg width={s} height={s} viewBox="-32 -32 64 64"><circle r={29} fill={L.green} opacity={ramp(f, a, a + 5)} /><path d="M -14 1 L -4 12 L 15 -11" fill="none" stroke="#04261a" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(f, a + 3, a + 10)} /></svg>
);

const Proof: React.FC<{ y: number; at: number; tick: number; title: string; date: string; src: string; crop: R; mark: R; markAt: number; f: number }> = ({ y, at: a, tick, title, date, src, crop, mark, markAt, f }) => {
  if (f < a - 2) return null;
  const p = ramp(f, a - 2, a + 9, ease.snap), k = 920 / crop[2];
  return (
    <div style={{ position: "absolute", left: 50, top: y, width: 980, borderRadius: 32, background: "linear-gradient(180deg,#14305c,#0c1f40)", border: "2px solid rgba(169,205,255,.35)", boxShadow: "0 34px 80px -30px rgba(0,0,0,.9)", padding: "14px 30px 26px", boxSizing: "border-box", opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 130}px) scale(${0.94 + 0.06 * p})` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, height: 88 }}>
        <Tick at={tick} f={f} />
        <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 70, letterSpacing: -1, color: "#fff" }}>{title}</span>
        <span style={{ marginLeft: "auto", fontFamily: F.dev, fontWeight: 600, fontSize: 27, color: L.text }}>{date}</span>
      </div>
      <Crop src={src} srcW={1062} crop={crop} w={920} style={{ borderRadius: 16, background: "#fff" }}><Mark at={markAt} dur={11} k={k} x={mark[0]} y={mark[1]} w={mark[2]} h={mark[3]} crop={crop} /></Crop>
    </div>
  );
};

export const Tubic: React.FC = () => {
  const f = useCurrentFrame();
  const s = scenes(), a = s.tubic;
  const tri = wordAt("त्रिभुवन", a), vis = wordAt("विश्वविद्यालयमै", a), yas = wordAt("यस्तो", a), cen = wordAt("Centre", a), cha = wordAt("छ", cen);
  const tr = wordAt("Training", a), th = wordAt("हुन्छ", tr), wo = wordAt("Workshop", a), wh = wordAt("हुन्छ", wo), ce = wordAt("Certificate", a), ba = wordAt("बाँडिन्छ", ce);
  const p = ramp(f, a - 5, a + 9, ease.snap), up = ramp(f, tr - 9, tr + 3, ease.inOut); // the header strip starts mid-frame, then makes room for the proofs
  return (
    <Stage tone="blue" cy={34} grid>
      <Kinetic size={104} style={{ top: 560 - 306 * up, transform: `scale(${1 - 0.24 * up})` }} words={[{ t: "त्रिभुवन", at: tri }, { t: "विश्वविद्यालय", at: vis, c: L.yellow }]} />
      <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 320 - 366 * up}px)` }}>
        <Browser url="tubic.tu.edu.np" w={980} h={252} style={{ left: 50, top: 730 }}>
          <Doc src="startup/cap/tubic-home.jpg" srcW={1082} srcH={2400} w={980} h={252} bg="#2a6cb5" keys={[{ at: 0, r: [0, 356, 1082, 278] }, { at: yas - 2, r: [6, 398, 700, 180], dur: 16 }]} marks={[{ at: cen - 2, r: [150, 440, 500, 58], ring: true, color: L.yellow, dur: 9 }]} />
        </Browser>
      </div>
      <Kinetic size={116} out={tr - 9} style={{ top: 1110 }} words={[{ t: "BUSINESS", at: yas, s: 92 }, { t: "INCUBATION", at: yas + 4, s: 92, c: L.yellow }, { t: "CENTRE", at: cen, s: 92 }]} />
      <Kinetic size={92} out={tr - 9} style={{ top: 1330 }} words={[{ t: "छ।", at: cha, c: L.green }]} />
      <Proof y={706} at={tr} tick={th} title="TRAINING" date="३० साउन २०८३" src="startup/cap/tubic-train.jpg" crop={[18, 64, 1026, 146]} mark={[574, 76, 288, 64]} markAt={tr + 5} f={f} />
      <Proof y={986} at={wo} tick={wh} title="WORKSHOP" date="३० साउन २०८३" src="startup/cap/tubic-train.jpg" crop={[14, 2002, 706, 80]} mark={[28, 2014, 304, 56]} markAt={wo + 6} f={f} />
      <Proof y={1246} at={ce} tick={ba} title="CERTIFICATE" date="१४ जेठ २०८३" src="startup/cap/tubic-boot.jpg" crop={[438, 3102, 520, 70]} mark={[668, 3110, 226, 54]} markAt={ce + 8} f={f} />
      <Src at={tr + 6} style={{ position: "absolute", left: 60, top: 1514, fontSize: 27 }}>स्रोत: tubic.tu.edu.np (समाचार र कार्यक्रम)</Src>
    </Stage>
  );
};

// ---------- 08b ----------
const URL_ = "tubic.tu.edu.np";
const Ask: React.FC<{ y: number; at: number; q: number; end: number; en: string; ne: React.ReactNode; f: number }> = ({ y, at: a, q, end, en, ne, f }) => {
  if (f < a) return null;
  const p = ramp(f, a, a + 9, ease.snap), g = ramp(f, q, q + 8, ease.snap), hot = f >= q && f < end + 14;
  return (
    <div style={{ position: "absolute", left: 50, top: y, width: 980, height: 212, borderRadius: 34, background: "rgba(10,24,54,.94)", border: `3px solid ${hot ? L.yellow : "rgba(169,205,255,.35)"}`, boxShadow: hot ? "0 0 60px -10px rgba(255,212,71,.5)" : "0 30px 70px -30px #000", opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 90}px)` }}>
      <div style={{ position: "absolute", left: 38, top: 18, fontFamily: F.en, fontWeight: 800, fontSize: 48, letterSpacing: 1, color: "#9cc2ff" }}>{en}</div>
      <div style={{ position: "absolute", left: 38, top: 74, fontFamily: F.dev, fontWeight: 800, fontSize: 100, lineHeight: 1.2, color: "#fff", whiteSpace: "nowrap", opacity: Math.min(1, g * 1.5), transform: `translateX(${(1 - g) * 70}px)` }}>{ne}</div>
    </div>
  );
};

// The page's own white column, checked by a moving line; the dashed frame is ours.
const Scan: React.FC<{ at: number; dur: number; f: number }> = ({ at: a, dur, f }) => {
  if (f < a) return null;
  const y = interpolate(f, [a, a + dur, a + dur + 16], [108, 566, 108], { ...clamp, easing: ease.inOut }), o = 1 - ramp(f, a + dur + 12, a + dur + 20);
  return (
    <>
      <svg width={980} height={610} style={{ position: "absolute", inset: 0 }}><rect x={26} y={100} width={928} height={480} rx={18} fill="none" stroke={L.red} strokeWidth={5} strokeDasharray="22 16" strokeDashoffset={-f} opacity={ramp(f, a, a + 6)} /></svg>
      <div style={{ position: "absolute", left: 26, width: 928, top: y - 74, height: 148, opacity: o, background: "linear-gradient(180deg, transparent, rgba(49,133,255,.22) 50%, transparent)" }} />
      <div style={{ position: "absolute", left: 26, width: 928, top: y - 4, height: 8, borderRadius: 5, opacity: o, background: L.cyan, boxShadow: "0 0 24px 5px rgba(49,133,255,.75)" }} />
    </>
  );
};

export const Site: React.FC = () => {
  const f = useCurrentFrame();
  const s = scenes(), a = s.site;
  const off = wordAt("Official", a), web = wordAt("Website", a), her = wordAt("हेरौँ", a), inc = wordAt("Incubated", a), stm = wordAt("Startups", a), st = wordAt("Startup", stm), nam = wordAt("नाम", st), c1 = wordAt("छैन", st);
  const suc = wordAt("Success", a), sto = wordAt("Stories", a), sty = wordAt("Story", sto), c2 = endOf("Stories मा Story छैन");
  const chars = Math.round(interpolate(f, [off, web + 5], [0, URL_.length], clamp)), typed = URL_.slice(0, chars);
  const p = ramp(f, a - 5, a + 9, ease.snap), load = ramp(f, web + 7, web + 12), pg = ramp(f, suc - 3, suc + 9, ease.inOut);
  const caret = f < web + 8 && Math.floor(f / 5) % 2 === 0 ? "|" : "";
  const page = f >= suc + 9 ? "success-stories" : f >= inc - 4 ? "incubated-startups" : "";
  const Z: R = [22, 524, 900, 560], ALL: R = [0, 0, 2000, 1244];
  return (
    <Stage tone="grey" cy={34} grid>
      <Kinetic size={84} style={{ top: 252 }} words={[{ t: "Official", at: off }, { t: "Website", at: web }, { t: "हेरौँ त।", at: her, c: L.yellow }]} />
      <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 300}px)` }}>
        <Browser url={`${typed}${caret}${page && `/pages/${page}-…`}`} w={980} h={610} style={{ left: 50, top: 372 }}>
          <div style={{ position: "absolute", inset: 0, opacity: load, transform: `translateX(${-980 * pg}px)` }}>
            <Doc src="startup/cap/tubic-incub-desk.jpg" srcW={2000} srcH={2200} w={980} h={610} keys={[{ at: 0, r: ALL }, { at: inc - 2, r: Z, dur: 16 }]} marks={[{ at: inc + 9, r: [58, 570, 292, 56], dur: 10 }]} />
            <Scan at={stm + 4} dur={st - stm + 6} f={f} />
          </div>
          {pg > 0 && (
            <div style={{ position: "absolute", inset: 0, transform: `translateX(${980 * (1 - pg)}px)` }}>
              <Doc src="startup/cap/tubic-succ-desk.jpg" srcW={2000} srcH={2200} w={980} h={610} keys={[{ at: 0, r: ALL }, { at: suc + 5, r: Z, dur: 12 }]} marks={[{ at: sto + 3, r: [58, 570, 252, 56], dur: 8 }]} />
              <Scan at={sto + 6} dur={sty - sto + 4} f={f} />
            </div>
          )}
        </Browser>
      </div>
      <Ask y={1080} at={inc} q={st} end={c1} en="INCUBATED STARTUPS" ne={<><span style={{ fontFamily: F.en, fontSize: 88 }}>Startup</span> को <span style={{ opacity: f >= nam ? 1 : 0.35 }}>नाम <span style={{ color: L.yellow }}>खै?</span></span></>} f={f} />
      <Ask y={1310} at={suc} q={sty - 4} end={c2} en="SUCCESS STORIES" ne={<><span style={{ fontFamily: F.en, fontSize: 88 }}>Story</span> <span style={{ color: L.yellow }}>खै?</span></>} f={f} />
      <Src at={a + 8} style={{ position: "absolute", left: 60, top: 1530, fontSize: 28 }}>हेरिएको मिति: २७ डिसेम्बर २०२६</Src>
    </Stage>
  );
};

// ---------- 08c ----------
const Person: React.FC<{ x: number; y: number; on: number }> = ({ x, y, on }) => (
  <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * on})`} opacity={0.2 + 0.8 * on}>
    <circle cy={-22} r={12} fill={on > 0.5 ? L.green : "#8f9bb8"} /><path d="M -21 24 C -21 -4 21 -4 21 24 Z" fill={on > 0.5 ? L.green : "#8f9bb8"} />
  </g>
);
const Shop: React.FC<{ x: number; y: number; f: number; i: number; lit: number }> = ({ x, y, f, i, lit }) => (
  <g transform={`translate(${x} ${y})`} opacity={0.75 + 0.25 * Math.sin(f / 6 + i)}>
    <path d="M -24 -8 L -19 -26 H 19 L 24 -8 M -20 -8 V 24 H 20 V -8" fill="none" stroke={lit ? L.yellow : "#8f9bb8"} strokeWidth={3.4} strokeDasharray="7 5" strokeLinejoin="round" />
    <text textAnchor="middle" y={18} fontFamily="Manrope" fontWeight={800} fontSize={28} fill={lit ? L.yellow : "#aab5cd"}>?</text>
  </g>
);

export const Versus: React.FC = () => {
  const f = useCurrentFrame();
  const s = scenes(), a = s.versus;
  const kat = wordAt("कतिले", a), tha = wordAt("थाहा", a), bhy = wordAt("भयो", a), bu = wordAt("Business", a), sur = wordAt("सुरु", a), khai = wordAt("खै", a);
  const pT = ramp(f, a - 5, a + 9, ease.snap), pB = ramp(f, bu - 5, bu + 8, ease.snap);
  const n = Math.round(interpolate(f, [kat, tha], [0, 30], clamp));
  const crop: R = [150, 1140, 784, 72];
  const mid = 310 * (1 - ramp(f, bu - 14, bu - 2, ease.inOut)); // alone it sits mid-frame, then makes room
  const sweep = interpolate(f, [bu + 10, khai + 4], [0, 1], clamp);
  return (
    <Stage tone="blue" cy={24} grid>
      <div style={{ position: "absolute", left: 50, top: 256, width: 980, height: 636, borderRadius: 42, background: "linear-gradient(180deg,#0f3a3a,#0a2036)", border: `3px solid ${L.green}`, boxShadow: "0 40px 100px -36px #000", opacity: Math.min(1, pT * 1.5) * (1 - 0.3 * ramp(f, bu, bu + 10)), transform: `translate(${(1 - pT) * -700}px, ${mid}px)` }}>
        <div style={{ position: "absolute", left: 40, top: 22, display: "flex", alignItems: "center", gap: 18 }}><span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 84, letterSpacing: -2, color: "#fff" }}>TRAINING</span>{f >= bhy && <Tick at={bhy} f={f} s={72} />}</div>
        <div style={{ position: "absolute", left: 40, right: 40, top: 138, display: "flex", alignItems: "baseline", gap: 18, opacity: ramp(f, kat, kat + 6), whiteSpace: "nowrap" }}>
          <span style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 60, color: L.text }}>करिब</span>
          <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 150, lineHeight: 1, color: L.green, fontVariantNumeric: "tabular-nums" }}>{String(n).replace(/\d/g, (d) => "०१२३४५६७८९"[+d])}</span>
          <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 76, color: "#fff" }}>सहभागी</span>
        </div>
        <svg width={900} height={150} style={{ position: "absolute", left: 40, top: 308 }}>{Array.from({ length: 30 }).map((_, i) => <Person key={i} x={30 + (i % 15) * 60} y={38 + Math.floor(i / 15) * 70} on={i < n ? 1 : 0} />)}</svg>
        <Crop src="startup/cap/tubic-boot.jpg" srcW={1062} crop={crop} w={896} style={{ position: "absolute", left: 40, top: 482, borderRadius: 14 }}><Mark at={kat + 6} dur={16} k={896 / crop[2]} x={312} y={1146} w={504} h={68} crop={crop} /></Crop>
        <Src at={kat + 4} style={{ position: "absolute", left: 42, top: 584, fontSize: 28 }}>मे २०२६ Bootcamp, TUBIC</Src>
      </div>
      {f >= bu - 5 && (
        <div style={{ position: "absolute", left: 50, top: 920, width: 980, height: 612, borderRadius: 42, background: "linear-gradient(180deg,#1c2338,#0d1426)", opacity: Math.min(1, pB * 1.5), transform: `translateX(${(1 - pB) * 700}px)`, boxShadow: "0 40px 100px -36px #000" }}>
          <svg width={980} height={612} style={{ position: "absolute", inset: 0 }}><rect x={3} y={3} width={974} height={606} rx={40} fill="none" stroke={L.yellow} strokeWidth={5} strokeDasharray="26 18" strokeDashoffset={-f * 1.2} /></svg>
          <div style={{ position: "absolute", left: 40, top: 22, display: "flex", alignItems: "baseline", gap: 24, whiteSpace: "nowrap" }}><span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 84, letterSpacing: -2, color: "#fff" }}>BUSINESS</span><span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 70, color: L.yellow, opacity: ramp(f, sur, sur + 5) }}>सुरु गर्ने</span></div>
          <svg width={900} height={170} style={{ position: "absolute", left: 40, top: 160 }}>{Array.from({ length: 30 }).map((_, i) => <Shop key={i} i={i} f={f} x={30 + (i % 15) * 60} y={40 + Math.floor(i / 15) * 76} lit={Math.abs((i % 15) / 14 - sweep) < 0.09 && sweep < 1 ? 1 : 0} />)}</svg>
          <div style={{ position: "absolute", left: 20, right: 20, top: 356, display: "flex", justifyContent: "center" }}><Pop text="सार्वजनिक विवरण खै?" at={khai - 4} size={102} color={L.yellow} style={{ whiteSpace: "nowrap" }} /></div>
          <Note at={khai} style={{ left: 40, top: 530, fontSize: 28 }}>हेरिएका पृष्ठमा देखिएन · २७ डिसेम्बर २०२६</Note>
        </div>
      )}
    </Stage>
  );
};
