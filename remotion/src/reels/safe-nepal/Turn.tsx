import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { Hit, K } from "./kit";
import { at } from "./timing";

// S06 ("त्यसो भए अपराध कसरी घटाउने?"): night gives way to dawn. From here the reel is light.
export const turnCues = () => ({
  tyaso: at("त्यसो भए"),
  apradh: at("अपराध कसरी"),
  kasari: at("कसरी घटाउने"),
  ghataune: at("घटाउने?"),
  end: at("छोरीलाई"),
});

export const Turn: React.FC = () => {
  const f = useCurrentFrame();
  const c = turnCues();
  const dawn = interpolate(f, [c.tyaso, c.ghataune + 6], [0, 1], { ...clamp, easing: ease.inOut });
  const line = ramp(f, c.ghataune - 2, c.ghataune + 16, ease.out);
  // a trend line that falls as "घटाउने" is spoken
  const pts = [
    [120, 1380],
    [300, 1300],
    [460, 1350],
    [620, 1420],
    [780, 1520],
    [960, 1640],
  ];
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, #050b1d 0%, #0d1c3c 100%)` }} />
      {/* the sun rises from below and the paper takes over */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(120% 70% at 50% ${120 - dawn * 70}%, #fffdf8 0%, ${K.ivory} 45%, rgba(239,229,209,${dawn}) 70%, rgba(239,229,209,0) 100%)`,
          opacity: Math.min(1, dawn * 1.4),
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(60% 30% at 50% ${110 - dawn * 50}%, rgba(255,214,140,${0.55 * (1 - dawn * 0.6)}), rgba(0,0,0,0) 70%)` }} />
      <div style={{ position: "absolute", top: 380, left: 0, right: 0, textAlign: "center" }}>
        <Hit text="त्यसो भए" at={c.tyaso} size={84} color={dawn > 0.4 ? K.sub : "#fff"} weight={700} />
      </div>
      <div style={{ position: "absolute", top: 520, left: 0, right: 0, textAlign: "center" }}>
        <Hit text="अपराध" at={c.apradh} size={200} color={dawn > 0.35 ? K.ink : "#fff"} />
      </div>
      <div style={{ position: "absolute", top: 760, left: 0, right: 0, textAlign: "center" }}>
        <Hit text="कसरी" at={c.kasari} size={150} color={dawn > 0.45 ? K.ink : "#fff"} />
      </div>
      <div style={{ position: "absolute", top: 950, left: 0, right: 0, textAlign: "center" }}>
        <Hit text="घटाउने?" at={c.ghataune} size={210} color={K.green} ring />
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={d} fill="none" stroke={K.green} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1200} strokeDashoffset={1200 * (1 - line)} opacity={0.85} />
        {line > 0.95 ? <path d="M960 1640 l-46 -8 l26 -38 z" fill={K.green} /> : null}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1700, textAlign: "center", fontFamily: F.dev, fontWeight: 700, fontSize: 30, color: K.sub, opacity: line * 0.8 }}>
        समाधान: घरदेखि school, अदालतदेखि सरकारसम्म
      </div>
    </AbsoluteFill>
  );
};
