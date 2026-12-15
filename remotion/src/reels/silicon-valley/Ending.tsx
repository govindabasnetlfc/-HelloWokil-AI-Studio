import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { LOGO_SRC } from "../traffic-jam/Chrome";
import { A } from "./assets";
import { Media, MediaAt, V } from "./kit";
import { at, scenes } from "./timing";

// S15 "देश कति विकसित भयो भनेर विदेशी investment ले मात्रै नाप्ने हो र?
// एउटा सामान्य नेपालीको जिन्दगी हिजोभन्दा आज कति सजिलो भयो भनेर पनि नापौँ न।"
// A gold counter of "खर्बौँको INVESTMENT" and a ruler; on "हो र?" it gives way to the owner's real
// video of everyday life (a child carrying water, a mud road, a doko on stone steps; the child's
// face softly blurred) in a framed card, three questions, then the closing line.
export const endingCues = () => {
  const s = scenes();
  return {
    from: s.ending,
    to: s.cta,
    desh: at("देश कति"),
    vikas: at("विकसित"),
    bides: at("विदेशी", 2),
    kharba: at("विदेशी", 2) + 4,
    inv: at("investment", 2),
    napne: at("नाप्ने"),
    hora: at("हो र?"),
    euta: at("एउटा सामान्य"),
    jindagi: at("जिन्दगी"),
    hijo: at("हिजोभन्दा"),
    aaja: at("आज कति"),
    sajilo: at("सजिलो भयो"),
    napau: at("नापौँ"),
  };
};

// Video 4 shots: [start, end] in frames from the home cut, source in-point (s), zoom. The school
// line-ups (many children's faces) and the TikTok end card are left out.
const SEGS: [number, number, number, number][] = [
  [0, 36, 0.0, 1.0], // a small child carrying a jerrycan (face softly blurred in the file; cut at 1.67 s)
  [36, 74, 4.0, 1.0], // the mud road (shot 3.9–6.63 s)
  [74, 108, 5.4, 1.0], // a bike in the mud (same shot, ends before 6.63 s)
  [108, 999, 12.1, 1.05], // a doko on stone steps (shot from 12.03 s)
];

