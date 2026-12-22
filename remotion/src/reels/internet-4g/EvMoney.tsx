import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { Crop, Doc, L, useShake } from "./kit";
import { at, scenes } from "./timing";
import { ArbaCrore, CAP, Chip, CoinG, Curtain, Rays, Sparks, T, TowerG, devNum, keyed, sheet, sp } from "./EvParts";

// S11 "अनि यिनको आम्दानी कति छ, थाहा छ? गत आर्थिक वर्षको नौ महिनामै NTC र Ncell को जोड्दा, ५३ अर्बभन्दा बढी!
// Data बेच्नुअघि, त्यो Data चल्ने Infrastructure पनि बनाउनुपर्ने होइन र?" Real: TechPana (NTC, कूल आय
// २८ अर्ब ८५ करोड ४८ लाख) and Khabarhub (Ncell, कुल आम्दानी २४ अर्ब ३३ करोड); sum ५३ अर्ब १८ करोड ४८ लाख.
// Income, not profit: the label stays on screen with the numbers. The shop/tower drawing is a question,
// not an allegation, and is labelled as an illustration.
export const incomeCues = () => ({
  from: scenes().income,
  yinko: at("यिनको"),
  amdani: at("आम्दानी कति"),
  kati: at("कति छ, थाहा"),
  thaha: at("थाहा छ"),
  gata: at("गत आर्थिक"),
  nau: at("नौ महिनामै"),
  ntc: at("NTC र Ncell को जोड्दा"),
  ncell: at("Ncell को जोड्दा"),
  jodda: at("जोड्दा"),
  slam: at("५३ अर्बभन्दा"),
  arba: at("अर्बभन्दा"),
  badhi: at("बढी"),
  data1: at("Data बेच्नुअघि"),
  bechnu: at("बेच्नुअघि"),
  tyo: at("Data चल्ने") - 8,
  data2: at("Data चल्ने"),
  infra: at("Infrastructure"),
  banaunu: at("बनाउनुपर्ने"),
  hoina: at("होइन र"),
  to: scenes().law,
});

const NTC_HEAD = CAP("techpana-ntc-income-headline.png");
const NTC_PARA = CAP("techpana-ntc-income-total-income-para.png");
const KH_HEAD = CAP("khabarhub-ncell-income-headline.png");
const KH_PARA = CAP("khabarhub-ncell-income-total-income-para.png");
const LABEL = "NTC कूल आय + Ncell आम्दानी · नाफा होइन · पहिलो ९ महिना";

// ---------------------------------------------------------------- quiz: a slot machine for "? अर्ब"
const Reel: React.FC<{ f: number; stop: number; x: number; seed: number; speed: number }> = ({ f, stop, x, seed, speed }) => {
  const H = 300;
  const total = 40;
  const p = interpolate(f, [scenes().income, stop], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 1.6 });
  const over = f >= stop ? Math.sin((f - stop) * 0.9) * 26 * Math.exp(-(f - stop) / 5) : 0;
  const pos = p * total * speed;
  const base = Math.floor(pos);
  const frac = pos - base;
  const last = Math.round(total * speed);
  const cell = (k: number) => (k >= last ? "?" : devNum(Math.floor(rand(seed + k * 1.7) * 10)));
  const blur = f < stop - 6 ? 5 : 0;
  return (
    <div style={{ position: "absolute", left: x, top: 0, width: 236, height: H, overflow: "hidden", borderRadius: 26, background: "linear-gradient(180deg, #b9c6df 0%, #ffffff 26%, #ffffff 74%, #a9b8d6 100%)", boxShadow: "inset 0 0 0 4px rgba(9,23,47,.25)" }}>
      {[-1, 0, 1].map((d) => (
        <div key={d} style={{ position: "absolute", left: 0, right: 0, top: d * H + frac * H + over, height: H, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 270, lineHeight: 1, color: cell(base - d) === "?" ? L.red : L.ink, filter: blur ? `blur(${blur}px)` : undefined }}>
          <span style={{ transform: "translateY(14px)" }}>{cell(base - d)}</span>
        </div>
      ))}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(9,23,47,.35) 0%, rgba(9,23,47,0) 22%, rgba(9,23,47,0) 78%, rgba(9,23,47,.35) 100%)" }} />
    </div>
  );
};

