import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Flash } from "../traffic-jam/Chrome";
import { F, ease, ramp } from "../traffic-jam/theme";
import { Slam, Tag, V, useShake } from "./kit";
import { at, scenes } from "./timing";

// S04b (v3) "यहाँ त सरकारी website मा २० जना एकैचोटि छिरे पनि server down हुन्छ। Customer care मा फोन गर्‍यो,
// घन्टी बज्छ, बज्छ… कोही उठाउँदैन।"
// A: a (fictional) government portal counts its visitors up to 20, the load bar goes red, SERVER DOWN,
// and the server rack loses power and falls over on "down". B: a call to "Customer care" rings and
// rings; nobody answers. Both are satire and labelled so.
export const portalCues = () => {
  const s = scenes();
  return {
    from: s.portal,
    to: s.khushi,
    yaha: at("यहाँ त"),
    web: at("website"),
    bis: at("२० जना"),
    ekai: at("एकैचोटि"),
    chhire: at("छिरे"),
    server: at("server down"),
    dn: at("down"),
    cust: at("Customer care"),
    phone: at("फोन"),
    ghanti: at("घन्टी"),
    baj1: at("बज्छ", 1),
    baj2: at("बज्छ", 2),
    kohi: at("कोही"),
    uthau: at("उठाउँदैन।"),
  };
};

const DEV = (n: number) => String(n).replace(/[0-9]/g, (d) => "०१२३४५६७८९"[Number(d)]);

