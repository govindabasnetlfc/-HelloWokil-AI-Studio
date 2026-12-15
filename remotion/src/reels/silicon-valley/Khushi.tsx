import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, ease, ramp, rand } from "../traffic-jam/theme";
import { AnalogClock } from "../traffic-jam/CityUI";
import { A } from "./assets";
import { KhushiMeter, KhushiStamp, Media, MediaAt, Slam, Tag, V, useShake } from "./kit";
import { at, scenes } from "./timing";

// S05–S07 of the "हामी खुसी" run. A six-segment "नेपालीको खुसी" meter (plainly a joke, labelled
// "व्यंग्य मात्र · सर्वेक्षण होइन") is introduced big in the middle, flies to the corner and lights
// one segment on every "हामी खुसी"; the fifth on "हामी झन् खुसी!" fills it.

export const khushiCues = () => ({
  k: [at("हामी खुसी", 1), at("हामी खुसी", 2), at("हामी खुसी", 3), at("हामी खुसी", 4), at("झन् खुसी!")],
});

// The meter through the whole run (S05 → S11).
export const MeterTrack: React.FC = () => {
  const f = useCurrentFrame();
  const s = scenes();
  const k = khushiCues().k;
  const intro = at("जनतालाई");
  const dock = ramp(f, s.traffic - 16, s.traffic + 2, ease.inOut);
  const x = interpolate(dock, [0, 1], [170, 40]);
  const y = interpolate(dock, [0, 1], [900, 250]);
  const sc = interpolate(dock, [0, 1], [1.9, 1]);
  const out = ramp(f, s.law - 6, s.law);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <KhushiMeter lit={k} at={intro} scale={sc} x={x} y={y} />
    </AbsoluteFill>
  );
};

// "हामी खुसी!" stamps (the 6th is the big "हामी झन् खुसी!") with a burst of confetti.
export const KhushiStamps: React.FC = () => {
  const f = useCurrentFrame();
  const k = khushiCues().k;
  return (
    <AbsoluteFill>
      {k.slice(0, 4).map((a, i) => (f >= a && f < a + 26 ? <KhushiStamp key={i} at={a} top={1360} /> : null))}
      {f >= k[4] && f < scenes().law ? <KhushiStamp at={k[4]} text="हामी झन् खुसी!" top={1180} big /> : null}
      {f >= k[4] ? <Confetti at={k[4]} /> : null}
    </AbsoluteFill>
  );
};

