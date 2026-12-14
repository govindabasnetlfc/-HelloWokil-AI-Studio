import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { AnalogClock } from "../traffic-jam/CityUI";
import { Street } from "../traffic-jam/CharStreet";
import { Motorbike, Puffs } from "../traffic-jam/CharVehicles";
import { ikSide, PROP, SidePerson, type Limb3, type Prop, type SidePose } from "../traffic-jam/RigSide";
import { A } from "./assets";
import { CITIZEN, CITIZEN_RIDER, KhushiMeter, KhushiStamp, Media, Slam, Tag, V, useShake } from "./kit";
import { at, scenes } from "./timing";

// S05–S07 of the "हामी खुसी" run. A six-segment "नेपालीको खुसी" meter (plainly a joke, labelled
// "व्यंग्य मात्र · सर्वेक्षण होइन") is introduced big in the middle, flies to the corner and lights
// one segment on every "हामी खुसी"; the sixth on "हामी झन् खुसी!" fills it.

export const khushiCues = () => ({
  k: [at("हामी खुसी", 1), at("हामी खुसी", 2), at("हामी खुसी", 3), at("हामी खुसी", 4), at("हामी खुसी", 5), at("झन् खुसी!")],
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
      {k.slice(0, 5).map((a, i) => (f >= a && f < a + 26 ? <KhushiStamp key={i} at={a} top={1360} /> : null))}
      {f >= k[5] && f < scenes().law ? <KhushiStamp at={k[5]} text="हामी झन् खुसी!" top={1180} big /> : null}
      {f >= k[5] ? <Confetti at={k[5]} /> : null}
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
// "हामी नेपाली जनतालाई खुसी बनाउन अहिले त्यति ठूलो कुरा गर्नै पर्दैन के।"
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
      <Media src={A.ktmSwayambhu} grade="warm" zoom={[1.1, 1.2]} dur={c.to - c.from} fallback={<AbsoluteFill style={{ background: "#d9bf93" }} />} />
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
      <Media src={A.ktmTraffic} grade="warm" zoom={[1.08, 1.2]} dur={c.to - c.from} fallback={<Media src={A.ktmPotholeStreet} grade="warm" zoom={[1.15, 1.3]} dur={c.to - c.from} from={3} />} />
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
// The citizen on his bike (white helmet) dodges one pothole and drops into the next: a jolt and
// a splash, no fall. Then the road turns smooth: "खाल्डोबिनाको बाटो".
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

const S = 0.235;
const ridePose = (P: Prop, s: number, lean: number, foot: [number, number], grip: [number, number], armDefault: Limb3): SidePose => {
  const ft: [number, number] = [foot[0] / s, foot[1] / s - P.ankle];
  const [th, fl] = ikSide(ft[0], ft[1], P.thigh, P.shin, 1);
  const r = (-lean * Math.PI) / 180;
  const gx = grip[0] / s, gy = grip[1] / s;
  const lx = gx * Math.cos(r) - gy * Math.sin(r), ly = gx * Math.sin(r) + gy * Math.cos(r);
  const [sh, f2] = ikSide(lx - 4, ly - (-P.torso + 16), P.upper, P.fore + 18, -1);
  const arm: Limb3 = [sh, -f2, 8];
  void armDefault;
  return { lean, head: 0, legN: [th, fl, 0], legF: [th - 4, fl - 2, 0], armN: arm, armF: [arm[0] - 3, arm[1], arm[2]] };
};

const Hole: React.FC<{ x: number; y: number; w: number; fade: number; splash?: number }> = ({ x, y, w, fade, splash = 0 }) => (
  <g opacity={fade}>
    <ellipse cx={x} cy={y + 1.5} rx={w / 2 + 6} ry={8.5} fill="#8a7a60" opacity={0.7} />
    <ellipse cx={x} cy={y} rx={w / 2} ry={7} fill="#241f19" />
    <ellipse cx={x + 2} cy={y + 1.6} rx={w / 2 - 7} ry={4.6} fill="#4d6574" opacity={0.85} />
    <ellipse cx={x - 4} cy={y + 0.4} rx={w / 5} ry={1.1} fill="#a9c3d1" opacity={0.6} />
    {splash > 0 && splash < 1
      ? Array.from({ length: 9 }, (_, i) => {
          const a = Math.PI * (0.1 + 0.8 * (i / 8));
          const d = 6 + splash * 26;
          return <circle key={i} cx={x - Math.cos(a) * d} cy={y - Math.sin(a) * d * 0.9 + splash * splash * 14} r={1.8 * (1 - splash)} fill="#9fb7c4" />;
        })
      : null}
  </g>
);

export const Pothole: React.FC = () => {
  const f = useCurrentFrame();
  const c = potholeCues();
  const t = f - c.from;
  const speed = 4.2;
  const x = t * speed;
  const r = 24;
  const rot = ((x / r) * 180) / Math.PI;
  // pothole 1 reaches the bike as he swerves; pothole 2 is hit on "खाल्डोमा"
  const hitAt = c.khaldoma + 2;
  const BIKE_X = 214;
  const P1 = BIKE_X + 65 + (c.chhal + 4 - c.from) * speed;
  const P2 = BIKE_X + 65 + (hitAt - c.from) * speed;
  const swerve = Math.min(ramp(f, c.chhal - 6, c.chhal + 6, ease.inOut), 1 - ramp(f, c.chhal + 18, c.chhal + 30, ease.inOut));
  const drop = Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - hitAt) / 12)) * Math.PI)) * (f >= hitAt ? 1 : 0);
  const shake = useShake([hitAt], 18, 12);
  const smooth = ramp(f, c.bike - 2, c.bike + 12, ease.inOut);
  const bob = 1.2 + Math.sin(t * 0.9) * 0.8 + Math.sin(t * 2.3) * 0.4 + drop * 10 * (1 - smooth);
  const hip: [number, number] = [-36, -106];
  const pose = ridePose(PROP.adult, S, 16 + drop * 10, [-14 - hip[0] + 4, -46 - hip[1]], [36 - hip[0], -128 - hip[1]], [40, 60, 0]);
  const k = 3.4;
  const top = 300;
  const splash = interpolate(f, [hitAt, hitAt + 16], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#6f9ccb 0px, #8fb6da 330px, #6d655a 1300px, #3a352e 1920px)", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shake.x}px, ${shake.y}px)` }}>
        {/* road continues below the street */}
        <div style={{ position: "absolute", top: top + 300 * k - 4, left: 0, right: 0, bottom: 0, background: smooth > 0.5 ? "linear-gradient(#3b3f47, #23262c)" : "linear-gradient(#5d564b, #3a352e)" }}>
          {Array.from({ length: 7 }, (_, i) => {
            const off = ((x * k) % 300 + 300) % 300;
            return <div key={i} style={{ position: "absolute", top: 60 + (i % 3) * 120, left: i * 300 - off - 60, width: 70 + (i % 2) * 30, height: 18, borderRadius: 10, background: "#2b2620", opacity: 0.55 * (1 - smooth) }} />;
          })}
        </div>
        <svg viewBox="0 0 420 300" width={420 * k} height={300 * k} style={{ position: "absolute", left: (1080 - 420 * k) / 2, top, display: "block" }}>
          <Street id="sv-pt-st" x={x} kind="shops" road />
          {/* rough, dusty surface until the road turns smooth */}
          <rect x={0} y={226} width={420} height={74} fill="#8a7a60" opacity={0.42 * (1 - smooth)} />
          {smooth > 0 ? <rect x={0} y={226} width={420} height={74} fill="#2f333b" opacity={smooth * 0.85} /> : null}
          {smooth > 0 ? Array.from({ length: 6 }, (_, i) => <rect key={i} x={((i * 120 - x) % 420 + 420) % 420 - 60} y={286} width={60} height={5} rx={2} fill="#f2f0e6" opacity={0.8 * smooth} />) : null}
          <Hole x={P1 - x} y={276} w={66} fade={1 - smooth} />
          <Hole x={P2 - x} y={276} w={72} fade={1 - smooth} splash={splash} />
          {[0.31, 0.57, 0.83, 1.17].map((q, i) => (
            <Hole key={i} x={P2 - x + 160 + q * 300} y={270 + (i % 2) * 8} w={30 + (i % 3) * 8} fade={(1 - smooth) * 0.9} />
          ))}
          <g transform={`translate(${BIKE_X} ${270 - swerve * 30 + drop * 9}) scale(${1 - swerve * 0.08})`}>
            <Puffs x={-104} y={-34} f={t} speed={speed} scale={0.8} />
            <Motorbike id="sv-pt-m" rot={rot} bob={bob}>
              <g transform={`translate(${hip[0]} ${hip[1]}) scale(${S})`}>
                <SidePerson id="sv-pt-p" pose={pose} outfit={CITIZEN} head={CITIZEN_RIDER} f={t} />
              </g>
            </Motorbike>
          </g>
        </svg>
      </div>
      <Slam text="एउटा छल्दा…" at={c.chhal} size={96} top={360} color="#fff" out={c.arko - 4} />
      <Slam text="अर्को!" at={c.arko} size={170} top={340} color={V.yellow} out={c.bike - 4} shadow="0 10px 40px rgba(0,0,0,.6)" />
      {smooth > 0 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 400, display: "flex", justifyContent: "center", opacity: smooth }}>
          <div style={{ padding: "8px 32px 16px", borderRadius: 20, background: "rgba(10,40,26,.7)", border: `2px solid ${V.greenHi}`, fontFamily: F.dev, fontWeight: 800, fontSize: 72, color: V.greenHi }}>खाल्डोबिनाको बाटो ✓</div>
        </div>
      ) : null}
      <Tag at={c.from + 4} top={1520} left={40}>प्रतिनिधिमूलक दृश्य</Tag>
    </AbsoluteFill>
  );
};
