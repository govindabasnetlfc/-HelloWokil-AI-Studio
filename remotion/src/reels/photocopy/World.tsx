import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Big as Big0, Browser, Doc, F, L, Tag as Tag0, Tick, boing, ease, isEn, ramp, rand, type Fx, type Rect, type TypeStyle } from "./kit";
import { FACE, Person, PhoneInHand, mixFace, mixPose, ps, track, walk, type Look } from "./Person";
import { Monitor } from "./Sets";
import type { How } from "./shot";
import { S, atFrom } from "./timing";

// Scene 07: three countries, three different ideas (one register, consent, share). All diagrams are ours and say so;
// the pages in the browser windows are the real ones.
export type CutB = { a: number; how: How; at?: [number, number]; type?: TypeStyle; punch?: number[]; half?: number; el: React.ReactNode };

// finite end frames for the kit's titles and labels
export const Big: typeof Big0 = (p) => <Big0 out={99999} {...p} />;
export const Tag: typeof Tag0 = (p) => <Tag0 b={99999} {...p} />;

// ---------- real pages (captures and word boxes: public/footage/photocopy/cap) ----------
type Cap = { src: string; sw: number; sh: number; url: string };
const CAP = {
  ee: { src: "photocopy/cap/ee-once.jpg", sw: 1290, sh: 2796, url: "e-estonia.com/service/e-governance/" },
  sg: { src: "photocopy/cap/sg-myinfo-consent.jpg", sw: 1290, sh: 2796, url: "developer.tech.gov.sg/products/categories/digital-identity/myinfo" },
  in: { src: "photocopy/cap/in-passport-digilocker-guide.png", sw: 1700, sh: 2200, url: "passportindia.gov.in/AppOnlineProject/pdf/FetchDocumentsFromDigiLocker.pdf" },
} satisfies Record<string, Cap>;
const Page: React.FC<{ c: Cap; w: number; h: number; keys: { at: number; r: Rect; dur?: number }[]; marks: { at: number; r: Rect; dur?: number }[]; dim?: number; style?: React.CSSProperties }> = ({ c, w, h, keys, marks, dim = 99999, style }) => (
  <Browser url={c.url} w={w} style={{ position: "absolute", ...style }}><Doc src={c.src} sw={c.sw} sh={c.sh} w={w} h={h} keys={keys} marks={marks} dimAt={dim} dimAmt={0.24} /></Browser>
);