const Quiz: React.FC<{ f: number; c: ReturnType<typeof incomeCues> }> = ({ f, c }) => {
  const inn = sp(f, c.from - 3, { damping: 13, stiffness: 170 });
  const pull = interpolate(f, [c.from + 2, c.from + 8, c.from + 18], [0, 1, 0], clamp);
  const jig = f < c.thaha ? Math.sin(f * 2.1) * 3 : Math.sin(f * 1.4) * 10 * Math.exp(-(f - c.thaha) / 9);
  const punch = 1 + 0.05 * ramp(f, c.from, c.gata);
  return (
    <AbsoluteFill style={{ background: L.yellow, overflow: "hidden" }}>
      <Rays c="rgba(255,255,255,.34)" cy={960} speed={0.7} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(9,23,47,.13) 5px, transparent 5.5px)", backgroundSize: "34px 34px", maskImage: "linear-gradient(180deg, transparent 45%, #000 100%)", WebkitMaskImage: "linear-gradient(180deg, transparent 45%, #000 100%)" }} />
      <AbsoluteFill style={{ transform: `scale(${punch})`, transformOrigin: "50% 48%" }}>
        <T t="यिनको आम्दानी" at={c.yinko} y={236} size={128} color={L.ink} shadow={false} mode="drop" />
        <T t="कति छ?" at={c.kati} y={380} size={168} color="#1657c9" shadow={false} />
        {/* machine */}
        <div style={{ position: "absolute", left: 90, top: 610, width: 840, height: 840, transform: `translate(${jig}px, ${(1 - inn) * 900}px)` }}>
          {/* lever */}
          <div style={{ position: "absolute", left: 826, top: 250, width: 40, height: 150, borderRadius: 12, background: "#0d2247" }} />
          <div style={{ position: "absolute", left: 850, top: 320, width: 22, height: 210, marginTop: -210, borderRadius: 11, background: "linear-gradient(90deg,#dfe8f8,#8fa3c9)", transformOrigin: "50% 100%", transform: `rotate(12deg) scaleY(${1 - pull * 1.7})` }}>
            <div style={{ position: "absolute", left: -32, top: -52, width: 86, height: 86, borderRadius: "50%", background: "radial-gradient(circle at 34% 30%, #ff9aa0, #FF414D 45%, #b81a28)", transform: `scaleY(${1 / Math.max(0.3, Math.abs(1 - pull * 1.7))})` }} />
          </div>
          <div style={{ position: "absolute", inset: 0, borderRadius: 70, background: "linear-gradient(180deg, #1d4fa8 0%, #10264b 40%, #09172F 100%)", boxShadow: "0 70px 120px -40px rgba(9,23,47,.75), inset 0 0 0 8px rgba(255,255,255,.14)" }} />
          {/* bulbs */}
          <svg width={840} height={840} style={{ position: "absolute", inset: 0 }}>
            {Array.from({ length: 44 }).map((_, i) => {
              const per = 4 * 740;
              const d = (i / 44) * per;
              const s = 740;
              const [bx, by] = d < s ? [50 + d, 36] : d < 2 * s ? [804, 50 + d - s] : d < 3 * s ? [790 - (d - 2 * s), 804] : [36, 790 - (d - 3 * s)];
              const on = (Math.floor(f / 3) + i) % 3 !== 0;
              return <circle key={i} cx={bx} cy={by} r={11} fill={on ? "#ffe88a" : "#6d5a1a"} style={on ? { filter: "drop-shadow(0 0 8px #ffd447)" } : undefined} />;
            })}
          </svg>
          <div style={{ position: "absolute", left: 80, right: 80, top: 70, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 76, lineHeight: 1.15, color: "#fff", opacity: ramp(f, c.amdani, c.amdani + 6) }}>९ महिनाको आम्दानी?</div>
          <div style={{ position: "absolute", left: 66, top: 210, width: 708, height: 300 }}>
            <Reel f={f} stop={c.thaha} x={0} seed={3} speed={1} />
            <Reel f={f} stop={c.thaha + 6} x={250} seed={17} speed={1.25} />
            <div style={{ position: "absolute", left: 492, top: 0, width: 216, height: 300, borderRadius: 26, background: L.cyan, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 122, boxShadow: "inset 0 0 0 4px rgba(255,255,255,.25)" }}>अर्ब</div>
          </div>
          <div style={{ position: "absolute", left: 66, right: 66, top: 560, display: "flex", gap: 24 }}>
            {["NTC", "Ncell"].map((n, i) => (
              <div key={n} style={{ flex: 1, height: 118, borderRadius: 24, background: i ? L.cyanHi : L.cyan, color: i ? L.ink : "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.en, fontWeight: 800, fontSize: 68, transform: `scale(${sp(f, c.yinko + i * 6)})` }}>{n}</div>
            ))}
          </div>
          <div style={{ position: "absolute", left: 180, right: 180, top: 722, height: 60, borderRadius: 30, background: "#050d1e", boxShadow: "inset 0 8px 18px rgba(0,0,0,.8)" }} />
        </div>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 16 }).map((_, i) => {
            const t = (f - c.from - 6 - i * 3.4) / 26;
            if (t < 0 || t > 1.6) return null;
            const dir = rand(i * 3.7) - 0.5;
            return <CoinG key={i} x={510 + dir * 900 * t} y={1370 - 460 * t * (1.15 - t) * (1 + rand(i)) * 1.4 + 420 * t * t} r={34 + rand(i * 2.1) * 16} spin={f * 0.35 + i} />;
          })}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- the two real figures
const Card: React.FC<{ f: number; inAt: number; side: -1 | 1; name: string; color: string; ink: string; v: number; rollEnd: number; mast: React.ReactNode; doc: React.ReactNode }> = ({ f, inAt, side, name, color, ink, v, rollEnd, mast, doc }) => {
  const s = sp(f, inAt, { damping: 15, stiffness: 190 });
  const roll = interpolate(f, [inAt + 2, rollEnd], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  return (
    <div style={{ width: 980, ...sheet, borderRadius: 30, opacity: Math.min(1, s * 1.7), transform: `translateX(${(1 - s) * side * 900}px) rotateY(${(1 - s) * side * 60 + side * 3}deg) rotateZ(${side * -0.7}deg)` }}>
      <div style={{ height: 140, background: color, color: ink, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 32px" }}>
        <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 78, letterSpacing: -1 }}>{name}</span>
        <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 82, lineHeight: 1 }}>
          <ArbaCrore v={v * roll} />
        </span>
      </div>
      {mast}
      {doc}
    </div>
  );
};

