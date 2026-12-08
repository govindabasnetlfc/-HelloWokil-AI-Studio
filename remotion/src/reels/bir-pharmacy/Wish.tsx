import { fonts } from "../../brand";
import { Bust } from "./Doctor";
import { PersonAt } from "./Person";
import { colors, lerp, ne, pop, ramp, rampIO, rampOut, type Moments } from "./layout";

// c14, the wish, word by word, as a small flow over the final shot (the camera still rises from the
// prescription to him looking at the bed): "डाक्टरलाई" the doctor; "अस्पतालमै" the hospital
// pharmacy; "पूरा पर्चाको औषधि" २ -> १० of १०; "किनेर" a tick; "सिधै" one straight line to
// "बिरामीको" the bed; "छेउमा फर्किन" he walks it; on "कहिले" the flow fades to dashes: not yet.
const Y = 286;
const XS = [200, 540, 880];
const R = 44;

const Circle: React.FC<{ x: number; s: number; children: React.ReactNode; dim: number }> = ({ x, s, children, dim }) => (
  <g transform={`translate(${x} ${Y}) scale(${s})`}>
    <circle r={R} fill={colors.ivory} stroke={dim > 0.5 ? "rgba(255,255,255,.6)" : colors.red} strokeWidth={4} strokeDasharray={dim > 0.5 ? "8 6" : undefined} />
    {children}
  </g>
);

const HospitalIcon: React.FC = () => (
  <g>
    <rect x={-24} y={-14} width={48} height={36} rx={3} fill="#dfe4ec" stroke="#9aa6c4" strokeWidth={2} />
    <rect x={-9} y={-30} width={18} height={18} rx={3} fill={colors.red} />
    <path d="M-2.5 -27 h5 v5 h5 v5 h-5 v5 h-5 v-5 h-5 v-5 h5 z" fill="#fff" />
    {[-16, -4, 8].map((x) => (
      <rect key={x} x={x} y={-6} width={8} height={8} fill="#9aa6c4" />
    ))}
    <rect x={-6} y={8} width={12} height={14} fill="#7c8aa5" />
  </g>
);
const BedIcon: React.FC = () => (
  <g>
    <rect x={-28} y={-2} width={56} height={10} rx={3} fill="#a4aec0" />
    <rect x={-28} y={-22} width={6} height={36} rx={2} fill="#8f99ad" />
    <rect x={22} y={-10} width={6} height={24} rx={2} fill="#8f99ad" />
    <ellipse cx={-14} cy={-8} rx={8} ry={7} fill="#c48a5e" />
    <path d="M-6 -8 C 6 -14, 18 -12, 24 -6 L 24 -2 L -6 -2 Z" fill="#b9c7da" />
  </g>
);

