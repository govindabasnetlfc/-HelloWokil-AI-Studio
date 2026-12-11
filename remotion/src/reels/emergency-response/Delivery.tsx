import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Shot } from "../women-safety/Footage";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { at, scenes } from "./timing";
import { Illus, L, PhoneShell, StepRow, dev } from "./ui";

// Scene 4: food delivery has live tracking; an emergency has a question mark. A generic delivery app
// (no brand) and a generic emergency screen (clearly not a real government app), side by side.

export const deliveryCues = () => {
  const s = scenes();
  return {
    from: s.food,
    to: s.turn,
    rider: at("rider"),
    where: at("कहाँ आइपुग्यो"),
    mins: at("कति मिनेटमा"),
    live: at("live tracking"),
    split: s.split,
    police: at("police आउँदै"),
    know: at("थाहा पाउने"),
    sys: at("भरपर्दो system"),
    when: at("कहिले बन्छ"),
  };
};

const ROUTE = "M 70 470 C 70 380 150 360 190 330 C 240 292 200 230 250 190 C 300 150 360 170 380 110";

const TrackMap: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  // rider position along the route (approximate with an SVG path sampled by getPointAtLength is not
  // deterministic across renders without DOM, so a hand-fitted polyline is used instead)
  const pts: [number, number][] = [
    [70, 470], [72, 420], [100, 375], [150, 352], [190, 330], [222, 300], [226, 262], [236, 222], [262, 184], [310, 166], [356, 150], [380, 110],
  ];
  const seg = pts.length - 1;
  const t = Math.min(0.999, Math.max(0, p)) * seg;
  const i = Math.floor(t);
  const k = t - i;
  const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k;
  const y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k;
  const pulse = (f % 30) / 30;
  return (
    <svg viewBox="0 0 450 540" style={{ width: "100%", height: "100%" }}>
      <rect width={450} height={540} fill="#eef0ea" />
      {/* blocks */}
      {Array.from({ length: 30 }, (_, n) => {
        const cx = (n % 5) * 96 - 10, cy = Math.floor(n / 5) * 96 - 20;
        return <rect key={n} x={cx} y={cy} width={78} height={78} rx={8} fill={n % 7 === 3 ? "#d9ecd6" : "#e2e4dd"} />;
      })}
      {/* roads */}
      {[0, 1, 2, 3, 4, 5].map((n) => <rect key={`h${n}`} x={0} y={n * 96 - 26 + 78} width={450} height={18} fill="#ffffff" />)}
      {[0, 1, 32, 23, 74].map((n) => <rect key={`v${n}`} x={n * 96 - 10 + 78} y={0} width={18} height={540} fill="#ffffff" />)}
      <path d={ROUTE} fill="none" stroke="#c9ccd4" strokeWidth={10} strokeLinecap="round" />
      <path d={ROUTE} fill="none" stroke={L.blue} strokeWidth={7} strokeLinecap="round" strokeDasharray="2 14" />
      {/* restaurant */}
      <g transform="translate(70 470)">
        <circle r={24} fill="#fff" stroke="#e08a1e" strokeWidth={4} />
        <path d="M -8 -10 v 10 M -3 -10 v 10 M -8 0 h 5 M -5.5 0 v 12 M 6 -10 c 5 3 5 10 0 12 v 10" stroke="#e08a1e" strokeWidth={2.6} fill="none" strokeLinecap="round" />
      </g>
      {/* home */}
      <g transform="translate(380 110)">
        <circle r={30 + pulse * 18} fill={L.green} opacity={0.25 * (1 - pulse)} />
        <circle r={24} fill={L.green} />
        <path d="M -10 2 L 0 -9 L 10 2 M -7 0 v 10 h 14 v -10" stroke="#fff" strokeWidth={2.8} fill="none" strokeLinejoin="round" />
      </g>
      {/* rider */}
      <g transform={`translate(${x} ${y})`}>
        <circle r={22} fill="#fff" stroke={L.blue} strokeWidth={4} />
        <g transform="translate(-12 -9) scale(1)">
          <circle cx={4} cy={15} r={4} fill="none" stroke={L.blue} strokeWidth={2.4} />
          <circle cx={21} cy={15} r={4} fill="none" stroke={L.blue} strokeWidth={2.4} />
          <path d="M 4 15 L 10 6 L 17 6 L 21 15 M 10 6 L 8 2 M 15 6 L 19 1 h 4" stroke={L.blue} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
};

const RIDER = { name: "emergency-response/delivery-rider-red-box-scooter-us-street", from: 0.3, zoom: [1.15, 1.2] as [number, number], objectPosition: "92% 55%", pan: [0, 80] as [number, number], grade: "contrast(1.05) saturate(.85) brightness(.88)" };