// ---------- small parts ----------
export const Flag: React.FC<{ c: "ee" | "sg" | "in"; w?: number; style?: React.CSSProperties }> = ({ c, w = 120, style }) => (
  <svg width={w} height={(w * 2) / 3} viewBox="0 0 120 80" style={{ borderRadius: w * 0.06, boxShadow: "0 8px 22px -8px rgba(0,0,0,.6), 0 0 0 1.5px rgba(255,255,255,.35)", display: "block", ...style }}>
    {c === "ee" && <><rect width={120} height={27} fill="#0072CE" /><rect y={26.6} width={120} height={27} fill="#000" /><rect y={53.3} width={120} height={27} fill="#fff" /></>}
    {c === "sg" && <><rect width={120} height={40} fill="#EE2536" /><rect y={40} width={120} height={40} fill="#fff" /><path d="M 32 5 A 15 15 0 1 0 32 35 A 17 17 0 0 1 32 5 Z" fill="#fff" />{Array.from({ length: 5 }).map((_, i) => { const t = -Math.PI / 2 + (i * Math.PI * 2) / 5; return <path key={i} transform={`translate(${40 + Math.cos(t) * 8.4} ${20.6 + Math.sin(t) * 8.4}) scale(.38)`} d="M 0 -8 L 1.9 -2.6 L 7.6 -2.5 L 3 1 L 4.7 6.5 L 0 3.2 L -4.7 6.5 L -3 1 L -7.6 -2.5 L -1.9 -2.6 Z" fill="#fff" />; })}</>}
    {c === "in" && <><rect width={120} height={27} fill="#FF9933" /><rect y={26.6} width={120} height={27} fill="#fff" /><rect y={53.3} width={120} height={27} fill="#138808" /><g transform="translate(60 40)" stroke="#000088" fill="none"><circle r={11} strokeWidth={1.7} />{Array.from({ length: 12 }).map((_, i) => <path key={i} d="M 0 -10.6 V 10.6" strokeWidth={0.7} transform={`rotate(${i * 15})`} />)}<circle r={2} fill="#000088" /></g></>}
  </svg>
);
export const Lock: React.FC<{ x: number; y: number; shut: number; s?: number }> = ({ x, y, shut, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * (1 + 0.25 * Math.sin(Math.PI * Math.min(1, shut)))})`}><circle r={34} fill="#0d1f42" stroke={shut > 0.5 ? L.greenHi : "#6d86b8"} strokeWidth={4} /><path d={`M -9 -4 V -12 A 9 9 0 0 1 9 -12 V ${-4 - 7 * (1 - Math.min(1, shut))}`} fill="none" stroke={shut > 0.5 ? L.greenHi : "#c9d3e6"} strokeWidth={5} strokeLinecap="round" /><rect x={-14} y={-4} width={28} height={21} rx={5} fill={shut > 0.5 ? L.greenHi : "#c9d3e6"} /></g>
);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
type XY = [number, number];
const bez = (a: XY, c: XY, b: XY, t: number): XY => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
// Country name + idea. The flag sits beside the name; everything stays left of the logo.
const Title: React.FC<{ c: "ee" | "sg" | "in"; name: string; idea: string; a: number; b: number; ink?: string; hot?: string }> = ({ c, name, idea, a, b, ink = "#fff", hot = L.yellow }) => {
  const f = useCurrentFrame(), p = boing(f, a, 13);
  return (
    <>
      <div style={{ position: "absolute", left: 60, top: 208, transform: `scale(${p})`, transformOrigin: "0 50%" }}><Flag c={c} w={138} /></div>
      <Big rows={[[[name, a, ink]]]} top={196} left={226} size={104} align="left" shadow={ink === "#fff"} />
      <Big rows={[[[idea, b, hot]]]} top={316} left={60} right={40} size={66} align="left" shadow={ink === "#fff"} />
    </>
  );
};

// ---------- 07a Estonia: one record, many services ----------
// Outline: Natural Earth 1:50m (public domain), 900 units wide.
const EST = "M 786 579 L 782 580 L 762 576 L 740 565 L 731 557 L 721 557 L 710 562 L 669 578 L 659 575 L 635 559 L 623 542 L 597 509 L 595 501 L 591 494 L 563 486 L 553 473 L 544 472 L 532 465 L 498 439 L 490 436 L 488 441 L 489 447 L 487 451 L 482 451 L 475 441 L 466 432 L 437 449 L 427 453 L 418 454 L 373 475 L 359 486 L 353 485 L 354 474 L 373 421 L 377 378 L 383 372 L 385 366 L 382 352 L 363 344 L 355 345 L 348 360 L 341 370 L 323 377 L 308 366 L 274 351 L 264 331 L 262 311 L 244 292 L 237 269 L 240 253 L 256 243 L 261 234 L 240 235 L 236 233 L 235 225 L 225 197 L 234 186 L 237 176 L 231 167 L 233 156 L 238 146 L 235 122 L 255 109 L 276 100 L 319 95 L 314 73 L 332 72 L 361 46 L 390 50 L 432 32 L 513 32 L 524 22 L 522 11 L 522 0 L 538 3 L 563 1 L 659 23 L 682 23 L 714 46 L 732 52 L 784 52 L 863 62 L 879 47 L 880 42 L 888 51 L 897 65 L 900 73 L 897 77 L 887 81 L 885 85 L 881 92 L 870 94 L 864 99 L 857 122 L 844 161 L 824 191 L 809 207 L 802 219 L 798 234 L 797 249 L 811 331 L 811 345 L 808 360 L 805 376 L 807 389 L 817 412 L 827 446 L 832 468 L 839 476 L 845 482 L 847 485 L 846 489 L 843 493 L 813 505 L 809 514 L 806 525 L 793 541 L 789 556 L 786 573 L 786 579 Z M 109 279 L 119 286 L 129 284 L 138 279 L 158 283 L 206 317 L 210 326 L 182 330 L 175 341 L 169 348 L 161 350 L 147 364 L 129 378 L 125 386 L 92 385 L 74 390 L 59 406 L 54 435 L 43 459 L 32 467 L 21 469 L 17 460 L 19 451 L 43 418 L 48 407 L 36 402 L 26 391 L 4 378 L 0 367 L 5 366 L 10 363 L 16 354 L 19 344 L 1 313 L 10 309 L 21 310 L 32 319 L 45 308 L 50 307 L 59 311 L 68 291 L 89 284 L 99 278 L 109 279 Z M 153 223 L 141 236 L 134 231 L 131 224 L 115 255 L 98 261 L 89 254 L 90 243 L 80 213 L 65 204 L 44 203 L 29 191 L 87 182 L 93 168 L 105 153 L 114 151 L 121 155 L 122 167 L 125 171 L 151 178 L 161 197 L 165 221 L 153 223 Z M 213 299 L 201 301 L 173 282 L 180 269 L 187 264 L 211 272 L 215 292 L 213 299 Z";
const EE: Look = { skin: "#eebd9a", skinSh: "#d09672", lip: "#b56352", hair: "side", hairC: "#7d5834", hairHi: "#ab8258", top: "coat", c1: "#3b6fb0", c1Sh: "#27507f", c2: "#f4f1ea", leg: "#39404f", legSh: "#282d39", shoe: "#5b4030" };
const DEPT: [number, string, string][] = [[452, "निकाय A", "M -10 -26 h 20 v 16 h 16 v 20 h -16 v 16 h -20 v -16 h -16 v -20 h 16 Z"], [690, "निकाय B", "M 0 -26 L 34 -10 L 0 6 L -34 -10 Z M -20 0 V 16 C -8 26 8 26 20 16 V 0 L 0 10 Z"], [928, "निकाय C", "M -32 6 L -24 -14 H 20 L 32 6 V 20 H 22 A 8 8 0 0 1 8 20 H -8 A 8 8 0 0 1 -22 20 H -32 Z"]];
export const eeCues = () => { const a = S.estonia, org = atFrom("सरकारी निकायहरूले", a), use = atFrom("प्रयोग", a), safe = atFrom("सुरक्षित", a); return { a, once: atFrom("एकपटक", a), org, toss: org + 2, land: org + 17, link: atFrom("आपसमा", a) - 4, safe, use, send: use - 17, end: S.singapore }; };
const Card: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}><rect x={-46} y={-30} width={92} height={60} rx={8} fill="#fffdf6" stroke="#0072CE" strokeWidth={4} /><circle cx={-24} cy={-8} r={9} fill="#7d5834" /><path d="M -40 18 C -38 2 -10 2 -8 18 Z" fill="#0072CE" /><path d="M 4 -14 H 36 M 4 0 H 34 M 4 14 H 26" stroke="#8fa3c6" strokeWidth={5} strokeLinecap="round" /></g>;
export const Estonia: React.FC = () => {
  const f = useCurrentFrame(), c = eeCues(), m = ramp(f, c.org - 6, c.org + 12, ease.inOut), draw = ramp(f, c.a - 6, c.a + 22, ease.inOut), fill = ramp(f, c.a + 8, c.a + 26);
  const k = lerp(1, 0.62, m), mx = lerp(90, 250, m), my = lerp(430, 440, m), hub: XY = [mx + 520 * k, my + 250 * k];
  const wk = ramp(f, c.org - 26, c.org - 6); const got = boing(f, c.land, 14), pageOut = ramp(f, c.org - 8, c.org + 6, ease.in), t = ramp(f, c.toss, c.land, ease.inOut);
  const pose = track(f, [[c.a, ps({ n: { x: 60, y: 96, b: -1, h: "grip", a: -120 }, nod: 6 })], [c.org - 10, ps({ n: { x: 20, y: 120, b: -1, h: "grip", a: -110 }, lean: -3 }), 9], [c.toss - 1, ps({ n: { x: 120, y: -70, b: -1, h: "open", a: -150 }, lean: 6, tilt: -8 }), 9], [c.land + 6, ps({ n: { x: 14, y: 214, b: -1, h: "rest" }, tilt: -10 }), 16]], mixPose);
  const face = track(f, [[c.a, FACE.calm], [c.land, FACE.smile, 10]], mixFace), from: XY = [306, 780], fly = bez(from, [390, 480], hub, t), ps0 = "#0072CE";
  return (
    <AbsoluteFill style={{ background: "radial-gradient(1100px 1000px at 50% 34%, #17437f 0%, #0b2350 52%, #060f24 100%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {Array.from({ length: 70 }).map((_, i) => <circle key={i} cx={rand(i * 3.3) * 1080} cy={rand(i * 5.9) * 1560} r={1.4 + rand(i) * 2.2} fill="#a9cdff" opacity={0.1 + 0.14 * (1 + Math.sin(f / 16 + i))} />)}
        <rect y={1500} width={1080} height={420} fill="#071630" /><path d="M 0 1500 H 1080" stroke="#2c5c9e" strokeWidth={3} />
        {/* secure paths, drawn on "आपसमा", under the map */}
        {DEPT.map(([x], i) => { const p = ramp(f, c.link + i * 4, c.link + 14 + i * 4, ease.inOut), d = `M ${hub[0]} ${hub[1] + 60} C ${hub[0]} ${960} ${x} ${900} ${x} 1130`; return <g key={i}><path d={d} fill="none" stroke="#2d63ae" strokeWidth={16} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} strokeLinecap="round" /><path d={d} fill="none" stroke={f >= c.safe ? L.greenHi : "#a9cdff"} strokeWidth={4} strokeDasharray="16 16" strokeDashoffset={-f * 3} opacity={p} /></g>; })}
        <g transform={`translate(${mx} ${my}) scale(${k})`}>
          <clipPath id="eeo"><path d={EST} /></clipPath>
          <g clipPath="url(#eeo)" opacity={fill}><rect width={900} height={200} fill={ps0} /><rect y={200} width={900} height={190} fill="#0b0d12" /><rect y={390} width={900} height={200} fill="#f4f7fc" /><path d={`M ${-300 + ((f - c.a) * 9) % 1500} 0 l 160 0 l -260 600 l -160 0 Z`} fill="#fff" opacity={0.16} /></g>
          <path d={EST} fill="none" stroke="#fff" strokeWidth={lerp(6, 8, m)} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
        </g>
        {/* the record lands in the register: a ring and a shield */}
        {got > 0 && <g transform={`translate(${hub[0]} ${hub[1]})`}><circle r={60 + 210 * ramp(f, c.land, c.land + 16)} fill="none" stroke={L.greenHi} strokeWidth={8} opacity={1 - ramp(f, c.land, c.land + 16)} /><g transform={`scale(${got})`}><path d="M 0 -92 L 76 -62 V 6 C 76 56 40 88 0 104 C -40 88 -76 56 -76 6 V -62 Z" fill={L.green} stroke="#fff" strokeWidth={7} strokeLinejoin="round" /><g transform="translate(0 -14)"><Card s={0.86} /></g><path d="M -16 48 L -3 61 L 22 34" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></g></g>}
        {/* the departments: dark until the record arrives */}
        {DEPT.map(([x, n, ic], i) => { const up = boing(f, c.org + 6 + i * 5, 15), on = boing(f, c.use + i * 4, 12), lit = on > 0; return up > 0 && (
          <g key={n} transform={`translate(${x} 1424) scale(${up})`}>
            <rect x={-104} y={-284} width={208} height={284} rx={12} fill={lit ? "#fffaf0" : "#b7c3d8"} /><path d="M -118 -280 L 0 -330 L 118 -280 Z" fill={lit ? "#0072CE" : "#6d7f9f"} /><path d={ic} transform="translate(0 -236) scale(.95)" fill={lit ? "#0072CE" : "#6d7f9f"} />
            <rect x={-84} y={-196} width={168} height={118} rx={9} fill="#0c1526" /><rect x={-77} y={-189} width={154} height={104} rx={5} fill={lit ? "#e9fff5" : "#26334d"} />
            {lit ? <g opacity={Math.min(1, on)}><circle cx={-48} cy={-150} r={13} fill="#7d5834" /><path d="M -70 -108 C -68 -134 -28 -134 -26 -108 Z" fill="#0072CE" />{[-158, -138, -118].map((y, j) => <path key={y} d={`M -10 ${y} H ${-10 + (62 - j * 12) * ramp(f, c.use + i * 4 + j * 3, c.use + i * 4 + j * 3 + 8)}`} stroke="#7f95bd" strokeWidth={9} strokeLinecap="round" />)}</g> : <path d={`M -34 -137 H 34`} stroke="#5d7199" strokeWidth={9} strokeDasharray="16 18" strokeLinecap="round" />}
            <rect x={-92} y={-64} width={184} height={50} rx={9} fill={lit ? "#0b2350" : "#5a6b8a"} /><text y={-28} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={35} fill="#fff">{n}</text>
          </g>); })}
        {DEPT.map(([x], i) => <Lock key={i} x={lerp(hub[0], x, 0.62)} y={952 + (i === 1 ? 34 : 0)} s={1.15 * boing(f, c.link + 9 + i * 4, 12)} shut={boing(f, c.safe + i * 4, 10)} />)}
        {/* the same record travels to each of them */}
        {DEPT.map(([x], i) => { const p = ramp(f, c.send + i * 4, c.use + i * 4, ease.inOut); if (p <= 0 || p >= 1) return null; const u = 1 - p, y0 = hub[1] + 60, X = u * u * u * hub[0] + 3 * u * u * p * hub[0] + 3 * u * p * p * x + p * p * p * x, Y = u * u * u * y0 + 3 * u * u * p * 960 + 3 * u * p * p * 900 + p * p * p * 1130; return <g key={i} transform={`translate(${X} ${Y})`} style={{ filter: "drop-shadow(0 0 14px rgba(72,230,169,.9))" }}><Card s={0.95} /></g>; })}
        {/* he hands it over once */}
        <Person id="ee" look={EE} f={f} x={-170 + 340 * wk} y={1500 - 378 * 1.06} s={1.06} pose={wk > 0 && wk < 1 ? walk((f - c.org) / 9, { n: { x: 34, y: 118, b: -1, h: "grip", a: -110 } }) : pose} face={face} propN={f < c.toss + 2 ? <g transform="translate(4 34) rotate(90)"><Card s={0.8} /></g> : undefined} />
        {f >= c.toss + 2 && t < 1 && <g transform={`translate(${fly[0]} ${fly[1]}) rotate(${-14 + t * 374})`}><Card s={lerp(0.85, 1.25, t)} /></g>}
      </svg>
      <Title c="ee" name="ESTONIA" idea="ONCE-ONLY PRINCIPLE" a={c.a + 2} b={c.a + 13} />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - ramp(f, c.a + 8, c.a + 22)) * 900 + pageOut * 1000}px)` }}><Page c={CAP.ee} w={980} h={250} keys={[{ at: 0, r: [36, 950, 1150, 270] }, { at: c.a + 12, r: [30, 980, 1160, 270], dur: 24 }]} marks={[{ at: c.once, r: [479, 990, 497, 60], dur: 10 }, { at: c.once + 14, r: [48, 1086, 604, 60], dur: 14 }]} style={{ left: 50, top: 1090 }} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1450, display: "flex", justifyContent: "center", gap: 18, fontFamily: F.dev, fontWeight: 800, fontSize: 41 }}>
        {[["एकपटक विवरण", c.land + 2, "#fff", L.ink], ["→ धेरै सेवामा प्रयोग", c.use, L.green, "#fff"]].map(([w, a, bg, fg]) => { const p = boing(f, a as number, 13); return p > 0 && <div key={w as string} style={{ transform: `scale(${p})`, background: bg as string, color: fg as string, padding: "7px 26px 12px", borderRadius: 24, whiteSpace: "nowrap", boxShadow: "0 14px 34px -14px rgba(0,0,0,.7)" }}>{w}</div>; })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 07b Singapore: consent, then the form fills itself ----------
const QR: React.FC<{ s: number; on?: string }> = ({ s, on = L.ink }) => { const n = 21, u = s / n, find = (x: number, y: number) => <g key={x + "-" + y} transform={`translate(${x * u} ${y * u})`}><rect width={7 * u} height={7 * u} fill={on} /><rect x={u} y={u} width={5 * u} height={5 * u} fill="#fff" /><rect x={2 * u} y={2 * u} width={3 * u} height={3 * u} fill={on} /></g>; const inF = (x: number, y: number) => (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12); return <svg width={s} height={s} style={{ display: "block" }}>{Array.from({ length: n * n }).map((_, i) => { const x = i % n, y = Math.floor(i / n); return !inF(x, y) && rand(i * 1.91 + 4) > 0.52 ? <rect key={i} x={x * u} y={y * u} width={u + 0.4} height={u + 0.4} fill={on} /> : null; })}{find(0, 0)}{find(14, 0)}{find(0, 14)}</svg>; };
export const sgCues = () => { const a = S.singapore, con = atFrom("सहमतिमा", a), form = atFrom("Form आफैँ", a), self = atFrom("आफैँ भरिन्छ", a), full = atFrom("भरिन्छ", a); return { a, big: a + 25, scan: a + 42, ask: con, tap: con + 12, send: con + 15, fill: [form, form + 6, self, full], done: full + 6, end: S.india }; };
const FIELDS = [["नाम", 250], ["जन्म मिति", 190], ["ठेगाना", 290], ["सम्पर्क", 220]] as const;
export const Singapore: React.FC = () => {
  const f = useCurrentFrame(), c = sgCues(), up = ramp(f, c.big, c.big + 12), dock = ramp(f, c.big - 1, c.big + 11, ease.inOut), near = ramp(f, c.big + 6, c.big + 14, ease.inOut) * (1 - ramp(f, c.scan + 1, c.scan + 12, ease.inOut)), tapped = f >= c.tap, press = Math.max(0, 1 - Math.abs(f - c.tap) / 4), reach = ramp(f, c.ask + 2, c.tap - 1, ease.inOut) * (1 - ramp(f, c.tap + 5, c.tap + 14, ease.inOut));
  const px = 606 - near * 40, py = 836 + (1 - up) * 1100 - near * 180, scr = f < c.ask - 2 ? 0 : tapped && f > c.tap + 3 ? 2 : 1, skin = "#e2ad83", sh = "#c1855c", finger = (y: number, i: number) => <path key={i} d={`M ${px - 6} ${y} L ${px + 40 - i * 3} ${y + 5}`} stroke={skin} strokeWidth={50} strokeLinecap="round" />;
  const tb: XY = [px + 200, py + 548], tr: XY = [px + 340, py + 640], th: XY = [lerp(tr[0], tb[0] + 30, reach), lerp(tr[1], tb[1] + 34 - press * 8, reach)];
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#fff7f4 0%,#ffe2dc 58%,#f7b9b2 100%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}><circle cx={900} cy={640} r={560} fill="#EE2536" opacity={0.1} /><circle cx={900} cy={640} r={390} fill="#EE2536" opacity={0.1} />
        {/* desk and laptop body */}
        <rect y={1010} width={1080} height={910} fill="#c9525a" /><rect y={1010} width={1080} height={16} fill="#a93a44" /><path d="M 20 1000 H 1060 L 1074 1032 C 1074 1042 1066 1046 1054 1046 H 26 C 14 1046 6 1042 6 1032 Z" fill="#d7dce6" /><rect x={440} y={1000} width={200} height={12} rx={6} fill="#a9b2c4" /><rect x={40} y={430} width={1000} height={574} rx={26} fill="#11151f" /></svg>
      <div style={{ position: "absolute", left: 60, top: 450, width: 960, height: 534, borderRadius: 10, background: "#fff", overflow: "hidden" }}>
        <div style={{ height: 66, background: "#fff", borderBottom: "4px solid #EE2536", display: "flex", alignItems: "center", gap: 18, padding: "0 26px", fontFamily: F.dev, fontWeight: 800, fontSize: 34, color: L.ink }}><div style={{ width: 30, height: 30, borderRadius: 15, background: "#EE2536" }} />Online Form<div style={{ marginLeft: "auto", fontWeight: 700, fontSize: 27, color: "#5b6680", background: "#f1f3f8", padding: "2px 16px 5px", borderRadius: 12 }}>दृश्यात्मक प्रस्तुति</div></div>
        {FIELDS.map(([n, w], i) => { const p = ramp(f, c.fill[i], c.fill[i] + 8, ease.inOut), y = 84 + i * 104; return (
          <div key={n} style={{ position: "absolute", left: 28, top: y, width: 520 }}><div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 28, color: "#5b6680", lineHeight: 1.15 }}>{n}</div>
            <div style={{ position: "relative", height: 58, marginTop: 3, borderRadius: 12, border: `3px solid ${p >= 1 ? L.green : "#c8ced9"}`, background: p > 0 ? `linear-gradient(90deg,#d9fbeb ${p * 100}%,#fff ${p * 100}%)` : "#fff", overflow: "hidden" }}><div style={{ position: "absolute", left: 18, top: 19, height: 14, width: w * p, borderRadius: 7, background: "#33435f" }} /></div>
            {p >= 1 && <Tick a={c.fill[i] + 8} s={44} style={{ position: "absolute", right: 10, bottom: 7 }} />}</div>); })}
        <div style={{ position: "absolute", left: 610, top: 94, width: 300, textAlign: "center", opacity: 1 - 0.75 * ramp(f, c.tap, c.tap + 10) }}><QR s={300} /><div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 33, color: "#EE2536", marginTop: 12 }}>Scan QR</div></div>
      </div>
      <Title c="sg" name="SINGAPORE" idea="SINGPASS + MYINFO" a={c.a + 2} b={c.a + 11} ink={L.ink} hot="#d3122a" />
      {/* the real page: consent and pre-fill, in its own words; read large first, then it makes room for the phone */}
      <Page c={CAP.sg} w={980} h={352} keys={[{ at: 0, r: [112, 1337, 1060, 372] }]} marks={[{ at: c.a + 6, r: [357, 1425, 774, 60], dur: 11 }, { at: c.a + 17, r: [135, 1497, 425, 60], dur: 6 }, { at: c.a + 24, r: [631, 1497, 444, 60], dur: 10 }]} style={{ left: 50, top: 1070, transformOrigin: "0 0", transform: `translate(${-14 * dock}px,${(1 - ramp(f, c.a - 6, c.a + 8)) * 700 + 34 * dock}px) scale(${1 - 0.44 * dock})` }} />
      {/* verified details fly from the phone into the form */}
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {/* palm behind the phone */}
        <path d={`M ${px + 120} ${py + 420} C ${px + 60} ${py + 640} ${px + 90} ${py + 820} ${px + 130} ${py + 1200} L ${px + 440} ${py + 1200} C ${px + 470} ${py + 820} ${px + 480} ${py + 640} ${px + 420} ${py + 470} Z`} fill={sh} /><path d={`M ${px + 80} ${py + 900} L ${px + 490} ${py + 900} L ${px + 520} ${py + 1300} L ${px + 60} ${py + 1300} Z`} fill="#24408c" /><path d={`M ${px + 74} ${py + 896} H ${px + 496} V ${py + 940} H ${px + 74} Z`} fill="#3558b5" />
      </svg>
      <div style={{ position: "absolute", left: px, top: py, width: 400, height: 730, borderRadius: 52, background: "#0c1018", padding: 11, boxShadow: "0 40px 90px -26px rgba(60,0,10,.6), inset 0 0 0 2px rgba(255,255,255,.25)" }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 42, overflow: "hidden", background: scr ? "#fff" : "#1c2230" }}>
          {scr === 0 && <><div style={{ position: "absolute", left: 54, top: 210, transform: `scale(${0.8 + 0.2 * near})`, background: "#fff", padding: 14 }}><QR s={242} /></div><div style={{ position: "absolute", left: 30, right: 30, top: 190 + 300 * ((f * 0.055) % 1), height: 7, background: L.greenHi, boxShadow: `0 0 26px ${L.greenHi}` }} /><svg width={378} height={708} style={{ position: "absolute" }}><path d="M 34 260 V 190 H 104 M 344 260 V 190 H 274 M 34 446 V 516 H 104 M 344 446 V 516 H 274" fill="none" stroke={f >= c.scan ? L.greenHi : "#fff"} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" /></svg></>}
          {scr === 1 && <div style={{ padding: "74px 24px", textAlign: "center", fontFamily: F.dev, color: L.ink }}><div style={{ fontWeight: 800, fontSize: 42, lineHeight: 1.2 }}>यो विवरण दिने?</div>{["नाम", "जन्म मिति", "ठेगाना"].map((x) => <div key={x} style={{ marginTop: 20, padding: "12px 20px 16px", borderRadius: 18, background: "#f1f3f8", fontWeight: 700, fontSize: 34, textAlign: "left" }}>{x}</div>)}<div style={{ marginTop: 44, padding: "18px 0 22px", borderRadius: 22, background: tapped ? "#a80d20" : "#EE2536", transform: `scale(${1 - press * 0.07})`, color: "#fff", fontFamily: F.en, fontWeight: 800, fontSize: 46 }}>Consent</div></div>}
          {scr === 2 && <div style={{ position: "absolute", inset: 0, background: "#e9fff5", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}><Tick a={c.tap + 4} s={190} /><div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 54, color: "#0c7a4e" }}>Verified</div><div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 38, color: L.ink }}>विवरण पठाइयो</div></div>}
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {[0, 1, 2, 3].map((i) => finger(py + 372 + i * 62, i))}{[0, 1, 2, 3].map((i) => <path key={i} d={`M ${px + 34 - i * 3} ${py + 359 + i * 62} q 26 4 24 20 q -2 14 -24 14`} fill="#f4cdb0" opacity={0.7} />)}{[0, 1, 2].map((i) => <path key={i} d={`M ${px - 26} ${py + 403 + i * 62} L ${px + 44 - i * 3} ${py + 408 + i * 62}`} stroke={sh} strokeWidth={4} strokeLinecap="round" />)}
        {/* the thumb gives the consent */}
        <path d={`M ${px + 440} ${py + 760} Q ${px + 430} ${py + 640} ${th[0]} ${th[1]}`} fill="none" stroke={sh} strokeWidth={78} strokeLinecap="round" /><path d={`M ${px + 440} ${py + 756} Q ${px + 428} ${py + 636} ${th[0]} ${th[1]}`} fill="none" stroke={skin} strokeWidth={70} strokeLinecap="round" /><ellipse cx={th[0] - 10} cy={th[1] - 10} rx={19} ry={23} fill="#f4cdb0" transform={`rotate(-40 ${th[0]} ${th[1]})`} opacity={0.8} />
        {f >= c.tap && f < c.tap + 14 && <circle cx={tb[0]} cy={tb[1]} r={30 + (f - c.tap) * 9} fill="none" stroke="#EE2536" strokeWidth={8} opacity={1 - (f - c.tap) / 14} />}
        {FIELDS.map(([n], i) => { const p = ramp(f, c.fill[i] - 11, c.fill[i] + 1, ease.inOut); if (p <= 0 || p >= 1) return null; const q = bez([px + 190, py + 300], [430, 620], [330, 572 + i * 104], p); return <g key={n} transform={`translate(${q[0]} ${q[1]}) scale(${lerp(0.7, 1.05, p)})`}><rect x={-100} y={-34} width={200} height={68} rx={34} fill={L.green} stroke="#fff" strokeWidth={5} /><text y={13} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={35} fill="#fff">{n}</text></g>; })}
      </svg>
      <div style={{ position: "absolute", left: 40, top: 1462, width: 540, transform: `scale(${boing(f, c.send + 2, 13)})`, transformOrigin: "0 50%", background: L.green, color: "#fff", borderRadius: 24, padding: "9px 12px 15px", boxSizing: "border-box", fontFamily: F.dev, fontWeight: 800, fontSize: 37, whiteSpace: "nowrap", textAlign: "center", boxShadow: "0 18px 40px -18px rgba(0,60,30,.8)" }}>Consent दिएपछि Form Auto-fill</div>
    </AbsoluteFill>
  );
};