// A small person icon for the visitor grid.
const Person: React.FC<{ p: number; col: string; jit: number }> = ({ p, col, jit }) => (
  <svg width={70} height={84} viewBox="0 0 70 84" style={{ opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 30 + jit}px) scale(${interpolate(p, [0, 1], [0.4, 1])})` }}>
    <circle cx={35} cy={22} r={17} fill={col} />
    <path d="M 6 84 C 6 50 18 42 35 42 C 52 42 64 50 64 84 Z" fill={col} />
  </svg>
);

// A server rack: its lights go red on "server", then it loses power and falls over on "down".
const Rack: React.FC<{ f: number; red: number; fall: number; dn: number }> = ({ f, red, fall, dn }) => {
  const dead = fall > 0.5;
  const puff = ramp(f, dn + 6, dn + 22, ease.out);
  return (
    <svg width={1080} height={460} viewBox="0 0 1080 460" style={{ position: "absolute", left: 0, top: 1060 }}>
      <rect x={0} y={400} width={1080} height={60} fill="#0a1426" />
      {/* dust where it lands */}
      {puff > 0 && puff < 1
        ? [0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={650 + 60 + i * 60} cy={392 - puff * (10 + (i % 2) * 14)} r={10 + puff * 26} fill="#9aa7bf" opacity={(1 - puff) * 0.45} />
          ))
        : null}
      {/* pivots on its bottom-right corner */}
      <g transform={`translate(540 400) translate(110 0) rotate(${fall * 86}) translate(-110 0)`}>
        <rect x={-110} y={-330} width={220} height={330} rx={16} fill={dead ? "#141d2e" : "#1a2740"} stroke="#4f6b9a" strokeWidth={4} />
        {Array.from({ length: 6 }, (_, i) => {
          const blink = dead ? "#2a1013" : red > 0 ? (Math.floor(f / 6 + i) % 2 === 0 ? V.red : "#5a1b1f") : Math.floor(f / 4 + i * 3) % 3 === 0 ? V.greenHi : "#1f6b49";
          return (
            <g key={i}>
              <rect x={-92} y={-312 + i * 52} width={184} height={40} rx={6} fill="#0d1628" stroke="#2e4470" strokeWidth={2} />
              <circle cx={-70} cy={-292 + i * 52} r={7} fill={blink} />
              <rect x={-50} y={-296 + i * 52} width={110} height={8} rx={4} fill="#2e4470" />
            </g>
          );
        })}
        {/* the server's face: worried, then knocked out */}
        {red > 0 ? (
          <g opacity={red}>
            <rect x={-70} y={-140} width={140} height={70} rx={14} fill="#0d1628" />
            {dead ? (
              <path d="M -46 -120 l 18 16 m 0 -16 l -18 16 M 28 -120 l 18 16 m 0 -16 l -18 16" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
            ) : (
              <path d="M -42 -112 q 10 -8 20 0 M 22 -112 q 10 -8 20 0" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
            )}
            <path d="M -20 -86 q 20 -12 40 0" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
          </g>
        ) : null}
        {/* a spark as the power dies */}
        {fall > 0.2 && fall < 1 ? <path d="M -20 -340 l 14 -26 l 6 18 l 16 -30" stroke="#ffd23f" strokeWidth={5} fill="none" strokeLinecap="round" opacity={1 - fall} /> : null}
      </g>
    </svg>
  );
};

export const Portal: React.FC = () => {
  const f = useCurrentFrame();
  const c = portalCues();
  const callCut = c.cust - 4;
  const inA = f < callCut;
  // A: visitors 1 → 20 by "२०", then a crowd surge
  const count = Math.round(interpolate(f, [c.web - 2, c.bis + 4], [1, 20], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease.inOut }));
  const load = interpolate(f, [c.web, c.chhire + 4], [0.12, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease.in });
  const down = ramp(f, c.server - 2, c.server + 4, ease.snap);
  const fall = ramp(f, c.dn, c.dn + 8, ease.in);
  const shakeA = useShake([c.dn + 7], 16, 12);
  // B: the call
  const ringsAt = [c.ghanti, c.baj1, c.baj2, c.baj2 + 14];
  const rings = ringsAt.filter((r) => f >= r).length;
  const noAns = ramp(f, c.kohi, c.kohi + 8, ease.snap);
  const lastRing = Math.max(...ringsAt.filter((r) => f >= r), -999);
  const wave = f - lastRing;
  const shakeB = useShake([c.uthau], 10, 10);
  const loadCol = load > 0.8 ? V.red : load > 0.5 ? V.amber : V.green;

  return (
    <AbsoluteFill style={{ background: "radial-gradient(90% 60% at 50% 35%, #12264d 0%, #0a1630 60%, #050b18 100%)", overflow: "hidden" }}>
      {inA ? (
        <AbsoluteFill style={{ transform: `translate(${shakeA.x}px, ${shakeA.y}px)` }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 296, display: "flex", justifyContent: "center", opacity: ramp(f, c.from, c.from + 8) }}>
            <div style={{ padding: "8px 30px 12px", borderRadius: 999, background: "rgba(52,214,255,.14)", border: "1.5px solid rgba(156,239,255,.45)", fontFamily: F.dev, fontWeight: 800, fontSize: 44, color: V.cyanHi }}>
              सरकारी <span style={{ fontFamily: F.en }}>website</span>
            </div>
          </div>
          {/* the browser */}
          <div style={{ position: "absolute", left: 70, top: 390, width: 940, opacity: ramp(f, c.from, c.from + 10), transform: `translateY(${(1 - ramp(f, c.from, c.from + 12, ease.out)) * 60}px)` }}>
            <div style={{ borderRadius: 26, overflow: "hidden", background: down > 0 ? "#e9ecf2" : "#fff", boxShadow: "0 40px 90px -30px rgba(0,0,0,.8)", filter: `grayscale(${down * 0.8})` }}>
              <div style={{ height: 54, background: "#eef1f6", display: "flex", alignItems: "center", gap: 10, padding: "0 20px" }}>
                {["#ff5f57", "#febc2e", "#28c840"].map((col) => <span key={col} style={{ width: 16, height: 16, borderRadius: 9, background: col }} />)}
                <span style={{ marginLeft: 16, flex: 1, height: 32, borderRadius: 10, background: "#fff", border: "1px solid #d6dbe4", fontFamily: F.en, fontSize: 20, color: "#6b7590", display: "flex", alignItems: "center", paddingLeft: 14 }}>sewa-portal (काल्पनिक)</span>
              </div>
              <div style={{ background: "#1d3f8a", padding: "14px 28px", fontFamily: F.dev, fontWeight: 800, fontSize: 34, color: "#fff" }}>सरकारी सेवा पोर्टल</div>
              <div style={{ padding: "18px 28px 26px", position: "relative" }}>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                  <span style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 32, color: "#4b5875" }}>अहिले भित्र</span>
                  <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 120, lineHeight: 1, color: count >= 20 ? V.red : V.ink, transform: `scale(${f >= c.bis && f < c.bis + 8 ? 1.12 : 1})` }}>
                    {DEV(count)} <span style={{ fontSize: 56 }}>जना</span>
                  </span>
                </div>
                {/* visitor grid */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 6, marginTop: 14, height: 190 }}>
                  {Array.from({ length: 20 }, (_, i) => {
                    const a = interpolate(i + 1, [1, 20], [c.web - 2, c.bis + 4]);
                    const p = ramp(f, a, a + 6, ease.snap);
                    const jit = f >= c.ekai ? Math.sin(f * 0.9 + i * 1.7) * 6 : 0;
                    return <Person key={i} p={p} col={["#2a64d6", "#14306b", "#e5383b", "#22b573", "#b8862f"][i % 5]} jit={jit} />;
                  })}
                </div>
                {/* load bar */}
                <div style={{ marginTop: 16, fontFamily: F.en, fontWeight: 700, fontSize: 26, color: "#4b5875", display: "flex", justifyContent: "space-between" }}>
                  <span>Server load</span>
                  <span style={{ color: loadCol }}>{Math.round(load * 100)}%</span>
                </div>
                <div style={{ height: 26, borderRadius: 13, background: "#e3e7ef", overflow: "hidden", marginTop: 6 }}>
                  <div style={{ width: `${load * 100}%`, height: "100%", background: loadCol, boxShadow: `0 0 20px ${loadCol}` }} />
                </div>
                {down > 0 ? (
                  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: `rgba(255,255,255,${0.75 * down})` }}>
                    <div style={{ padding: "18px 40px 24px", borderRadius: 20, background: "#b3121c", textAlign: "center", transform: `scale(${interpolate(down, [0, 1], [1.4, 1])})`, opacity: Math.min(1, down * 1.5), boxShadow: "0 20px 50px -14px rgba(179,18,28,.7)" }}>
                      <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 72, color: "#fff", lineHeight: 1 }}>SERVER DOWN</div>
                      <div style={{ fontFamily: F.en, fontWeight: 700, fontSize: 26, color: "#ffd0d0", marginTop: 6 }}>503 · Service Unavailable</div>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
          <Rack f={f} red={down} fall={fall} dn={c.dn} />
          {fall > 0.6 ? (
            <div style={{ position: "absolute", left: 110, top: 1150, opacity: ramp(f, c.dn + 7, c.dn + 12), transform: `rotate(-5deg) scale(${interpolate(ramp(f, c.dn + 7, c.dn + 15, ease.snap), [0, 1], [1.5, 1])})` }}>
              <div style={{ padding: "8px 24px 14px", borderRadius: "28px 28px 6px 28px", background: V.yellow, fontFamily: F.dev, fontWeight: 800, fontSize: 52, color: "#2a1a05", boxShadow: "0 14px 34px rgba(0,0,0,.45)" }}>
                फेरि <span style={{ fontFamily: F.en }}>down!</span>
              </div>
            </div>
          ) : null}
          <Tag at={c.from + 6} top={1520} left={40}>व्यंग्य · काल्पनिक पोर्टल</Tag>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ transform: `translate(${shakeB.x}px, ${shakeB.y}px)` }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 296, display: "flex", justifyContent: "center", opacity: ramp(f, callCut, callCut + 8) }}>
            <div style={{ padding: "8px 30px 12px", borderRadius: 999, background: "rgba(255,180,94,.14)", border: "1.5px solid rgba(255,180,94,.5)", fontFamily: F.en, fontWeight: 800, fontSize: 44, color: V.amber }}>
              Customer care <span style={{ fontFamily: F.dev }}>· हटलाइन</span>
            </div>
          </div>
          {/* the phone */}
          <div style={{ position: "absolute", left: 270, top: 390, width: 540, height: 960, borderRadius: 72, background: "#0b0f17", border: "10px solid #2b3240", boxShadow: "0 50px 100px -30px rgba(0,0,0,.9)", overflow: "hidden", transform: `translateY(${(1 - ramp(f, callCut, callCut + 12, ease.out)) * 200}px) rotate(${noAns * -3}deg)` }}>
            <div style={{ position: "absolute", inset: 0, background: noAns > 0 ? `linear-gradient(180deg, rgba(90,10,14,${0.9 * noAns}), #0b0f17)` : "linear-gradient(180deg, #1c2a48, #0b0f17)" }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: F.en, fontWeight: 700, fontSize: 30, color: "#9fb0cc" }}>{noAns > 0.5 ? "Call ended" : rings > 0 ? "Ringing…" : "Calling…"}</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 118, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 52, color: "#fff" }}>Customer Care</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 186, textAlign: "center", fontFamily: F.dev, fontWeight: 600, fontSize: 24, color: "#6b7a99" }}>काल्पनिक नम्बर</div>
            {/* avatar + ring waves */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", justifyContent: "center" }}>
              <svg width={420} height={420} viewBox="-210 -210 420 420">
                {rings > 0 && noAns < 1
                  ? [0, 1, 2].map((k) => {
                      const t = (wave - k * 6) / 30;
                      return t > 0 && t < 1 ? <circle key={k} r={90 + t * 110} fill="none" stroke={V.greenHi} strokeWidth={6} opacity={(1 - t) * 0.8} /> : null;
                    })
                  : null}
                <circle r={90} fill={noAns > 0.5 ? "#5a1b1f" : "#2a64d6"} />
                <path d="M -40 10 a 40 40 0 0 1 80 0" fill="none" stroke="#fff" strokeWidth={10} />
                <rect x={-52} y={0} width={22} height={40} rx={8} fill="#fff" />
                <rect x={30} y={0} width={22} height={40} rx={8} fill="#fff" />
                <path d="M 40 40 q 0 26 -34 26" fill="none" stroke="#fff" strokeWidth={6} />
              </svg>
            </div>
            {/* ring counter */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 650, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 46, color: noAns > 0.5 ? "#ff9a92" : "#fff" }}>
              घन्टी: {DEV(Math.max(1, rings + (f >= c.baj2 + 14 ? Math.floor((f - c.baj2 - 14) / 8) : 0)))}
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 712, textAlign: "center", fontFamily: F.en, fontWeight: 700, fontSize: 34, color: "#9fb0cc" }}>00:00</div>
            {/* hang-up button */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 790, display: "flex", justifyContent: "center" }}>
              <div style={{ width: 112, height: 112, borderRadius: 60, background: V.red, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 30px rgba(229,56,59,.6)" }}>
                <svg width={60} height={30} viewBox="0 0 60 30"><path d="M 2 20 Q 30 -6 58 20 L 50 28 L 40 20 L 40 12 Q 30 8 20 12 L 20 20 L 10 28 Z" fill="#fff" /></svg>
              </div>
            </div>
          </div>
          {/* the recorded line, while it rings */}
          {f >= c.baj1 && noAns < 1 ? (
            <div style={{ position: "absolute", left: 60, right: 60, top: 1372, display: "flex", justifyContent: "center", opacity: ramp(f, c.baj1, c.baj1 + 8) * (1 - noAns) }}>
              <div style={{ padding: "12px 26px 16px", borderRadius: 22, background: "rgba(255,253,248,.92)", fontFamily: F.dev, fontWeight: 700, fontSize: 34, color: V.ink, boxShadow: "0 18px 40px -14px rgba(0,0,0,.6)" }}>
                🎵 “तपाईंको कल हाम्रो लागि महत्त्वपूर्ण छ…”
              </div>
            </div>
          ) : null}
          <Slam text="कोही उठाउँदैन।" at={c.kohi} size={104} top={1362} color="#ff7a70" shadow="0 10px 40px rgba(0,0,0,.7)" />
          <Tag at={callCut + 6} top={1520} left={40}>व्यंग्य · प्रतिनिधिमूलक दृश्य</Tag>
        </AbsoluteFill>
      )}
      <Flash at={callCut} dur={8} max={0.6} />
    </AbsoluteFill>
  );
};
