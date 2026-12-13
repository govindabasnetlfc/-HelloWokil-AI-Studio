import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import nepal from "../women-safety/nepal-outline.json";
import { FOOT } from "./assets";
import geo from "./geo.json";
import { Glass, K, Label, PaperBg, SpokenLine, dev, usePop } from "./kit";
import { Shade, ShotAt } from "./media";
import { at } from "./timing";

// S09 + S10: the Green Dot trial in Kentucky (Coker et al., 2017) and the Gandaki trial in Nawalpur
// (Clark et al., 2024). Maps: US Census via us-atlas, Natural Earth outline of Nepal, Gandaki districts
// from sthaniya.gov.np via nepal-geojson. School dots are symbolic (the study does not publish sites).
export const researchCues = () => ({
  usa: at("अमेरिकाका"),
  n26: at("२६"),
  training: at("training"),
  fourth: at("चौथो"),
  rate: at("दर २१"),
  n21: at("२१"),
  kam: at("कम देखियो"),
  nepal: at("नेपालकै"),
  gandaki: at("गण्डकीमा"),
  behav: at("व्यवहार"),
  partner: at("पार्टनरबाट"),
  n27: at("२७"),
  ghatyo: at("घट्यो।"),
  end: at("अब सरकार"),
});

type G = { us: Record<string, number[][][]>; kySchools: [number, number][]; kyBox: number[]; gandaki: Record<string, number[][][]>; nawalpur: [number, number] };
const GEO = geo as unknown as G;
const poly = (r: number[][]) => r.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ") + "Z";
const US_PATHS = Object.entries(GEO.us).map(([id, rings]) => ({ id, d: rings.map(poly).join(" ") }));
const GANDAKI = Object.values(GEO.gandaki).map((rings) => rings.map(poly).join(" "));