// ---------- 07c India: shared digitally, the original stays home; then the three lessons ----------
const IN: Look = { skin: "#b0744c", skinSh: "#8d5736", lip: "#8f4640", hair: "long", hairC: "#17131a", hairHi: "#3d333d", lash: true, top: "kurta", c1: "#e38a2e", c1Sh: "#b5661a", c2: "#fff3dc", leg: "#1f6b4c", legSh: "#164d37", shoe: "#5b3a28" };
const INO: Look = { skin: "#a36a45", skinSh: "#7f4e30", lip: "#7e4335", hair: "side", hairC: "#1a171c", hairHi: "#403a44", mous: 1, top: "shirt", c1: "#dfe7f3", c1Sh: "#b3c0d6", c2: "#fff", leg: "#333a4a", legSh: "#242936", shoe: "#222" };
export const inCues = () => { const a = S.india, share = atFrom("Share", a), orig = atFrom("Original", a); return { a, dl: atFrom("DigiLocker", a), share, doc: atFrom("Document", a), orig, stay: atFrom("समेत", a), pass: atFrom("Passport", a), sum: atFrom("Passport", a) + 4, end: S.agenda }; };
const Orig: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}><rect x={-62} y={-84} width={124} height={168} rx={4} fill="#fffbe9" stroke="#c9a24a" strokeWidth={6} /><path d="M -40 -34 H 40 M -40 -14 H 34 M -40 6 H 40" stroke="#b9a77b" strokeWidth={6} strokeLinecap="round" /><circle cx={26} cy={48} r={17} fill="#c9323f" /><path d="M 18 62 L 14 82 L 26 74 L 38 82 L 34 62 Z" fill="#c9323f" /><text y={-50} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={21} fill="#7b5a1c">ORIGINAL</text></g>;
const SUM = [["ee", "ESTONIA", "Once Only"], ["sg", "SINGAPORE", "Auto-fill"], ["in", "INDIA", "Digital Documents"]] as const;
export const India: React.FC = () => {
  const f = useCurrentFrame(), c = inCues(), t = ramp(f, c.share + 5, c.share + 23, ease.inOut), fly = bez([424, 1060], [620, 800], [812, 1076], t), hop = Math.sin(Math.PI * ramp(f, c.orig, c.orig + 15, ease.inOut)), shut = ramp(f, c.stay, c.stay + 8, ease.inOut), dim = ramp(f, c.sum - 4, c.sum + 6);
  const pose = track(f, [[c.a, ps({ n: { x: 74, y: 74, b: -1, h: "grip", a: -152 }, f: { x: 26, y: 200, b: -1, h: "rest" }, nod: 9 })], [c.share - 6, ps({ n: { x: 80, y: 64, b: -1, h: "grip", a: -152 }, f: { x: 60, y: 72, b: -1, h: "point", a: -140 }, nod: 9 }), 8], [c.share + 6, ps({ n: { x: 72, y: 90, b: -1, h: "grip", a: -146 }, f: { x: 24, y: 206, b: -1, h: "rest" }, nod: 0 }), 12]], mixPose);
  const face = track(f, [[c.a, FACE.look], [c.share + 6, FACE.hope, 8], [c.stay, FACE.smile, 10]], mixFace);
  return (
    <AbsoluteFill style={{ background: "#fbe6c4" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {/* home */}
        <rect width={560} height={1500} fill="#fbdca6" /><path d="M 0 1040 H 560" stroke="#e8b96a" strokeWidth={6} /><rect y={1040} width={560} height={460} fill="#f3c078" /><rect y={1500} width={560} height={420} fill="#c98650" />
        <g transform="translate(440 900)"><rect x={-60} y={-86} width={120} height={150} rx={6} fill="#8a5430" /><rect x={-48} y={-74} width={96} height={126} fill="#bfe0f2" /><path d="M 0 -74 V 52 M -48 -10 H 48" stroke="#8a5430" strokeWidth={8} /></g>
        {/* passport office */}
        <rect x={560} width={520} height={1500} fill="#dfe9f6" /><rect x={560} y={1500} width={520} height={420} fill="#aab6c8" /><rect x={600} y={812} width={440} height={84} rx={10} fill="#123a7a" /><text x={820} y={870} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={46} fill="#fff">Passport Seva</text>
        <Person id="ino" look={INO} f={f} x={1000} y={1300} s={1.02} flip hideLegs shadow={false} pose={ps({ n: { x: 70, y: 132, b: -1, h: "rest", a: -70 }, nod: t >= 1 ? 6 : 0 })} face={t >= 1 ? FACE.smile : FACE.calm} />
        <rect x={596} y={1206} width={490} height={26} rx={6} fill="#c48b55" /><rect x={610} y={1232} width={480} height={268} fill={L.wood} /><rect x={634} y={1258} width={426} height={214} rx={6} fill="none" stroke={L.woodDeep} strokeWidth={5} opacity={0.6} />
        <Monitor x={694} y={1006} s={1.12}>{t >= 1 && <g><rect x={4} y={4} width={204} height={130} fill="#e9fff5" /><rect x={22} y={20} width={62} height={84} rx={5} fill="#fff" stroke="#17B978" strokeWidth={4} /><path d="M 32 42 H 72 M 32 56 H 68 M 32 70 H 72" stroke="#8fa3c6" strokeWidth={5} strokeLinecap="round" /><g transform={`translate(146 62) scale(${boing(f, c.share + 23, 12)})`}><circle r={38} fill={L.green} /><path d="M -17 1 L -5 13 L 18 -12" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></g></g>}</Monitor>
        <rect x={552} y={620} width={16} height={1300} fill="#fff" />
        {/* the cupboard at home keeps the original */}
        <rect x={26} y={1130} width={196} height={370} rx={8} fill="#5d7c93" /><rect x={40} y={1300} width={168} height={186} rx={5} fill="#6f90a8" /><circle cx={190} cy={1394} r={8} fill="#2f4656" /><rect x={40} y={1146} width={168} height={142} fill="#28404f" />
        <g transform={`translate(${124 + hop * 92} ${1212 - hop * 190}) rotate(${hop * 14})`}><Orig s={0.78 + hop * 0.42} /></g>
        <rect x={34} y={1204 - 0} width={180} height={92} rx={5} fill="#7fa1ba" /><rect x={96} y={1240} width={56} height={14} rx={7} fill="#2f4656" />
        {shut > 0 && <g transform={`translate(196 1140) scale(${boing(f, c.stay + 6, 13)})`}><circle r={50} fill={L.green} stroke="#fff" strokeWidth={7} /><path d="M -21 2 L -6 17 L 23 -14" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" /></g>}
        <Person id="in" look={IN} f={f} x={350} y={1500 - 378 * 0.92} s={0.92} pose={pose} face={face} propN={<PhoneInHand on={f >= c.share ? "#b9f5d8" : "#dfeaff"} />} />
        {/* the shared copy goes through the air as data, not paper */}
        <path d="M 424 1060 Q 620 800 812 1076" fill="none" stroke="#1d6fd1" strokeWidth={7} strokeDasharray="4 20" strokeLinecap="round" strokeDashoffset={-f * 2} opacity={ramp(f, c.dl, c.dl + 10)} />
        {t > 0 && t < 1 && <g transform={`translate(${fly[0]} ${fly[1]}) rotate(${-8 + t * 14})`} style={{ filter: "drop-shadow(0 0 16px rgba(29,111,209,.8))" }}><rect x={-54} y={-66} width={108} height={132} rx={14} fill="#eaf3ff" stroke="#1d6fd1" strokeWidth={6} /><path d="M -30 -34 H 30 M -30 -14 H 22 M -30 6 H 30" stroke="#8fb0dd" strokeWidth={7} strokeLinecap="round" /><circle cx={26} cy={42} r={20} fill={L.green} /><path d="M 17 42 L 24 49 L 36 35" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></g>}
      </svg>
      {/* what she taps, large enough to read */}
      {f >= c.dl && <div style={{ position: "absolute", left: 226, top: 964, transformOrigin: "60% 130%", transform: `scale(${boing(f, c.dl + 2, 13) * (1 - ramp(f, c.share + 5, c.share + 12))})`, background: "#fff", borderRadius: 26, padding: "10px 12px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 20px 44px -16px rgba(80,40,0,.6)" }}><div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 33, color: L.ink, paddingLeft: 10 }}>1 Document</div><div style={{ background: f >= c.share ? L.green : "#1d6fd1", color: "#fff", borderRadius: 18, padding: "8px 24px 12px", fontFamily: F.en, fontWeight: 800, fontSize: 38, transform: `scale(${1 - 0.1 * Math.max(0, 1 - Math.abs(f - c.share) / 4)})` }}>Share</div></div>}
      <Tag tone="green" size={36} style={{ left: 22, top: 1504 }} a={c.stay + 6}>Original घरमै</Tag>
      <Tag tone="dark" size={25} style={{ right: 24, top: 1500 }}>दृश्यात्मक प्रस्तुति</Tag>
      <AbsoluteFill style={{ height: 830, background: "linear-gradient(180deg,#7a3a06 0%,rgba(122,58,6,.96) 89%,rgba(122,58,6,0) 100%)" }} />
      <Title c="in" name="INDIA" idea="DIGILOCKER → Passport Seva" a={c.a + 3} b={c.dl - 2} />
      <Page c={CAP.in} w={980} h={146} keys={[{ at: 0, r: [345, 850, 1100, 138] }, { at: c.orig - 9, r: [345, 852, 790, 90], dur: 16 }]} marks={[{ at: c.share + 4, r: [1093, 906, 343, 27], dur: 12 }, { at: c.share + 16, r: [356, 956, 139, 27], dur: 6 }, { at: c.orig, r: [488, 857, 620, 27], dur: 18 }]} style={{ left: 50, top: 420, transform: `translateY(${(1 - ramp(f, c.dl - 4, c.dl + 12)) * -700}px)` }} />
      <Big rows={[[["Share", c.share + 6, L.yellow], ["भइसकेको", c.share + 9, L.yellow], ["कागजात", c.doc, L.yellow]], [["फेरि", c.orig - 3], ["Original", c.orig], ["बोक्नु पर्दैन", c.stay]]]} top={644} size={58} st="rise" />
      {/* the three lessons */}
      {dim > 0 && <AbsoluteFill style={{ background: `rgba(5,12,28,${0.93 * dim})` }}>
        {SUM.map(([k, n, w], i) => { const p = boing(f, c.sum + i * 4, 13); return <div key={k} style={{ position: "absolute", left: 60, right: 60, top: 420 + i * 366, height: 326, borderRadius: 40, overflow: "hidden", transform: `translateX(${(1 - p) * (i % 2 ? 1100 : -1100)}px) rotate(${(1 - p) * (i % 2 ? 9 : -9)}deg)`, background: "#fff", display: "flex", alignItems: "center", gap: 40, padding: "0 44px", boxShadow: "0 30px 70px -26px rgba(0,0,0,.9)" }}><Flag c={k} w={230} /><div><div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 48, color: "#5b6680", letterSpacing: 2 }}>{n}</div><div style={{ fontFamily: isEn(w) ? F.en : F.dev, fontWeight: 800, fontSize: i === 2 ? 63 : 92, lineHeight: 1.12, color: L.ink, letterSpacing: -2 }}>{w}</div></div><Tick a={c.sum + 9 + i * 4} s={74} style={{ position: "absolute", right: 26, top: 24 }} /></div>; })}
      </AbsoluteFill>}
    </AbsoluteFill>
  );
};

