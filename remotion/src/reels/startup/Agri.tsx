import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { Crop, Doc, L, Mark, MediaAt, Note, Pop, Src } from "./kit";
import { Browser, Kinetic } from "./Props";
import { WORDS, scenes, toFrame } from "./timing";

// 05 "ल, Agriculture मै केही गरौँ न त।": real Nepali fields. 05b the coverage of the मल/बिउ shortage, the checklist, the battery.

const norm = (s: string) => s.replace(/[।?!,.…“”"]/g, "").trim();
// First frame of a spoken word at or after `from` (absolute frames).
export const wordAt = (w: string, from: number): number => {
  const r = WORDS.find((x) => norm(x.w) === w && toFrame(x.s) >= from);
  if (!r) throw new Error(`Word not in narration after ${from}: ${w}`);
  return toFrame(r.s);
};

// A small seedling that grows on cue. Origin = where the stem leaves the ground.
const Sprout: React.FC<{ at: number; k?: number; f: number }> = ({ at: a, k = 1, f }) => {
  const s = ramp(f, a, a + 16), l = ramp(f, a + 7, a + 24, ease.snap), sway = Math.sin(f / 13) * 3;
  return (
    <g transform={`scale(${k}) rotate(${sway * 0.5})`}>
      <path d="M 0 0 C -4 -30 6 -56 0 -92" fill="none" stroke="#2fae6c" strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - s} />
      <g transform={`translate(0 -86) scale(${l})`}>
        <path d="M 0 4 C -14 -34 -58 -44 -86 -30 C -72 0 -34 16 0 4 Z" fill="#37c47d" />
        <path d="M 0 4 C 10 -44 52 -66 88 -56 C 82 -18 40 14 0 4 Z" fill="#2FE0A0" />
        <path d="M 0 4 C -26 -12 -52 -22 -74 -26 M 0 4 C 26 -18 52 -38 78 -48" fill="none" stroke="#14784a" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
      </g>
    </g>
  );
};

export const Agri: React.FC = () => {
  const f = useCurrentFrame();
  const s = scenes(), a = s.agri, b = s.farm;
  const agr = wordAt("Agriculture", a), mai = wordAt("मै", agr), kehi = wordAt("केही", agr), garau = wordAt("गरौँ", agr);
  const nep = wordAt("नेपाल", agr), kri = wordAt("कृषिप्रधान", agr), des = wordAt("देश", kri);
  const c1 = garau - 1, c2 = nep + 6;
  return (
    <AbsoluteFill style={{ background: L.navy }}>
      <MediaAt a={a - 8} b={c1 + 8} src="startup/nepal-hill-terraces-road-vertical.mp4" from={0.6} zoom={[1.03, 1.12]} grade="warm" />
      <MediaAt a={c1} b={c2 + 8} fadeIn={7} src="startup/nepal-village-ploughed-fields-vertical.mp4" from={1} zoom={[1.12, 1.03]} grade="warm" />
      <MediaAt a={c2} b={b + 10} fadeIn={7} src="startup/stills/farmer-harvest-bagmati.jpg" zoom={[1.2, 1.28]} panY={[172, 150]} pos="54% 60%" grade="warm" />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,11,24,.62) 0%, rgba(5,11,24,.34) 20%, rgba(5,11,24,.3) 45%, rgba(5,11,24,0) 62%, rgba(5,11,24,.72) 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 1 - ramp(f, nep - 6, nep + 2) }}>
        <g transform="translate(540 446)">{f >= agr && <Sprout at={agr + 3} k={1.45} f={f} />}</g>
      </svg>
      <Kinetic size={150} out={nep - 5} style={{ top: 450 }} words={[{ t: "AGRICULTURE", at: agr, c: "#fff", s: 142 }]} />
      <Kinetic size={122} out={nep - 5} style={{ top: 612 }} words={[{ t: "मै", at: mai }, { t: "केही", at: kehi }, { t: "गरौँ?", at: garau, c: L.yellow }]} />
      <Kinetic size={92} style={{ top: 246 }} words={[{ t: "नेपाल", at: nep }]} />
      <Kinetic size={164} style={{ top: 344 }} words={[{ t: "कृषिप्रधान", at: kri, c: L.yellow }]} />
      <Kinetic size={164} style={{ top: 520 }} words={[{ t: "देश", at: des }]} />
      <Note at={a} style={{ left: 48, top: 128, fontSize: 28 }}>नेपालका खेत · Pexels</Note>
    </AbsoluteFill>
  );
};

