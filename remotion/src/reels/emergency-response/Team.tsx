import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { NepalFlag, Operator } from "../women-safety/Dispatch";
import { legReach, PROP, SidePerson, walkPose, type Outfit, type SidePose } from "../traffic-jam/RigSide";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { at, scenes } from "./timing";
import { L, Num, Paper, Proposed, usePop } from "./ui";

// Solution 3: a 24-hour team for violence against women and blackmail. An illustrated night desk with
// a woman officer on a headset; the first complaint flows straight into a risk assessment and
// action. A strip at the bottom shows the service that exists today (NWC "खबर गरौँ ११४५", free and
// 24/7 per nwchelpline.gov.np), framed as something to strengthen, not replace.

export const teamCues = () => {
  const s = scenes();
  return {
    from: s.team,
    to: s.ledger,
    three: at("तेस्रो"),
    women: at("महिला हिंसा"),
    hours: at("२४ घण्टा"),
    team: at("dedicated response"),
    first: at("पहिलो complaint"),
    complaint: at("complaint मै"),
    risk: at("risk assessment"),
    action: at("action लिइयोस्"),
  };
};

const STEPS: { en: string; np: string; key: "complaint" | "risk" | "action" | "follow" }[] = [
  { en: "Complaint Received", np: "उजुरी आयो", key: "complaint" },
  { en: "Risk Assessment", np: "जोखिम मूल्यांकन", key: "risk" },
  { en: "Immediate Support", np: "तुरुन्त सहयोग", key: "action" },
  { en: "Follow-up", np: "निरन्तर सम्पर्क", key: "follow" },
];

// ---------- the team: officers in a generic police-style uniform (no badge, no insignia) ----------
const PA = PROP.adult;
const NP_OUTFIT: Outfit = { top: "#7fa6d6", topSh: "#5a7fb0", bottom: "#1d2a46", bottomSh: "#141d33", shoes: "#16171b", tie: "#1b2a52" };
const PeakCap: React.FC<{ pose: SidePose }> = ({ pose }) => (
  <g transform={`translate(0 ${pose.hipY ?? 0}) rotate(${pose.lean}) translate(16 ${-PA.torso - PA.neck}) rotate(${pose.head})`}>
    <path d="M -50 -82 C -52 -104 -40 -126 -6 -130 C 26 -132 46 -118 46 -96 L 44 -82 Z" fill="#1b2a52" />
    <rect x={-50} y={-90} width={96} height={12} rx={3} fill="#0f1a36" />
    <path d="M 40 -84 C 54 -84 66 -80 70 -74 C 58 -72 46 -74 36 -78 Z" fill="#0a1022" />
    <circle cx={24} cy={-104} r={7} fill="#e8b954" />
  </g>
);
const Radio: React.FC = () => (
  <g transform="translate(-4 6) rotate(-10)">
    <rect x={-9} y={-26} width={18} height={44} rx={4} fill="#11151f" />
    <rect x={3} y={-44} width={4} height={20} rx={2} fill="#11151f" />
    <rect x={-5} y={-20} width={10} height={8} rx={2} fill="#6fd39a" opacity={0.8} />
  </g>
);
const Tablet: React.FC = () => (
  <g transform="translate(6 10) rotate(-70)">
    <rect x={-30} y={-42} width={60} height={84} rx={6} fill="#11151f" />
    <rect x={-25} y={-36} width={50} height={72} rx={4} fill="#4d7cc7" opacity={0.85} />
  </g>
);
const ground = (pose: SidePose) => -Math.max(legReach(pose.legN, PA).low, legReach(pose.legF, PA).low);
const W_PERIOD = 26, W_STRIDE = 22;
const W_SPEED = (() => {
  const a = legReach(walkPose(0.06, { stride: W_STRIDE }).legN, PA).x;
  const b = legReach(walkPose(0.44, { stride: W_STRIDE }).legN, PA).x;
  return (a - b) / (0.38 * W_PERIOD);
})();
const StandingOfficer: React.FC<{ id: string; pose: SidePose; hold?: React.ReactNode; f: number }> = ({ id, pose, hold, f }) => {
  const p = { ...pose, hipY: ground(pose) };
  return (
    <g>
      <ellipse cx={10} cy={0} rx={80} ry={12} fill="#000" opacity={0.3} />
      <SidePerson id={id} pose={p} outfit={NP_OUTFIT} head={{ hair: "short", mustache: true }} f={f} blink={(f + 31) % 89 < 4 ? 1 : 0} holdN={hold} />
      <PeakCap pose={p} />
    </g>
  );
};

