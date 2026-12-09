import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { FOOT } from "./foot";
import { Clip, FullBleed, Polaroid } from "./Footage";
import { Chip, Slam } from "./Type";
import { C, F, clamp, ease, ramp } from "./theme";

// S6 ("त्यसमाथि कतै road construction, कतै random parking, कतै बीच बाटोमै bus रोकेर…"): three
// different documentary frames, each annotated on the real image, then a small diagram of how
// one stopped bus holds up the whole queue. Local cues (0 = scene start).
export type ProblemCues = { construction: number; parking: number; bus: number; passenger: number; end: number };

// Annotation boxes are fractions of the shot (x, y, w, h), tuned per clip.
export type Ann = { x: number; y: number; w: number; h: number };
export const ANN: { construction: Ann; parking: Ann } = {
  construction: { x: 0.08, y: 0.5, w: 0.5, h: 0.3 },
  parking: { x: 0.05, y: 0.55, w: 0.42, h: 0.28 },
};

export const Problems: React.FC<{ cues: ProblemCues }> = ({ cues }) => {
  const c = cues;
  const f = useCurrentFrame();
  const t1 = 0;
  const t2 = c.parking - 4;
  const t3 = c.bus - 4;
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink950 }}>
      {/* 1 — construction: full bleed, freeze-frame + hazard outline */}
      <Sequence from={t1} durationInFrames={t2 - t1} layout="none">
        <Construction at={c.construction - t1} dur={t2 - t1} />
      </Sequence>
      {/* 2 — random parking: documentary polaroid over the blurred street, lost lane marked */}
      <Sequence from={t2} durationInFrames={t3 - t2} layout="none">
        <Parking dur={t3 - t2} />
      </Sequence>
      {/* 3 — the bus that stops mid-road: real clip on top, queue diagram below */}
      <Sequence from={t3} layout="none">
        <BusStop dur={c.end - t3} passenger={c.passenger - t3} />
      </Sequence>
      {/* progress pips 1/2/3 */}
      <div style={{ position: "absolute", left: 60, top: 258, display: "flex", gap: 10 }}>
        {[t1, t2, t3].map((t, i) => (
          <div key={i} style={{ width: 54, height: 8, borderRadius: 8, background: f >= t ? C.gold : "rgba(255,255,255,.25)" }} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Construction: React.FC<{ at: number; dur: number }> = ({ at, dur }) => {
  const f = useCurrentFrame();
  const freeze = at + 10;
  const fz = ramp(f, freeze, freeze + 6);
  const a = ANN.construction;
  const draw = ramp(f, freeze + 2, freeze + 16, ease.inOut);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: `saturate(${1 - fz * 0.5})` }}>
        <FullBleed {...FOOT.construction} dur={dur} zoom={[1.05, 1.18]} freezeAt={freeze} darken={0.2} whip />
      </AbsoluteFill>
      {/* freeze flash + corner brackets */}
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [freeze, freeze + 1, freeze + 6], [0, 0.35, 0], clamp) }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect
          x={a.x * 1080}
          y={a.y * 1920}
          width={a.w * 1080}
          height={a.h * 1920}
          rx={18}
          fill="rgba(245,165,36,.14)"
          stroke={C.slow}
          strokeWidth={6}
          strokeDasharray="26 16"
          pathLength={1000}
          style={{ strokeDasharray: draw < 1 ? `${draw * 1000} 1000` : "26 16" }}
        />
        <line x1={(a.x + a.w) * 1080} y1={a.y * 1920} x2={760} y2={760} stroke="#fff" strokeWidth={4} opacity={draw} />
        <circle cx={(a.x + a.w) * 1080} cy={a.y * 1920} r={10} fill={C.slow} opacity={draw} />
      </svg>
      <div style={{ position: "absolute", left: 60, top: 320 }}>
        <Slam text="ROAD" at={at} size={150} />
        <Slam text="CONSTRUCTION" at={at + 4} size={118} color={C.slow} style={{ letterSpacing: -4 }} />
      </div>
      <div style={{ position: "absolute", left: 560, top: 700 }}>
        <Chip at={freeze + 8} tone="dark" size={32}>
          बाटो साँघुरो
        </Chip>
      </div>
    </AbsoluteFill>
  );
};