const DIG = "०१२३४५६७८९";
const groupNe = (n: number) => {
  // Nepali grouping: last 3, then 2s (३,५०,००,००,००,०००)
  const s = String(Math.floor(n));
  const last = s.slice(-3);
  let rest = s.slice(0, -3);
  const parts: string[] = [];
  while (rest.length > 2) {
    parts.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  if (rest) parts.unshift(rest);
  return [...parts, last].join(",").replace(/[0-9]/g, (d) => DIG[Number(d)]);
};

const Ruler: React.FC<{ p: number }> = ({ p }) => (
  <svg width={900} height={120} viewBox="0 0 900 120">
    <rect x={0} y={20} width={900 * p} height={70} rx={10} fill="#E8B954" />
    {Array.from({ length: 46 }, (_, i) =>
      i * 20 < 900 * p ? <rect key={i} x={10 + i * 20} y={20} width={3} height={i % 5 === 0 ? 40 : 22} fill="#7a5a1e" /> : null,
    )}
  </svg>
);

export const Ending: React.FC = () => {
  const f = useCurrentFrame();
  const c = endingCues();
  const cnt = interpolate(f, [c.kharba - 4, c.inv + 10], [0, 350000000000], { ...clamp, easing: ease.out });
  const counterIn = ramp(f, c.bides, c.bides + 10);
  const qTurn = ramp(f, c.hora, c.hora + 12, ease.inOut);
  const home = ramp(f, c.euta - 6, c.euta + 18, ease.inOut);
  const final = ramp(f, c.hijo - 4, c.hijo + 12, ease.inOut);
  const Q: [string, number][] = [
    ["समय बचेको छ?", c.euta + 4],
    ["सेवा सहज भएको छ?", c.euta + 18],
    ["जिन्दगी सजिलो भएको छ?", c.jindagi + 4],
  ];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(90% 55% at 50% 35%, #13284f 0%, #0b1730 55%, #050b18 100%)", overflow: "hidden" }}>
      {/* part 1: the investment counter and the ruler */}
      {home < 1 ? (
        <AbsoluteFill style={{ opacity: 1 - home }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 320, textAlign: "center" }}>
            <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 84, color: "#fff", opacity: ramp(f, c.desh, c.desh + 8) }}>देश कति <span style={{ color: "#FFE2A0" }}>विकसित</span> भयो?</div>
          </div>
          {counterIn > 0 ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", opacity: counterIn * (1 - qTurn * 0.75), transform: `scale(${1 - qTurn * 0.15})` }}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 40, letterSpacing: 2, color: "#C9D3E6" }}>विदेशी</div>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 104, color: "#FFE2A0", textShadow: "0 0 40px rgba(232,185,84,.5)", lineHeight: 1.1 }}>रु. {groupNe(cnt)}</div>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 64, color: "#fff", opacity: ramp(f, c.kharba, c.kharba + 8) }}>
                खर्बौँको <span style={{ fontFamily: F.en, color: "#E8B954" }}>INVESTMENT</span>
              </div>
              <div style={{ display: "flex", justifyContent: "center", marginTop: 30, opacity: ramp(f, c.napne - 4, c.napne + 4) }}>
                <Ruler p={ramp(f, c.napne - 4, c.napne + 14, ease.out)} />
              </div>
              <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 30, color: "#C9D3E6", marginTop: 6, opacity: ramp(f, c.napne, c.napne + 8) }}>मापन मात्र यही?</div>
            </div>
          ) : null}
          {qTurn > 0 ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 1110, textAlign: "center", opacity: qTurn, transform: `scale(${interpolate(qTurn, [0, 1], [1.5, 1])})` }}>
              <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 150, color: "#ff7a70", textShadow: "0 10px 40px rgba(0,0,0,.6)" }}>हो र?</span>
            </div>
          ) : null}
        </AbsoluteFill>
      ) : null}

      {/* part 2: home at sunset */}
      {home > 0 ? (
        <AbsoluteFill style={{ opacity: home }}>
          {/* the owner's video 4: everyday life, as a montage in a framed card over its own blurred fill */}
          {SEGS.map(([a0, b0, from, zoom], k) => {
            const a = c.euta - 6 + a0, b = k === SEGS.length - 1 ? c.to : c.euta - 6 + b0;
            return (
              <MediaAt key={k} a={a} b={b} src={A.uRural} grade="warm" zoom={[zoom * 1.25, zoom * 1.32]} from={from} blur={26} fallback={<Media src={A.ktmSunset} grade="amber" zoom={[1.05, 1.12]} dur={b - a} />} />
            );
          })}
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,10,20,.78) 0%, rgba(8,10,20,.45) 40%, rgba(8,10,20,.6) 100%)" }} />
          <div style={{ position: "absolute", left: 90, top: 640, width: 900, height: 985, borderRadius: 34, overflow: "hidden", border: "4px solid rgba(255,226,160,.85)", boxShadow: "0 40px 90px -30px rgba(0,0,0,.9)", transform: `scale(${interpolate(home, [0, 1], [0.92, 1])})` }}>
            {SEGS.map(([a0, b0, from, zoom], k) => {
              const a = c.euta - 6 + a0, b = k === SEGS.length - 1 ? c.to : c.euta - 6 + b0;
              return <MediaAt key={k} a={a} b={b} src={A.uRural} grade="warm" zoom={[zoom, zoom * 1.06]} from={from} fadeIn={k ? 4 : 0} fallback={null} />;
            })}
            <div style={{ position: "absolute", left: 18, bottom: 16, padding: "4px 14px 6px", borderRadius: 10, background: "rgba(6,11,24,.62)", color: "#C9D3E6", fontFamily: F.dev, fontWeight: 600, fontSize: 22 }}>सामाजिक सञ्जालबाट · प्रतिनिधिमूलक दृश्य</div>
          </div>
          {/* the three questions, then the closing line */}
          <div style={{ position: "absolute", left: 70, right: 70, top: 300, display: "flex", flexDirection: "column", gap: 18, opacity: 1 - final }}>
            {Q.map(([q, a]) => {
              const p = ramp(f, a, a + 10, ease.snap);
              return f >= a ? (
                <div key={q} style={{ display: "flex", alignItems: "center", gap: 20, opacity: p, transform: `translateX(${(1 - p) * -40}px)` }}>
                  <span style={{ width: 52, height: 52, borderRadius: 12, border: "4px solid #FFE2A0", flexShrink: 0 }} />
                  <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 66, color: "#fff", textShadow: "0 6px 24px rgba(0,0,0,.6)" }}>{q}</span>
                </div>
              ) : null;
            })}
          </div>
          {final > 0 ? (
            <div style={{ position: "absolute", left: 60, right: 60, top: 330, textAlign: "center", opacity: final }}>
              <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 46, letterSpacing: 1, color: "#FFE2A0" }}>विकासको वास्तविक मापन</div>
              <div style={{ width: 260 * final, height: 4, background: "#E8B954", margin: "14px auto 22px", borderRadius: 2 }} />
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 84, lineHeight: 1.18, color: "#fff", textShadow: "0 8px 30px rgba(0,0,0,.6)" }}>
                <span style={{ opacity: ramp(f, c.hijo, c.hijo + 8) }}>हिजोभन्दा </span>
                <span style={{ opacity: ramp(f, c.aaja, c.aaja + 8) }}>आज </span>
                <span style={{ opacity: ramp(f, c.aaja, c.aaja + 8) }}>जिन्दगी </span>
                <span style={{ color: V.greenHi, opacity: ramp(f, c.sajilo, c.sajilo + 8) }}>कति सजिलो भयो?</span>
              </div>
            </div>
          ) : null}
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- CTA (3.5 s, local frames)
// Offers confirmed for the earlier reels: launch on 16 December, 14-day free trial, free demo.
const CHIPS = ["नजिर खोज", "कानुनी अनुसन्धान", "मस्यौदा", "मुद्दा व्यवस्थापन"];