const MONTHS = ["साउन", "भदौ", "असोज", "कात्तिक", "मंसिर", "पुस", "माघ", "फागुन", "चैत", "बैशाख", "जेठ", "असार"];

const Figures: React.FC<{ f: number; c: ReturnType<typeof incomeCues> }> = ({ f, c }) => {
  const sh = useShake([c.slam, c.badhi], 26, 14);
  const lit = interpolate(f, [c.nau - 4, c.nau + 18], [0, 9], clamp);
  const up = ramp(f, c.jodda - 1, c.jodda + 13, ease.inOut);
  const bars = ramp(f, c.jodda + 2, c.slam, ease.in);
  const hit = f >= c.slam;
  const big = sp(f, c.slam, { damping: 10, stiffness: 240, mass: 0.9 });
  const W1 = 520;
  const W2 = 440;
  const monthsOut = ramp(f, c.ntc - 6, c.ntc + 6, ease.inOut);
  return (
    <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
      <AbsoluteFill style={{ background: "radial-gradient(90% 60% at 50% 45%, #123469 0%, #0a1b3b 55%, #050b1b 100%)" }} />
      <Rays c="rgba(49,133,255,.10)" cy={900} speed={0.4} />
      {hit ? <Rays c="rgba(255,212,71,.13)" cy={860} speed={-0.9} n={14} o={ramp(f, c.slam, c.slam + 6)} /> : null}

      {/* the year: twelve tiles, nine lit */}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - up, transform: `translateY(${-300 * up}px)` }}>
        <T t="आ.व. २०८२/८३" at={c.gata} x={62} w={800} y={236} size={monthsOut > 0.5 ? 74 : 108} align="left" mode="drop" out={c.ntc - 6} />
        <div style={{ position: "absolute", left: 60, top: interpolate(monthsOut, [0, 1], [400, 236]), width: 960, height: 640 }}>
          {MONTHS.map((m, i) => {
                      // big 3×4 grid → compact 6×2 strip
            const x0 = (i % 3) * 326;
            const y0 = Math.floor(i / 3) * 196;
            const x1 = (i % 6) * 161;
            const y1 = Math.floor(i / 6) * 84;
            const p = sp(f, c.gata + 1 + i * 1.3, { damping: 14, stiffness: 240 });
            const on = i < lit;
            const pop = on ? 1 + 0.14 * Math.exp(-Math.max(0, f - (c.nau - 4 + (i * 22) / 9)) / 3) : 1;
            const big3 = 1 - monthsOut;
            return (
              <div
                key={m}
                style={{
                  position: "absolute",
                  left: x0 * big3 + x1 * monthsOut,
                  top: y0 * big3 + y1 * monthsOut,
                  width: 308 * big3 + 151 * monthsOut,
                  height: 178 * big3 + 74 * monthsOut,
                  borderRadius: 26 * big3 + 16 * monthsOut,
                  background: on ? L.yellow : "rgba(169,205,255,.10)",
                  border: on ? "none" : "2px solid rgba(169,205,255,.25)",
                  color: on ? L.ink : "rgba(201,211,230,.55)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: F.dev,
                  fontWeight: 800,
                  fontSize: 66 * big3 + 36 * monthsOut,
                  transform: `perspective(700px) rotateX(${(1 - p) * -95}deg) scale(${pop})`,
                  opacity: Math.min(1, p * 2),
                  boxShadow: on ? "0 18px 44px -18px rgba(255,212,71,.7)" : undefined,
                }}
              >
                {m}
              </div>
            );
          })}
        </div>
        <T t="९ महिनामै" at={c.nau} y={1212} size={214} color={L.yellow} glow="rgba(255,212,71,.4)" out={c.ntc - 7} />
      </div>

      {/* captures */}
      <AbsoluteFill style={{ perspective: 1600, perspectiveOrigin: "50% 40%" }}>
        <div style={{ position: "absolute", left: 50, top: 440 + 150 * (1 - ramp(f, c.ncell - 9, c.ncell + 3, ease.inOut)) - 204 * up, transformOrigin: "0% 0%", transform: `scale(${1 - 0.515 * up})` }}>
          <Card
            f={f}
            inAt={c.ntc - 5}
            side={-1}
            name="NTC"
            color={L.cyan}
            ink="#fff"
            v={2885}
            rollEnd={c.ntc + 17}
            mast={
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 30px 4px" }}>
                <Crop src={NTC_HEAD} srcW={1290} crop={[440, 34, 396, 96]} w={260} />
                <Crop src={NTC_HEAD} srcW={1290} crop={[318, 468, 412, 66]} w={400} />
              </div>
            }
            doc={
              <Doc
                src={NTC_PARA}
                srcW={1198}
                srcH={466}
                w={980}
                h={132}
                keys={[{ at: 0, r: [0, 301, 1198, 160] }]}
                marks={[{ at: c.ntc + 3, r: [585, 311, 597, 60], dur: 13 }, { at: c.ntc + 15, r: [14, 383, 170, 60], dur: 5 }]}
              />
            }
          />
        </div>
        <div style={{ position: "absolute", left: 50 + 505 * up, top: 858 - 622 * up, transformOrigin: "0% 0%", transform: `scale(${1 - 0.515 * up})` }}>
          <Card
            f={f}
            inAt={c.ncell - 8}
            side={1}
            name="Ncell"
            color={L.cyanHi}
            ink={L.ink}
            v={2433}
            rollEnd={c.jodda}
            mast={
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 30px 4px" }}>
                <Crop src={KH_HEAD} srcW={1290} crop={[386, 254, 428, 68]} w={330} style={{ borderRadius: 8 }} />
                <Crop src={KH_HEAD} srcW={1290} crop={[74, 1144, 316, 58]} w={330} />
              </div>
            }
            doc={
              <Doc
                src={KH_PARA}
                srcW={1022}
                srcH={244}
                w={980}
                h={142}
                keys={[{ at: 0, r: [0, 11, 1022, 148] }]}
                marks={[{ at: c.ncell - 1, r: [388, 22, 616, 60], dur: 13 }]}
              />
            }
          />
        </div>
      </AbsoluteFill>
      <Chip t="स्रोत: TechPana, Khabarhub" at={c.ntc + 6} y={1300} size={38} tone="dark" out={c.jodda + 2} />

      {/* the two bars run at each other and fuse */}
      {f >= c.jodda ? (
        <>
          {!hit ? (
            <>
              <div style={{ position: "absolute", left: 60 - (1 - bars) * 760 * (1 - ramp(f, c.jodda, c.jodda + 6) * 0.87), top: 560, width: W1, height: 230, borderRadius: "40px 8px 8px 40px", background: "linear-gradient(180deg,#6aa8ff,#3185FF 55%,#1657c9)", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: "0 30px 80px -20px rgba(49,133,255,.8)" }}>
                <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 64, lineHeight: 1 }}>NTC</div>
                <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 62, lineHeight: 1.3 }}><ArbaCrore v={2885} /></div>
              </div>
              <div style={{ position: "absolute", left: 580 + (1 - bars) * 760 * (1 - ramp(f, c.jodda, c.jodda + 6) * 0.87), top: 560, width: W2, height: 230, borderRadius: "8px 40px 40px 8px", background: "linear-gradient(180deg,#e6f0ff,#a9cdff 55%,#7ba9ea)", color: L.ink, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: "0 30px 80px -20px rgba(169,205,255,.6)" }}>
                <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 64, lineHeight: 1 }}>Ncell</div>
                <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 62, lineHeight: 1.3 }}><ArbaCrore v={2433} /></div>
              </div>
              <T t="+" at={c.jodda} y={840} size={420} color={L.yellow} glow="rgba(255,212,71,.5)" />
            </>
          ) : (
            <>
              <div style={{ position: "absolute", left: 60, top: 520, width: 960, height: 120, borderRadius: 34, overflow: "hidden", display: "flex", transform: `scale(${1 + 0.12 * Math.exp(-(f - c.slam) / 4)}, ${1 + 0.5 * Math.exp(-(f - c.slam) / 4)})`, boxShadow: "0 0 90px -10px rgba(255,212,71,.75)" }}>
                <div style={{ width: W1, background: "linear-gradient(180deg,#6aa8ff,#3185FF 55%,#1657c9)", color: "#fff", fontFamily: F.en, fontWeight: 800, fontSize: 62, display: "flex", alignItems: "center", justifyContent: "center" }}>NTC</div>
                <div style={{ width: W2, background: "linear-gradient(180deg,#e6f0ff,#a9cdff 55%,#7ba9ea)", color: L.ink, fontFamily: F.en, fontWeight: 800, fontSize: 62, display: "flex", alignItems: "center", justifyContent: "center" }}>Ncell</div>
                <div style={{ position: "absolute", top: 0, bottom: 0, width: 160, left: ((f - c.slam) * 42) % 1500 - 200, background: "linear-gradient(100deg, transparent, rgba(255,255,255,.6), transparent)" }} />
              </div>
              <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 470, lineHeight: 1.05, color: L.yellow, transform: `scale(${(2.1 - 1.1 * big) * (1 + 0.012 * Math.sin(f / 3))})`, textShadow: "0 0 90px rgba(255,212,71,.5), 0 30px 80px rgba(0,0,0,.6)" }}>५३</div>
              <T t="अर्बभन्दा बढी!" at={c.arba} y={1098} size={160} mode="rise" />
              <Chip t="रु. ५३ अर्ब १८ करोड+" at={c.badhi} y={1296} size={78} />
            </>
          )}
        </>
      ) : null}
      <Sparks at={c.slam} x={580} y={600} n={46} v={38} life={26} seed={3} />
      <Sparks at={c.slam + 2} x={580} y={600} n={26} v={26} life={26} c="#fff" seed={8} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {hit
          ? Array.from({ length: 26 }).map((_, i) => {
              const k = f - c.slam - (i % 9) * 3.5;
              if (k < 0) return null;
              const x = (i * 173) % 1080;
              const y = -80 + k * (17 + rand(i) * 12);
              return y < 2000 ? <CoinG key={i} x={x} y={y} r={26 + rand(i * 3) * 18} spin={f * 0.22 + i} o={y < 430 ? 0.22 : x > 250 && x < 830 ? 0.35 : 0.95} /> : null;
            })
          : null}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- shop first, tower half built