// The stock clip shows a real (US) number plate. A blurred copy of the same shot, clipped to a box
// that follows the plate (positions measured on the rendered frames, relative to the clip start).
const PLATE: [number, number, number, number, number][] = [
  // frame, centre x, centre y, width, height (output px)
  [0, 660, 2010, 250, 230],
  [12, 611, 1890, 240, 220],
  [24, 552, 1770, 220, 210],
  [36, 543, 1695, 210, 200],
  [48, 423, 1535, 200, 195],
  [60, 315, 1405, 190, 190],
  [72, 210, 1280, 180, 185],
];
const PlateBlur: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const k = (i: number) => interpolate(f, PLATE.map((p) => p[0]), PLATE.map((p) => p[i]), { extrapolateLeft: "clamp", extrapolateRight: "extend" });
  const [x, y, w, h] = [k(1), k(2), k(3), k(4)];
  const clip = `inset(${y - h / 2}px ${1080 - x - w / 2}px ${1920 - y - h / 2}px ${x - w / 2}px round 24px)`;
  return (
    <AbsoluteFill style={{ clipPath: clip, filter: "blur(16px)" }}>
      <Shot {...RIDER} dur={dur} />
    </AbsoluteFill>
  );
};

const FoodScreen: React.FC<{ f: number; c: ReturnType<typeof deliveryCues>; appear: number }> = ({ f, c, appear }) => {
  const p = interpolate(f, [appear, c.split + 40], [0.12, 0.72], clamp);
  const eta = Math.max(3, Math.round(12 - interpolate(f, [c.mins, c.split + 60], [0, 6], clamp)));
  const liveP = ramp(f, c.live, c.live + 8, ease.snap);
  const blink = 0.5 + 0.5 * Math.sin(f / 3);
  return (
    <AbsoluteFill style={{ background: L.card, fontFamily: F.dev, color: L.ink }}>
      <div style={{ padding: "70px 34px 0" }}>
        <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: L.faint }}>FOOD DELIVERY</div>
        <div style={{ fontWeight: 800, fontSize: 40, marginTop: 2 }}>तपाईंको order</div>
      </div>
      <div style={{ position: "relative", margin: "18px 22px 0", height: 470, borderRadius: 26, overflow: "hidden" }}>
        <TrackMap p={p} f={f} />
        <div
          style={{
            position: "absolute",
            left: 16,
            top: 16,
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "6px 16px 8px",
            borderRadius: 999,
            background: L.ink,
            color: "#fff",
            fontFamily: F.en,
            fontWeight: 800,
            fontSize: 22,
            letterSpacing: 1.5,
            transform: `scale(${0.6 + 0.4 * liveP})`,
            transformOrigin: "left center",
            opacity: liveP,
          }}
        >
          <span style={{ width: 12, height: 12, borderRadius: 99, background: "#ff4b3e", opacity: blink }} />
          LIVE TRACKING
        </div>
      </div>
      <div style={{ margin: "20px 26px 0", padding: "18px 22px", borderRadius: 22, background: "#f1ede3", display: "flex", alignItems: "center", justifyContent: "space-between", opacity: ramp(f, c.mins - 4, c.mins + 6) }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: 24, color: L.sub }}>आइपुग्ने समय</div>
          <div style={{ fontWeight: 800, fontSize: 44, lineHeight: 1.1 }}>{dev(eta)} मिनेट</div>
        </div>
        <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 20, color: L.green, background: L.greenSoft, padding: "6px 14px", borderRadius: 999 }}>ON TIME</div>
      </div>
      <div style={{ margin: "22px 30px 0", display: "flex", flexDirection: "column", gap: 16 }}>
        <StepRow label="Order Received" on={appear} done={appear + 4} size={30} />
        <StepRow label="Rider Assigned" on={appear + 3} done={c.where + 2} size={30} />
        <StepRow label="On the Way" on={appear + 6} done={c.mins + 4} size={30} />
      </div>
    </AbsoluteFill>
  );
};

const EmergencyScreen: React.FC<{ f: number; c: ReturnType<typeof deliveryCues> }> = ({ f, c }) => {
  const q = ramp(f, c.police, c.police + 10, ease.snap);
  const dots = ".".repeat(1 + (Math.floor(f / 7) % 3));
  return (
    <AbsoluteFill style={{ background: "#f4f2ef", fontFamily: F.dev, color: L.ink }}>
      <div style={{ padding: "70px 34px 0" }}>
        <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: L.red }}>EMERGENCY ASSISTANCE</div>
        <div style={{ fontWeight: 800, fontSize: 40, marginTop: 2 }}>सहयोग अनुरोध</div>
      </div>
      <div style={{ position: "relative", margin: "18px 22px 0", height: 470, borderRadius: 26, overflow: "hidden", background: "#e4e2de" }}>
        {/* an empty map: nothing to track */}
        <svg viewBox="0 0 450 540" style={{ width: "100%", height: "100%", filter: "grayscale(1)", opacity: 0.5 }}>
          {Array.from({ length: 30 }, (_, n) => <rect key={n} x={(n % 5) * 96 - 10} y={Math.floor(n / 5) * 96 - 20} width={78} height={78} rx={8} fill="#d5d3cf" />)}
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 220, color: L.red, opacity: q, transform: `scale(${0.5 + 0.5 * q}) rotate(${(1 - q) * -20}deg)`, textShadow: "0 10px 30px rgba(214,51,43,.3)" }}>?</div>
        </div>
      </div>
      <div style={{ margin: "20px 26px 0", padding: "18px 22px", borderRadius: 22, background: "#ece8e1", opacity: ramp(f, c.police, c.police + 8) }}>
        <div style={{ fontWeight: 600, fontSize: 24, color: L.sub }}>Police आउँदै छ?</div>
        <div style={{ fontWeight: 800, fontSize: 44, lineHeight: 1.1, color: L.faint }}>थाहा छैन{dots}</div>
      </div>
      <div style={{ margin: "22px 30px 0", display: "flex", flexDirection: "column", gap: 16 }}>
        <StepRow label="Help Requested" sub="पठाइयो" on={c.split + 6} done={c.split + 12} size={30} />
        <StepRow label="Response Status" sub="जानकारी छैन" on={c.police} done={1e9} size={30} q />
      </div>
    </AbsoluteFill>
  );
};

