import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { FOOT } from "./foot";
import { FullBleed } from "./Footage";
import { RoadProblems } from "./CityProblems";
import { Tag } from "./Chrome";
import { Chip, Slam } from "./Type";
import { C, clamp, ease, ramp } from "./theme";

// S6 ("त्यसमाथि कतै road construction, कतै random parking, कतै बीच बाटोमै bus रोकेर…"): the real
// roadside-construction clip with a freeze and hazard outline, then one illustrated street shot
// (CityProblems.tsx) for parking and the mid-road bus, because no authentic Kathmandu footage of
// those two could be licensed. Local cues (0 = scene start).
export type ProblemCues = { construction: number; parking: number; bus: number; passenger: number; end: number };

// Annotation boxes are fractions of the shot (x, y, w, h), tuned per clip.
export type Ann = { x: number; y: number; w: number; h: number };
export const ANN: { construction: Ann } = {
  construction: { x: 0.08, y: 0.5, w: 0.5, h: 0.3 },
};

export const Problems: React.FC<{ cues: ProblemCues }> = ({ cues }) => {
  const c = cues;
  const f = useCurrentFrame();
  const t1 = 0;
  const t2 = c.parking - 4;
  const t3 = c.bus - 4; // pip 3 only
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink950 }}>
      {/* 1 — construction: full bleed, freeze-frame + hazard outline */}
      <Sequence from={t1} durationInFrames={t2 - t1} layout="none">
        <Construction at={c.construction - t1} dur={t2 - t1} />
      </Sequence>
      {/* 2+3 — illustrated street (no authentic footage of these exists): parked cars eat a lane,
          then a bus stops mid-road and the queue behind it fills */}
      <Sequence from={t2} layout="none">
        <RoadBeats parking={c.parking - t2} bus={c.bus - t2} passenger={c.passenger - t2} end={c.end - t2} />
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

const RoadBeats: React.FC<{ parking: number; bus: number; passenger: number; end: number }> = ({ parking, bus, passenger, end }) => {
  const f = useCurrentFrame();
  const inP = ramp(f, 0, 8, ease.out);
  const p1 = interpolate(f, [parking - 2, parking + 2, bus - 6, bus - 1], [0, 1, 1, 0], clamp);
  const p2 = ramp(f, bus - 2, bus + 4);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink950 }}>
      <AbsoluteFill style={{ opacity: inP, transform: `scale(${1.06 - 0.06 * inP})` }}>
        <RoadProblems cues={{ parking, bus, passenger, end }} />
      </AbsoluteFill>
      {/* parking */}
      <div style={{ position: "absolute", left: 60, top: 300, opacity: p1 }}>
        <Slam text="RANDOM" at={parking - 2} size={120} color="#fff" style={{ letterSpacing: -4 }} />
        <Slam text="PARKING" at={parking + 2} size={120} color={C.redSoft} style={{ letterSpacing: -4 }} />
      </div>
      <div style={{ position: "absolute", left: 60, top: 560, opacity: p1 }}>
        <Chip at={parking + 6} tone="red" size={34}>
          एउटा lane नै गायब
        </Chip>
      </div>
      {/* bus */}
      <div style={{ position: "absolute", left: 60, top: 300, opacity: p2 }}>
        <Slam text="BUS STOP" at={bus} size={110} color="#fff" style={{ letterSpacing: -3 }} />
        <div style={{ height: 8 }} />
        <Slam text="कि बीच बाटो?" at={bus + 8} size={96} color={C.goldHi} />
      </div>
      <div style={{ position: "absolute", left: 60, top: 590, opacity: ramp(f, passenger, passenger + 8) }}>
        <Chip at={passenger} tone="dark" size={32}>
          एउटा bus रोकियो → पछाडिको पूरै लाइन रोकियो
        </Chip>
      </div>
      <Tag at={4} bottom={420}>उदाहरणका लागि बनाइएको चित्र</Tag>
    </AbsoluteFill>
  );
};
