import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";

// A published news photo, shown as a printed photo: white border, slow Ken Burns, a name tag and the
// outlet's credit inside the frame. Optional black-and-white (for a victim who has died) and a
// camera-flash on entry. Faces of accused people and of minors are blurred in the file itself
// (photos/*-safe.jpg), never only on screen.
export const PhotoCard: React.FC<{
  src: string; // path under public/
  at: number;
  out?: number;
  width: number;
  height: number;
  bw?: boolean;
  name?: React.ReactNode;
  sub?: React.ReactNode;
  credit: string;
  pos?: string; // object-position
  zoom?: [number, number];
  pan?: [number, number]; // px, x drift over the shot
  tilt?: number;
  flash?: boolean;
  tone?: "gold" | "red" | "grey";
  dimAt?: number; // fade to grey/dim from this frame (e.g. when the next card arrives)
  style?: React.CSSProperties;
}> = ({ src, at, out = Infinity, width, height, bw = false, name, sub, credit, pos = "50% 35%", zoom = [1.04, 1.14], pan = [0, 0], tilt = 0, flash = true, tone = "gold", dimAt, style }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at - 1) return null;
  const s = spring({ frame: f - at, fps, config: { damping: 18, stiffness: 120 } });
  const o = Number.isFinite(out) ? interpolate(f, [out - 8, out], [1, 0], clamp) : 1;
  const life = Number.isFinite(out) ? out - at : 150;
  const kb = interpolate(f, [at, at + life], [0, 1], clamp);
  const z = zoom[0] + (zoom[1] - zoom[0]) * kb;
  const px = pan[0] + (pan[1] - pan[0]) * kb;
  const fl = flash ? interpolate(f, [at, at + 2, at + 10], [0, 0.85, 0], clamp) : 0;
  const dim = dimAt != null ? ramp(f, dimAt, dimAt + 12) : 0;
  const bwP = bw ? ramp(f, at + 4, at + 22, ease.inOut) : 0;
  const filt = `grayscale(${Math.max(bwP, dim)}) contrast(${1 + bwP * 0.08}) brightness(${1 - dim * 0.4})`;
  const accent = tone === "red" ? "#ff8a80" : tone === "grey" ? "#cfd6e4" : C.goldHi;
  const B = 14; // print border
  return (
    <div
      style={{
        width,
        opacity: Math.min(1, s * 1.5) * o,
        transform: `perspective(1600px) rotateX(${(1 - s) * 14}deg) rotateZ(${tilt * s}deg) translateY(${(1 - s) * 70}px) scale(${0.94 + 0.06 * s})`,
        ...style,
      }}
    >
      <div style={{ position: "relative", padding: B, background: "#f4f1ea", borderRadius: 8, boxShadow: "0 50px 100px -30px rgba(0,0,0,.85), 0 0 0 1px rgba(0,0,0,.25)" }}>
        <div style={{ position: "relative", width: width - 2 * B, height, overflow: "hidden", background: "#111" }}>
          <Img
            src={staticFile(src)}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `translateX(${px}px) scale(${z})`, transformOrigin: pos, filter: filt }}
          />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,.72) 100%)" }} />
          <div style={{ position: "absolute", right: 14, bottom: 10, fontFamily: F.dev, fontWeight: 600, fontSize: 22, color: "rgba(255,255,255,.88)", textShadow: "0 1px 4px rgba(0,0,0,.8)" }}>{credit}</div>
          <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: fl, mixBlendMode: "screen" }} />
        </div>
      </div>
      {(name || sub) && (
        <div style={{ marginTop: 16, marginLeft: 4, display: "flex", alignItems: "baseline", gap: 14, flexWrap: "wrap", fontFamily: F.dev, opacity: ramp(f, at + 6, at + 16) }}>
          {name && <div style={{ fontWeight: 800, fontSize: 46, color: accent, lineHeight: 1.1 }}>{name}</div>}
          {sub && <div style={{ fontWeight: 600, fontSize: 28, color: C.text }}>{sub}</div>}
        </div>
      )}
    </div>
  );
};

