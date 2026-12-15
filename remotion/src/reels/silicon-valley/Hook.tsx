import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { A } from "./assets";
import { DataLines, Media, Tag, TechBg, V, useShake } from "./kit";
import { at } from "./timing";

// S01 "सरकारको सपना Silicon Valley, जनताको सपना खाल्डोबिनाको Kathmandu Valley!"
// Frame 0: the tech world fills the screen with its title already up (works as a still).
// On "जनताको" the lower half of the glass world falls away and the owner's real pothole road
// (Sankhamul–Tinkune) is underneath; the top is the owner's tech-campus aerial. Both "VALLEY" words sit at the same place in their half (y 760 / 1720).
export const hookCues = () => ({
  sarkar: at("सरकारको सपना"),
  silicon: at("Silicon"),
  valley1: at("Valley,"),
  janta: at("जनताको"),
  khaldo: at("खाल्डोबिनाको"),
  ktm: at("Kathmandu"),
  valley2: at("Valley", 2),
  end: at("नेपालमा अब") - 4,
});

const Word: React.FC<{ text: string; at: number; top: number; size: number; color: string; font?: string; glow?: string; f: number; from0?: boolean; spacing?: number }> = ({
  text, at: a, top, size, color, font, glow, f, from0 = false, spacing = -2,
}) => {
  const p = from0 ? 1 : ramp(f, a, a + 9, ease.snap);
  if (!from0 && f < a) return null;
  return (
    <div
      style={{
        position: "absolute", left: 0, right: 0, top, textAlign: "center",
        fontFamily: font ?? F.en, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: spacing,
        color, opacity: Math.min(1, p * 1.5),
        transform: `scale(${interpolate(p, [0, 1], [1.35, 1]) * (from0 ? 1.06 - 0.06 * ramp(f, 0, 30) : 1)})`,
        filter: `blur(${(1 - p) * 5}px)`,
        textShadow: glow ?? "0 8px 30px rgba(0,0,0,.6)",
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const c = hookCues();
  const fall = ramp(f, c.janta - 2, c.janta + 16, ease.in); // the lower glass half drops away
  const divider = ramp(f, c.janta, c.janta + 10, ease.out);
  const bump = useShake([c.khaldo + 6, c.valley2 + 2], 10, 9);
  const push = interpolate(f, [0, c.end], [1.0, 1.08], clamp);
  const outro = ramp(f, c.end - 8, c.end);
  const siliconGlow = `0 0 40px rgba(52,214,255,.75), 0 0 90px rgba(52,214,255,.35)`;

  // Title block in the top half; before the reveal it sits a little lower and larger (full-screen world).
  const pre = 1 - ramp(f, c.janta - 4, c.janta + 12, ease.inOut);
  const titleY = pre * 260;
  const titleS = 1 + pre * 0.12;

  const top = (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <TechBg />
      <Media src={A.uCampus} grade="cool" zoom={[1.1 * push, 1.2 * push]} panY={[0, -60]} dur={c.end} from={0.3} fallback={<Media src={A.dcAisle} grade="tech" zoom={[1.08 * push, 1.16 * push]} dur={c.end} />} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,8,20,.6) 0%, rgba(2,8,20,.2) 35%, rgba(2,8,30,.4) 70%, rgba(2,8,20,.75) 100%)" }} />
      <AbsoluteFill style={{ background: "rgba(20,90,160,.18)", mixBlendMode: "screen" }} />
      <DataLines speed={1.4} opacity={0.5} />
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: V.techBg, opacity: 1 - outro * 0.0 }}>
      {/* BOTTOM: Kathmandu, under the glass */}
      <AbsoluteFill style={{ top: 960, height: 960, overflow: "hidden", transform: `translate(${bump.x}px, ${bump.y}px)` }}>
        <Media src={A.uPothole} grade="warm" zoom={[1.12, 1.2]} dur={c.end} from={6.0} pos="center 62%" fallback={<Media src={A.ktmDug} grade="warm" zoom={[1.12, 1.2]} dur={c.end} from={0.4} />} style={{ height: 960 }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(40,24,8,.55) 0%, rgba(40,24,8,0) 30%, rgba(30,18,6,.35) 62%, rgba(20,12,4,.82) 100%)" }} />
        {/* dust drifting across */}
        <AbsoluteFill style={{ background: "radial-gradient(60% 40% at 30% 80%, rgba(230,200,150,.28), rgba(0,0,0,0) 70%)", transform: `translateX(${Math.sin(f / 20) * 40}px)` }} />
      </AbsoluteFill>

      {/* TOP: the tech world. Its lower half falls away on "जनताको". */}
      <AbsoluteFill style={{ clipPath: "inset(0 0 50% 0)" }}>{top}</AbsoluteFill>
      {fall < 1 ? (
        <AbsoluteFill
          style={{
            clipPath: "inset(50% 0 0 0)",
            transformOrigin: "50% 50%",
            transform: `translateY(${fall * 1100}px) rotate(${fall * 4}deg)`,
            opacity: 1 - fall * 0.5,
          }}
        >
          {top}
          {fall > 0 ? <AbsoluteFill style={{ top: 960, height: 4, background: "#fff", opacity: 0.5 }} /> : null}
        </AbsoluteFill>
      ) : null}

      {/* divider: cyan → warm glowing seam */}
      <div
        style={{
          position: "absolute", left: 0, top: 956, height: 8, width: 1080 * divider,
          background: `linear-gradient(90deg, ${V.cyan}, #ffffff 50%, ${V.amber})`,
          boxShadow: `0 0 24px ${V.cyan}, 0 0 40px rgba(255,180,94,.7)`,
        }}
      />

      <Tag at={4} top={84} left={36}>प्रतिनिधिमूलक दृश्य</Tag>
      {divider > 0.5 ? <Tag at={c.janta + 6} top={986} left={36}>शंखमूल–तिनकुने, काठमाडौं</Tag> : null}

      {/* titles */}
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${titleY}px) scale(${titleS})`, transformOrigin: "50% 30%" }}>
        <Word f={f} text="सरकारको सपना" at={0} from0 top={455} size={64} color={V.cyanHi} font={F.dev} spacing={0} />
        <Word f={f} text="SILICON" at={0} from0 top={548} size={150} color="#eafcff" glow={siliconGlow} />
        <Word f={f} text="VALLEY" at={c.valley1 - 2} top={700} size={188} color={V.cyan} glow={siliconGlow} spacing={4} />
      </div>
      <div style={{ transform: `translate(${bump.x}px, ${bump.y}px)`, position: "absolute", inset: 0 }}>
        {/* "जनताको सपना" mirrors "सरकारको सपना" (+960); the yellow "खाल्डोबिनाको" sticker lands beside it */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1405, display: "flex", justifyContent: "center", alignItems: "center", gap: 22 }}>
          <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 64, color: V.warm, opacity: ramp(f, c.janta, c.janta + 8), textShadow: "0 8px 30px rgba(0,0,0,.6)", whiteSpace: "nowrap" }}>जनताको सपना</div>
          <div style={{ opacity: ramp(f, c.khaldo, c.khaldo + 5), padding: "2px 24px 12px", background: V.yellow, borderRadius: 14, transform: `rotate(-3deg) scale(${interpolate(ramp(f, c.khaldo, c.khaldo + 8, ease.snap), [0, 1], [1.5, 1])})`, fontFamily: F.dev, fontWeight: 800, fontSize: 64, color: "#2a1a05", boxShadow: "0 12px 30px rgba(0,0,0,.45)", whiteSpace: "nowrap" }}>
            खाल्डोबिनाको
          </div>
        </div>
        <Word f={f} text="KATHMANDU" at={c.ktm} top={1508} size={134} color="#fff4e2" />
        <Word f={f} text="VALLEY" at={c.valley2 - 2} top={1660} size={188} color={V.amber} spacing={4} glow="0 0 30px rgba(255,150,60,.55), 0 10px 30px rgba(0,0,0,.6)" />
      </div>
    </AbsoluteFill>
  );
};
