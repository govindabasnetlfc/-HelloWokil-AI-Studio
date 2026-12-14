import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { Flash } from "../traffic-jam/Chrome";
import geo from "../safe-nepal/geo.json";
import { A, CAP } from "./assets";
import { Crop, DataLines, Media, Slam, Tag, TechBg, V, has, useShake } from "./kit";
import { at, scenes } from "./timing";

// S04 "तर सरकार, संसारको data नेपालमा राख्ने तयारी गर्दै गर्दा हाम्रो यातायात कार्यालयको server पनि
// अलिकति चलाइदिनुस् न!"  The world's data streams into Nepal on a dotted globe; on "हाम्रो" a flash
// match-cuts from the glowing server block to an old office PC: SERVER DOWN, a sticky "भोलि आउनुस्!",
// the queue behind. Ends as a split: संसारको DATA vs हाम्रो SERVER. The office is an illustration.
export const serverCues = () => {
  const s = scenes();
  return {
    from: s.server,
    to: s.khushi,
    tar: at("तर सरकार"),
    sarkar: at("सरकार,"),
    world: at("संसारको data"),
    nepal: at("नेपालमा राख्ने"),
    tayari: at("तयारी"),
    hamro: at("हाम्रो यातायात"),
    yatayat: at("यातायात"),
    server: at("server पनि"),
    alikati: at("अलिकति चलाइदिनुस्"),
    chalai: at("चलाइदिनुस्"),
    na: at("न!"),
  };
};

const DOTS = (geo as unknown as { dots: [number, number][] }).dots;
const rad = Math.PI / 180;
const NP: [number, number] = [84.1, 28.3];
const inNepal = (lon: number, lat: number) => lon > 80 && lon < 88.3 && lat > 26.3 && lat < 30.5;
const SOURCES: [number, number][] = [
  [-122, 37], // west coast US
  [-74, 41], // east coast US
  [2, 49], // Europe
  [55, 25], // Gulf
  [104, 1], // Singapore
  [139, 36], // Japan
  [151, -34], // Australia
  [-47, -23], // South America
];

export const DataGlobe: React.FC<{ lon0: number; lat0: number; R: number; cx: number; cy: number; arcs: number; land: number; f: number }> = ({ lon0, lat0, R, cx, cy, arcs, land, f }) => {
  const s0 = Math.sin(lat0 * rad), c0 = Math.cos(lat0 * rad);
  const proj = (lon: number, lat: number, h = 0) => {
    const l = (lon - lon0) * rad, p = lat * rad;
    const z = s0 * Math.sin(p) + c0 * Math.cos(p) * Math.cos(l);
    const r = R * (1 + h);
    return { x: cx + r * Math.cos(p) * Math.sin(l), y: cy - r * (c0 * Math.sin(p) - s0 * Math.cos(p) * Math.cos(l)), z };
  };
  const np = proj(NP[0], NP[1]);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="dg-sea" cx="40%" cy="36%" r="70%">
          <stop offset="0%" stopColor="#0e2c5a" />
          <stop offset="70%" stopColor="#061633" />
          <stop offset="100%" stopColor="#020a1c" />
        </radialGradient>
        <radialGradient id="dg-halo" cx="50%" cy="50%" r="50%">
          <stop offset="72%" stopColor="rgba(52,214,255,0)" />
          <stop offset="86%" stopColor="rgba(52,214,255,.32)" />
          <stop offset="100%" stopColor="rgba(52,214,255,0)" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={R * 1.2} fill="url(#dg-halo)" />
      <circle cx={cx} cy={cy} r={R} fill="url(#dg-sea)" stroke="rgba(156,239,255,.35)" strokeWidth={2} />
      {DOTS.map(([lon, lat], i) => {
        if (i % 2) return null;
        const q = proj(lon, lat);
        if (q.z <= 0.03) return null;
        const n = inNepal(lon, lat);
        return <circle key={i} cx={q.x} cy={q.y} r={(n ? 7 : 4.6) * (0.5 + 0.5 * q.z)} fill={n ? V.yellow : `rgba(156,239,255,${0.18 + 0.55 * q.z})`} />;
      })}
      {SOURCES.map(([lon, lat], k) => {
        const p = Math.min(1, Math.max(0, arcs * 1.6 - k * 0.08));
        if (p <= 0) return null;
        const pts: string[] = [];
        const N = 40;
        let last = "";
        for (let i = 0; i <= N * p; i++) {
          const t = i / N;
          const lo = lon + (NP[0] - lon) * t, la = lat + (NP[1] - lat) * t;
          const q = proj(lo, la, 0.22 * Math.sin(Math.PI * t));
          if (q.z > -0.15) {
            pts.push(`${q.x.toFixed(1)},${q.y.toFixed(1)}`);
            last = `${q.x},${q.y}`;
          }
        }
        if (pts.length < 2) return null;
        const [hx, hy] = last.split(",").map(Number);
        return (
          <g key={k}>
            <polyline points={pts.join(" ")} fill="none" stroke={V.cyan} strokeWidth={8} opacity={0.18} />
            <polyline points={pts.join(" ")} fill="none" stroke={V.cyanHi} strokeWidth={3} />
            {p < 1 ? <circle cx={hx} cy={hy} r={7} fill="#fff" /> : null}
          </g>
        );
      })}
      {np.z > 0 && land > 0 ? (
        <g transform={`translate(${np.x} ${np.y})`}>
          {[0, 1, 2].map((k) => {
            const t = ((f / 26 + k / 3) % 1 + 1) % 1;
            return <circle key={k} r={18 + t * 110} fill="none" stroke={V.yellow} strokeWidth={3} opacity={(1 - t) * 0.7 * land} />;
          })}
          <circle r={16 * land} fill={V.yellow} stroke="#fff" strokeWidth={4} />
        </g>
      ) : null}
    </svg>
  );
};

