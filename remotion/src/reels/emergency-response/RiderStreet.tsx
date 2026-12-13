import React from "react";
import { Street } from "../traffic-jam/CharStreet";
import { Puffs, Scooter } from "../traffic-jam/CharVehicles";
import { ikSide, Limb3, Prop, PROP, SidePerson, SidePose } from "../traffic-jam/RigSide";

// A food-delivery rider on a Kathmandu street (illustration, replaces the US stock clip): the
// traffic reel's street backdrop (brick and plaster houses, water tanks, poles and sagging wires,
// shop shutters) with a scooter rider carrying a plain delivery box (no brand). Side view, tracking
// camera, the street scrolls with the distance travelled and the wheels turn with it.
// Fills a 1080 × 1920 frame: the 420 × 300 street is scaled up and the sky and road run on above
// and below it.

const S = 0.235; // rider scale on the vehicle (as in the traffic reel)

// seated rider: legs and arms solved to the vehicle's contact points (vehicle px, relative to the hip)
const ridePose = (P: Prop, s: number, lean: number, foot: [number, number], grip: [number, number], armDefault: Limb3): SidePose => {
  const ft: [number, number] = [foot[0] / s, foot[1] / s - P.ankle];
  const [th, fl] = ikSide(ft[0], ft[1], P.thigh, P.shin, 1);
  let arm: Limb3 = armDefault;
  const r = (-lean * Math.PI) / 180;
  const gx = grip[0] / s, gy = grip[1] / s;
  const lx = gx * Math.cos(r) - gy * Math.sin(r), ly = gx * Math.sin(r) + gy * Math.cos(r);
  const [sh, f2] = ikSide(lx - 4, ly - (-P.torso + 16), P.upper, P.fore + 18, -1);
  arm = [sh, -f2, 8];
  return { lean, head: 0, legN: [th, fl, 0], legF: [th - 4, fl - 2, 0], armN: arm, armF: [arm[0] - 3, arm[1], arm[2]] };
};

// plain insulated delivery box on the rear rack (no logo, no text)
const Box: React.FC = () => (
  <g transform="translate(-112 -178)">
    <rect x={0} y={0} width={64} height={60} rx={5} fill="#d9452b" />
    <rect x={0} y={0} width={64} height={9} rx={4} fill="#ef6a4c" />
    <rect x={0} y={30} width={64} height={5} fill="#f1e7d6" opacity={0.85} />
    <rect x={56} y={4} width={6} height={54} rx={2} fill="#b8361f" />
    <rect x={20} y={58} width={26} height={8} rx={2} fill="#2a2d35" />
  </g>
);

export const RiderStreet: React.FC<{ t: number; speed?: number }> = ({ t, speed = 6 }) => {
  const x = t * speed;
  const r = 24;
  const rot = ((x / r) * 180) / Math.PI;
  const bob = 1.2 + Math.sin(t * 0.9) * 0.8 + Math.sin(t * 2.3) * 0.4;
  const hip: [number, number] = [-40, -100];
  const pose = ridePose(PROP.adult, S, 12, [8 - hip[0], -44 - hip[1]], [32 - hip[0], -124 - hip[1]], [40, 60, 0]);
  const id = "er-rider";
  // the 420 × 300 street at 3.4× (1428 × 1020), centred; the sky runs on above, the road below
  const k = 3.4;
  const top = 330;
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(#6f9ccb 0px, #8fb6da 330px, #30333a 1350px, #1f2228 1920px)" }}>
      <div style={{ position: "absolute", top: 1340, left: 0, right: 0, bottom: 0, background: "linear-gradient(#30333a, #1d2026)" }}>
        {/* the lane line keeps running under the phone */}
        {Array.from({ length: 6 }, (_, i) => {
          const off = ((x * k) % 420 + 420) % 420;
          return <div key={i} style={{ position: "absolute", top: 150, left: i * 420 - off - 100, width: 220, height: 16, borderRadius: 8, background: "#d8d6cf", opacity: 0.55 }} />;
        })}
      </div>
      <svg viewBox="0 0 420 300" width={420 * k} height={300 * k} style={{ position: "absolute", left: (1080 - 420 * k) / 2, top, display: "block" }}>
        <Street id={`${id}-st`} x={x} kind="shops" road />
        <g transform="translate(214 270)">
          <Puffs x={-104} y={-34} f={t} speed={speed} scale={0.8} />
          <Scooter id={`${id}-s`} rot={rot} body="#2b2f3a" bodyHi="#5b6274" bob={bob}>
            <g transform={`translate(0 ${-bob * 0.2})`}>
              <Box />
            </g>
            <g transform={`translate(${hip[0]} ${hip[1]}) scale(${S})`}>
              <SidePerson
                id={`${id}-p`}
                pose={pose}
                outfit={{ top: "#8e2b32", topSh: "#6a1f25", bottom: "#2f333d", bottomSh: "#1f2229", shoes: "#2a1f1a", watch: true }}
                head={{ hair: "short", hat: "helmet", helmetColor: "#1d2230" }}
                f={t}
              />
            </g>
          </Scooter>
        </g>
      </svg>
    </div>
  );
};