export const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = spring({ frame: f - 2, fps, config: { damping: 12, stiffness: 150, mass: 0.8 } });
  const sweep = interpolate(f, [6, 40], [-30, 130], clamp);
  const line = (a: number, text: string, size: number, color: string, font: string) => {
    const p = ramp(f, a, a + 9, ease.out);
    return (
      <div style={{ overflow: "hidden", paddingBottom: 8 }}>
        <div style={{ fontFamily: font, fontWeight: 800, fontSize: size, color, transform: `translateY(${(1 - p) * 100}%)`, opacity: p }}>{text}</div>
      </div>
    );
  };
  const btn = spring({ frame: f - 26, fps, config: { damping: 12, stiffness: 180 } });
  return (
    <AbsoluteFill style={{ opacity: ramp(f, 0, 8) }}>
      <AbsoluteFill style={{ background: "radial-gradient(90% 55% at 50% 34%, rgba(32,53,102,.98) 0%, rgba(14,26,51,1) 55%, #050b18 100%)" }} />
      <AbsoluteFill style={{ background: `linear-gradient(115deg, rgba(232,185,84,0) ${sweep - 12}%, rgba(255,226,160,.16) ${sweep}%, rgba(232,185,84,0) ${sweep + 12}%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center" }}>
        <div style={{ transform: `scale(${0.6 + 0.4 * logo}) translateY(${(1 - logo) * 40}px)`, opacity: Math.min(1, logo * 1.5) }}>
          <Img src={LOGO_SRC} style={{ width: 540, height: "auto", filter: "drop-shadow(0 24px 50px rgba(0,0,0,.55))" }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 750, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16 }}>
        {CHIPS.map((ch, i) => {
          const p = spring({ frame: f - 8 - i * 3, fps, config: { damping: 15, stiffness: 200 } });
          return (
            <div key={ch} style={{ padding: "12px 28px 16px", borderRadius: 999, background: "rgba(255,255,255,.1)", border: "1.5px solid rgba(232,185,84,.55)", color: "#FFE2A0", fontFamily: F.dev, fontWeight: 700, fontSize: 40, transform: `translateY(${(1 - p) * 30}px)`, opacity: Math.min(1, p * 1.4) }}>
              {ch}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center" }}>
        {line(18, "Launching December 16", 60, "#fff", F.en)}
        {line(22, "14-Day Free Trial", 52, "#FFE2A0", F.en)}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1230, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "24px 60px", borderRadius: 999, background: "linear-gradient(135deg, #ff4b3e, #E3141F)", color: "#fff", fontFamily: F.en, fontWeight: 800, fontSize: 50, boxShadow: "0 24px 60px -16px rgba(227,20,31,.7), inset 0 1px 0 rgba(255,255,255,.35)", transform: `scale(${(0.7 + 0.3 * btn) * (1 + 0.025 * Math.sin(Math.max(0, f - 38) / 4))})`, opacity: Math.min(1, btn * 1.5) }}>
          Book a Free Demo
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1400, textAlign: "center" }}>
        {line(32, "Follow @HelloWokil · hellowokil.com", 44, "#C9D3E6", F.en)}
      </div>
    </AbsoluteFill>
  );
};
