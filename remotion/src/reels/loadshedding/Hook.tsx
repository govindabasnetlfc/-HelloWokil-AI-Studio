import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { clamp, ease, ramp } from "../traffic-jam/theme";
import { L, Neon, Pop, Zap } from "./kit";
import { Valley, lightAt } from "./Valley";
import { at, scenes } from "./timing";

// S01 "के नेपालमा फेरि Loadshedding सुरु भएको हो त?"
// The valley at night, fully lit. Three neighbourhoods go dark one after another, each on a spoken
// word (झ्याप्प ×3), while others stay lit. LOADSHEDDING glows like a sign, then flickers off; the
// camera pushes into the last dark cluster; a flickering "?".
export const hookCues = () => ({
  off1: at("नेपालमा") + 8,
  off2: at("फेरि"),
  off3: at("Loadshedding"),
  suru: at("सुरु"),
  ta: at("त?"),
  end: scenes().homes,
});

export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const c = hookCues();
  const lvl = Array.from({ length: 8 }).map((_, i) => {
    if (i === 3) return lightAt(f, [[c.off1, 0]]);
    if (i === 2 || i === 4) return lightAt(f, [[c.off2 + (i === 4 ? 2 : 0), 0]]);
    if (i === 5 || i === 6) return lightAt(f, [[c.off3 + (i === 6 ? 2 : 0), 0]]);
    return 1;
  });
  const push = ramp(f, c.off3, c.end + 4, ease.inOut);
  const cam = {
    s: interpolate(f, [0, c.off3], [1.0, 1.06], clamp) + push * 0.75,
    fx: 540 + push * 120,
    fy: 1000 + push * 420,
  };
  const qOn = f >= c.ta;
  const qFlick = qOn ? [1, 0.2, 1, 0.1, 0.9, 1][Math.min(5, f - c.ta)] * (f - c.ta > 6 ? 0.85 + 0.15 * Math.sin(f * 2.1) * Math.sin(f * 0.7) : 1) : 0;
  return (
    <AbsoluteFill>
      <Valley lvl={lvl} cam={cam} spark={c.off3} poleShake={f >= c.off3 && f < c.off3 + 14 ? 1.5 : 0} poleOut={push} />
      {/* type, top band */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,5,14,.55) 0%, rgba(2,5,14,0) 34%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <Pop text="फेरि" at={c.off2} size={118} color="#fff" />
        <Neon text="LOADSHEDDING" at={c.off3} off={c.off3 + 22} size={104} color={L.cyan} />
        <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
          <Pop text="सुरु भयो त" at={c.suru} size={100} color={L.yellow} />
          <div style={{ fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: 130, color: L.yellow, opacity: qFlick, textShadow: `0 0 24px ${L.yellow}, 0 0 60px rgba(255,207,74,.6)`, lineHeight: 1 }}>?</div>
        </div>
      </div>
      <Zap at={c.off1} max={0.16} />
      <Zap at={c.off2} max={0.16} />
      <Zap at={c.off3} max={0.2} />
    </AbsoluteFill>
  );
};