// ---------- 05b ----------
// A field at dusk, furrows ready and nothing sown: the ground under the coverage and the checklist.
const Field: React.FC<{ f: number }> = ({ f }) => {
  const hz = 1230;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="fa-sky" x1={0} y1={0} x2={0} y2={1}><stop offset="0" stopColor="#081530" /><stop offset="0.62" stopColor="#173358" /><stop offset="1" stopColor="#8a5b3a" /></linearGradient>
        <linearGradient id="fa-soil" x1={0} y1={0} x2={0} y2={1}><stop offset="0" stopColor="#5a3b27" /><stop offset="0.35" stopColor="#35231a" /><stop offset="1" stopColor="#0c0a10" /></linearGradient>
      </defs>
      <rect width={1080} height={hz + 4} fill="url(#fa-sky)" />
      <path d={`M 0 ${hz - 250} L 130 ${hz - 330} L 250 ${hz - 262} L 420 ${hz - 400} L 560 ${hz - 290} L 720 ${hz - 372} L 900 ${hz - 268} L 1080 ${hz - 350} V ${hz} H 0 Z`} fill="#24436a" opacity={0.75} />
      <path d={`M 0 ${hz - 120} C 180 ${hz - 220} 330 ${hz - 130} 520 ${hz - 170} C 720 ${hz - 214} 880 ${hz - 110} 1080 ${hz - 176} V ${hz} H 0 Z`} fill="#17304a" />
      <path d={`M 0 ${hz - 34} C 260 ${hz - 84} 640 ${hz - 10} 1080 ${hz - 66} V ${hz + 6} H 0 Z`} fill="#16352f" />
      <rect y={hz} width={1080} height={1920 - hz} fill="url(#fa-soil)" />
      {Array.from({ length: 17 }).map((_, i) => { const x0 = 540 + (i - 8) * 74, x1 = 540 + (i - 8) * 290; return <path key={i} d={`M ${x0} ${hz} L ${x1 - 44} 1920 L ${x1 + 44} 1920 Z`} fill="#1b1210" opacity={0.6} />; })}
      {Array.from({ length: 17 }).map((_, i) => { const x0 = 540 + (i - 8) * 74, x1 = 540 + (i - 8) * 290; return <path key={i} d={`M ${x0} ${hz} L ${x1 + 44} 1920`} stroke="#a4714a" strokeWidth={2.5} opacity={0.3} />; })}
      <ellipse cx={540 + Math.sin(f / 60) * 40} cy={hz} rx={760} ry={70} fill="#e9a765" opacity={0.12} />
    </svg>
  );
};

// Icons of the three inputs (our own drawings).
const Sack: React.FC = () => (
  <g>
    <path d="M -46 -48 C -30 -62 30 -62 46 -48 C 40 -36 60 -6 58 30 C 56 58 36 64 0 64 C -36 64 -56 58 -58 30 C -60 -6 -40 -36 -46 -48 Z" fill="#e8dcc0" stroke="#8d7a54" strokeWidth={4} />
    <path d="M -42 -40 C -18 -30 18 -30 42 -40" fill="none" stroke="#8d7a54" strokeWidth={5} strokeLinecap="round" />
    <path d="M -30 -2 H 30 V 40 H -30 Z" fill="#2f8f5b" /><path d="M 0 32 V 10 M 0 20 C -10 18 -16 10 -16 6 C -6 6 0 12 0 20 C 0 10 8 4 18 4 C 16 14 8 20 0 20" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);
const Seeds: React.FC = () => (
  <g>
    <path d="M -58 6 C -56 54 -30 64 0 64 C 30 64 56 54 58 6 Z" fill="#b9773e" stroke="#6d4120" strokeWidth={4} />
    <ellipse cx={0} cy={4} rx={58} ry={19} fill="#7a4a26" stroke="#6d4120" strokeWidth={4} />
    {[[-34, 0], [-14, -6], [8, -4], [30, 0], [-22, 8], [0, 8], [20, 9], [-4, -16], [16, -16], [-24, -12]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={10} ry={6.5} transform={`rotate(${i * 37} ${x} ${y})`} fill={i % 2 ? "#f3c766" : "#e0a944"} stroke="#8d6118" strokeWidth={1.6} />)}
    <path d="M 0 -26 V -44 M 0 -38 C -14 -40 -20 -50 -20 -56 C -8 -56 0 -48 0 -38 C 0 -50 10 -58 22 -58 C 20 -46 12 -38 0 -38" stroke="#2FB574" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);