// An old beige CRT on a government desk (illustration).
const OldPC: React.FC<{ f: number; down: number; sticky: number; glitch: number }> = ({ f, down, sticky, glitch }) => {
  const blink = down > 0 ? (Math.floor(f / 8) % 2 === 0 ? 1 : 0.35) : 1;
  const spin = (f * 12) % 360;
  const gx = glitch > 0 ? Math.sin(f * 7.3) * 10 * glitch : 0;
  return (
    <svg width={1080} height={1100} viewBox="0 0 1080 1100" style={{ position: "absolute", left: 0, top: 330 }}>
      <defs>
        <linearGradient id="pc-case" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6dcc4" />
          <stop offset="1" stopColor="#b8ab8e" />
        </linearGradient>
        <radialGradient id="pc-scr" cx="50%" cy="45%" r="70%">
          <stop offset="0" stopColor={down > 0 ? "#1b2a5e" : "#1a3b8a"} />
          <stop offset="1" stopColor="#0a1230" />
        </radialGradient>
        <linearGradient id="pc-desk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a5232" />
          <stop offset="1" stopColor="#4e3220" />
        </linearGradient>
      </defs>
      {/* desk */}
      <rect x={0} y={860} width={1080} height={240} fill="url(#pc-desk)" />
      <rect x={0} y={856} width={1080} height={10} fill="#93653f" />
      {/* file pile */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={46 + (i % 2) * 6} y={820 - i * 26} width={190} height={24} rx={3} fill={["#d9c9a0", "#e8dcbc", "#c9b27e", "#e1d2ae", "#cdb88c", "#efe3c4"][i]} stroke="#8d7a55" strokeWidth={1.5} />
      ))}
      <rect x={90} y={660} width={110} height={18} rx={3} fill="#b3121c" opacity={0.85} transform="rotate(-4 145 669)" />
      {/* monitor */}
      <g transform={`translate(${290 + gx} 210)`}>
        <rect x={-10} y={-10} width={520} height={470} rx={34} fill="url(#pc-case)" stroke="#8d8268" strokeWidth={3} />
        <rect x={34} y={30} width={432} height={330} rx={26} fill="#3b3a35" />
        <rect x={48} y={44} width={404} height={302} rx={20} fill="url(#pc-scr)" />
        {/* screen content */}
        <g transform="translate(250 195)">
          <text x={0} y={-110} textAnchor="middle" fontFamily={F.dev} fontWeight={700} fontSize={22} fill="#9fb4ea">सेवा प्रणाली · लाइसेन्स शाखा</text>
          {down <= 0 ? (
            <g>
              <circle r={34} fill="none" stroke="rgba(255,255,255,.15)" strokeWidth={8} />
              <path d="M 0 -34 A 34 34 0 0 1 34 0" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" transform={`rotate(${spin})`} />
              <text y={78} textAnchor="middle" fontFamily={F.en} fontWeight={700} fontSize={24} fill="#c9d3e6">Connecting to server…</text>
            </g>
          ) : (
            <g opacity={blink}>
              <rect x={-170} y={-60} width={340} height={110} rx={12} fill="#b3121c" />
              <text y={-8} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={50} fill="#fff">SERVER</text>
              <text y={38} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={50} fill="#fff">DOWN</text>
              <text y={92} textAnchor="middle" fontFamily={F.en} fontWeight={700} fontSize={20} fill="#ffb3b3">Error 503 · Please try again later</text>
            </g>
          )}
        </g>
        {/* scanlines */}
        {Array.from({ length: 30 }, (_, i) => (
          <rect key={i} x={48} y={44 + i * 10} width={404} height={2} fill="#000" opacity={0.12} />
        ))}
        <rect x={60} y={56} width={160} height={70} rx={16} fill="#fff" opacity={0.06} />
        {/* power led + vents */}
        <circle cx={440} cy={400} r={7} fill={down > 0 ? "#ff5a4e" : "#58e08f"} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={70 + i * 18} y={386} width={10} height={30} rx={3} fill="#9f947a" />
        ))}
        {/* neck + base */}
        <rect x={190} y={460} width={120} height={60} fill="#bcae91" />
        <rect x={120} y={510} width={260} height={30} rx={12} fill="#cfc3a6" />
        {/* sticky note */}
        {sticky > 0 ? (
          <g transform={`translate(400 ${250 - (1 - sticky) * 120}) rotate(${8 - 3 * sticky}) scale(${interpolate(sticky, [0, 1], [1.5, 1])})`} opacity={Math.min(1, sticky * 2)}>
            <rect x={-10} y={-10} width={210} height={170} fill="#000" opacity={0.25} transform="translate(8 10)" />
            <rect x={-10} y={-10} width={210} height={170} fill={V.yellow} />
            <rect x={-10} y={-10} width={210} height={26} fill="#f2c21b" />
            <text x={95} y={64} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={44} fill="#2a1a05">भोलि</text>
            <text x={95} y={120} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={44} fill="#2a1a05">आउनुस्!</text>
          </g>
        ) : null}
      </g>
      {/* keyboard */}
      <g transform="translate(330 880)">
        <path d="M 0 0 L 420 0 L 450 70 L -30 70 Z" fill="#d6ccb3" stroke="#8d8268" strokeWidth={2} />
        {Array.from({ length: 3 }, (_, r) =>
          Array.from({ length: 12 }, (_, k) => <rect key={`${r}-${k}`} x={-10 + r * -8 + k * 36} y={10 + r * 19} width={28} height={14} rx={3} fill="#efe7d3" />),
        )}
      </g>
    </svg>
  );
};