// the supervisor walks in behind the desk on "dedicated response team", points at the risk meter on
// "risk assessment", nods on "action"; a field officer with a radio heads out on "action"; a second
// operator types at the back desk the whole time.
const TeamPeople: React.FC<{ f: number; c: ReturnType<typeof teamCues> }> = ({ f, c }) => {
  // supervisor
  const sIn = c.team - 10, sStop = c.team + 26;
  const sx = f < sStop ? 150 - W_SPEED * 0.6 * (sStop - f) : 150;
  const walking = f < sStop + 6;
  const wp = walkPose(((f - sIn) / W_PERIOD) % 1, { stride: W_STRIDE, swing: 16, lean: 4 });
  const point = interpolate(f, [c.risk - 4, c.risk + 6, c.action + 8, c.action + 18], [0, 1, 1, 0], clamp);
  const nod = f > c.action && f < c.action + 16 ? Math.sin(((f - c.action) / 16) * Math.PI * 2) * 6 : 0;
  const stand: SidePose = { lean: 2 + 7 * point, head: 4 + 10 * point + nod, legN: [3, 4, 0], legF: [-4, 6, 0], armN: [16 + 50 * point, 40 - 36 * point, 0], armF: [-4, 30, 0] };
  const k = walking ? Math.min(1, Math.max(0, (f - sStop) / 6)) : 1;
  const mix = (a: number, b: number) => a + (b - a) * k;
  const sPose: SidePose = walking
    ? { lean: mix(wp.lean, stand.lean), head: mix(wp.head, stand.head), legN: wp.legN.map((v, i) => mix(v, stand.legN[i])) as SidePose["legN"], legF: wp.legF.map((v, i) => mix(v, stand.legF[i])) as SidePose["legF"], armN: wp.armN.map((v, i) => mix(v, stand.armN[i])) as SidePose["armN"], armF: wp.armF.map((v, i) => mix(v, stand.armF[i])) as SidePose["armF"] }
    : stand;
  // field officer: radio up, walks out to the right on "action"
  const go = c.action - 2;
  const fx = 478 + W_SPEED * 0.5 * Math.max(0, f - go);
  const fwp = walkPose(((f - go) / W_PERIOD) % 1, { stride: W_STRIDE, swing: 14, lean: 6 });
  const fPose: SidePose = f < go ? { lean: 2, head: 2, legN: [3, 4, 0], legF: [-4, 6, 0], armN: [40, 120, 0], armF: [-4, 24, 0] } : { ...fwp, armN: [40, 120, 0] };
  const fieldOn = ramp(f, c.team + 4, c.team + 16) * (1 - ramp(f, go + 40, go + 50));
  return (
    <g>
      {/* the second operator at the back desk */}
      <g transform="translate(36 462) scale(0.5)" opacity={0.9} style={{ filter: "brightness(0.75)" }}>
        <Operator f={f + 40} np live={1} typing={1} look={0} />
      </g>
      {/* field officer (radio), behind the supervisor */}
      {fieldOn > 0 ? (
        <g transform={`translate(${fx} 470) scale(0.5)`} opacity={fieldOn} style={{ filter: "brightness(0.8)" }}>
          <StandingOfficer id="tm-field" pose={fPose} hold={<Radio />} f={f} />
        </g>
      ) : null}
      {/* supervisor with a tablet */}
      {f >= sIn ? (
        <g transform={`translate(${sx} 512) scale(0.6)`} opacity={ramp(f, sIn, sIn + 8)}>
          <StandingOfficer id="tm-sup" pose={sPose} hold={point > 0.5 ? undefined : <Tablet />} f={f} />
        </g>
      ) : null}
    </g>
  );
};

