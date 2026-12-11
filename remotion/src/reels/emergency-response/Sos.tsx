import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ikSide, legReach, PROP, SidePerson, type Limb3, type Outfit, type SidePose } from "../traffic-jam/RigSide";
import { SKIN } from "../traffic-jam/RigFace";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { at, scenes } from "./timing";
import { L, Num, Paper, PhoneShell, Proposed, Rise, dev } from "./ui";

// Solution 2: a silent SOS. A young woman in a dark lane cannot speak; one long press sends her
// location (with her consent) to police and to a trusted contact, and she sees the confirmation.
// A proposed phone feature, drawn generic (no OS, no app brand), never shown as an existing
// Nepal Police integration.

const P = PROP.adult;
const outfit: Outfit = { top: "#2f4a7a", topSh: "#22385e", bottom: "#2a2f3d", bottomSh: "#1f2330", shoes: "#d8d4cc", jacket: "#7a3b4f" };
const CHEST: [number, number] = [92, -P.torso + 44];
const armTo = (grip: [number, number], lean: number): Limb3 => {
  const r = (-lean * Math.PI) / 180;
  const lx = grip[0] * Math.cos(r) - grip[1] * Math.sin(r), ly = grip[0] * Math.sin(r) + grip[1] * Math.cos(r);
  const [sh, f2] = ikSide(lx - 4, ly - (-P.torso + 16), P.upper, P.fore + 18, -1);
  return [sh, -f2, 8];
};

export const sosCues = () => {
  const s = scenes();
  const press = at("थिच्दा");
  const loc = at("location सहित");
  return {
    hold: Math.max(14, Math.min(30, loc - press - 4)), // the long press, as long as the words allow
    from: s.sos,
    to: s.team,
    two: at("दोस्रो"),
    sos: at("SOS"),
    speak: at("बोल्न सक्ने"),
    button: at("button"),
    press: at("थिच्दा"),
    loc: at("location सहित"),
    police: at("police र emergency"),
    contact: at("contact लाई"),
    alert: at("alert जाओस्"),
  };
};

const SmallPhone: React.FC<{ lit: number }> = ({ lit }) => (
  <g transform="translate(2 4) rotate(-14)">
    <rect x={-10} y={-8} width={20} height={70} rx={5} fill="#0d1120" stroke="#3a4256" strokeWidth={1.5} />
    <rect x={-7.5} y={-4} width={15} height={60} rx={3} fill="#ff6b5e" opacity={0.25 + 0.65 * lit} />
  </g>
);

// the woman in the lane (illustration): standing still, head down to the phone, mouth closed
const Lane: React.FC<{ f: number; lit: number; on: number }> = ({ f, lit, on }) => {
  const lean = 3 + Math.sin(f / 30) * 0.5;
  const pose: SidePose = {
    lean,
    head: 16,
    legN: [3, 4, 0],
    legF: [-4, 6, 0],
    armN: armTo(CHEST, lean),
    armF: [-6, 22, 0],
  };
  const hipY = -Math.max(legReach(pose.legN, P).low, legReach(pose.legF, P).low);
  const glow = 0.4 + 0.6 * lit;
  return (
    <svg viewBox="0 0 460 760" style={{ width: "100%", height: "100%" }}>
      <defs>
        <linearGradient id="sos-sky" x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor="#0a1124" />
          <stop offset="1" stopColor="#1b2440" />
        </linearGradient>
        <radialGradient id="sos-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ff8a7a" stopOpacity={0.55} />
          <stop offset="1" stopColor="#ff8a7a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={460} height={760} fill="url(#sos-sky)" />
      {/* lane walls: brick on the left, plaster on the right, a far lamp */}
      <path d="M 0 0 L 120 120 L 120 600 L 0 760 Z" fill="#3a2320" />
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d={`M 0 ${40 + i * 46} L 120 ${150 + i * 28}`} stroke="#2a1816" strokeWidth={2} opacity={0.7} />
      ))}
      <path d="M 460 0 L 340 120 L 340 600 L 460 760 Z" fill="#2c3247" />
      <rect x={150} y={250} width={10} height={300} fill="#141a28" />
      <circle cx={160} cy={248} r={9} fill="#ffd38a" />
      <circle cx={160} cy={248} r={40} fill="#ffd38a" opacity={0.12} />
      <path d="M 120 600 L 340 600 L 460 760 L 0 760 Z" fill="#161b29" />
      <path d="M 230 600 L 230 760" stroke="#2a3046" strokeWidth={3} strokeDasharray="14 14" />
      {/* her */}
      <g transform={`translate(210 ${700}) scale(0.62)`} opacity={on}>
        <ellipse cx={20} cy={-hipY + 10 + hipY} rx={90} ry={14} fill="#000" opacity={0.35} />
        <SidePerson
          id="sos-w"
          pose={{ ...pose, hipY }}
          outfit={outfit}
          head={{ hair: "ponytail" }}
          f={f}
          blink={(f + 9) % 91 < 4 ? 1 : 0}
          holdN={<SmallPhone lit={lit} />}
        />
      </g>
      {/* screen light on her face */}
      <circle cx={268} cy={420} r={70} fill="url(#sos-glow)" opacity={glow * on} />
    </svg>
  );
};

