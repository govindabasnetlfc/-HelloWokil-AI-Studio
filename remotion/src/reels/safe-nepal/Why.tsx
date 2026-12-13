import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import geo from "./geo.json";
import { Glass, K, dev, usePop } from "./kit";
import { at } from "./timing";

// S05 second half ("र नेपालले १९९८ मै यसविरुद्ध अन्तर्राष्ट्रिय प्रतिबद्धता गरिसकेको छ।"): a dotted globe
// turns to Nepal, the year rolls to १९९८, and the treaty card lands. The light starts to lift.
// Land dots: Natural Earth 110m (public domain) via world-atlas.
export const whyCues = () => ({
  ra: at("र नेपालले"),
  year: at("१९९८"),
  mai: at("मै"),
  against: at("यसविरुद्ध"),
  intl: at("अन्तर्राष्ट्रिय"),
  commit: at("प्रतिबद्धता"),
  done: at("गरिसकेको"),
  end: at("त्यसो भए"),
});

const DOTS = (geo as unknown as { dots: [number, number][] }).dots;
const NEPAL: [number, number] = [84.1, 28.3];
const rad = Math.PI / 180;
const inNepal = (lon: number, lat: number) => lon > 80 && lon < 88.3 && lat > 26.3 && lat < 30.5;

const Globe: React.FC<{ lon0: number; lat0: number; R: number; cx: number; cy: number; glow: number; pinAt: number }> = ({ lon0, lat0, R, cx, cy, glow, pinAt }) => {
  const f = useCurrentFrame();
  const s0 = Math.sin(lat0 * rad);
  const c0 = Math.cos(lat0 * rad);
  const proj = (lon: number, lat: number) => {
    const l = (lon - lon0) * rad;
    const p = lat * rad;
    const cosc = s0 * Math.sin(p) + c0 * Math.cos(p) * Math.cos(l);
    return { x: cx + R * Math.cos(p) * Math.sin(l), y: cy - R * (c0 * Math.sin(p) - s0 * Math.cos(p) * Math.cos(l)), z: cosc };
  };
  const np = proj(NEPAL[0], NEPAL[1]);
  const pin = ramp(f, pinAt, pinAt + 12, ease.out);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="gl-sea" cx="42%" cy="38%" r="70%">
          <stop offset="0%" stopColor="#1d3a74" />
          <stop offset="70%" stopColor="#0c1a3a" />
          <stop offset="100%" stopColor="#060d22" />
        </radialGradient>
        <radialGradient id="gl-halo" cx="50%" cy="50%" r="50%">
          <stop offset="70%" stopColor="rgba(120,170,255,0)" />
          <stop offset="86%" stopColor={`rgba(140,185,255,${0.22 + glow * 0.2})`} />
          <stop offset="100%" stopColor="rgba(140,185,255,0)" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={R * 1.18} fill="url(#gl-halo)" />
      <circle cx={cx} cy={cy} r={R} fill="url(#gl-sea)" />
      {/* graticule */}
      {[-60, -30, 0, 30, 60].map((lat) => {
        const pts: string[] = [];
        for (let lon = -180; lon <= 180; lon += 6) {
          const q = proj(lon, lat);
          if (q.z > 0) pts.push(`${q.x.toFixed(1)},${q.y.toFixed(1)}`);
          else if (pts.length && pts[pts.length - 1] !== "|") pts.push("|");
        }
        return pts
          .join(" ")
          .split("|")
          .map((seg, i) => <polyline key={`${lat}-${i}`} points={seg.trim()} fill="none" stroke="rgba(160,190,255,.10)" strokeWidth={1.5} />);
      })}
      {DOTS.map(([lon, lat], i) => {
        const q = proj(lon, lat);
        if (q.z <= 0.02) return null;
        const np2 = inNepal(lon, lat);
        return <circle key={i} cx={q.x} cy={q.y} r={(np2 ? 7.5 : 5.2) * (0.55 + 0.45 * q.z)} fill={np2 ? K.goldHi : `rgba(200,215,245,${0.25 + 0.55 * q.z})`} />;
      })}
      {np.z > 0 && pin > 0 ? (
        <g transform={`translate(${np.x}, ${np.y})`}>
          {[0, 1, 2].map((k) => {
            const t = ((f - pinAt) / 36 + k / 3) % 1;
            return <circle key={k} r={20 + t * 120} fill="none" stroke={K.goldHi} strokeWidth={3} opacity={(1 - t) * 0.6 * pin} />;
          })}
          <circle r={14 * pin} fill={K.goldHi} stroke="#fff" strokeWidth={4} />
        </g>
      ) : null}
    </svg>
  );
};