const Shop: React.FC<{ f: number; c: ReturnType<typeof incomeCues> }> = ({ f, c }) => {
  const ground = 1440;
  const kx = keyed(f, [[c.data1, 270], [c.tyo - 2, 800, 22], [c.banaunu - 2, 540, 22]]);
  const kz = keyed(f, [[c.data1, 1.62], [c.tyo - 2, 1.5, 22], [c.banaunu - 2, 1.0, 22]]);
  const ky = keyed(f, [[c.data1, 1120], [c.tyo - 2, 1060, 22], [c.banaunu - 2, 960, 22]]);
  const ghost = ramp(f, c.infra, c.infra + 16, ease.inOut);
  const packs = Array.from({ length: 12 }).map((_, i) => ({ t: f - (c.data1 - 14 + i * 9), i }));
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #0a1c40 0%, #16407f 52%, #3d78c9 76%, #7fb0ea 100%)", overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540 960) scale(${kz}) translate(${-kx} ${-ky})`}>
          {/* hills and city */}
          <path d="M-400 1240 L-150 1100 L40 1190 L250 1040 L470 1180 L700 1070 L900 1180 L1100 1080 L1500 1240 V1500 H-400Z" fill="#12356c" opacity={0.75} />
          {Array.from({ length: 20 }).map((_, i) => (
            <rect key={i} x={-300 + i * 86} y={ground - 90 - rand(i * 3.3) * 150} width={74} height={260} fill={i % 2 ? "#0f2c5b" : "#143768"} />
          ))}
          <rect x={-600} y={ground} width={2400} height={900} fill="#0a1a38" />
          <rect x={-600} y={ground} width={2400} height={14} fill="#2f5da6" />

          {/* ---- data shop ---- */}
          <g>
            <rect x={60} y={930} width={430} height={ground - 930} rx={26} fill="#f4f8ff" />
            <rect x={60} y={930} width={430} height={ground - 930} rx={26} fill="none" stroke="#1657c9" strokeWidth={10} />
            {/* sign */}
            <rect x={84} y={790} width={382} height={118} rx={26} fill={L.cyan} />
            <text x={275} y={880} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={88} fill="#fff" letterSpacing={6}>DATA</text>
            {/* awning */}
            {Array.from({ length: 7 }).map((_, i) => (
              <path key={i} d={`M${46 + i * 65.500} 920 h65.500 v66 a32.750 32.750 0 0 1 -65.500 0Z`} fill={i % 2 ? "#fff" : L.red} />
            ))}
            {/* shelf of packs */}
            {[0, 1].map((r) =>
              [0, 1, 2, 3].map((k) => (
                <g key={`${r}${k}`} transform={`translate(${92 + k * 94} ${1044 + r * 112})`}>
                  <rect width={82} height={94} rx={14} fill={(r + k) % 2 ? "#ffd447" : "#37e9b0"} />
                  <text x={41} y={61} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={36} fill={L.ink}>4G</text>
                </g>
              )),
            )}
            <rect x={60} y={1276} width={430} height={26} fill="#1657c9" />
            <rect x={100} y={1326} width={250} height={90} rx={18} fill="#0b1a35" />
            <text x={225} y={1386} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={46} fill="#fff">किन्नुस्</text>
            <circle cx={424} cy={1371} r={34} fill={L.green} stroke="#fff" strokeWidth={6} opacity={0.7 + 0.3 * Math.sin(f / 2.5)} />
          </g>
          {/* coins falling into the shop */}
          {Array.from({ length: 14 }).map((_, i) => {
            const t = ((f - c.data1 + 40 + i * 7) % 46) / 46;
            const wy = 420 + t * t * 390;
            // coins fade in below the headline, never behind it
            const sy = 960 + (wy - ky) * kz;
            const lim = f < c.tyo ? 385 : f < c.infra ? 480 : 625;
            return <CoinG key={i} x={130 + (i * 71) % 300} y={wy} r={25} spin={f * 0.3 + i * 1.3} o={t > 0.96 ? 0 : interpolate(sy, [lim, lim + 60], [0, 1], clamp)} />;
          })}
          {/* packs shooting out of the counter */}
          {packs.map(({ t, i }) => {
            if (t < 0 || t > 200) return null;
            const land = ground - 26 - Math.floor(i / 4) * 54;
            const px = 500 + Math.min(1, t / 16) * (18 + (i % 4) * 34);
            const py = t < 16 ? 1290 - 230 * Math.sin((t / 16) * Math.PI) + (land - 1290) * (t / 16) : land;
            return (
              <g key={i} transform={`translate(${px} ${py}) rotate(${t < 16 ? t * 22 : (rand(i) - 0.5) * 16})`}>
                <rect x={-26} y={-28} width={52} height={56} rx={10} fill={i % 2 ? "#ffd447" : "#37e9b0"} stroke={L.ink} strokeWidth={2.5} />
                <text y={9} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={23} fill={L.ink}>4G</text>
              </g>
            );
          })}

          {/* ---- tower under construction; its planned top fades out before it reaches the headline ---- */}
          <defs>
            <linearGradient id="evTowerFade" gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={ky + (590 - 960) / kz} y2={ky + (650 - 960) / kz}>
              <stop offset="0" stopColor="#000" />
              <stop offset="1" stopColor="#fff" />
            </linearGradient>
            <mask id="evTowerMask" maskUnits="userSpaceOnUse" x={500} y={0} width={700} height={1600}>
              <rect x={500} y={0} width={700} height={1600} fill="url(#evTowerFade)" />
            </mask>
          </defs>
          <g mask="url(#evTowerMask)">
          <TowerG x={812} y={ground} h={760} base={240} top={44} secs={9} built={4 + 0.6 * ramp(f, c.data2, c.infra)} ghost={ghost} c="#e6eefc" sw={9} antennas={false} />
          {/* ghost antenna */}
          <g opacity={ghost * (0.6 + 0.3 * Math.sin(f / 5))} stroke="#a9cdff" strokeWidth={5} strokeDasharray="12 10" fill="none">
            <rect x={778} y={612} width={22} height={90} rx={8} />
            <rect x={824} y={612} width={22} height={90} rx={8} />
          </g>
          </g>
          {/* scaffolding */}
          <g stroke="#d99a3a" strokeWidth={9} strokeLinecap="round">
            {[660, 760, 864, 964].map((x) => (
              <line key={x} x1={x} x2={x} y1={ground} y2={1020} />
            ))}
            {[1040, 1150, 1260, 1370].map((y) => (
              <g key={y}>
                <line x1={640} x2={984} y1={y} y2={y} />
                <rect x={636} y={y - 8} width={352} height={16} fill="#8a5a24" stroke="none" rx={4} />
              </g>
            ))}
            <line x1={660} y1={1150} x2={760} y2={1040} strokeWidth={5} />
            <line x1={864} y1={1260} x2={964} y2={1150} strokeWidth={5} />
            <line x1={660} y1={1370} x2={760} y2={1260} strokeWidth={5} />
          </g>
          {/* worker, hammering slowly */}
          <g transform="translate(700 1032)">
            <rect x={-20} y={-74} width={40} height={52} rx={12} fill="#ff8a3a" />
            <rect x={-17} y={-26} width={13} height={26} fill="#22314f" />
            <rect x={4} y={-26} width={13} height={26} fill="#22314f" />
            <circle cx={0} cy={-90} r={17} fill="#b77b55" />
            <path d="M-22 -94 a22 20 0 0 1 44 0Z" fill={L.yellow} />
            <g transform={`translate(16 -62) rotate(${-50 + 55 * Math.abs(Math.sin(f / 7))})`}>
              <rect x={0} y={-6} width={38} height={12} rx={6} fill="#b77b55" />
              <rect x={34} y={-26} width={8} height={40} rx={3} fill="#8a5a24" />
              <rect x={26} y={-34} width={24} height={14} rx={3} fill="#c9d3e6" />
            </g>
          </g>
          {/* board */}
          <g transform={`translate(812 ${1330}) scale(${sp(f, c.data2, { damping: 11 })})`}>
            <rect x={-132} y={-46} width={264} height={92} rx={16} fill={L.yellow} stroke={L.ink} strokeWidth={7} />
            <text y={17} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={50} fill={L.ink}>बन्दै छ…</text>
          </g>
        </g>
      </svg>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,11,24,.9) 0%, rgba(5,11,24,.6) 17%, rgba(5,11,24,0) 29%)" }} />
      <T t="Data बेच्नुअघि…" at={c.data1} y={232} x={62} w={900} size={120} align="left" mode="left" />
      <T t="Data चल्ने" at={c.tyo} y={376} x={62} w={900} size={84} align="left" mode="rise" color={L.cyanHi} />
      <T t="Infrastructure?" at={c.infra} y={470} x={62} w={960} size={124} align="left" color={L.yellow} glow="rgba(255,212,71,.35)" />
    </AbsoluteFill>
  );
};