// A Nepali condolence frame (श्रद्धाञ्जलि): dark wooden frame, a marigold (सयपत्री) garland draped in
// a U, and a small diyo with a living flame. With no published photo of the person, the picture is a
// plain silhouette labelled "प्रतीकात्मक चित्र"; pass `photo` (a family-approved file) to show the
// real picture in black and white instead.
const MARIGOLD = ["#f7a21b", "#ffbf2e", "#ef7d16", "#ffb020", "#e8691a"];
export const MemorialFrame: React.FC<{
  at: number;
  out?: number;
  width?: number;
  name: React.ReactNode;
  sub?: React.ReactNode;
  photo?: string;
  credit?: string;
  shrinkAt?: number; // move into a corner thumbnail from this frame
  thumb?: { x: number; y: number; scale: number }; // target (left/top in px, relative to the start)
  garland?: boolean; // false: no marigold string across the photo (the cover)
}> = ({ at, out = Infinity, width = 540, name, sub, photo, credit, shrinkAt, thumb, garland = true }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at - 1) return null;
  const s = spring({ frame: f - at, fps, config: { damping: 20, stiffness: 110 } });
  const o = Number.isFinite(out) ? interpolate(f, [out - 8, out], [1, 0], clamp) : 1;
  const sh = shrinkAt != null && thumb ? ramp(f, shrinkAt, shrinkAt + 16, ease.inOut) : 0;
  const tx = thumb ? thumb.x * sh : 0;
  const ty = thumb ? thumb.y * sh : 0;
  const sc = 1 + ((thumb?.scale ?? 1) - 1) * sh;
  const W = width;
  const H = Math.round(W * 1.22);
  const FR = 26; // frame thickness
  const pw = W - 2 * FR;
  const ph = H - 2 * FR;
  // garland: beads along a quadratic U from the top corners
  const g = ramp(f, at + 8, at + 30, ease.out);
  const sway = Math.sin((f - at) / 22) * 4;
  const N = 34;
  const p0 = [FR * 0.6, FR * 0.9];
  const p2 = [W - FR * 0.6, FR * 0.9];
  const p1 = [W / 2 + sway, H * 0.98];
  const bead = (t: number) => [
    (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
    (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1],
  ];
  const shown = (i: number) => {
    const d = Math.min(i, N - 1 - i) / (N / 2); // 0 at the ends → 1 at the middle
    return d <= g * 1.02;
  };
  const flick = 1 + Math.sin(f * 0.9) * 0.06 + Math.sin(f * 2.3 + 1) * 0.05;
  const lampP = ramp(f, at + 14, at + 26);
  const bwP = ramp(f, at + 2, at + 18);
  return (
    <div style={{ width: W, opacity: Math.min(1, s * 1.4) * o, transform: `translate(${tx}px, ${ty}px) scale(${sc * (0.94 + 0.06 * s)}) translateY(${(1 - s) * 60}px)`, transformOrigin: "0 0" }}>
      <div style={{ position: "relative", width: W, height: H }}>
        {/* frame */}
        <div style={{ position: "absolute", inset: 0, borderRadius: 10, background: "linear-gradient(145deg, #4a2c17, #26160b 55%, #3a2312)", boxShadow: "0 50px 110px -30px rgba(0,0,0,.9), inset 0 0 0 2px rgba(232,185,84,.55)" }} />
        <div style={{ position: "absolute", left: FR - 6, top: FR - 6, width: pw + 12, height: ph + 12, borderRadius: 4, background: "#d8d2c2" }} />
        <div style={{ position: "absolute", left: FR, top: FR, width: pw, height: ph, overflow: "hidden", background: "radial-gradient(80% 60% at 50% 35%, #6d7380, #2c3139 75%)" }}>
          {photo ? (
            <Img src={staticFile(photo)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 25%", filter: `grayscale(${bwP}) contrast(1.06)` }} />
          ) : (
            <svg width={pw} height={ph} viewBox="0 0 100 122" preserveAspectRatio="xMidYMax slice" style={{ position: "absolute", inset: 0 }}>
              <defs>
                <linearGradient id="mf-sil" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#1b1f26" />
                  <stop offset="1" stopColor="#101318" />
                </linearGradient>
              </defs>
              {/* long hair behind */}
              <path d="M33 44 C30 62 31 80 36 92 L64 92 C69 80 70 62 67 44 Z" fill="#14171c" />
              {/* shoulders (kurta) */}
              <path d="M12 122 C14 100 28 90 42 87 L58 87 C72 90 86 100 88 122 Z" fill="url(#mf-sil)" />
              <path d="M44 87 L50 99 L56 87" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth={1.2} />
              {/* neck + head */}
              <rect x={45} y={70} width={10} height={18} rx={4} fill="#171a20" />
              <ellipse cx={50} cy={54} rx={14.5} ry={18} fill="url(#mf-sil)" />
              {/* hair parting and rim light */}
              <path d="M36 50 C36 36 44 31 50 31 C57 31 64 36 64 50 C60 41 55 38 50 38 C45 38 40 41 36 50 Z" fill="#0d0f13" />
              <path d="M36.5 56 C36 44 42 33 50 32" fill="none" stroke="rgba(255,226,160,.25)" strokeWidth={0.8} />
            </svg>
          )}
          <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 60px rgba(0,0,0,.55)" }} />
          {!photo && (
            <div style={{ position: "absolute", left: 12, top: 12, fontFamily: F.dev, fontWeight: 600, fontSize: 20, color: "rgba(255,255,255,.75)", background: "rgba(0,0,0,.35)", borderRadius: 8, padding: "2px 10px 4px" }}>प्रतीकात्मक चित्र</div>
          )}
          {photo && credit && <div style={{ position: "absolute", right: 10, bottom: 8, fontFamily: F.dev, fontWeight: 600, fontSize: 18, color: "rgba(255,255,255,.85)" }}>{credit}</div>}
        </div>
        {/* black ribbon on the corner */}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path d={`M${W - 92} 0 L${W - 58} 0 L${W} 58 L${W} 92 Z`} fill="#0b0b0d" opacity={0.92} />
          {Array.from({ length: N }, (_, i) => {
            if (!garland || !shown(i)) return null;
            const [x, y] = bead(i / (N - 1));
            const r = W * 0.034;
            const c = MARIGOLD[i % MARIGOLD.length];
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                {i % 3 === 1 && <ellipse cx={r * 0.9} cy={r * 0.5} rx={r * 0.7} ry={r * 0.28} fill="#3f7a2b" transform="rotate(35)" />}
                <circle r={r} fill={c} />
                <circle r={r * 0.72} fill="none" stroke="rgba(150,60,0,.35)" strokeWidth={r * 0.18} strokeDasharray={`${r * 0.25} ${r * 0.2}`} />
                <circle r={r * 0.3} fill="rgba(170,70,0,.55)" />
              </g>
            );
          })}
        </svg>
      </div>
      {/* diyo */}
      <div style={{ position: "relative", height: 78, marginTop: 10, opacity: lampP }}>
        <svg width={W} height={78} style={{ overflow: "visible" }}>
          <defs>
            <radialGradient id="mf-glow">
              <stop offset="0" stopColor="rgba(255,190,80,.55)" />
              <stop offset="1" stopColor="rgba(255,190,80,0)" />
            </radialGradient>
            <linearGradient id="mf-flame" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#ff8a1c" />
              <stop offset="0.6" stopColor="#ffd34d" />
              <stop offset="1" stopColor="#fff6c8" />
            </linearGradient>
          </defs>
          <circle cx={W / 2} cy={30} r={70 * flick} fill="url(#mf-glow)" />
          <path d={`M${W / 2 - 46} 52 Q${W / 2} 92 ${W / 2 + 46} 52 Z`} fill="#9c4a24" />
          <path d={`M${W / 2 - 46} 52 Q${W / 2} 60 ${W / 2 + 46} 52`} fill="none" stroke="#c46a3a" strokeWidth={3} />
          <path d={`M${W / 2 + 34} 52 L${W / 2 + 56} 46 L${W / 2 + 40} 56 Z`} fill="#9c4a24" />
          <g transform={`translate(${W / 2 + 44} 46) scale(${flick} ${flick * (1 + Math.sin(f * 1.7) * 0.06)})`}>
            <path d="M0 0 C-9 -10 -6 -24 0 -36 C6 -24 9 -10 0 0 Z" fill="url(#mf-flame)" />
          </g>
        </svg>
      </div>
      <div style={{ textAlign: "center", fontFamily: F.dev, opacity: ramp(f, at + 10, at + 22) * (1 - sh) }}>
        <div style={{ fontWeight: 800, fontSize: 56, color: "#fff", lineHeight: 1.15 }}>{name}</div>
        {sub && <div style={{ fontWeight: 600, fontSize: 30, color: C.text, marginTop: 4 }}>{sub}</div>}
      </div>
    </div>
  );
};