const Parking: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = ANN.parking;
  const box = { x: 70, y: 560, w: 880, h: 700 };
  const draw = ramp(f, 10, 22, ease.inOut);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "blur(24px) brightness(.45)", transform: "scale(1.2)" }}>
        <Clip {...FOOT.parking} dur={dur} />
      </AbsoluteFill>
      <Polaroid {...FOOT.parking} dur={dur} box={box} at={0} rot={-2.5} caption="RANDOM PARKING" zoom={[1.08, 1.16]} />
      {/* lost lane, drawn on the photo */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, transform: "rotate(-2.5deg)", transformOrigin: `${box.x + 26 + box.w / 2}px ${box.y + 26 + box.h / 2}px` }}>
        <rect
          x={box.x + 26 + a.x * box.w}
          y={box.y + 26 + a.y * box.h}
          width={a.w * box.w * draw}
          height={a.h * box.h}
          fill="rgba(229,56,59,.28)"
          stroke={C.jam}
          strokeWidth={5}
          strokeDasharray="18 12"
          rx={10}
        />
      </svg>
      <div style={{ position: "absolute", left: 640, top: 470 }}>
        <Chip at={18} tone="red" size={34}>
          एउटा lane नै गायब
        </Chip>
      </div>
    </AbsoluteFill>
  );
};