const Room: React.FC<{ f: number; c: ReturnType<typeof teamCues> }> = ({ f, c }) => {
  const live = ramp(f, c.complaint, c.complaint + 6);
  const neon = 0.75 + 0.25 * Math.sin(f / 5) * Math.sin(f / 11);
  const sign = ramp(f, c.hours, c.hours + 8, ease.snap);
  const alertBlink = f >= c.complaint && f < c.risk + 10 ? 0.5 + 0.5 * Math.sin(f / 2.5) : 0;
  const riskP = ramp(f, c.risk, c.risk + 20);
  return (
    <svg viewBox="0 0 980 600" style={{ width: "100%", height: "100%" }}>
      <defs>
        <linearGradient id="tm-wall" x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor="#16223f" />
          <stop offset="1" stopColor="#0d1530" />
        </linearGradient>
      </defs>
      <rect width={980} height={600} fill="url(#tm-wall)" />
      {/* window with night sky */}
      <rect x={40} y={50} width={250} height={200} rx={10} fill="#0a0f22" stroke="#2b3658" strokeWidth={6} />
      <circle cx={230} cy={100} r={22} fill="#f3ecd6" opacity={0.85} />
      {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={60 + ((i * 53) % 220)} cy={70 + ((i * 37) % 150)} r={1.6} fill="#fff" opacity={0.6} />)}
      <path d="M 40 210 L 90 180 L 130 196 L 180 160 L 230 190 L 290 170 L 290 250 L 40 250 Z" fill="#141c36" />
      {/* a stupa on the hill and the valley's houses */}
      <g fill="#1c2747">
        <path d="M 162 166 A 18 14 0 0 1 198 166 Z" />
        <rect x={173} y={146} width={14} height={8} />
        <path d="M 175 146 L 180 126 L 185 146 Z" />
      </g>
      <circle cx={180} cy={125} r={2} fill="#e8b954" />
      {[[48, 222, 30, 28], [80, 212, 26, 38], [108, 226, 34, 24], [146, 216, 28, 34], [178, 228, 40, 22], [222, 210, 26, 40], [252, 220, 34, 30]].map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} fill="#111a33" />
          <rect x={x + 6} y={y + 8} width={6} height={7} fill="#ffcf7a" opacity={(i + Math.floor(f / 45)) % 3 === 0 ? 0.2 : 0.6} />
        </g>
      ))}
      <rect x={40} y={50} width={250} height={200} rx={10} fill="none" stroke="#2b3658" strokeWidth={6} />
      {/* a Nepali wall calendar */}
      <g transform="translate(318 78)">
        <rect x={0} y={0} width={122} height={134} rx={6} fill="#f4efe3" />
        <rect x={0} y={0} width={122} height={30} rx={6} fill="#b3312b" />
        <rect x={0} y={22} width={122} height={8} fill="#b3312b" />
        <text x={61} y={22} textAnchor="middle" fontFamily="Mukta" fontWeight={800} fontSize={19} fill="#fff">मंसिर २०८३</text>
        {Array.from({ length: 30 }, (_, n) => (
          <rect key={n} x={8 + (n % 7) * 15.6} y={38 + Math.floor(n / 7) * 18} width={11} height={12} rx={2} fill={n % 7 === 6 ? "#e7b3ad" : "#d9d2c2"} />
        ))}
      </g>
      {/* 24/7 sign */}
      <g opacity={sign} transform={`translate(560 70) scale(${0.8 + 0.2 * sign})`}>
        <rect x={0} y={0} width={340} height={120} rx={22} fill="#0a0f22" stroke={C.gold} strokeWidth={3} opacity={0.95} />
        <text x={170} y={62} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={56} fill={C.goldHi} opacity={neon} style={{ filter: "drop-shadow(0 0 10px rgba(255,226,160,.8))" }}>24/7</text>
        <text x={170} y={100} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={24} letterSpacing={4} fill="#fff" opacity={0.85}>SUPPORT</text>
      </g>
      <NepalFlag x={470} y={80} h={70} wave={f / 12} />
      {/* floor */}
      <rect x={0} y={520} width={980} height={80} fill="#0a1024" />
      <TeamPeople f={f} c={c} />
      {/* the officer at the console */}
      <g transform="translate(260 520) scale(0.82)">
        <Operator f={f} np live={live} typing={f >= c.risk ? 1 : 0} look={0} female />
      </g>
      {/* her monitor, seen from the front side: the new complaint and the risk meter */}
      <g transform="translate(560 230)">
        <rect x={0} y={0} width={360} height={230} rx={14} fill="#0b1226" stroke="#2b3658" strokeWidth={6} />
        <rect x={10} y={10} width={340} height={210} rx={8} fill="#111b38" />
        <rect x={150} y={230} width={60} height={50} fill="#1b2340" />
        <text x={26} y={48} fontFamily={F.dev} fontWeight={800} fontSize={26} fill="#fff">नयाँ उजुरी</text>
        <circle cx={326} cy={40} r={9} fill="#ff5a52" opacity={alertBlink} />
        <rect x={26} y={64} width={300} height={10} rx={5} fill="#2a3660" />
        <rect x={26} y={84} width={220} height={10} rx={5} fill="#2a3660" />
        <text x={26} y={134} fontFamily={F.dev} fontWeight={700} fontSize={22} fill={C.text}>जोखिम</text>
        <rect x={26} y={148} width={300} height={22} rx={11} fill="#22305a" />
        <rect x={26} y={148} width={300 * riskP * 0.86} height={22} rx={11} fill={riskP > 0.6 ? "#ff5a52" : "#f5a524"} />
        <text x={26} y={204} fontFamily={F.dev} fontWeight={800} fontSize={24} fill={riskP > 0.6 ? "#ff8a80" : C.text} opacity={riskP}>{riskP > 0.6 ? "उच्च → तुरुन्त action" : "मूल्यांकन हुँदै…"}</text>
      </g>
    </svg>
  );
};