// people waiting in the queue (silhouettes, back of the room)
const Queue: React.FC<{ f: number; n?: number; y?: number; scale?: number; tint?: string }> = ({ f, n = 6, y = 1240, scale = 1, tint = "#2a2118" }) => (
  <svg width={1080} height={420} viewBox="0 0 1080 420" style={{ position: "absolute", left: 0, top: y - 300 }}>
    {Array.from({ length: n }, (_, i) => {
      const x = 80 + i * (900 / n) + Math.sin(i * 2.1) * 20;
      const s = (0.9 + 0.15 * Math.sin(i * 1.7)) * scale;
      const b = Math.sin(f / 18 + i) * 2;
      return (
        <g key={i} transform={`translate(${x} ${300 + b}) scale(${s})`} opacity={0.85}>
          <path d="M -70 120 C -70 30 -40 0 0 0 C 40 0 70 30 70 120 Z" fill={tint} />
          <circle cx={0} cy={-34} r={36} fill={tint} />
        </g>
      );
    })}
  </svg>
);

export const Server: React.FC = () => {
  const f = useCurrentFrame();
  const c = serverCues();
  const cut = c.hamro - 2; // the match cut
  const pre = f < cut;
  const globeIn = ramp(f, c.world - 6, c.world + 10, ease.out);
  const turn = interpolate(f, [c.world - 6, c.nepal + 4], [0, 1], { ...clamp, easing: ease.inOut });
  const arcs = ramp(f, c.world + 2, c.tayari + 6, ease.inOut);
  const land = ramp(f, c.nepal, c.nepal + 10, ease.snap);
  const dive = ramp(f, cut - 14, cut, ease.in); // zoom into Nepal before the cut
  const split = ramp(f, c.alikati, c.alikati + 12, ease.inOut);
  const down = f >= c.server - 2 ? 1 : 0;
  const sticky = ramp(f, c.chalai - 4, c.chalai + 4, ease.snap);
  const shake = useShake([c.server - 2, c.chalai - 2], 12, 10);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {pre ? (
        <AbsoluteFill style={{ transform: `scale(${1 + dive * 2.4})`, transformOrigin: "50% 52%" }}>
          <TechBg glow={1.2} />
          <AbsoluteFill style={{ opacity: 0.55 * (1 - globeIn * 0.7) }}>
            <Media src={A.dcRack} grade="tech" zoom={[1.1, 1.2]} dur={c.world - c.from} fallback={<DataLines speed={1.6} opacity={0.8} seed={5} />} />
          </AbsoluteFill>
          <DataLines speed={1.2} opacity={0.4} seed={7} />
          {globeIn > 0 ? (
            <AbsoluteFill style={{ opacity: globeIn, transform: `scale(${0.8 + 0.2 * globeIn})` }}>
              <DataGlobe lon0={-30 + 114 * turn + (f - c.world) * 0.04} lat0={10 + 14 * turn} R={400} cx={540} cy={1000} arcs={arcs} land={land} f={f} />
            </AbsoluteFill>
          ) : null}
          <Slam text="तर" at={c.tar} size={150} top={420} color="#fff" out={c.world - 6} />
          <Slam text="सरकार," at={c.sarkar} size={150} top={590} color={V.cyanHi} out={c.world - 6} shadow="0 0 50px rgba(52,214,255,.6)" />
          {f >= c.world ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", opacity: ramp(f, c.world, c.world + 8) }}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 70, color: "#eafcff" }}>संसारको <span style={{ fontFamily: F.en, color: V.cyan }}>DATA</span></div>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 58, color: V.yellow, opacity: land, marginTop: 6 }}>→ नेपालमा</div>
            </div>
          ) : null}
          {f >= c.tayari ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 1450, textAlign: "center", opacity: ramp(f, c.tayari, c.tayari + 8) }}>
              <span style={{ padding: "8px 24px 12px", borderRadius: 999, border: `2px solid ${V.red}`, color: "#ffd9d9", background: "rgba(229,56,59,.15)", fontFamily: F.dev, fontWeight: 800, fontSize: 34 }}>तयारी · प्रस्तावित</span>
            </div>
          ) : null}
        </AbsoluteFill>
      ) : (
        <AbsoluteFill>
          {/* the office: the PC fills the frame, then shares it with the data world (split) */}
          <AbsoluteFill style={{ background: "linear-gradient(180deg, #5d5446 0%, #776a55 40%, #3c3226 100%)" }} />
          <AbsoluteFill style={{ background: "radial-gradient(60% 40% at 50% 40%, rgba(255,230,180,.28), rgba(0,0,0,0) 70%)" }} />
          <div style={{ opacity: 1 - split * 0.6 }}>
            <Queue f={f} n={5} y={1290 + split * 260} scale={1.2} tint="#30271d" />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${shake.x}px, ${shake.y}px) translateY(${split * 780}px) scale(${1 - split * 0.38})`, transformOrigin: "50% 0%" }}>
            <OldPC f={f} down={down} sticky={sticky} glitch={f >= c.server - 2 && f < c.server + 6 ? 1 : 0} />
          </div>
          <div style={{ opacity: 1 - split }}>
            <Queue f={f + 40} n={4} y={1520} scale={1.6} tint="#1c160f" />
          </div>
          {split < 1 && has(CAP.dotm) ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 262, display: "flex", justifyContent: "center", opacity: ramp(f, c.yatayat, c.yatayat + 8) * (1 - split), transform: `rotate(-2deg) translateY(${(1 - ramp(f, c.yatayat, c.yatayat + 12, ease.out)) * -40}px)` }}>
              <div style={{ background: "#fffdf6", padding: "10px 14px 8px", width: 640, boxShadow: "0 18px 40px rgba(0,0,0,.5)", borderRadius: 6 }}>
                <Crop src={CAP.dotm} srcW={1170} crop={[0, 20, 1170, 470]} w={612} />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #d6dbe4", paddingTop: 6, fontFamily: F.dev, fontWeight: 700, fontSize: 22, color: "#4b5875" }}>
                  <span>अनलाइनखबर · २०८३ असार ३०</span>
                  <span style={{ color: "#b3121c" }}>पुरानो खबर</span>
                </div>
              </div>
            </div>
          ) : null}
          {/* split: the data world on top */}
          {split > 0 ? (
            <AbsoluteFill style={{ clipPath: `inset(0 0 ${100 - 50 * split}% 0)` }}>
              <TechBg glow={1.2} />
              <AbsoluteFill style={{ transform: "translateY(-470px) scale(.72)", transformOrigin: "50% 50%" }}>
                <DataGlobe lon0={84 + (f - c.alikati) * 0.15} lat0={24} R={400} cx={540} cy={1000} arcs={1} land={1} f={f} />
              </AbsoluteFill>
              <div style={{ position: "absolute", left: 0, right: 0, top: 830, textAlign: "center" }}>
                <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 62, color: "#eafcff", textShadow: "0 0 30px rgba(52,214,255,.6)" }}>संसारको <span style={{ fontFamily: F.en, color: V.cyan }}>DATA</span></span>
              </div>
            </AbsoluteFill>
          ) : null}
          {split > 0 ? (
            <>
              <div style={{ position: "absolute", left: 0, top: 956, height: 8, width: 1080 * split, background: `linear-gradient(90deg, ${V.cyan}, #fff 50%, ${V.red})`, boxShadow: `0 0 24px ${V.cyan}` }} />
              <div style={{ position: "absolute", left: 0, right: 0, top: 918, display: "flex", justifyContent: "center", opacity: split }}>
                <div style={{ width: 92, height: 92, borderRadius: 99, background: V.ink, border: "4px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.en, fontWeight: 800, fontSize: 40, color: "#fff", transform: `scale(${interpolate(split, [0, 1], [0.3, 1])})` }}>VS</div>
              </div>
              <div style={{ position: "absolute", left: 0, right: 0, top: 1010, textAlign: "center", opacity: split }}>
                <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 62, color: "#fff", textShadow: "0 6px 24px rgba(0,0,0,.7)" }}>हाम्रो <span style={{ fontFamily: F.en, color: "#ff7a70" }}>SERVER</span></span>
              </div>
            </>
          ) : null}
          <Tag at={cut + 4} top={1520} left={40}>प्रतिनिधिमूलक दृश्य</Tag>
        </AbsoluteFill>
      )}
      <Flash at={cut} dur={8} max={0.9} />
    </AbsoluteFill>
  );
};