export const Delivery: React.FC = () => {
  const f = useCurrentFrame();
  const c = deliveryCues();
  const phoneIn = c.where - 6;
  const pIn = ramp(f, phoneIn, phoneIn + 16, ease.out);
  const sp = ramp(f, c.split - 2, c.split + 16, ease.inOut);
  const out = interpolate(f, [c.to - 8, c.to], [1, 0], clamp);
  const bgBlur = ramp(f, phoneIn, phoneIn + 14) * 14;
  // full phone (centre) → left half
  const leftX = 540 + (275 - 540) * sp;
  const scale = 1 - 0.14 * sp;
  const PW = 560, PH = 1140;
  const tagOp = ramp(f, c.split + 4, c.split + 14);
  return (
    <AbsoluteFill style={{ opacity: Math.min(ramp(f, c.from, c.from + 8), out), background: "#05080f" }}>
      {/* the rider (stand-in footage) under the phone */}
      <AbsoluteFill style={{ filter: `blur(${bgBlur}px) brightness(${1 - 0.45 * ramp(f, phoneIn, phoneIn + 14)})` }}>
        <Sequence from={c.from} durationInFrames={c.to - c.from} layout="none">
          <Shot {...RIDER} dur={c.to - c.from} />
          <PlateBlur dur={c.to - c.from} />
        </Sequence>
      </AbsoluteFill>
      {f < phoneIn + 10 ? <Illus at={c.from + 2}>प्रतीकात्मक दृश्य</Illus> : null}

      {f >= phoneIn ? (
        <div style={{ position: "absolute", left: leftX - PW / 2, top: 360, width: PW, height: PH, transform: `translateY(${(1 - pIn) * 600}px) scale(${scale})`, transformOrigin: "50% 0%" }}>
          <PhoneShell w={PW} h={PH}>
            <FoodScreen f={f} c={c} appear={phoneIn + 6} />
          </PhoneShell>
        </div>
      ) : null}
      {f >= c.split - 2 ? (
        <div style={{ position: "absolute", left: 805 - PW / 2, top: 360, width: PW, height: PH, transform: `translateX(${(1 - sp) * 700}px) scale(${1 - 0.14})`, transformOrigin: "50% 0%" }}>
          <PhoneShell w={PW} h={PH}>
            <EmergencyScreen f={f} c={c} />
          </PhoneShell>
        </div>
      ) : null}

      {/* headers over the split */}
      {f >= c.split ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", opacity: tagOp }}>
          <div style={{ width: 540, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 40, color: "#fff" }}>खाना</div>
          <div style={{ width: 540, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 40, color: "#ff8a80" }}>ज्यान खतरामा</div>
        </div>
      ) : null}
      {f >= c.split ? <div style={{ position: "absolute", left: 539, top: 240, width: 2, height: 1180, background: "rgba(255,255,255,.18)", opacity: tagOp }} /> : null}

      {/* the question */}
      {f >= c.sys ? (
        <div style={{ position: "absolute", left: 40, right: 40, top: 1250, display: "flex", justifyContent: "center", opacity: ramp(f, c.sys, c.sys + 8) }}>
          <div style={{ padding: "14px 34px 20px", borderRadius: 28, background: "rgba(6,11,24,.86)", border: `2px solid ${C.gold}`, fontFamily: F.dev, fontWeight: 800, fontSize: 56, color: "#fff", boxShadow: "0 30px 60px -20px rgba(0,0,0,.8)" }}>
            भरपर्दो system <span style={{ color: C.goldHi }}>कहिले?</span>
          </div>
        </div>
      ) : null}
      {f >= c.split ? <Illus at={c.split + 6} style={{ bottom: 1920 - 236 - 60 - 1330 }}>उदाहरणका लागि बनाइएको स्क्रिन (काल्पनिक)</Illus> : null}
    </AbsoluteFill>
  );
};