const Bars: React.FC<{ at: number; a: [string, number]; b: [string, number]; badge: string; badgeAt: number; color: string }> = ({ at: s, a, b, badge, badgeAt, color }) => {
  const f = useCurrentFrame();
  const p = usePop(s, true);
  const g1 = ramp(f, s + 2, s + 18, ease.out);
  const g2 = ramp(f, s + 8, s + 24, ease.out);
  const bp = usePop(badgeAt);
  const row = (label: string, v: number, g: number, col: string) => (
    <div style={{ marginBottom: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.dev, fontWeight: 700, fontSize: 32, color: K.ink }}>
        <span>{label}</span>
        <span style={{ fontWeight: 800 }}>{dev(Math.round(v * g))}</span>
      </div>
      <div style={{ height: 34, borderRadius: 17, background: "rgba(14,26,51,.08)", marginTop: 6 }}>
        <div style={{ width: `${v * g}%`, height: "100%", borderRadius: 17, background: col }} />
      </div>
    </div>
  );
  return (
    <div style={{ position: "relative", opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 50}px)` }}>
      <Glass light style={{ padding: "26px 32px 14px" }}>
        {row(a[0], a[1], g1, "#9aa3b5")}
        {row(b[0], b[1], g2, color)}
      </Glass>
      {f >= badgeAt ? (
        <div style={{ position: "absolute", right: -10, top: -70, padding: "12px 30px 16px", borderRadius: 999, background: color, color: "#fff", fontFamily: F.dev, fontWeight: 800, fontSize: 64, transform: `scale(${bp}) rotate(-4deg)`, boxShadow: "0 20px 40px -14px rgba(0,0,0,.45)" }}>
          {badge}
        </div>
      ) : null}
    </div>
  );
};

export const Research: React.FC = () => {
  const f = useCurrentFrame();
  const c = researchCues();
  // camera over the US map (units: x 0..460, y 0..250), then a pan to Nepal
  const usZoom = interpolate(f, [c.usa + 4, c.n26 + 4], [2.2, 11], { ...clamp, easing: ease.inOut });
  const [x0, y0, x1, y1] = GEO.kyBox;
  const kx = (x0 + x1) / 2;
  const ky = (y0 + y1) / 2;
  const fcx = interpolate(f, [c.usa + 4, c.n26 + 4], [230, kx], { ...clamp, easing: ease.inOut });
  const fcy = interpolate(f, [c.usa + 4, c.n26 + 4], [125, ky], { ...clamp, easing: ease.inOut });
  const pan = ramp(f, c.nepal - 6, c.nepal + 10, ease.inOut);
  const usDim = c.kam + 20;
  const intro = f < c.usa + 6;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: K.ivory }}>
      <PaperBg drift={f * 0.2} />
      {/* US school hallway (stock) as the first beat */}
      {FOOT.usSchool && f < c.n26 + 4 ? (
        <AbsoluteFill style={{ opacity: interpolate(f, [c.n26 - 6, c.n26 + 2], [1, 0], clamp) }}>
          <ShotAt a={c.usa - 6} b={c.n26 + 4} src={FOOT.usSchool} grade="day" zoom={[1.1, 1.2]} />
          <Shade top={0.4} bottom={0.4} />
          <div style={{ position: "absolute", top: 1100, left: 50, right: 50 }}>
            <SpokenLine words={[["अमेरिकाका", c.usa]]} size={130} />
          </div>
        </AbsoluteFill>
      ) : null}

      {!intro ? (
        <AbsoluteFill style={{ transform: `translateX(${-pan * 1080}px)` }}>
          {/* --- USA / Kentucky --- */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <g transform={`translate(540 760) scale(${usZoom}) translate(${-fcx} ${-fcy})`}>
              {US_PATHS.map(({ id, d }) => (
                <path key={id} d={d} fill={id === "21" ? K.goldHi : "#ece3cf"} stroke={id === "21" ? K.gold : "#b9ad93"} strokeWidth={id === "21" ? 2.2 / usZoom * 2 : 1.2 / usZoom * 2} />
              ))}
              {GEO.kySchools.map(([x, y], i) => {
                const a = c.n26 + 2 + i * 0.6;
                const s = ramp(f, a, a + 6, ease.out);
                const trained = i % 2 === 0;
                const lit = trained && f >= c.training;
                return <circle key={i} cx={x} cy={y} r={(0.95 * s) * (lit ? 1.2 : 1)} fill={lit ? K.green : f >= c.training ? "#8a90a0" : K.ink} stroke="#fff" strokeWidth={0.25} />;
              })}
            </g>
          </svg>
          <div style={{ position: "absolute", left: 50, top: 260, display: "flex", flexDirection: "column", gap: 14 }}>
            <Label at={c.usa + 6} tone="light" size={30}>
              केन्टकी, अमेरिका
            </Label>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 120, color: K.ink, opacity: ramp(f, c.n26, c.n26 + 8) }}>
            {dev(Math.round(interpolate(f, [c.n26, c.n26 + 16], [0, 26], clamp)))} विद्यालय
          </div>
          {f >= c.training ? (
            <div style={{ position: "absolute", left: 60, right: 60, top: 1010, display: "flex", justifyContent: "center", gap: 26, opacity: ramp(f, c.training, c.training + 8), fontFamily: F.dev, fontWeight: 700, fontSize: 30, color: K.ink }}>
              <span>
                <span style={{ color: K.green }}>●</span> १३: Green Dot training
              </span>
              <span>
                <span style={{ color: "#8a90a0" }}>●</span> १३: तुलना
              </span>
            </div>
          ) : null}
          {f >= c.fourth ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 1080, display: "flex", justifyContent: "center", gap: 14 }}>
              {[1, 2, 3, 4].map((y) => {
                const on = f >= c.fourth + (y - 1) * 3;
                return (
                  <div key={y} style={{ padding: "8px 22px 10px", borderRadius: 999, background: on && y === 4 ? K.ink : "rgba(14,26,51,.08)", color: on && y === 4 ? K.goldHi : K.sub, fontFamily: F.dev, fontWeight: 800, fontSize: 32, opacity: on ? 1 : 0.4 }}>
                    वर्ष {dev(y)}
                  </div>
                );
              })}
            </div>
          ) : null}
          <div style={{ position: "absolute", left: 60, right: 60, top: 1230, opacity: interpolate(f, [usDim, usDim + 8], [1, 0.0], clamp) }}>
            {f >= c.rate - 6 ? <Bars at={c.rate - 6} a={["तुलना गरिएका विद्यालय", 100]} b={["Green Dot विद्यालय", 79]} badge="२१% कम" badgeAt={c.n21} color={K.green} /> : null}
          </div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 1500, fontFamily: F.dev, fontWeight: 600, fontSize: 24, color: K.sub, opacity: ramp(f, c.rate, c.rate + 8) }}>
            चौथो वर्षमा यौन हिंसा गर्ने दर (सूचकाङ्क, तुलना = १००) · Coker et al., 2017, Prevention Science · विद्यालयका थोप्ला प्रतीकात्मक
          </div>

          {/* --- Nepal / Gandaki (one screen to the right) --- */}
          <div style={{ position: "absolute", left: 1080, top: 0, width: 1080, height: 1920 }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center" }}>
              <SpokenLine
                words={[
                  ["नेपालकै", c.nepal],
                  ["गण्डकीमा", c.gandaki],
                ]}
                size={110}
                color={K.ink}
                hi={{ गण्डकीमा: K.gold }}
              />
            </div>
            <svg width={1080} height={700} style={{ position: "absolute", left: 0, top: 470 }}>
              <g transform="translate(40 40) scale(1.0)">
                <path d={(nepal as { path: string }).path} fill="#ece3cf" stroke={K.ink} strokeWidth={2.5} strokeLinejoin="round" />
                <g opacity={ramp(f, c.gandaki, c.gandaki + 10)}>
                  {GANDAKI.map((d, i) => (
                    <path key={i} d={d} fill={K.goldHi} stroke={K.goldHi} strokeWidth={1.2} />
                  ))}
                </g>
                {f >= c.gandaki + 8 ? (
                  <g transform={`translate(${GEO.nawalpur[0]} ${GEO.nawalpur[1]})`}>
                    {[0, 1].map((k) => {
                      const t = ((f - c.gandaki) / 30 + k / 2) % 1;
                      return <circle key={k} r={10 + t * 60} fill="none" stroke={K.crimson} strokeWidth={3} opacity={1 - t} />;
                    })}
                    <circle r={11} fill={K.crimson} stroke="#fff" strokeWidth={4} />
                  </g>
                ) : null}
              </g>
            </svg>
            {f >= c.gandaki + 10 ? (
              <div style={{ position: "absolute", left: 40 + GEO.nawalpur[0] - 120, top: 470 + 40 + GEO.nawalpur[1] + 30, opacity: ramp(f, c.gandaki + 10, c.gandaki + 18) }}>
                <Label at={c.gandaki + 10} tone="light" size={28}>
                  नवलपुर · गण्डकी प्रदेश
                </Label>
              </div>
            ) : null}
            <div style={{ position: "absolute", left: 60, right: 60, top: 1110, display: "flex", justifyContent: "center" }}>
              <Label at={c.behav} tone="gold" size={34}>
                व्यवहार परिवर्तन कार्यक्रम (समुदाय छलफल)
              </Label>
            </div>
            <div style={{ position: "absolute", left: 60, right: 60, top: 1270 }}>
              {f >= c.partner ? <Bars at={c.partner} a={["तुलना समूह", 100]} b={["कार्यक्रममा सहभागी महिला", 73]} badge="२७% कमी" badgeAt={c.n27} color={K.green} /> : null}
            </div>
            <div style={{ position: "absolute", left: 60, right: 60, top: 1520, fontFamily: F.dev, fontWeight: 600, fontSize: 24, color: K.sub, opacity: ramp(f, c.partner, c.partner + 8) }}>
              पार्टनरबाट हुने यौन हिंसा (सूचकाङ्क, तुलना = १००) · Clark et al., 2024, SSM Population Health · नवलपुर, गण्डकी
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
