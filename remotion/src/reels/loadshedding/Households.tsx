import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { Entry, Kitchen, PH, PW, Study } from "./Homes";
import { L, Pop, Zap } from "./kit";
import { Valley, lightAt } from "./Valley";
import { at, scenes } from "./timing";

// S02 "अचेल काठमाडौंमा बेलुका खाना पकाउने बेला, बच्चाहरू पढ्ने बेला, अफिसबाट थाकेर घर फर्किने बेला,
// झ्याप्प बत्ती जान्छ।" The valley is lit again (an ordinary evening); three glass panels open over
// it, each on its spoken example. On "झ्याप्प" all three rooms and the valley lose power together;
// the people stop and look up; a short dark hold.
export const homesCues = () => ({
  from: scenes().homes,
  bt: at("बेलुका"),
  khana: at("खाना"),
  padhne: at("बच्चाहरू"),
  office: at("अफिसबाट"),
  thakera: at("थाकेर"),
  jhyapp: at("झ्याप्प"),
  batti: at("बत्ती जान्छ।"),
  to: scenes().week,
});

export const Panel: React.FC<{ top: number; at: number; label: string; children: React.ReactNode; lit: number }> = ({ top, at, label, children, lit }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return null;
  const p = spring({ frame: f - at, fps, config: { damping: 15, stiffness: 170, mass: 0.8 } });
  const w = 1000;
  const h = 400;
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top,
        width: w,
        height: h,
        borderRadius: 30,
        overflow: "hidden",
        transform: `translateY(${(1 - p) * 60}px) scale(${0.92 + 0.08 * p})`,
        opacity: Math.min(1, p * 1.6),
        border: `1.5px solid rgba(255,230,168,${0.15 + 0.35 * lit})`,
        boxShadow: `0 30px 80px -30px rgba(0,0,0,.85), 0 0 ${50 * lit}px -10px rgba(255,200,107,${0.45 * lit})`,
      }}
    >
      <div style={{ width: PW, height: PH, transform: `scale(${w / PW})`, transformOrigin: "0 0" }}>{children}</div>
      {/* glass sheen */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, rgba(255,255,255,.14) 0%, rgba(255,255,255,0) 30%)" }} />
      <div
        style={{
          position: "absolute",
          left: 20,
          top: 18,
          padding: "6px 18px 9px",
          borderRadius: 999,
          background: "rgba(6,11,24,.62)",
          backdropFilter: "blur(10px)",
          border: "1px solid rgba(255,255,255,.18)",
          color: "#fff",
          fontFamily: F.dev,
          fontWeight: 700,
          fontSize: 30,
        }}
      >
        {label}
      </div>
    </div>
  );
};

export const Households: React.FC = () => {
  const f = useCurrentFrame();
  const c = homesCues();
  // the valley: an ordinary evening, everything lit, then all of it goes on "झ्याप्प"
  const vl = lightAt(f, [[c.jhyapp, 0]]);
  const lit = lightAt(f, [[c.jhyapp, 0]]);
  const react = ramp(f, c.jhyapp + 3, c.jhyapp + 14, ease.out);
  const intro = 1 - ramp(f, c.khana - 6, c.khana + 4);
  const shake = f >= c.jhyapp && f < c.jhyapp + 10 ? Math.sin((f - c.jhyapp) * 3) * (10 - (f - c.jhyapp)) : 0;
  const tops = [262, 690, 1118];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "blur(9px)", transform: "scale(1.06)" }}>
        <Valley lvl={Array(8).fill(vl)} cam={{ s: 1.5, fx: 560, fy: 1250 }} showPole={false} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "rgba(4,9,20,.35)" }} />
      {/* opening line: "अचेल काठमाडौंमा बेलुका" */}
      {intro > 0 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 720, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: intro }}>
          <Pop text="अचेल काठमाडौंमा" at={c.from + 3} size={92} color="#fff" />
          <Pop text="बेलुका" at={c.bt} size={140} color={L.warmHi} glow="rgba(255,200,107,.55)" />
        </div>
      ) : null}
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shake}px, ${shake * 0.4}px)` }}>
        <Panel top={tops[0]} at={c.khana - 2} label="खाना पकाउने बेला" lit={lit}>
          <Kitchen f={f} lit={lit} react={react} />
        </Panel>
        <Panel top={tops[1]} at={c.padhne - 2} label="पढ्ने बेला" lit={lit}>
          <Study f={f} lit={lit} react={react} />
        </Panel>
        <Panel top={tops[2]} at={c.office - 2} label="अफिसबाट फर्किने बेला" lit={lit}>
          <Entry f={f} t0={c.office - 2} lit={lit} react={react} />
        </Panel>
      </div>
      {/* "झ्याप्प!" */}
      {f >= c.jhyapp ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 790, display: "flex", justifyContent: "center" }}>
          <Pop text="झ्याप्प!" at={c.jhyapp} size={200} color="#ffffff" glow="rgba(166,241,255,.45)" style={{ opacity: interpolate(f, [c.jhyapp, c.jhyapp + 2, c.jhyapp + 3, c.jhyapp + 4, c.jhyapp + 5], [1, 0.2, 1, 0.4, 1], clamp) }} />
        </div>
      ) : null}
      <Zap at={c.jhyapp} max={0.35} />
    </AbsoluteFill>
  );
};
