import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { F, rand, useTrafficFonts } from "../traffic-jam/theme";
import { view } from "../internet-4g/Sets";
import { HX, STAND, toLocal, type Pose } from "./Folk";
import { Founder } from "./Founder";
import { L } from "./kit";
import { NightBack } from "./Open";
import { Bulb, Lalpurja } from "./Props";

// The cover: his idea on one side, the land paper on the other. Everything that matters sits inside the
// centred 4:5 crop (y 285–1635).
const X = 300, Y = 1940, K = 2.45;

export const StartupThumb: React.FC = () => {
  useTrafficFonts();
  const cam = { x: 540, y: 960, z: 1 };
  const palm = toLocal(112, 1370, X, Y, 0, K, 2), rest = toLocal(740, 1330, X, Y, 0, K, 2); // the other hand is behind the paper
  const pose: Pose = { ...STAND, yaw: 0.3, spine: 2, head: 5, headYaw: 0.42, nod: 1, shoulderUp: 10, ikR: [palm[0], palm[1], -1], foreR: [0.78, 0.95], handAbsR: 170, xR: { k: "open", splay: 1, curl: 0.16, thumb: -1 }, ikL: [rest[0], rest[1], -1], foreL: [0.9, 0.96], xL: undefined };
  const word = (t: string, size: number, color: string, stroke = 16): React.ReactNode => <span style={{ fontFamily: /^[A-Z ]+$/.test(t) ? F.en : F.dev, fontWeight: 800, fontSize: size, lineHeight: 1.1, color, WebkitTextStroke: `${stroke}px #06122b`, paintOrder: "stroke", whiteSpace: "nowrap", textShadow: "0 12px 34px rgba(0,0,0,.6)" }}>{t}</span>;
  return (
    <AbsoluteFill style={{ background: L.night, overflow: "hidden" }}>
      <svg width={1080} height={1920}>
        <defs>
          <radialGradient id="th-w"><stop offset="0" stopColor="#ffdf95" stopOpacity={0.9} /><stop offset="0.5" stopColor="#ffb23c" stopOpacity={0.3} /><stop offset="1" stopColor="#ff9f2e" stopOpacity={0} /></radialGradient>
          <radialGradient id="th-r"><stop offset="0" stopColor="#ff2a40" stopOpacity={0.95} /><stop offset="0.55" stopColor="#c0122a" stopOpacity={0.42} /><stop offset="1" stopColor="#7a0414" stopOpacity={0} /></radialGradient>
          <linearGradient id="th-t" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#040b1e" /><stop offset="0.7" stopColor="#040b1e" stopOpacity={0.86} /><stop offset="1" stopColor="#040b1e" stopOpacity={0} /></linearGradient>
          <linearGradient id="th-b" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#040b1e" stopOpacity={0} /><stop offset="1" stopColor="#040b1e" stopOpacity={0.96} /></linearGradient>
        </defs>
        <NightBack f={40} warm={1} cam={cam} id="tb" bulbAt={[280, 860]} red={0} />
        <ellipse cx={830} cy={1230} rx={620} ry={720} fill="url(#th-r)" />
        <ellipse cx={262} cy={900} rx={470} ry={430} fill="url(#th-w)" style={{ mixBlendMode: "screen" }} />
        <rect width={1080} height={900} fill="url(#th-t)" />
        <g transform={view(cam)}>
          <g transform={`translate(${X} ${Y}) scale(${K})`}><Founder id="tf" pose={pose} e={{ ...HX.whatthe, gx: 0.85, gy: 0.05, lid: 1.18, bL: 1.35, mo: 2.4, mr: 0.4 }} f={40} hideLegs light={-1} rim="#ffe2a0" glow={0.3} glowColor="#ffd98c" /></g>
          <g transform="translate(262 838) rotate(-7)"><Bulb id="tbu" size={196} f={12} /></g>
          {Array.from({ length: 26 }).map((_, i) => { const a = Math.PI * 2 * rand(i * 3.1), d = 300 + rand(i * 7.7) * 190, s = 8 + rand(i * 5.1) * 14; return <rect key={i} width={s} height={s * 0.62} fill={i % 3 ? "#fff3dc" : "#ff6a72"} opacity={0.85} transform={`translate(${800 + Math.cos(a) * d * 0.86} ${1240 + Math.sin(a) * d}) rotate(${i * 47})`} />; })}
          <g transform="translate(792 1240) rotate(4.4)"><rect x={-250} y={-326} width={520} height={690} rx={22} fill="#000" opacity={0.45} /><g transform="translate(-262 -352)"><Lalpurja w={524} id="tlp" /></g></g>
        </g>
        <rect y={1500} width={1080} height={420} fill="url(#th-b)" />
      </svg>
      <div style={{ position: "absolute", left: 52, top: 298 }}>{word("STARTUP", 108, "#fff")}<span style={{ display: "inline-block", width: 34 }} />{word("खोल्न", 118, "#fff")}</div>
      <div style={{ position: "absolute", left: 30, right: 30, top: 446, height: 256, transform: "rotate(-2deg)", background: "linear-gradient(135deg,#ff3a49,#d3142a 55%,#a30a1f)", borderRadius: 24, boxShadow: "0 40px 90px -20px rgba(0,0,0,.85), inset 0 2px 0 rgba(255,255,255,.4)", display: "flex", alignItems: "center", justifyContent: "center", gap: 42, paddingTop: 16, boxSizing: "border-box" }}>
        <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 218, lineHeight: 1.1, color: "#fff", textShadow: "0 10px 30px rgba(0,0,0,.45)" }}>बुबाको</span><span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 218, lineHeight: 1.1, color: "#FFE27A", textShadow: "0 10px 30px rgba(0,0,0,.45)" }}>जग्गा</span>
      </div>
      <div style={{ position: "absolute", right: 44, top: 700 }}>{word("चाहिन्छ?", 156, "#fff", 18)}</div>
      <div style={{ position: "absolute", top: 306, right: 46, width: 118 }}><Img src={staticFile("brand/hello-wokil-logo-clear.png")} style={{ width: "100%", height: "auto", filter: "drop-shadow(0 0 1.2px rgba(255,255,255,.95)) drop-shadow(0 0 1.2px rgba(255,255,255,.95)) drop-shadow(0 3px 8px rgba(0,0,0,.45))" }} /></div>
    </AbsoluteFill>
  );
};
