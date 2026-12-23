import React from "react";
import { AbsoluteFill, Freeze, useCurrentFrame } from "remotion";
import { F, ease, ramp } from "../traffic-jam/theme";
import { Glow, Rays, Sparks, T, keyed, sp } from "../internet-4g/EvParts";
import { Confetti, DayCard, MonthPage, POUSH, cellAt } from "./Cal";
import { L, MediaAt, Zap } from "./kit";
import { at, endOf, scenes } from "./timing";

// ---------- S01: four red days ----------
export const openCues = () => {
  const four = at("चार दिन");
  return { oho: at("ओहो"), c: [at("भोलिदेखि") - 5, at("भोलिदेखि") + 8, at("त", 1) + 1, at("लगातार") + 5], four, day: at("दिन", 1), bida: at("बिदा", 1), end: scenes().happy };
};
const DAYS = [
  { n: "९", day: "बिहीबार", ad: "24 DEC", note: "उधौली · योमरी पुन्हि" },
  { n: "१०", day: "शुक्रबार", ad: "25 DEC", note: "क्रिसमस" },
  { n: "११", day: "शनिबार", ad: "26 DEC", note: "साप्ताहिक बिदा" },
  { n: "१२", day: "आइतबार", ad: "27 DEC", note: "साप्ताहिक बिदा" },
];
export const Open: React.FC = () => {
  const f = useCurrentFrame();
  const c = openCues();
  // the camera drops onto the wall calendar and finds the four dates; then it falls back behind the cards
  const z = keyed(f, [[0, 1.02], [3, 1.62, 24], [c.c[0] + 4, 1.3, 26]]);
  const cx = keyed(f, [[0, 500], [3, 640, 24], [c.c[0] + 4, 520, 26]]);
  const cy = keyed(f, [[0, 520], [3, 480, 24], [c.c[0] + 4, 480, 26]]);
  const rx = keyed(f, [[0, 34], [3, 14, 24], [c.c[0] + 4, 24, 26]]);
  const rz = keyed(f, [[0, -9], [3, -2, 24], [c.c[0] + 4, 5, 40]]);
  const back = ramp(f, c.c[0], c.c[0] + 14);
  const top = ramp(f, c.four - 6, c.four + 4, ease.inOut); // cards fold into a strip, the number takes the frame
  const shake = [c.four, c.bida].reduce((v, h) => v + (f >= h && f < h + 9 ? Math.sin((f - h) * 2.6) * 13 * (1 - (f - h) / 9) : 0), 0);
  const hot = (d: number) => (d >= 9 && d <= 12 ? ramp(f, 8 + (d - 9) * 4, 12 + (d - 9) * 4) : 0);
  const grid = [[62, 356], [552, 356], [62, 800], [552, 800]];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(110% 70% at 50% 36%, #1c4fa8 0%, #0d2a5e 46%, #071330 100%)", overflow: "hidden" }}>
      <Rays cy={820} c="rgba(255,212,71,.10)" speed={0.7} />
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${shake}px)` }}>
        <div style={{ position: "absolute", inset: 0, perspective: 1500, filter: back > 0 ? `blur(${back * 7}px) brightness(${1 - back * 0.35 - top * 0.25})` : undefined }}>
          <div style={{ position: "absolute", left: 540, top: 850, width: 0, height: 0, transform: `scale(${z}) rotateX(${rx}deg) rotateZ(${rz}deg)`, transformStyle: "preserve-3d" }}>
            <MonthPage m={POUSH} hot={hot} style={{ left: -cx, top: -cy }} />
          </div>
        </div>
        {/* ओहो! */}
        <T t="ओहो!" at={-8} y={236} size={236} color={L.yellow} out={c.c[0] - 3} style={{ WebkitTextStroke: "18px #09172F", paintOrder: "stroke" }} />
        <Glow x={540} y={820} r={720} c="rgba(255,212,71,.28)" o={top} />
        {DAYS.map((d, i) => {
          const cell = cellAt(POUSH, 9 + i);
          const gx = grid[i][0], gy = grid[i][1];
          const sx = 46 + i * 250;
          const x = gx + (sx - gx) * top, y = gy + (268 - gy) * top;
          const w = 466 + (238 - 466) * top, h = 408 + (232 - 408) * top;
          return <DayCard key={d.n} at={c.c[i]} {...d} x={x} y={y} w={w} h={h} from={{ x: cell.x + 40, y: 520 + cell.y * 0.7 }} tilt={[-3, 2.5, 2, -2.5][i] * (1 - top * 0.6)} k={top > 0.5 ? 1 : 0} />;
        })}
        {f >= c.four - 1 ? (
          <>
            <T t="४" at={c.four - 1} y={500} x={0} w={620} size={760} color="#fff" style={{ lineHeight: 1, color: L.red, WebkitTextStroke: "26px #fff", paintOrder: "stroke", filter: "drop-shadow(0 30px 50px rgba(0,0,0,.55))" }} shadow={false} />
            <T t="दिन" at={c.day - 1} y={716} x={560} w={480} size={300} color="#fff" mode="left" align="left" style={{ WebkitTextStroke: "14px #09172F", paintOrder: "stroke" }} />
            <T t="लगातार बिदा!" at={c.day + 1} y={1258} size={184} color={L.yellow} style={{ WebkitTextStroke: "18px #09172F", paintOrder: "stroke", transform: `rotate(-2deg) scale(${1.4 - 0.4 * sp(f, c.day + 1)})` }} />
          </>
        ) : null}
      </div>
      <Sparks at={c.four} x={320} y={860} n={40} v={34} />
      <Confetti at={c.four} n={90} life={60} />
      <Zap at={c.four} color="#fff3c4" max={0.55} />
    </AbsoluteFill>
  );
};

// ---------- S02 + S03: everyone is happy … एकछिन है! ----------
export const happyCues = () => {
  const s = scenes();
  return { p: [at("विद्यार्थी खुसी"), at("कर्मचारी खुसी"), at("घुम्न जानेहरू")], k: [endOf("विद्यार्थी खुसी") - 14, endOf("कर्मचारी खुसी") - 13, endOf("घुम्न जानेहरू खुसी") - 15], all: at("सबैजना खुसी"), allk: at("सबैजना खुसी") + 20, wait: s.wait, tara: at("तर एकछिन"), ek: at("एकछिन है"), end: s.weekend };
};
const PANELS = [
  { t: "विद्यार्थी", src: "holidays/nepal-student-uniform-walking-umbrella-butwal-vertical.mp4", pos: "60% 56%", from: 0.2, c: L.yellow },
  { t: "कर्मचारी", src: "holidays/woman-finishes-work-closes-laptop-vertical.mp4", pos: "50% 33%", from: 4, c: L.green },
  { t: "घुम्न जानेहरू", src: "holidays/nepal-friends-watching-sunset-hilltop-from-behind.mp4", pos: "50% 60%", from: 0, c: "#bfe0ff" },
];
const HappyInner: React.FC = () => {
  const f = useCurrentFrame();
  const c = happyCues();
  const all = sp(f, c.all, { damping: 10, stiffness: 150 }) * (f >= c.all ? 1 : 0);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(110% 70% at 50% 30%, #ffb74a 0%, #ef6a3a 40%, #8d1f3f 100%)", overflow: "hidden" }}>
      <Rays c="rgba(255,255,255,.12)" speed={0.8} />
      {PANELS.map((p, i) => {
        const a = c.p[i] - 5;
        if (f < a) return null;
        const s = sp(f, a, { damping: 15, stiffness: 160 });
        const kh = sp(f, c.k[i], { damping: 9, stiffness: 260 });
        const bounce = f >= c.all ? Math.abs(Math.sin((f - c.all) / 4.2 + i)) * 12 * Math.max(0, 1 - (f - c.all) / 34) : 0;
        return (
          <div key={p.t} style={{ position: "absolute", left: 44, top: 226 + i * 432 - bounce, width: 992, height: 408, transform: `translateX(${(1 - s) * (i % 2 ? 1180 : -1180)}px) rotate(${(1 - s) * (i % 2 ? 7 : -7)}deg)`, borderRadius: 40, overflow: "hidden", border: "4px solid rgba(255,255,255,.75)", boxShadow: "0 40px 80px -30px rgba(70,10,20,.8), inset 0 2px 0 rgba(255,255,255,.6)" }}>
            <MediaAt a={a} b={c.end + 10} src={p.src} from={p.from} pos={p.pos} zoom={[1.16, 1.02]} pan={[i % 2 ? 30 : -30, 0]} grade="warm" fallback={<AbsoluteFill style={{ background: "#33507e" }} />} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(9,23,47,.78) 0%, rgba(9,23,47,.35) 48%, rgba(9,23,47,0) 75%)" }} />
            <div style={{ position: "absolute", left: 40, bottom: 34, fontFamily: F.dev, fontWeight: 800, lineHeight: 1.05, whiteSpace: "nowrap" }}>
              <div style={{ fontSize: 76, color: "#fff", textShadow: "0 6px 24px rgba(0,0,0,.6)" }}>{p.t}</div>
              <div style={{ fontSize: 128, color: p.c, transform: `scale(${kh})`, transformOrigin: "0 80%", textShadow: "0 8px 30px rgba(0,0,0,.55)" }}>खुसी!</div>
            </div>
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, transparent 40%, rgba(255,255,255,.35) 50%, transparent 60%)", transform: `translateX(${-1000 + 2100 * ramp(f, a + 6, a + 26)}px)` }} />
          </div>
        );
      })}
      {f >= c.all ? (
        <>
          <Confetti at={c.all} n={110} life={90} seed={5} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 700, textAlign: "center", transform: `rotate(-3deg) scale(${0.3 + 0.7 * all})` }}>
            <div style={{ display: "inline-block", padding: "26px 54px 44px", borderRadius: 48, background: "linear-gradient(180deg,#ffe27a,#FFD447)", boxShadow: "0 50px 110px -20px rgba(60,5,20,.9), inset 0 4px 0 rgba(255,255,255,.6)" }}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 186, lineHeight: 1.05, color: L.ink, whiteSpace: "nowrap" }}>सबैजना खुसी!</div>
              <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 56, color: "#b81a28", letterSpacing: 1 }}>EVERYONE IS HAPPY!</div>
            </div>
          </div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};
export const Happy: React.FC = () => {
  const f = useCurrentFrame();
  const c = happyCues();
  const w = ramp(f, c.wait, c.wait + 3);
  const stop = f >= c.wait;
  const q = sp(f, c.wait + 1, { damping: 9, stiffness: 170 });
  return (
    <AbsoluteFill style={{ background: "#05080f", overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: stop ? `grayscale(${w}) brightness(${1 - 0.62 * w}) contrast(1.1)` : undefined, transform: `scale(${1 + 0.05 * w + (stop ? 0.02 * ramp(f, c.wait, c.end) : 0)}) rotate(${w * -1.2}deg)` }}>
        {stop ? <Freeze frame={c.wait}><HappyInner /></Freeze> : <HappyInner />}
      </AbsoluteFill>
      {stop ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 1180, lineHeight: 1, color: "rgba(255,212,71,.2)", transform: `scale(${0.6 + 0.4 * q}) rotate(${Math.sin(f / 6) * 3}deg)` }}>?</div>
          <T t="तर…" at={c.tara} y={500} size={270} color={L.yellow} />
          <T t="एकछिन है!" at={c.ek} y={850} size={236} color="#fff" />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- S04: two days off are a good thing ----------
export const weekendCues = () => ({ two: at("दुई दिन बिदा हुनु"), good: at("राम्रो कुरा"), rest: at("Rest"), family: at("Family"), trip: at("घुमघाम"), end: scenes().respect });
const WD = ["आ", "सो", "मं", "बु", "बि", "शु", "श"];
export const Weekend: React.FC = () => {
  const f = useCurrentFrame();
  const s = scenes(), c = weekendCues();
  const seg = [
    { a: s.weekend - 8, b: c.rest - 4, src: "holidays/pokhara-phewa-lake-boats-sunset-vertical.mp4", from: 0 },
    { a: c.rest - 4, b: c.family - 4, src: "holidays/woman-reading-by-window-at-home.mp4", from: 0 },
    { a: c.family - 4, b: c.trip - 4, src: "holidays/mother-daughter-kite-hills-not-nepal.mp4", from: 0 },
    { a: c.trip - 4, b: c.end + 8, src: "holidays/pokhara-street-machhapuchhre-sunrise-timelapse-vertical.mp4", from: 1 },
  ];
  const strip = 1 - ramp(f, c.rest - 8, c.rest, ease.in);
  const tag = [
    { t: "REST", sub: "आराम", a: c.rest, b: c.family - 4, c: L.week },
    { t: "FAMILY TIME", sub: "परिवार", a: c.family, b: c.trip - 4, c: L.yellow },
    { t: "TRAVEL", sub: "घुमघाम", a: c.trip, b: c.end + 9, c: L.green },
  ];
  return (
    <AbsoluteFill style={{ background: "#1b2b48", overflow: "hidden" }}>
      {seg.map((g, i) => <MediaAt key={g.src} a={g.a} b={g.b + (i < 3 ? 6 : 0)} src={g.src} from={g.from} zoom={i % 2 ? [1.14, 1.04] : [1.04, 1.14]} grade="warm" fadeIn={i ? 6 : 0} fallback={<AbsoluteFill style={{ background: ["#7a5b3a", "#5b6d8d", "#87603d", "#2f6d8d"][i] }} />} />)}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(9,23,47,.55) 0%, rgba(9,23,47,.05) 32%, rgba(9,23,47,.08) 56%, rgba(9,23,47,.82) 88%)" }} />
      {/* the week: two of seven */}
      {strip > 0 ? (
        <div style={{ position: "absolute", left: 50, right: 50, top: 980, opacity: strip, transform: `translateY(${(1 - strip) * 90}px)` }}>
          <div style={{ display: "flex", gap: 14, justifyContent: "center" }}>
            {WD.map((d, i) => {
              const we = i === 0 || i === 6;
              const k = sp(f, s.weekend + 3 + i * 2, { damping: 13 });
              const on = we ? sp(f, c.two + (i ? 6 : 0), { damping: 9, stiffness: 240 }) : 0;
              return <div key={i} style={{ width: 128, height: 168, borderRadius: 28, transform: `translateY(${(1 - k) * 200 - on * 26}px) scale(${1 + on * 0.08})`, opacity: Math.min(1, k * 1.5), background: on > 0.2 ? "linear-gradient(180deg,#a9ccff,#6ba4ff)" : "rgba(255,255,255,.9)", color: on > 0.2 ? "#08214d" : "#42506c", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 76, boxShadow: on > 0.2 ? "0 26px 50px -14px rgba(50,120,255,.9)" : "0 18px 40px -20px rgba(0,0,0,.7)" }}>{d}</div>;
            })}
          </div>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 28, marginTop: 34 }}>
            <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 112, lineHeight: 1.15, color: "#fff", textShadow: "0 10px 34px rgba(0,0,0,.7)", opacity: ramp(f, c.two - 2, c.two + 3), transform: `scale(${1.3 - 0.3 * sp(f, c.two - 2)})`, whiteSpace: "nowrap" }}>२ दिन बिदा</div>
            <svg width={118} height={118} viewBox="0 0 100 100" style={{ transform: `scale(${sp(f, c.good, { damping: 9 })})` }}>
              <circle cx={50} cy={50} r={46} fill={L.green} />
              <path d="M27 52 L44 68 L74 34" fill="none" stroke="#04382a" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={80} strokeDashoffset={80 - 80 * ramp(f, c.good + 3, c.good + 12)} />
            </svg>
          </div>
        </div>
      ) : null}
      {tag.map((g) => (
        <React.Fragment key={g.t}>
          <T t={g.t} at={g.a} out={g.b} x={56} w={980} y={1190} size={g.t.length > 8 ? 142 : 210} align="left" mode="left" color={g.c} />
          <T t={g.sub} at={g.a + 5} out={g.b} x={62} w={900} y={g.t.length > 8 ? 1352 : 1420} size={84} align="left" mode="rise" color="#fff" />
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};