export const Wish: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  const w = m.wish;
  if (f < w.doctor - 2 || f > m.ctaAt + 4) return null;
  const show = rampOut(f, w.doctor - 2, w.doctor + 8) * (1 - ramp(f, m.ctaAt - 4, m.ctaAt + 2));
  const dim = ramp(f, w.when - 2, w.when + 8);
  const n1 = Math.min(1.08, pop(f, w.doctor, 11));
  const n2 = Math.min(1.08, pop(f, w.hospital, 11));
  const n3 = Math.min(1.08, pop(f, w.bed, 11));
  const l12 = rampIO(f, w.hospital - 4, w.hospital + 6);
  const l23 = rampOut(f, w.straight - 2, w.straight + 6);
  const count = Math.round(lerp(2, 10, rampIO(f, w.full, w.full + 14)));
  const chip = pop(f, w.full, 11);
  const tick = pop(f, w.bought, 10);
  const walk = rampIO(f, w.back[0], w.back[1]);
  const when = pop(f, w.when, 10);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: show, fontFamily: fonts.sans }}>
      {/* glass strip */}
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 224,
          width: 960,
          height: 152,
          borderRadius: 30,
          backgroundColor: `rgba(11,20,40,${lerp(0.62, 0.5, dim)})`,
          border: "1px solid rgba(255,255,255,.22)",
          backdropFilter: "blur(10px)",
          boxShadow: "0 24px 60px -30px rgba(0,0,0,.7)",
        }}
      />
      <svg width={1080} height={520} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <clipPath id="wish-doc">
            <circle cx={XS[0]} cy={Y} r={R - 3} />
          </clipPath>
        </defs>
        {/* lines: doctor -> hospital, then one straight line to the bed */}
        <line x1={XS[0] + R} y1={Y} x2={XS[0] + R + (XS[1] - XS[0] - 2 * R) * l12} y2={Y} stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeDasharray={dim > 0.5 ? "10 10" : undefined} opacity={l12 > 0 ? 1 : 0} />
        <line x1={XS[1] + R} y1={Y} x2={XS[1] + R + (XS[2] - XS[1] - 2 * R) * l23} y2={Y} stroke={dim > 0.5 ? "#fff" : "#7be0a4"} strokeWidth={8} strokeLinecap="round" strokeDasharray={dim > 0.5 ? "10 10" : undefined} opacity={l23 > 0 ? 1 : 0} />
        {n1 > 0 ? (
          <g>
            <Circle x={XS[0]} s={n1} dim={dim}>
              <g />
            </Circle>
            <g clipPath="url(#wish-doc)" opacity={Math.min(1, n1)}>
              <g transform={`translate(${XS[0]} ${Y + 18}) scale(.2)`}>
                <Bust kind="doctor" />
              </g>
            </g>
          </g>
        ) : null}
        {n2 > 0 ? (
          <Circle x={XS[1]} s={n2} dim={dim}>
            <HospitalIcon />
          </Circle>
        ) : null}
        {n3 > 0 ? (
          <Circle x={XS[2]} s={n3} dim={dim}>
            <BedIcon />
          </Circle>
        ) : null}
        {/* he walks the straight line back to her */}
        {walk > 0 && walk < 1 ? <PersonAt x={lerp(XS[1] + R + 10, XS[2] - R - 16, walk)} y={Y + 26} size={64} phase={(f - w.back[0]) / 10} run={0} /> : null}
      </svg>
      {/* labels */}
      {[
        ["डाक्टर", n1],
        ["वीर अस्पताल", n2],
        ["बिरामी", n3],
      ].map(([label, n], i) => (
        <div key={i} style={{ position: "absolute", left: XS[i] - 120, width: 240, top: Y + 48, textAlign: "center", fontSize: 28, fontWeight: 700, color: "#fff", opacity: Math.min(1, n as number) }}>
          {label}
        </div>
      ))}
      {/* "पूरा पर्चाको औषधि": २ -> १० of १०, then the tick on "किनेर" */}
      {chip > 0 ? (
        <div
          style={{
            position: "absolute",
            left: XS[1] + 34,
            top: Y - 72,
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "2px 16px 6px",
            borderRadius: 22,
            backgroundColor: tick > 0 && dim < 0.5 ? "#2f9e5b" : colors.red,
            color: "#fff",
            fontSize: 34,
            fontWeight: 800,
            scale: String(Math.min(1.08, chip)),
            transformOrigin: "0 100%",
          }}
        >
          {ne(count)}/{ne(10)}
          {tick > 0 ? <span style={{ display: "inline-block", scale: String(Math.min(1.1, tick)) }}>✓</span> : null}
        </div>
      ) : null}
      {/* "कहिले?" */}
      {when > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 540,
            top: 404,
            translate: "-50% 0",
            padding: "2px 34px 10px",
            borderRadius: 30,
            backgroundColor: colors.red,
            color: "#fff",
            fontSize: 54,
            fontWeight: 800,
            boxShadow: "0 18px 40px -16px rgba(0,0,0,.7)",
            scale: String(Math.min(1.08, when)),
          }}
        >
          कहिले?
        </div>
      ) : null}
    </div>
  );
};