export const worldShots = (): CutB[] => {
  const e = eeCues(), s = sgCues(), n = inCues();
  return [
    { a: S.estonia, how: "iris", at: [540, 760], type: "rise", punch: [e.land], half: 9, el: <Estonia /> },
    { a: S.singapore, how: "flip", type: "wipe", punch: [s.tap], half: 8, el: <Singapore /> },
    { a: S.india, how: "push", type: "swing", punch: [n.stay + 6], half: 8, el: <India /> },
  ];
};
export const worldFx = (): Fx[] => {
  const e = eeCues(), s = sgCues(), n = inCues();
  return [
    { f: e.a + 2, s: "pop", v: 0.6 }, { f: e.once, s: "marker" }, { f: e.toss, s: "paper", v: 0.6 }, { f: e.land, s: "verify" }, ...[0, 1, 2].map((i) => ({ f: e.link + i * 4, s: "data", v: 0.5 })), ...[0, 1, 2].map((i) => ({ f: e.safe + i * 4, s: "click", v: 0.8 })), ...[0, 1, 2].map((i) => ({ f: e.use + i * 4, s: "track", v: 0.7 })),
    { f: s.scan, s: "token", v: 0.7 }, { f: s.a + 6, s: "marker", v: 0.7 }, { f: s.tap, s: "click" }, { f: s.tap + 4, s: "verify", v: 0.8 }, ...s.fill.map((x, i) => ({ f: x, s: i % 2 ? "tick" : "key", v: 0.8 })), { f: s.done, s: "confirm", v: 0.7 },
    { f: n.dl + 2, s: "pop", v: 0.6 }, { f: n.share, s: "click" }, { f: n.share + 3, s: "data", v: 0.7 }, { f: n.share + 20, s: "verify", v: 0.7 }, { f: n.share + 6, s: "marker", v: 0.6 }, { f: n.orig, s: "marker", v: 0.8 }, { f: n.orig, s: "paper", v: 0.7 }, { f: n.stay + 6, s: "tick" }, ...[0, 1, 2].map((i) => ({ f: n.sum + i * 4, s: "pop", v: 0.7 })),
  ];
};
