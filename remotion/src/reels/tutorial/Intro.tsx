import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { easeOut, fonts } from "../../brand";
import { RED, VIEW, clamp, np, ramp } from "./kit";
import { CHAPTERS, FPS, at } from "./timing";

// Part 1 (स्वागत): greeting, the three everyday problems, the 12 parts, "open HelloWokil alongside",
// "pause when it feels fast", "सुरु गरौँ!". Drawn inside the browser area so the rail and captions stay.
const pop = (fr: number, a: number) => spring({ frame: fr - a, fps: FPS, config: { damping: 14, stiffness: 160 } });

const Icon: React.FC<{ kind: "books" | "diary" | "keys" }> = ({ kind }) => (
  <svg width="86" height="86" viewBox="0 0 86 86">
    <circle cx="43" cy="43" r="42" fill="rgba(227,16,30,.16)" stroke="rgba(227,16,30,.6)" strokeWidth="2" />
    {kind === "books" ? (
      <g fill="none" stroke="#fff" strokeWidth="3.4" strokeLinejoin="round">
        <rect x="22" y="24" width="12" height="38" rx="2" /><rect x="36" y="20" width="12" height="42" rx="2" /><path d="M52 26 l10 -3 l8 36 l-10 3 z" />
      </g>
    ) : kind === "diary" ? (
      <g fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round">
        <rect x="24" y="18" width="38" height="50" rx="4" /><path d="M32 30 h22 M32 40 h22 M32 50 h14" /><path d="M24 26 h-5 M24 38 h-5 M24 50 h-5" />
      </g>
    ) : (
      <g fill="none" stroke="#fff" strokeWidth="3.2" strokeLinejoin="round">
        <rect x="16" y="30" width="54" height="28" rx="4" /><path d="M23 38 h4 M31 38 h4 M39 38 h4 M47 38 h4 M55 38 h4 M25 47 h36" />
      </g>
    )}
  </svg>
);

