import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { F, ease, ramp } from "../traffic-jam/theme";
import { V } from "./kit";

// v2 (owner's note: the big "तर / सरकार," words felt cringe): when the narrator turns to "सरकार", the
// screen shows a chat to a contact called "सरकार" instead. It is "Online", the message is "Seen ✓✓",
// sometimes it starts typing… and no reply comes. A running joke, not a real account (no emblem).
const seg = (s: string) => Array.from(new Intl.Segmenter("ne", { granularity: "grapheme" }).segment(s), (x) => x.segment);

export const GovChat: React.FC<{
  at: number; // card arrives
  out: number; // card leaves
  top: number;
  words: [string, number][]; // message words and the frame each is typed (on the spoken word)
  seen: number;
  typing?: [number, number]; // "सरकार typing…" window
  ghost?: number; // "जवाफ आएन" line
}> = ({ at, out, top, words, seen, typing, ghost }) => {
  const f = useCurrentFrame();
  if (f < at - 1 || f > out + 10) return null;
  const inP = ramp(f, at, at + 9, ease.out);
  const outP = ramp(f, out, out + 9, ease.in);
  // type each word over 5 frames from its cue
  const shown = words
    .map(([w, a]) => {
      const g = seg(w);
      return g.slice(0, Math.round(g.length * ramp(f, a, a + 5))).join("");
    })
    .filter(Boolean)
    .join(" ");
  const seenP = ramp(f, seen, seen + 6);
  const typingOn = typing && f >= typing[0] && f < typing[1];
  const ghostP = ghost ? ramp(f, ghost, ghost + 8) : 0;
  return (
    <div style={{ position: "absolute", left: 90, width: 900, top, opacity: inP * (1 - outP), transform: `translateY(${(1 - inP) * -50 - outP * 60}px) scale(${interpolate(inP, [0, 1], [0.94, 1])})` }}>
      <div style={{ borderRadius: 34, background: "rgba(255,253,248,.93)", backdropFilter: "blur(18px)", border: "1.5px solid rgba(14,26,51,.14)", boxShadow: "0 30px 70px -24px rgba(0,0,0,.75)", overflow: "hidden" }}>
        {/* header */}
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 24px", borderBottom: "1px solid rgba(14,26,51,.1)" }}>
          <svg width={64} height={64} viewBox="0 0 64 64">
            <circle cx={32} cy={32} r={32} fill={V.ink} />
            <path d="M 14 26 L 32 15 L 50 26 Z" fill="#FFE2A0" />
            {[19, 27, 35, 43].map((x) => <rect key={x} x={x} y={28} width={4} height={15} fill="#FFE2A0" />)}
            <rect x={14} y={44} width={36} height={4} fill="#FFE2A0" />
          </svg>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 40, color: V.ink, lineHeight: 1.05 }}>सरकार</div>
            <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 24, color: typingOn ? "#2a64d6" : V.green }}>{typingOn ? "typing…" : "● Online"}</div>
          </div>
          <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 20, color: "#8a93a8" }}>व्यंग्य</div>
        </div>
        {/* thread */}
        <div style={{ padding: "18px 24px 20px", minHeight: 150, display: "flex", flexDirection: "column", gap: 10 }}>
          {shown ? (
            <div style={{ alignSelf: "flex-end", maxWidth: 760, padding: "12px 24px 16px", borderRadius: "28px 28px 6px 28px", background: "#2a64d6", color: "#fff", fontFamily: F.dev, fontWeight: 700, fontSize: 46, lineHeight: 1.2 }}>{shown}</div>
          ) : null}
          <div style={{ alignSelf: "flex-end", fontFamily: F.en, fontWeight: 700, fontSize: 22, color: "#2a64d6", opacity: seenP }}>Seen ✓✓</div>
          {typingOn ? (
            <div style={{ alignSelf: "flex-start", display: "flex", gap: 8, padding: "16px 22px", borderRadius: "28px 28px 28px 6px", background: "#e6e9f0" }}>
              {[0, 1, 2].map((k) => (
                <span key={k} style={{ width: 14, height: 14, borderRadius: 8, background: "#7d879c", transform: `translateY(${Math.sin(f / 3 - k) * 4}px)` }} />
              ))}
            </div>
          ) : null}
          {ghostP > 0 ? <div style={{ alignSelf: "flex-start", fontFamily: F.dev, fontWeight: 700, fontSize: 30, color: "#8a93a8", opacity: ghostP }}>…जवाफ आएन।</div> : null}
        </div>
      </div>
    </div>
  );
};