export const Confetti: React.FC<{ at: number; n?: number; cx?: number; cy?: number }> = ({ at: a, n = 70, cx = 540, cy = 1250 }) => {
  const f = useCurrentFrame();
  const t = f - a;
  if (t < 0 || t > 50) return null;
  const cols = [V.greenHi, V.green, V.yellow, "#ffffff", V.amber, V.cyanHi];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: n }, (_, i) => {
        const ang = rand(i * 3.1) * Math.PI * 2;
        const sp = 14 + rand(i * 7.7) * 26;
        const x = cx + Math.cos(ang) * sp * t;
        const y = cy + Math.sin(ang) * sp * t * 0.8 + 0.9 * t * t;
        const r = t * (8 + rand(i) * 20);
        return <rect key={i} x={x} y={y} width={14} height={8} rx={2} fill={cols[i % cols.length]} transform={`rotate(${r} ${x} ${y})`} opacity={1 - t / 50} />;
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- S05
// "हामी नेपाली जनतालाई खुसी बनाउन त्यति ठूलो कुरा गर्नै पर्दैन के।"
export const introCues = () => {
  const s = scenes();
  return {
    from: s.khushi,
    to: s.traffic,
    hami: at("हामी नेपाली"),
    janta: at("जनतालाई"),
    khushi: at("खुसी बनाउन"),
    thulo: at("ठूलो कुरा"),
    pardaina: at("गर्नै पर्दैन"),
    ke: at("के।"),
  };
};

export const KhushiIntro: React.FC = () => {
  const f = useCurrentFrame();
  const c = introCues();
  const strike = ramp(f, c.pardaina, c.pardaina + 8, ease.inOut);
  return (
    <AbsoluteFill>
      <MediaAt a={c.from} b={c.to} src={A.ktmSwayambhu} grade="warm" zoom={[1.1, 1.2]} fallback={<AbsoluteFill style={{ background: "#d9bf93" }} />} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(40,24,8,.65) 0%, rgba(40,24,8,.35) 40%, rgba(30,18,6,.7) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center" }}>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 74, color: "#fff4e2", opacity: ramp(f, c.hami, c.hami + 8), textShadow: "0 6px 24px rgba(0,0,0,.6)" }}>हामी नेपाली जनतालाई</div>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 112, color: V.greenHi, opacity: ramp(f, c.khushi, c.khushi + 8), transform: `scale(${interpolate(ramp(f, c.khushi, c.khushi + 10, ease.snap), [0, 1], [1.4, 1])})`, textShadow: "0 0 40px rgba(34,181,115,.5)" }}>खुसी बनाउन</div>
      </div>
      {/* the meter sits here big (MeterTrack), then docks */}
      {f >= c.thulo ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1210, display: "flex", justifyContent: "center", alignItems: "center", gap: 24 }}>
          <div style={{ position: "relative", fontFamily: F.dev, fontWeight: 800, fontSize: 96, color: "#fff", opacity: ramp(f, c.thulo, c.thulo + 6), textShadow: "0 6px 24px rgba(0,0,0,.6)" }}>
            ठूलो कुरा
            <div style={{ position: "absolute", left: -10, top: "52%", height: 12, width: `${(strike * 104).toFixed(1)}%`, background: V.red, borderRadius: 6, transform: "rotate(-4deg)" }} />
          </div>
          {strike > 0.5 ? <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 52, color: V.yellow, opacity: ramp(f, c.pardaina + 4, c.pardaina + 10) }}>पर्दैन!</div> : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- S06
// "आधा घण्टाको बाटोमा डेढ घण्टा जाममा बस्न नपरे हामी खुसी।"
export const trafficCues = () => {
  const s = scenes();
  return {
    from: s.traffic,
    to: s.pothole,
    adha: at("आधा घण्टाको"),
    batoma: at("बाटोमा"),
    dedh: at("डेढ घण्टा"),
    jam: at("जाममा"),
    napare: at("नपरे", 1),
    k: at("हामी खुसी", 1),
  };
};

export const Traffic: React.FC = () => {
  const f = useCurrentFrame();
  const c = trafficCues();
  const run = ramp(f, c.dedh, c.napare + 6, ease.inOut); // the clock races 30 → 90 min
  const mins = 30 + 60 * run;
  const shake = useShake([c.jam], 10, 10);
  const card = (a: number, title: string, value: string, col: string, bg: string) => {
    const p = ramp(f, a, a + 9, ease.snap);
    return (
      <div style={{ opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 40}px)`, padding: "18px 26px 22px", borderRadius: 28, background: bg, border: `2px solid ${col}`, backdropFilter: "blur(16px)", width: 430, boxShadow: "0 24px 60px -24px rgba(0,0,0,.7)" }}>
        <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 34, color: "#fff", opacity: 0.85 }}>{title}</div>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 82, color: col, lineHeight: 1.05 }}>{value}</div>
      </div>
    );
  };
  const minsDev = String(Math.round(mins)).replace(/[0-9]/g, (d) => "०१२३४५६७८९"[Number(d)]);
  return (
    <AbsoluteFill style={{ transform: `translate(${shake.x}px, ${shake.y}px)` }}>
      <MediaAt a={c.from} b={c.to} src={A.ktmTraffic} grade="warm" zoom={[1.08, 1.2]} fallback={<Media src={A.ktmPotholeStreet} grade="warm" zoom={[1.15, 1.3]} dur={c.to - c.from} from={3} />} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,12,4,.6) 0%, rgba(20,12,4,.25) 35%, rgba(20,12,4,.45) 70%, rgba(10,6,2,.8) 100%)" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 470, display: "flex", justifyContent: "space-between" }}>
        {card(c.adha, "अपेक्षा", "३० मिनेट", V.greenHi, "rgba(10,40,26,.55)")}
        {card(c.dedh, "वास्तविकता", `${minsDev} मिनेट`, "#ff7a70", "rgba(60,10,10,.55)")}
      </div>
      {f >= c.dedh - 4 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", opacity: ramp(f, c.dedh - 4, c.dedh + 6) }}>
          <AnalogClock minutes={9 * 60 + mins} sec={(f * 40) % 60} size={420} glow={run} />
        </div>
      ) : null}
      {f >= c.jam ? <Slam text="जाम!" at={c.jam} size={120} top={1200} color="#ff7a70" out={c.k - 6} /> : null}
      <Tag at={c.adha + 6} top={1500} left={60}>उदाहरण मात्र · काठमाडौं</Tag>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- S07
// "एउटा खाल्डो छल्न खोज्दा अर्को खाल्डोमा bike नपरे हामी खुसी।"
// The owner's real bike POV between Sankhamul and Tinkune: pothole after pothole. A jolt on
// "खाल्डोमा"; on "bike नपरे" the road softens into a dream card: "सपना: खाल्डोबिनाको बाटो".
export const potholeCues = () => {
  const s = scenes();
  return {
    from: s.pothole,
    to: s.pharmacy,
    euta: at("एउटा खाल्डो"),
    chhal: at("छल्न खोज्दा"),
    arko: at("अर्को खाल्डोमा"),
    khaldoma: at("खाल्डोमा"),
    bike: at("bike"),
    k: at("हामी खुसी", 2),
  };
};

export const Pothole: React.FC = () => {
  const f = useCurrentFrame();
  const c = potholeCues();
  const hitAt = c.khaldoma + 2;
  const shake = useShake([hitAt], 22, 12);
  const dream = ramp(f, c.bike - 2, c.bike + 10, ease.inOut);
  const hit = Math.max(0, 1 - Math.abs(f - hitAt) / 6);
  return (
    <AbsoluteFill style={{ background: "#3a352e", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shake.x}px, ${shake.y}px) scale(${1 + hit * 0.04})`, filter: `saturate(${1 - dream * 0.55}) blur(${dream * 5}px)` }}>
        <MediaAt a={c.from} b={c.to} src={A.uPothole} grade="warm" zoom={[1.04, 1.12]} from={0.15} fallback={<Media src={A.ktmPotholeStreet} grade="warm" zoom={[1.15, 1.3]} dur={c.to - c.from} from={3} />} />
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,12,4,.55) 0%, rgba(20,12,4,.05) 30%, rgba(20,12,4,0) 60%, rgba(10,6,2,.55) 100%)" }} />
      <Slam text="एउटा छल्दा…" at={c.chhal} size={96} top={380} color="#fff" out={c.arko - 4} />
      <Slam text="अर्को!" at={c.arko} size={170} top={350} color={V.yellow} out={c.bike - 4} shadow="0 10px 40px rgba(0,0,0,.6)" />
      {f >= hitAt && f < hitAt + 14 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 110, color: "#fff", opacity: 1 - ramp(f, hitAt + 6, hitAt + 14), transform: `scale(${interpolate(ramp(f, hitAt, hitAt + 6, ease.snap), [0, 1], [1.6, 1])}) rotate(-4deg)`, textShadow: "0 8px 30px rgba(0,0,0,.7)" }}>धड्याम!</div>
      ) : null}
      {dream > 0 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", opacity: dream, transform: `scale(${interpolate(dream, [0, 1], [0.85, 1])})` }}>
          <div style={{ padding: "18px 40px 24px", borderRadius: 34, background: "rgba(255,253,248,.88)", backdropFilter: "blur(14px)", border: `3px solid ${V.greenHi}`, boxShadow: "0 30px 70px -24px rgba(0,0,0,.7)", textAlign: "center" }}>
            <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 36, color: "#4b5875" }}>सपना:</div>
            <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 80, color: V.green, lineHeight: 1.1 }}>खाल्डोबिनाको बाटो ✓</div>
          </div>
        </div>
      ) : null}
      <Tag at={c.from + 4} top={1520} left={40}>शंखमूल–तिनकुने, काठमाडौं · सामाजिक सञ्जालबाट</Tag>
    </AbsoluteFill>
  );
};
