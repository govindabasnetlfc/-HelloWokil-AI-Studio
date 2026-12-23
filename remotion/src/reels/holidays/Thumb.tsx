import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { F, useTrafficFonts } from "../traffic-jam/theme";
import { L } from "./kit";
import { NepalFlag } from "./Flags";
import { MonthPage, POUSH } from "./Cal";

const out = (w: number, c: string) => ({ WebkitTextStroke: `${w}px ${c}`, paintOrder: "stroke fill" as const });
export const HolidaysThumb: React.FC = () => {
  useTrafficFonts();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(110% 62% at 52% 40%, #2a68c9 0%, #113368 42%, #09172F 78%, #050b18 100%)", overflow: "hidden", fontFamily: F.dev }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 26 }).map((_, i) => <path key={i} d="M540 860 L500 -900 L580 -900 Z" fill="rgba(255,255,255,.05)" transform={`rotate(${(i * 360) / 26} 540 860)`} />)}
        {/* a government office at the bottom, closed for the day */}
        <g fill="#0a1c3e" stroke="#2d5596" strokeWidth={4}>
          <path d="M540 1250 L960 1420 H120 Z" /><rect x={130} y={1420} width={820} height={44} />
          {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={170 + i * 114} y={1464} width={56} height={300} />)}
          <rect x={90} y={1764} width={900} height={50} /><rect x={50} y={1814} width={980} height={120} />
        </g>
        <path d="M490 1764 V1590 h100 V1764 z" fill="#FFD447" opacity={0.2} />
      </svg>
      <div style={{ position: "absolute", left: 60, top: 118, transform: "rotate(-5deg)", filter: "drop-shadow(0 14px 22px rgba(0,0,0,.5))" }}><NepalFlag h={190} /></div>
      <div style={{ position: "absolute", left: 250, top: 100, width: 600, fontWeight: 800, fontSize: 148, lineHeight: 1.1, color: "#fff", ...out(16, "#071226"), whiteSpace: "nowrap", textShadow: "0 18px 40px rgba(0,0,0,.6)" }}>३६५ दिनमा</div>
      <div style={{ position: "absolute", left: 60, top: 330, transform: "perspective(1700px) rotateX(9deg) rotateY(-9deg) rotate(-4deg) scale(.95)", transformOrigin: "0 0" }}><MonthPage m={POUSH} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontWeight: 800, fontSize: 560, lineHeight: 1, letterSpacing: -14, color: L.yellow, ...out(44, "#071226"), textShadow: "0 40px 70px rgba(0,0,0,.65)" }}>१३०</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1190, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "0 54px 22px", borderRadius: 44, background: "linear-gradient(180deg,#ff5a64,#d81f2f)", color: "#fff", fontWeight: 800, fontSize: 178, lineHeight: 1.22, transform: "rotate(-2.5deg)", boxShadow: "0 40px 90px -10px rgba(0,0,0,.8), inset 0 6px 0 rgba(255,255,255,.3)" }}>दिन बिदा?</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1508, textAlign: "center" }}><span style={{ display: "inline-block", padding: "2px 46px 14px", borderRadius: 34, background: "#fff", color: L.ink, fontWeight: 800, fontSize: 92, lineHeight: 1.25, boxShadow: "0 30px 70px -10px rgba(0,0,0,.8)" }}>काम चाहिँ कहिले?</span></div>
      <Img src={staticFile("brand/hello-wokil-logo-clear.png")} style={{ position: "absolute", right: 44, top: 60, width: 150, filter: "drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1.5px #fff)" }} />
    </AbsoluteFill>
  );
};