export const Team: React.FC = () => {
  const f = useCurrentFrame();
  const c = teamCues();
  const out = interpolate(f, [c.to - 8, c.to], [1, 0], clamp);
  const roomIn = usePop(c.from + 2, true);
  const flowIn = ramp(f, c.first - 6, c.first + 8);
  const onAt: Record<string, number> = { complaint: c.complaint, risk: c.risk, action: c.action, follow: c.action + 14 };
  const line = interpolate(f, [c.complaint, c.risk, c.action, c.action + 14], [0, 1 / 3, 2 / 3, 1], clamp);
  const stamp = usePop(c.action + 4);
  const strip = ramp(f, c.hours + 4, c.hours + 16);
  return (
    <AbsoluteFill style={{ opacity: Math.min(ramp(f, c.from, c.from + 8), out) }}>
      <Paper drift={(f - c.from) * 0.5} />
      <div style={{ position: "absolute", left: 60, top: 236 }}>
        <Num n={3} of={3} at={c.three} label="२४ घण्टा टोली" />
      </div>
      <div style={{ position: "absolute", left: 60, top: 322, display: "flex", gap: 12 }}>
        <Proposed at={c.three + 6} />
        {[
          ["महिला हिंसा", c.women],
          ["Blackmail", at("blackmail")],
        ].map(([t, a]) => {
          const p = ramp(f, a as number, (a as number) + 8, ease.snap);
          return (
            <div key={t as string} style={{ opacity: p, transform: `scale(${0.8 + 0.2 * p})`, fontFamily: F.dev, fontWeight: 800, fontSize: 26, color: "#fff", background: L.red, padding: "8px 16px 10px", borderRadius: 999 }}>
              {t}
            </div>
          );
        })}
      </div>

      <div style={{ position: "absolute", left: 50, top: 410, width: 980, height: 600, borderRadius: 40, overflow: "hidden", boxShadow: "0 50px 90px -30px rgba(14,26,51,.6)", opacity: Math.min(1, roomIn * 1.4), transform: `translateY(${(1 - roomIn) * 50}px)` }}>
        <Room f={f} c={c} />
        <div style={{ position: "absolute", left: 18, bottom: 14, padding: "4px 12px 6px", borderRadius: 10, background: "rgba(6,11,24,.6)", fontFamily: F.dev, fontWeight: 600, fontSize: 20, color: C.text }}>उदाहरण (चित्र)</div>
      </div>

      {/* the flow */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 1050, opacity: flowIn }}>
        <div style={{ position: "relative", height: 260 }}>
          <div style={{ position: "absolute", left: 60, right: 60, top: 46, height: 6, borderRadius: 6, background: "#e3dccb" }} />
          <div style={{ position: "absolute", left: 60, top: 46, height: 6, borderRadius: 6, width: `calc((100% - 120px) * ${line})`, background: L.green }} />
          {STEPS.map((s, i) => {
            const p = ramp(f, onAt[s.key], onAt[s.key] + 8, ease.snap);
            return (
              <div key={s.key} style={{ position: "absolute", left: `calc(${i} * (100% - 120px) / 3)`, top: 0, width: 120, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ width: 98, height: 98, borderRadius: 999, background: p > 0.5 ? L.green : L.card, border: `4px solid ${p > 0.5 ? L.green : "#d6cfbf"}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.15 * Math.sin(p * Math.PI)})`, boxShadow: p > 0.5 ? "0 12px 30px -10px rgba(31,157,97,.6)" : "none" }}>
                  <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 38, color: p > 0.5 ? "#fff" : L.faint }}>{i + 1}</div>
                </div>
                <div style={{ width: 230, marginTop: 12, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 25, lineHeight: 1.15, color: p > 0.5 ? L.ink : L.faint }}>{s.en}</div>
                <div style={{ width: 230, textAlign: "center", fontFamily: F.dev, fontWeight: 600, fontSize: 23, color: L.sub }}>{s.np}</div>
              </div>
            );
          })}
        </div>
      </div>
      {/* "first complaint: action" */}
      {stamp > 0 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1320, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "8px 30px 12px", borderRadius: 20, background: L.ink, color: "#fff", fontFamily: F.dev, fontWeight: 800, fontSize: 46, transform: `scale(${interpolate(stamp, [0, 1], [1.4, 1])}) rotate(-1.5deg)`, opacity: Math.min(1, stamp * 2) }}>
            पहिलो Complaint मै <span style={{ color: C.goldHi }}>Action</span>
          </div>
        </div>
      ) : null}
      {/* what exists today */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 1430, opacity: strip, transform: `translateY(${(1 - strip) * 20}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "12px 20px", borderRadius: 20, background: "rgba(255,253,248,.95)", border: `1.5px solid ${L.line}` }}>
          <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 44, color: L.red, lineHeight: 1 }}>११४५</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 23, color: L.ink, lineHeight: 1.2 }}>अहिले पनि छ: "खबर गरौँ ११४५" · निःशुल्क · २४ घण्टा</div>
            <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 19, color: L.sub }}>राष्ट्रिय महिला आयोग · nwchelpline.gov.np · यसलाई अझ बलियो बनाऔँ</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