export const Income: React.FC = () => {
  const f = useCurrentFrame();
  const c = incomeCues();
  // twelve vertical blinds (the months) turn away from the yellow quiz
  const blinds = Array.from({ length: 12 }).map((_, i) => ramp(f, c.gata - 8 + i * 0.7, c.gata + 1 + i * 0.7, ease.inOut));
  const showQuiz = blinds.some((b) => b < 1);
  const shopIn = ramp(f, c.data1 - 6, c.data1 + 5, ease.inOut);
  return (
    <AbsoluteFill style={{ background: L.night, overflow: "hidden" }}>
      {f >= c.gata - 8 && shopIn < 1 ? <Figures f={f} c={c} /> : null}
      {showQuiz ? (
        <AbsoluteFill style={{ clipPath: blinds[0] <= 0 ? undefined : `polygon(${blinds.map((b, i) => { const x0 = i * 90 + 90 * b; const x1 = i * 90 + 90; return `${x0}px 0px, ${x1}px 0px, ${x1}px 1920px, ${x0}px 1920px, ${x0}px 0px`; }).join(", ")})` }}>
          <Quiz f={f} c={c} />
        </AbsoluteFill>
      ) : null}
      {/* the shop rises like a shutter from below */}
      {shopIn > 0 ? (
        <AbsoluteFill style={{ transform: `translateY(${(1 - shopIn) * 1920}px)`, boxShadow: "0 -40px 90px rgba(0,0,0,.6)" }}>
          <Shop f={f} c={c} />
        </AbsoluteFill>
      ) : null}
      {f >= c.gata + 6 ? <Chip t={LABEL} at={c.gata + 6} y={1494} size={35} tone="dark" /> : null}
      <Chip t="प्रतीकात्मक चित्रण" at={c.data1 + 6} y={140} size={32} tone="dark" style={{ justifyContent: "flex-start" }} />
      <Curtain o={ramp(f, c.to - 5, c.to, ease.in)} />
    </AbsoluteFill>
  );
};