const BusStop: React.FC<{ dur: number; passenger: number }> = ({ dur, passenger }) => {
  const f = useCurrentFrame();
  const inP = ramp(f, 0, 12, ease.out);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.ink900}, ${C.ink950})` }}>
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 450,
          width: 960,
          height: 600,
          borderRadius: 40,
          overflow: "hidden",
          border: "2px solid rgba(255,255,255,.35)",
          boxShadow: "0 40px 90px -30px rgba(0,0,0,.8)",
          transform: `translateY(${(1 - inP) * -80}px)`,
          opacity: inP,
        }}
      >
        <Clip {...FOOT.bus} dur={dur} zoom={[1.06, 1.18]} />
      </div>
      <div style={{ position: "absolute", left: 60, top: 300 }}>
        <Slam text="BUS STOP" at={2} size={104} color="#fff" style={{ letterSpacing: -3 }} />
      </div>
      <div style={{ position: "absolute", left: 600, top: 312 }}>
        <Slam text="कि बीच बाटो?" at={10} size={80} color={C.goldHi} />
      </div>
      <QueueDiagram top={1090} at={8} dur={dur} jamAt={passenger} />
    </AbsoluteFill>
  );
};

// Top-down road strip: a bus stops in the lane; everything behind it bunches up.
const QueueDiagram: React.FC<{ top: number; at: number; dur: number; jamAt: number }> = ({ top, at, jamAt }) => {
  const f = useCurrentFrame();
  const show = ramp(f, at, at + 12);
  const busStop = 250;
  const busX = interpolate(f, [at, jamAt - 6], [1180, busStop], { ...clamp, easing: ease.out });
  // vehicles behind: they approach, then compress behind the bus
  const n = 9;
  const cars = Array.from({ length: n }, (_, i) => {
    const target = busStop + 215 + i * 88; // bunched spacing behind the bus
    const start = 1250 + i * 170;
    const x = interpolate(f, [at + 4 + i * 2, jamAt + 10 + i * 3], [start, target], { ...clamp, easing: ease.out });
    return { x, kind: i % 3 === 1 ? "bike" : "car", i };
  });
  const red = ramp(f, jamAt - 4, jamAt + 14);
  return (
    <div style={{ position: "absolute", left: 0, top, width: 1080, height: 320, opacity: show }}>
      <svg width={1080} height={320} viewBox="0 0 1080 320">
        <rect x={0} y={60} width={1080} height={200} fill={C.asphalt} />
        <rect x={0} y={60} width={1080} height={200} fill={`rgba(229,56,59,${0.22 * red})`} />
        <line x1={0} y1={160} x2={1080} y2={160} stroke={C.laneLine} strokeWidth={4} strokeDasharray="40 30" opacity={0.7} />
        <rect x={0} y={40} width={1080} height={20} fill={C.cement} />
        <rect x={0} y={260} width={1080} height={20} fill={C.cement} />
        {/* bus-stop sign on the near footpath, away from where the bus actually stopped */}
        <g transform="translate(90 300)">
          <rect x={-3} y={-30} width={6} height={30} fill="#ccc" />
          <rect x={-38} y={-62} width={76} height={34} rx={6} fill={C.flow} />
          <text x={0} y={-38} textAnchor="middle" fontSize={20} fontWeight={800} fill="#fff" fontFamily={F.en}>
            BUS
          </text>
        </g>
        {/* the bus (moving right→left in the lower lane: Nepal drives on the left) */}
        <g transform={`translate(${busX} 210)`}>
          <rect x={0} y={-36} width={190} height={72} rx={12} fill="#2f6fb3" />
          <rect x={6} y={-28} width={30} height={56} rx={6} fill="#cfe6f7" />
          <rect x={44} y={-30} width={140} height={60} rx={6} fill="#3d82c8" />
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={52 + k * 33} y={-24} width={26} height={48} rx={3} fill="#2a5f99" />
          ))}
          <circle cx={4} cy={-26} r={4} fill="#fff6c8" />
          <circle cx={4} cy={26} r={4} fill="#fff6c8" />
        </g>
        {/* passengers waiting next to the bus */}
        {[0, 1, 2].map((k) => (
          <g key={k} transform={`translate(${busStop + 30 + k * 40} 270)`} opacity={ramp(f, jamAt - 10 + k * 3, jamAt + k * 3)}>
            <circle r={10} fill={C.skin} />
            <circle r={10} cy={-2} fill={C.hair} opacity={0.85} />
          </g>
        ))}
        {cars.map(({ x, kind, i }) =>
          kind === "bike" ? (
            <g key={i} transform={`translate(${x} ${i % 2 ? 232 : 192})`}>
              <rect x={0} y={-8} width={46} height={16} rx={8} fill="#222" />
              <circle cx={22} cy={0} r={9} fill={["#c0392b", "#f1c40f", "#ecf0f1"][i % 3]} />
            </g>
          ) : (
            <g key={i} transform={`translate(${x} 210)`}>
              <rect x={0} y={-26} width={78} height={52} rx={12} fill={["#e8e8e8", "#c23b3b", "#2d2d2d", "#8a98a8"][i % 4]} />
              <rect x={10} y={-21} width={18} height={42} rx={5} fill="#9fc3e0" opacity={0.9} />
              <rect x={56} y={-20} width={12} height={40} rx={4} fill="#7aa6c8" opacity={0.8} />
              <circle cx={2} cy={-18} r={3.5} fill="#fff6c8" />
              <circle cx={2} cy={18} r={3.5} fill="#fff6c8" />
              <rect x={74} y={-20} width={4} height={10} fill={C.jam} opacity={0.4 + 0.6 * red} />
              <rect x={74} y={10} width={4} height={10} fill={C.jam} opacity={0.4 + 0.6 * red} />
            </g>
          ),
        )}
      </svg>
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 330,
          fontFamily: F.dev,
          fontWeight: 700,
          fontSize: 34,
          color: C.text,
          opacity: ramp(f, jamAt, jamAt + 10),
        }}
      >
        एउटा bus रोकियो → पछाडिको पूरै लाइन रोकियो
      </div>
    </div>
  );
};