const SosScreen: React.FC<{ f: number; c: ReturnType<typeof sosCues> }> = ({ f, c }) => {
  const hold = interpolate(f, [c.press, c.press + c.hold], [0, 1], clamp); // 3-second hold, shortened on screen
  const count = hold < 1 ? Math.max(1, 3 - Math.floor(hold * 3)) : 0;
  const sent = hold >= 1;
  const rip = f - (c.press + c.hold);
  const locIn = Math.max(c.loc, c.press + c.hold + 9); // after the fingertip has left the screen
  const locP = ramp(f, locIn, locIn + 12);
  const pol = ramp(f, c.police, c.police + 10, ease.snap);
  const con = ramp(f, c.contact, c.contact + 10, ease.snap);
  const ok = ramp(f, c.alert + 4, c.alert + 16, ease.snap);
  const btnY = 300;
  const R = 2 * Math.PI * 128;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #1a0f18 0%, #2a1220 50%, #13101c 100%)", fontFamily: F.dev, color: "#fff" }}>
      <div style={{ padding: "72px 30px 0", textAlign: "center" }}>
        <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 24, letterSpacing: 3, color: "#ff9a8f" }}>EMERGENCY SOS</div>
        <div style={{ fontWeight: 700, fontSize: 28, color: "rgba(255,255,255,.75)", marginTop: 4 }}>{sent ? "सहयोग अनुरोध पठाइयो" : "थिचिराख्नुस्"}</div>
      </div>
      {/* the button */}
      <div style={{ position: "absolute", left: "50%", top: btnY, width: 0, height: 0 }}>
        {sent
          ? [0, 1, 2].map((i) => {
              const t = Math.max(0, ((rip / 40 + i / 3) % 1));
              return rip >= 0 ? <div key={i} style={{ position: "absolute", left: -130 - t * 120, top: -130 - t * 120, width: 260 + t * 240, height: 260 + t * 240, borderRadius: 999, border: "4px solid #ff6b5e", opacity: (1 - t) * 0.7 }} /> : null;
            })
          : null}
        <svg width={300} height={300} viewBox="-150 -150 300 300" style={{ position: "absolute", left: -150, top: -150 }}>
          <circle r={128} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth={10} />
          <circle r={128} fill="none" stroke="#ff6b5e" strokeWidth={10} strokeLinecap="round" strokeDasharray={R} strokeDashoffset={R * (1 - hold)} transform="rotate(-90)" />
        </svg>
        <div
          style={{
            position: "absolute",
            left: -110,
            top: -110,
            width: 220,
            height: 220,
            borderRadius: 999,
            background: "radial-gradient(circle at 40% 35%, #ff7a6b, #d6332b 70%)",
            boxShadow: "0 20px 60px rgba(214,51,43,.55), inset 0 -8px 20px rgba(0,0,0,.2)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${1 - 0.06 * ramp(f, c.press - 2, c.press + 4) * (sent ? 0 : 1)})`,
          }}
        >
          <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 70, letterSpacing: 2, lineHeight: 1 }}>SOS</div>
          {f >= c.press && !sent ? <div style={{ fontWeight: 800, fontSize: 40, marginTop: 4 }}>{dev(count)}</div> : null}
          {sent ? (
            <svg width={56} height={56} viewBox="0 0 24 24" style={{ marginTop: 6 }}>
              <path d="M4 12.5 L9.5 18 L20 6.5" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : null}
        </div>
      </div>
      {/* location */}
      <div style={{ position: "absolute", left: 24, right: 24, top: 500, opacity: locP, transform: `translateY(${(1 - locP) * 20}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 18px", borderRadius: 22, background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.14)" }}>
          <div style={{ width: 92, height: 92, borderRadius: 16, overflow: "hidden", position: "relative", flex: "none", background: "#2a3350" }}>
            <svg viewBox="0 0 92 92" style={{ width: "100%", height: "100%" }}>
              {[0, 1, 2].map((i) => <rect key={i} x={0} y={18 + i * 28} width={92} height={7} fill="#3d4870" />)}
              {[0, 1, 2].map((i) => <rect key={`v${i}`} x={14 + i * 30} y={0} width={7} height={92} fill="#3d4870" />)}
              <circle cx={46} cy={46} r={12 + ((f % 30) / 30) * 14} fill="#ff6b5e" opacity={0.3 * (1 - (f % 30) / 30)} />
              <circle cx={46} cy={46} r={8} fill="#ff6b5e" stroke="#fff" strokeWidth={3} />
            </svg>
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 28, lineHeight: 1.15 }}>Location साझा भयो</div>
            <div style={{ fontWeight: 600, fontSize: 21, color: "rgba(255,255,255,.65)" }}>तपाईंले दिएको अनुमतिअनुसार</div>
          </div>
        </div>
      </div>
      {/* alerts */}
      <div style={{ position: "absolute", left: 24, right: 24, top: 650, display: "flex", flexDirection: "column", gap: 12 }}>
        {[
          ["प्रहरी नियन्त्रण कक्ष", "Alert पठाइयो", pol, "shield"],
          ["Emergency contact (दिदी)", "Alert पठाइयो", con, "person"],
        ].map(([t, s, p, ic]) => (
          <div key={t as string} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 16px", borderRadius: 20, background: "rgba(255,253,248,.95)", color: L.ink, opacity: p as number, transform: `translateX(${(1 - (p as number)) * 120}px)` }}>
            <div style={{ width: 50, height: 50, borderRadius: 14, background: ic === "shield" ? L.blueSoft : "#f3e6c8", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
              {ic === "shield" ? (
                <svg width={28} height={28} viewBox="0 0 24 24"><path d="M12 2 L20 5.5 V11 C20 16 16.4 19.8 12 21.5 C7.6 19.8 4 16 4 11 V5.5 Z" fill={L.blue} /></svg>
              ) : (
                <svg width={28} height={28} viewBox="0 0 24 24"><circle cx={12} cy={8} r={4.4} fill={L.gold} /><path d="M3.5 21 C4.5 15.5 8 13.5 12 13.5 C16 13.5 19.5 15.5 20.5 21 Z" fill={L.gold} /></svg>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 800, fontSize: 25, lineHeight: 1.15 }}>{t as string}</div>
              <div style={{ fontWeight: 600, fontSize: 20, color: L.sub }}>{s as string}</div>
            </div>
            <svg width={30} height={30} viewBox="0 0 24 24"><circle cx={12} cy={12} r={11} fill={L.green} /><path d="M6.5 12.5 L10.5 16 L17.5 8.5" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" /></svg>
          </div>
        ))}
      </div>
      {/* confirmation */}
      <div style={{ position: "absolute", left: 24, right: 24, bottom: 46, opacity: ok, transform: `translateY(${(1 - ok) * 30}px)` }}>
        <div style={{ padding: "16px 18px", borderRadius: 22, background: L.green, textAlign: "center", fontWeight: 800, fontSize: 27, boxShadow: "0 16px 40px -12px rgba(31,157,97,.6)" }}>
          ✓ सहयोग आउँदै छ · स्थिति हेर्नुस्
        </div>
      </div>
    </AbsoluteFill>
  );
};

// a fingertip pressing the button (from below the phone)
const Finger: React.FC<{ f: number; c: ReturnType<typeof sosCues>; x: number; y: number }> = ({ f, c, x, y }) => {
  const inP = ramp(f, c.button - 10, c.button + 4, ease.out);
  const outP = ramp(f, c.press + c.hold + 1, c.press + c.hold + 12, ease.inOut);
  const press = ramp(f, c.press - 2, c.press + 4);
  if (inP <= 0 || outP >= 1) return null;
  const dy = (1 - inP) * 700 + outP * 700 - press * 10;
  return (
    <svg width={260} height={760} viewBox="0 0 260 760" style={{ position: "absolute", left: x - 92, top: y - 40 + dy, overflow: "visible" }}>
      <defs>
        <linearGradient id="sos-skin" x1={0} x2={1}>
          <stop offset="0" stopColor={SKIN.shade} />
          <stop offset="0.5" stopColor={SKIN.base} />
          <stop offset="1" stopColor={SKIN.light} />
        </linearGradient>
      </defs>
      {/* index finger reaching up, other fingers curled below, thumb across */}
      <path d="M 70 70 C 70 34 112 34 114 70 L 124 330 C 126 360 66 360 62 330 Z" fill="url(#sos-skin)" />
      <path d="M 78 64 C 82 48 104 48 106 64 L 104 92 C 98 98 86 98 80 92 Z" fill="#e9c3a6" opacity={0.7} />
      <path d="M 76 190 C 88 196 100 196 112 190" stroke={SKIN.deep} strokeWidth={2} fill="none" opacity={0.45} />
      <path d="M 40 330 C 20 380 30 470 60 560 L 230 560 C 250 470 240 380 200 320 C 170 300 140 320 124 330 C 110 350 70 350 60 330 Z" fill="url(#sos-skin)" />
      <path d="M 120 360 C 150 350 180 356 196 372 M 118 410 C 150 400 182 406 200 422" stroke={SKIN.deep} strokeWidth={2.4} fill="none" opacity={0.4} />
      <path d="M 40 360 C 10 380 6 420 36 430 C 70 440 100 420 118 398" fill="url(#sos-skin)" stroke={SKIN.shade} strokeWidth={1.5} />
      <rect x={30} y={540} width={210} height={240} rx={40} fill="#7a3b4f" />
    </svg>
  );
};

export const Sos: React.FC = () => {
  const f = useCurrentFrame();
  const c = sosCues();
  const out = interpolate(f, [c.to - 8, c.to], [1, 0], clamp);
  const laneIn = ramp(f, c.from, c.from + 14);
  const phoneIn = ramp(f, c.sos - 6, c.sos + 12, ease.out);
  const PW = 500, PH = 1020;
  const px = 540, py = 470;
  const lit = ramp(f, c.press, c.press + 6);
  return (
    <AbsoluteFill style={{ opacity: Math.min(ramp(f, c.from, c.from + 8), out) }}>
      <Paper drift={(f - c.from) * 0.5} />
      <div style={{ position: "absolute", left: 60, top: 236 }}>
        <Num n={2} of={3} at={c.two} label="मोबाइलमा SOS" />
      </div>
      <div style={{ position: "absolute", left: 60, top: 322 }}>
        <Proposed at={c.two + 6} text="प्रस्तावित सुविधा" />
      </div>

      {/* the lane: a framed illustration on the left */}
      <div style={{ position: "absolute", left: 50, top: 430, width: 460, height: 760, borderRadius: 40, overflow: "hidden", boxShadow: "0 40px 80px -30px rgba(14,26,51,.6)", opacity: laneIn, transform: `translateY(${(1 - laneIn) * 40}px)` }}>
        <Lane f={f} lit={lit} on={1} />
        <div style={{ position: "absolute", left: 18, top: 16, padding: "4px 12px 6px", borderRadius: 10, background: "rgba(6,11,24,.6)", fontFamily: F.dev, fontWeight: 600, fontSize: 20, color: C.text }}>उदाहरण (चित्र)</div>
      </div>
      {/* the words */}
      <div style={{ position: "absolute", left: 50, width: 460, top: 1220 }}>
        <Rise words={[["बोल्न", c.speak], ["नसक्दा", c.speak + 6], ["पनि", c.speak + 12]]} size={64} color={L.ink} align="left" shadow="none" />
        {f >= c.button ? (
          <Rise words={[["HELP", c.button], ["माग्न", c.button + 4], ["सकिने", c.button + 8]]} size={64} color={L.red} align="left" shadow="none" style={{ marginTop: -6 }} />
        ) : null}
      </div>

      {/* her phone, close up */}
      <div style={{ position: "absolute", left: px, top: py, width: PW, height: PH, transform: `translateX(${(1 - phoneIn) * 600}px) scale(0.98)`, transformOrigin: "0 0" }}>
        <PhoneShell w={PW} h={PH} dark>
          <SosScreen f={f} c={c} />
        </PhoneShell>
      </div>
      <Finger f={f} c={c} x={px + PW / 2} y={py + 300 + 15} />
    </AbsoluteFill>
  );
};