// year counter that rolls up to १९९८ on the spoken word
const Year: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const f = useCurrentFrame();
  const v = Math.round(interpolate(f, [a, b], [1990, 1998], { ...clamp, easing: ease.out }));
  const land = usePop(b);
  return (
    <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 200, letterSpacing: 4, color: f >= b ? K.goldHi : "#fff", transform: `scale(${1 + 0.08 * Math.sin(Math.min(1, land) * Math.PI)})`, textShadow: "0 20px 60px rgba(0,0,0,.6)" }}>
      <span style={{ fontFamily: F.dev }}>{dev(v)}</span>
    </div>
  );
};

export const Why: React.FC = () => {
  const f = useCurrentFrame();
  const c = whyCues();
  const turn = interpolate(f, [c.ra - 4, c.year + 6], [0, 1], { ...clamp, easing: ease.inOut });
  const lon0 = 20 + 64 * turn + (f - c.ra) * 0.05;
  const lat0 = 8 + 16 * turn;
  const lift = ramp(f, c.intl, c.end, ease.inOut); // the mood brightens
  const card = usePop(c.commit - 2, true);
  const intro = ramp(f, c.ra - 4, c.ra + 8);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `linear-gradient(180deg, #050b1d 0%, ${lift > 0 ? `rgb(${8 + lift * 18},${16 + lift * 34},${38 + lift * 52})` : "#0a1630"} 60%, #050b1d 100%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(70% 40% at 50% 100%, rgba(232,185,84,${0.08 + lift * 0.22}), rgba(0,0,0,0) 70%)` }} />
      <AbsoluteFill style={{ opacity: intro, transform: `scale(${0.86 + 0.14 * intro})` }}>
        <Globe lon0={lon0} lat0={lat0} R={420} cx={540} cy={1010} glow={lift} pinAt={c.year} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 270, display: "flex", flexDirection: "column", alignItems: "center", opacity: intro }}>
        <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 44, color: "rgba(255,255,255,.8)" }}>नेपालले</div>
        <Year a={c.ra + 2} b={c.year} />
        <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 44, color: "rgba(255,255,255,.85)", opacity: ramp(f, c.mai, c.mai + 8) }}>मै</div>
      </div>
      {/* the treaty */}
      {f >= c.commit - 2 ? (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1290, transform: `translateY(${(1 - card) * 120}px)`, opacity: Math.min(1, card * 1.6) }}>
          <Glass style={{ padding: "26px 34px 28px", background: "rgba(255,253,248,.92)", border: "1.5px solid rgba(184,134,47,.6)" }} light>
            <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 28, color: K.gold }}>अन्तर्राष्ट्रिय प्रतिबद्धता</div>
            <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 44, lineHeight: 1.25, color: K.ink }}>मृत्युदण्ड उन्मूलनसम्बन्धी दोस्रो ऐच्छिक प्रोटोकल (ICCPR)</div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 10, fontFamily: F.dev, fontWeight: 700, fontSize: 34, color: K.ink }}>
              <span style={{ padding: "4px 16px 6px", borderRadius: 999, background: K.green, color: "#fff" }}>नेपाल सहभागी</span>
              ४ मार्च १९९८
            </div>
          </Glass>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
