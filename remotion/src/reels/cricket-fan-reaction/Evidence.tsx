import { Img, interpolate, staticFile } from "remotion";
import { fonts } from "../../brand";
import { clamp, colors, ramp, rampIO, rampOut, shots, type Moments, type Rect } from "./layout";

// Proof on screen: the real Nepal Views headline (outlet and date in the capture) and the real
// ICC match centre result. Both are captures from 2026-12-04, not recreations.

const CARD_W = 960;

export const Mark: React.FC<{ r: Rect; s: number; p: number; look: "fill" | "box" }> = ({ r, s, p, look }) =>
  p <= 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: (r.x - 3) * s,
        top: (r.y + (look === "fill" ? r.h * 0.18 : -2)) * s,
        width: (r.w + 6) * s * p,
        height: (look === "fill" ? r.h * 0.64 : r.h + 4) * s,
        borderRadius: 4 * s,
        ...(look === "fill"
          ? { backgroundColor: "#f6d34a", mixBlendMode: "multiply" as const, opacity: 0.92 }
          : { border: `${1.2 * s}px solid #f6d34a`, backgroundColor: "rgba(246,211,74,.14)", boxShadow: `0 0 ${6 * s}px rgba(246,211,74,.5)`, boxSizing: "border-box" as const }),
      }}
    />
  );

export const UrlBar: React.FC<{ url: string; label: string; dark?: boolean }> = ({ url, label, dark }) => (
  <div
    style={{
      height: 64,
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: "0 22px",
      backgroundColor: dark ? "#0b1530" : "#eef0f4",
      borderBottom: dark ? "1px solid rgba(255,255,255,.1)" : "1px solid #d9dde5",
      fontFamily: fonts.sans,
    }}
  >
    <svg width={20} height={24} viewBox="0 0 20 24">
      <rect x={2} y={10} width={16} height={12} rx={3} fill={dark ? "#c9d3e6" : "#5b6478"} />
      <path d="M 5 10 V 7 a 5 5 0 0 1 10 0 V 10" stroke={dark ? "#c9d3e6" : "#5b6478"} strokeWidth={2.5} fill="none" />
    </svg>
    <span style={{ fontSize: 30, fontWeight: 600, color: dark ? "#dfe6f5" : "#2b3345" }}>{url}</span>
    <span style={{ marginLeft: "auto", fontSize: 22, fontWeight: 700, color: dark ? colors.gold : "#7a5a12", backgroundColor: dark ? "rgba(233,185,73,.14)" : "#f7e7b8", padding: "2px 14px 5px", borderRadius: 999 }}>
      {label}
    </span>
  </div>
);

export const Evidence: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  if (f < m.headAt - 2 || f > m.backAt + 12) return null;
  const nv = shots["nv-head"];
  const icc = shots["icc-head"];
  const s1 = CARD_W / nv.w;
  // headline: up into the middle on "हाम्रै कीर्तिपुरमा", away on "सात विकेटले"
  const inH = rampOut(f, m.headAt, m.headAt + 10);
  const outH = rampIO(f, m.wonAt - 2, m.wonAt + 6);
  const hH = 64 + nv.h * s1;
  const sweep = interpolate(f, [m.scoreAt, m.scoreAt + 8, m.alloutEnd], [0, 0.36, 1], clamp);
  const pop157 = interpolate(f, [m.scoreAt - 1, m.scoreAt + 4, m.scoreAt + 10], [0, 1.18, 1], clamp);
  // result: the ICC card with the result line, the verified result written large above it
  const inR = rampOut(f, m.wonAt, m.wonAt + 10);
  const outR = rampIO(f, m.backAt, m.backAt + 10);
  const s2 = 900 / icc.w;
  const big = rampOut(f, m.won[0].start - 2, m.won[0].start + 8);
  return (
    <>
      {inH > 0 && outH < 1 ? (
        <div
          style={{
            position: "absolute",
            left: (1080 - CARD_W) / 2,
            top: 960 - hH / 2 - 40,
            width: CARD_W,
            height: hH,
            borderRadius: 28,
            overflow: "hidden",
            backgroundColor: "#fff",
            boxShadow: "0 50px 110px -30px rgba(0,0,0,.85)",
            opacity: inH * (1 - outH),
            translate: `0px ${(1 - inH) * 260 - outH * 220}px`,
            scale: String(1 - outH * 0.12),
            filter: inH < 1 ? `blur(${(1 - inH) * 8}px)` : undefined,
          }}
        >
          <UrlBar url="nepalviews.com" label="समाचार" />
          <div style={{ position: "relative", width: CARD_W, height: nv.h * s1 }}>
            <Img src={staticFile("reels/cricket-fan-reaction/nv-head.png")} style={{ width: CARD_W, height: nv.h * s1, display: "block" }} />
            <Mark r={nv.marks["157"][0]} s={s1} p={Math.min(1, sweep / 0.36)} look="fill" />
            {nv.marks.allout.slice(1).map((r, i) => (
              <Mark key={i} r={r} s={s1} p={interpolate(sweep, i === 0 ? [0.36, 0.6] : [0.6, 1], [0, 1], clamp)} look="fill" />
            ))}
            {pop157 > 0 ? (
              <div
                style={{
                  position: "absolute",
                  left: (nv.marks["157"][0].x - 6) * s1,
                  top: (nv.marks["157"][0].y + 2) * s1,
                  width: (nv.marks["157"][0].w + 12) * s1,
                  height: (nv.marks["157"][0].h - 2) * s1,
                  borderRadius: 10,
                  border: `5px solid ${colors.red}`,
                  scale: String(pop157),
                  opacity: Math.min(1, pop157),
                }}
              />
            ) : null}
          </div>
        </div>
      ) : null}

      {inR > 0 && outR < 1 ? (
        <div style={{ position: "absolute", inset: 0, opacity: inR * (1 - outR), translate: `0px ${(1 - inR) * 120 + outR * 80}px` }}>
          <div style={{ position: "absolute", top: 268, left: 0, right: 0, textAlign: "center", fontFamily: fonts.sans, fontWeight: 800, lineHeight: 1.18, scale: String(0.9 + 0.1 * big), opacity: big }}>
            <div style={{ fontSize: 84, color: colors.offWhite }}>इटाली</div>
            <div style={{ fontSize: 124, color: colors.gold }}>७ विकेटले विजयी</div>
          </div>
          <div
            style={{
              position: "absolute",
              left: 90,
              top: 610,
              width: 900,
              borderRadius: 28,
              overflow: "hidden",
              boxShadow: "0 50px 110px -30px rgba(0,0,0,.85)",
              backgroundColor: "#0b1530",
            }}
          >
            <UrlBar url="icc-cricket.com" label="आधिकारिक नतिजा" dark />
            <div style={{ position: "relative", width: 900, height: icc.h * s2 }}>
              <Img src={staticFile("reels/cricket-fan-reaction/icc-head.png")} style={{ width: 900, height: icc.h * s2, display: "block" }} />
              <Mark r={icc.marks.result[0]} s={s2} p={ramp(f, m.won[1].start, m.won[2].end)} look="box" />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};