export const Intro: React.FC<{ end: number }> = ({ end }) => {
  const fr = useCurrentFrame();
  if (fr > end + 14) return null;
  const hello = at("नमस्ते");
  const ask = at("के तपाईंलाई पनि");
  const p1 = at("एउटा नजिर खोज्न");
  const p2 = at("पेशीको मिति");
  const p3 = at("अनि फिरादपत्र");
  const plan = at("आज हामी यी सबै");
  const comp = at("भिडियोसँगै आफ्नो");
  const pause = at("कतै छिटो लाग्यो");
  const ready = at("तयार हुनुहुन्छ");
  const go = at("सुरु गरौँ");
  const scene = (a: number, b: number) => Math.min(ramp(fr, a, a + 12), 1 - ramp(fr, b - 10, b + 2));
  const out = 1 - ramp(fr, end - 6, end + 12);
  const card = (o: number): React.CSSProperties => ({ opacity: o, transform: `scale(${0.94 + 0.06 * o})` });
  return (
    <div style={{ position: "absolute", left: VIEW.x, top: VIEW.y, width: VIEW.w, height: VIEW.h + VIEW.bar, fontFamily: fonts.sans, color: "#fff", opacity: out }}>
      {/* greeting */}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", ...card(scene(hello, ask)) }}>
        <Img src={staticFile("brand/hello-wokil-logo.png")} style={{ width: 300, filter: "drop-shadow(0 12px 30px rgba(0,0,0,.5))", transform: `scale(${0.8 + 0.2 * pop(fr, hello)})` }} />
        <div style={{ fontSize: 86, fontWeight: 800, marginTop: 30 }}>नमस्ते!</div>
        <div style={{ fontSize: 44, marginTop: 6, color: "#c8d0e4" }}>HelloWokil को पूरा tutorial</div>
        <div style={{ marginTop: 26, display: "flex", gap: 14 }}>
          {["login देखि", "हरेक feature", "एक-एक चरण"].map((t, i) => (
            <span key={t} style={{ padding: "8px 22px", borderRadius: 30, background: i === 1 ? RED : "rgba(255,255,255,.12)", fontSize: 28, fontWeight: 700, opacity: ramp(fr, hello + 30 + i * 8, hello + 42 + i * 8) }}>{t}</span>
          ))}
        </div>
      </div>
      {/* three problems */}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: scene(ask, plan) }}>
        <div style={{ fontSize: 56, fontWeight: 800, marginBottom: 46 }}>के तपाईंलाई पनि यस्तो भएको छ?</div>
        <div style={{ display: "flex", gap: 34 }}>
          {([["books", "एउटा नजिर खोज्न", "घण्टौँ लाग्यो", p1], ["diary", "पेशीको मिति", "डायरीमा मात्र", p2], ["keys", "फिरादपत्र", "सुरुदेखि टाइप", p3]] as const).map(([k, a, bb, t]) => {
            const o = pop(fr, t);
            return (
              <div key={k} style={{ width: 400, padding: "34px 26px", borderRadius: 28, background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.2)", textAlign: "center", opacity: Math.min(1, o), transform: `translateY(${(1 - o) * 40}px)` }}>
                <Icon kind={k} />
                <div style={{ fontSize: 36, fontWeight: 700, marginTop: 18 }}>{a}</div>
                <div style={{ fontSize: 34, color: "#ff8a91", fontWeight: 700 }}>{bb}</div>
              </div>
            );
          })}
        </div>
      </div>
      {/* the 12 parts */}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: scene(plan, comp) }}>
        <div style={{ fontSize: 50, fontWeight: 800, marginBottom: 34 }}>आज सिक्ने: login देखि अन्तिम feature सम्म</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 330px)", gap: 18 }}>
          {CHAPTERS.map((c, i) => {
            const o = ramp(fr, plan + 12 + i * 9, plan + 24 + i * 9);
            return (
              <div key={c.n} style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 20px", borderRadius: 20, background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.16)", opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
                <span style={{ width: 44, height: 44, borderRadius: 22, background: RED, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 22 }}>{np(c.n)}</span>
                <span style={{ fontSize: 30, fontWeight: 700 }}>{c.title}</span>
              </div>
            );
          })}
        </div>
      </div>
      {/* open HelloWokil alongside */}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: scene(comp, pause) }}>
        <div style={{ width: 860, height: 500, borderRadius: 22, border: "10px solid #26304d", background: "#0e1a33", overflow: "hidden", boxShadow: "0 30px 80px -20px rgba(0,0,0,.7)", transform: `scale(${0.9 + 0.1 * pop(fr, comp)})` }}>
          <Img src={staticFile("tutorial-capture/t_login/001-login.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ width: 300, height: 26, background: "#26304d", borderRadius: "0 0 18px 18px" }} />
        <div style={{ fontSize: 46, fontWeight: 800, marginTop: 30 }}>सँगसँगै आफ्नो computer मा खोल्नुहोस्</div>
      </div>
      {/* pause */}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: scene(pause, ready) }}>
        <div style={{ width: 170, height: 170, borderRadius: 85, background: "rgba(255,255,255,.1)", border: "2px solid rgba(255,255,255,.3)", display: "flex", alignItems: "center", justifyContent: "center", gap: 22, transform: `scale(${0.85 + 0.15 * pop(fr, pause)})` }}>
          <div style={{ width: 26, height: 80, borderRadius: 6, background: "#fff" }} />
          <div style={{ width: 26, height: 80, borderRadius: 6, background: "#fff" }} />
        </div>
        <div style={{ fontSize: 52, fontWeight: 800, marginTop: 34 }}>छिटो लाग्यो? Pause गर्नुहोस्</div>
        <div style={{ fontSize: 38, color: "#c8d0e4", marginTop: 8 }}>अनि आफैँ गरेर हेर्नुहोस्</div>
      </div>
      {/* ready, go */}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: Math.min(ramp(fr, ready, ready + 10), out) }}>
        <div style={{ fontSize: 64, fontWeight: 800, opacity: 1 - 0.5 * ramp(fr, go, go + 10) }}>तयार हुनुहुन्छ?</div>
        <div style={{ marginTop: 26, padding: "18px 56px", borderRadius: 60, background: RED, fontSize: 70, fontWeight: 800, boxShadow: "0 20px 60px -10px rgba(227,16,30,.7)", transform: `scale(${interpolate(pop(fr, go), [0, 1], [0.4, 1], clamp)})`, opacity: ramp(fr, go, go + 6, easeOut) }}>सुरु गरौँ!</div>
      </div>
    </div>
  );
};