const Bottle: React.FC = () => (
  <g>
    <path d="M -34 -14 C -34 -28 -16 -28 -14 -40 H 14 C 16 -28 34 -28 34 -14 V 56 C 34 62 30 64 24 64 H -24 C -30 64 -34 62 -34 56 Z" fill="#dfe8f5" stroke="#5a6c8c" strokeWidth={4} />
    <rect x={-17} y={-58} width={34} height={18} rx={4} fill="#5a6c8c" />
    <rect x={-34} y={0} width={68} height={40} fill="#3185FF" /><path d="M -18 28 C -18 14 0 6 0 6 C 0 6 18 14 18 28" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

const Row: React.FC<{ y: number; name: string; icon: React.ReactNode; inAt: number; at: number; lens: number; f: number }> = ({ y, name, icon, inAt, at: a, lens, f }) => {
  const p = ramp(f, inAt, inAt + 12, ease.snap), t = ramp(f, a, a + 7, ease.snap), hit = ramp(f, lens, lens + 6);
  const shake = f >= lens && f < lens + 12 ? Math.sin((f - lens) * 1.9) * 7 * (1 - (f - lens) / 12) : 0;
  return (
    <div style={{ position: "absolute", left: 34, right: 34, top: y, height: 232, borderRadius: 30, background: "#fffdf8", boxShadow: "0 16px 40px -18px rgba(0,0,0,.6)", opacity: p, transform: `translateX(${(1 - p) * 140}px)` }}>
      <svg width={170} height={232} viewBox="-85 -116 170 232" style={{ position: "absolute", left: 26, top: 0, filter: t ? "none" : "grayscale(1) opacity(.35)" }}><g transform={`scale(${1.08 + 0.18 * t * (1 - ramp(f, a + 6, a + 14))})`}>{icon}</g></svg>
      <div style={{ position: "absolute", left: 222, top: 40, fontFamily: F.dev, fontWeight: 800, fontSize: 122, lineHeight: 1.2, color: L.ink, opacity: Math.min(1, t * 1.6), transform: `translateY(${(1 - t) * 26}px)` }}>{name}</div>
      <svg width={176} height={176} viewBox="-88 -88 176 176" style={{ position: "absolute", right: 34, top: 28, transform: `translateX(${shake}px)`, overflow: "visible" }}>
        <rect x={-68} y={-68} width={136} height={136} rx={26} fill={hit ? "rgba(240,38,58,.08)" : "#f1f3f8"} stroke={hit ? L.red : "#9aa6bf"} strokeWidth={9} strokeDasharray={hit ? undefined : "22 14"} strokeDashoffset={-f * 0.8} />
      </svg>
    </div>
  );
};

const battery = (f: number, k: number[]) => interpolate(f, k, [100, 100, 78, 52, 27, 9, 4], clamp);

export const Farm: React.FC = () => {
  const f = useCurrentFrame();
  const s = scenes(), a = s.farm;
  const gar = wordAt("गरिरहेकै", a), kis = wordAt("किसानले", a), cha = wordAt("चाहिएको", a), bel = wordAt("बेला", a), mal = wordAt("मल", a), biu = wordAt("बिउ", a), pau = wordAt("पाउँदैनन्", a);
  const ab = wordAt("अब", pau), kh2 = wordAt("खेती", ab), sur = wordAt("सुरु", ab), aga = wordAt("गर्नुअगाडि", ab), nai = wordAt("नै", aga), m2 = wordAt("मल", ab), b2 = wordAt("बिउ", ab), v2 = wordAt("विषादी", ab), kho = wordAt("खोज्दै", ab), hid = wordAt("हिँड्नुपरेपछि", ab);
  const bha = wordAt("भएको", ab), mot = wordAt("Motivation", ab), pan = wordAt("पनि", mot), tya = wordAt("त्यहीँ", mot), sak = wordAt("सकिँदैन", mot), ra = wordAt("र", sak);
  const np = biu - 7, out = ab + 4;
  // card A: गोरखापत्र, then it steps back when नेपाल प्रेस comes in front
  const pA = ramp(f, a - 6, a + 10, ease.snap), back = ramp(f, np, np + 12, ease.inOut), away = ramp(f, out, out + 11, ease.in);
  const pB = ramp(f, np, np + 12, ease.snap);
  const lift = ramp(f, bha - 5, bha + 9, ease.inOut); // the checklist moves up for the battery
  const pct = battery(f, [bha, mot, pan, tya, sak, ra, ra + 6]);
  const col = pct > 55 ? "#2FE0A0" : pct > 22 ? L.yellow : L.red;
  const low = pct < 22, blink = low ? 0.55 + 0.45 * Math.sin(f * 0.75) : 1;
  const bp = ramp(f, bha - 2, bha + 9, ease.snap), drop = [pan, tya, sak, ra].reduce((n, t) => n + (f >= t && f < t + 6 ? Math.sin((f - t) * 2) * 6 * (1 - (f - t) / 6) : 0), 0);
  return (
    <AbsoluteFill style={{ background: L.night, overflow: "hidden" }}>
      <Field f={f} />
      <AbsoluteFill style={{ background: "radial-gradient(900px 900px at 50% 42%, rgba(5,11,24,.1), rgba(5,11,24,.62))" }} />
      {f < out + 12 && (
        <AbsoluteFill style={{ opacity: 1 - away, transform: `translateY(${away * -260}px)` }}>
          <Kinetic size={82} style={{ top: 256 }} words={[{ t: "चाहिएको", at: cha }, { t: "बेला…", at: bel, c: L.yellow }, { t: "पाउँदैनन्", at: pau, c: "#ff6a76" }]} />
          <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, pA * 1.5), filter: back ? `brightness(${1 - 0.5 * back})` : undefined, transform: `translate(${-30 * back}px, ${(1 - pA) * 420 - 26 * back}px) rotate(${-1.2 - 2.2 * back}deg) scale(${1 - 0.07 * back})`, transformOrigin: "540px 800px" }}>
            <Browser url="gorkhapatraonline.com" w={900} h={780} style={{ left: 90, top: 408 }}>
              <Doc src="startup/cap/gkmal.jpg" srcW={1075} srcH={7500} w={900} h={780}
                keys={[{ at: 0, r: [0, 96, 1075, 932] }, { at: kis - 1, r: [0, 1412, 1075, 932], dur: 17 }]}
                marks={[{ at: gar, r: [842, 412, 138, 128], dur: 7 }, { at: gar + 6, r: [474, 522, 126, 124], dur: 7 }, { at: bel - 2, r: [33, 1856, 414, 92], dur: 10 }, { at: mal - 4, r: [645, 1848, 394, 94], dur: 8 }, { at: mal + 3, r: [36, 1956, 128, 94], dur: 5 }]} />
            </Browser>
            <Src at={a + 8} style={{ position: "absolute", left: 104, top: 1266, fontSize: 28 }}>गोरखापत्र · १७ साउन २०८३</Src>
          </div>
          {f >= np && (
            <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - pB) * 1050}px) rotate(${0.9 + (1 - pB) * 5}deg)`, transformOrigin: "540px 900px" }}>
              <Browser url="nepalpress.com" w={920} h={950} style={{ left: 88, top: 486 }}>
                <div style={{ position: "absolute", inset: 0, background: "#fff", padding: "16px 26px" }}>
                  <Crop src="startup/cap/np.jpg" srcW={1075} crop={[52, 578, 976, 222]} w={868} />
                  <Crop src="startup/cap/np.jpg" srcW={1075} crop={[52, 912, 976, 100]} w={868} style={{ marginTop: 2 }} />
                  <Crop src="startup/cap/np.jpg" srcW={1075} crop={[63, 1372, 950, 480]} w={868} style={{ marginTop: 10, borderRadius: 14 }} />
                  <Crop src="startup/cap/np.jpg" srcW={1075} crop={[52, 2082, 976, 184]} w={868} style={{ marginTop: 14 }}>
                    <Mark at={biu} dur={10} k={868 / 976} x={409} y={2090} w={200} h={84} crop={[52, 2082, 976, 184]} />
                    <Mark at={pau - 6} dur={12} k={868 / 976} x={624} y={2090} w={390} h={84} crop={[52, 2082, 976, 184]} />
                  </Crop>
                </div>
              </Browser>
              <Src at={np + 8} style={{ position: "absolute", left: 104, top: 1514, fontSize: 28 }}>नेपाल प्रेस · १० पुस २०८३</Src>
            </div>
          )}
        </AbsoluteFill>
      )}
      {f >= out + 2 && (
        <>
          <Kinetic size={84} out={bha - 8} style={{ top: 256 }} words={[{ t: "खेती", at: Math.max(kh2, out + 3) }, { t: "सुरु", at: sur }, { t: "गर्नुअगाडि", at: aga, c: L.yellow }, { t: "नै…", at: nai }]} />
          <div style={{ position: "absolute", left: 90, top: 400, width: 900, height: 860, transformOrigin: "50% 0%", transform: `translateY(${-150 * lift}px) scale(${1 - 0.36 * lift})` }}>
            <Row y={0} name="मल" icon={<Sack />} inAt={out + 6} at={m2} lens={kho} f={f} />
            <Row y={258} name="बिउ" icon={<Seeds />} inAt={out + 11} at={b2} lens={hid} f={f} />
            <Row y={516} name="विषादी" icon={<Bottle />} inAt={out + 16} at={v2} lens={hid + 11} f={f} />
          </div>
          {/* the search: a lens that goes box to box and finds each one empty */}
          {f >= kho - 8 && f < bha + 2 && (() => {
            const y = interpolate(f, [kho - 8, kho, hid - 3, hid + 2, hid + 8, hid + 12], [1240, 516, 516, 774, 774, 1032], { ...clamp, easing: ease.inOut }), o = Math.min(ramp(f, kho - 8, kho - 2), 1 - ramp(f, bha - 6, bha + 1));
            return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: o }}><g transform={`translate(858 ${y})`}><circle r={108} fill="rgba(169,205,255,.16)" stroke="#dbe8ff" strokeWidth={14} /><path d="M 80 80 L 150 150" stroke="#dbe8ff" strokeWidth={26} strokeLinecap="round" /><path d="M -66 -52 C -50 -76 -24 -88 0 -88" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} /></g></svg>;
          })()}
          {f >= bha - 2 && (
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, opacity: Math.min(1, bp * 1.6), transform: `translate(${drop}px, ${(1 - bp) * 160}px)` }}>
              <div style={{ position: "absolute", left: 40, right: 40, top: 850, display: "flex", justifyContent: "center" }}><Pop text="MOTIVATION" at={mot} size={124} color="#fff" /></div>
              <div style={{ position: "absolute", left: 130, top: 1030, width: 780, height: 340, borderRadius: 54, border: `14px solid ${low ? L.red : "#eaf1ff"}`, background: "rgba(5,11,24,.78)", boxShadow: `0 30px 90px -20px rgba(0,0,0,.8), 0 0 ${low ? 60 * blink : 40}px ${low ? "rgba(240,38,58,.55)" : "rgba(47,224,160,.18)"}` }}>
                <div style={{ position: "absolute", left: 20, top: 20, bottom: 20, width: Math.max(16, (712 * pct) / 100), borderRadius: 28, background: `linear-gradient(180deg, #ffffff66, transparent 34%), ${col}`, opacity: blink, boxShadow: `0 0 34px ${col}88` }} />
                {Array.from({ length: 9 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 20 + 71.2 * (i + 1) - 3, top: 20, bottom: 20, width: 6, background: "rgba(5,11,24,.4)" }} />)}
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.en, fontWeight: 800, fontSize: 176, letterSpacing: -5, color: "#fff", textShadow: "0 6px 22px rgba(0,0,0,.65), 0 0 3px rgba(0,0,0,.7)" }}>{Math.round(pct)}%</div>
              </div>
              <div style={{ position: "absolute", left: 914, top: 1130, width: 34, height: 140, borderRadius: "0 20px 20px 0", background: low ? L.red : "#eaf1ff" }} />
              <Note at={bha + 6} style={{ left: 130, top: 1408, fontSize: 28 }}>प्रतीकात्मक</Note>
            </div>
          )}
        </>
      )}
    </AbsoluteFill>
  );
};
