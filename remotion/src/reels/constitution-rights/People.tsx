import { interpolate } from "remotion";
import { colors, fonts, glass } from "../../brand";
import { ASK_Y, CARD, CITIZEN_X, PEOPLE_TOP, PERSON, TOURIST_X } from "./layout";

// The two recurring people of the story, drawn the same way in every scene. They differ
// only by their label and by the document they hold (a citizenship card, a passport):
// no faces, clothing or skin tones that could read as a stereotype.
export type Who = "citizen" | "tourist";
export const LABEL: Record<Who, string> = { citizen: "नेपाली नागरिक", tourist: "विदेशी पर्यटक" };
export const PERSON_X: Record<Who, number> = { citizen: CITIZEN_X, tourist: TOURIST_X };

const HEAD = "#ece3d3";
const BODY: Record<Who, string> = { citizen: "#c9a868", tourist: "#8e9fcb" };

const Bust: React.FC<{ who: Who }> = ({ who }) => (
  <svg viewBox="0 0 300 250" width="100%" height="100%" style={{ display: "block" }}>
    <circle cx={150} cy={128} r={112} fill="rgba(255,255,255,0.06)" />
    <path d="M58 250 C58 186 98 160 150 160 C202 160 242 186 242 250 Z" fill={BODY[who]} />
    <circle cx={150} cy={98} r={50} fill={HEAD} />
    {who === "citizen" ? (
      // Citizenship card.
      <g transform="translate(164 186) rotate(-6)">
        <rect width={66} height={46} rx={7} fill={colors.paper} stroke={colors.ink900} strokeWidth={3} />
        <circle cx={18} cy={20} r={8} fill={colors.ink700} />
        <rect x={32} y={13} width={24} height={5} rx={2.5} fill={colors.ink700} />
        <rect x={32} y={24} width={18} height={5} rx={2.5} fill={colors.ink700} opacity={0.6} />
        <rect x={10} y={34} width={46} height={4} rx={2} fill={colors.seal} opacity={0.8} />
      </g>
    ) : (
      // Passport.
      <g transform="translate(76 180) rotate(6)">
        <rect width={50} height={64} rx={6} fill="#24407a" stroke={colors.ink950} strokeWidth={3} />
        <circle cx={25} cy={28} r={12} fill="none" stroke={colors.brass} strokeWidth={3} />
        <path d="M13 28 H37 M25 16 C19 22 19 34 25 40 C31 34 31 22 25 16" fill="none" stroke={colors.brass} strokeWidth={2} />
        <rect x={12} y={48} width={26} height={4} rx={2} fill={colors.brass} />
      </g>
    )}
  </svg>
);

// "पक्राउ" tag on each card when both are arrested (a word, so it cannot be misread).
const Cuffs: React.FC<{ appear: number }> = ({ appear }) => (
  <div
    style={{
      position: "absolute",
      top: -24,
      right: -14,
      borderRadius: 999,
      padding: "2px 18px 6px",
      backgroundColor: colors.seal,
      border: "3px solid #fff",
      fontFamily: fonts.sans,
      fontWeight: 700,
      fontSize: 30,
      color: "#fff",
      opacity: appear,
      scale: String(interpolate(appear, [0, 1], [0.5, 1])),
      boxShadow: "0 10px 24px -8px rgba(0,0,0,.6)",
    }}
  >
    पक्राउ
  </div>
);

export const PersonCard: React.FC<{
  who: Who;
  appear: number; // 0..1
  lit?: number; // 0..1 brass highlight
  pulse?: number; // extra scale for the single pop
  cuffs?: number;
  cx?: number;
  top?: number;
  scale?: number;
  dim?: number;
}> = ({ who, appear, lit = 0, pulse = 0, cuffs = 0, cx = PERSON_X[who], top = PEOPLE_TOP, scale = 1, dim = 0 }) => {
  const w = PERSON.w * scale;
  const h = PERSON.h * scale;
  return (
    <div
      style={{
        position: "absolute",
        left: cx - w / 2,
        top,
        width: w,
        height: h,
        opacity: appear * (1 - dim * 0.45),
        translate: `0px ${interpolate(appear, [0, 1], [40, 0])}px`,
        scale: String(interpolate(appear, [0, 1], [0.92, 1]) + pulse),
      }}
    >
      <div
        style={{
          ...glass,
          position: "absolute",
          inset: 0,
          borderRadius: 34 * scale,
          border: `${2 + lit * 2}px solid ${lit > 0.01 ? `rgba(217,183,121,${0.35 + lit * 0.65})` : "rgba(255,255,255,0.22)"}`,
          boxShadow: `0 24px 60px -20px rgba(4,10,24,.65), 0 0 ${lit * 60}px ${lit * 6}px rgba(217,183,121,${lit * 0.45})`,
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", left: 10 * scale, right: 10 * scale, top: 18 * scale, height: 250 * scale }}>
          <Bust who={who} />
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 26 * scale,
            textAlign: "center",
            fontFamily: fonts.sans,
            fontWeight: 700,
            fontSize: 40 * scale,
            color: lit > 0.5 ? colors.brass : colors.paper,
          }}
        >
          {LABEL[who]}
        </div>
      </div>
      {cuffs > 0 ? <Cuffs appear={cuffs} /> : null}
    </div>
  );
};

// Small question indicator under a person; turns into a tick when that person is the answer.
export const AskMark: React.FC<{ who: Who; appear: number; answered?: number; fade?: number; bob: number }> = ({
  who,
  appear,
  answered = 0,
  fade = 0,
  bob,
}) => {
  if (appear <= 0) return null;
  const size = 64;
  return (
    <div
      style={{
        ...glass,
        position: "absolute",
        left: PERSON_X[who] - size / 2,
        top: ASK_Y - size / 2 + (answered > 0 ? 0 : Math.sin(bob / 5) * 4),
        width: size,
        height: size,
        borderRadius: size / 2,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: appear * (1 - fade),
        scale: String(interpolate(appear, [0, 1], [0.4, 1])),
        backgroundColor: answered > 0.5 ? colors.brass : "rgba(255,255,255,0.10)",
        fontFamily: fonts.sans,
        fontWeight: 800,
        fontSize: 40,
        color: answered > 0.5 ? colors.ink900 : colors.brass,
      }}
    >
      {answered > 0.5 ? "✓" : "?"}
    </div>
  );
};

// The reason / right card above the people ("पक्राउको कारण", "धारा २७ · सूचना माग्ने हक").
export const TopCard: React.FC<{
  children: React.ReactNode;
  appear: number;
  rect?: { x: number; y: number; w: number; h: number };
  underline?: number;
  opacity?: number;
}> = ({ children, appear, rect, underline = 0, opacity = 1 }) => {
  const r = rect ?? { x: CARD.cx - CARD.w / 2, y: CARD.cy - CARD.h / 2, w: CARD.w, h: CARD.h };
  return (
    <div
      style={{
        position: "absolute",
        left: r.x,
        top: r.y,
        width: r.w,
        height: r.h,
        borderRadius: 30,
        backgroundColor: colors.paper,
        boxShadow: "0 26px 60px -22px rgba(0,0,0,.7)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: Math.min(1, appear * 1.5) * opacity,
        translate: `0px ${interpolate(appear, [0, 1], [-30, 0])}px`,
        scale: String(interpolate(appear, [0, 1], [0.9, 1])),
      }}
    >
      <div style={{ position: "relative", fontFamily: fonts.serif, fontWeight: 700, fontSize: 54, color: colors.heading, paddingBottom: 6 }}>
        {children}
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: -4,
            height: 6,
            borderRadius: 3,
            width: `${underline * 100}%`,
            backgroundColor: colors.brass,
          }}
        />
      </div>
    </div>
  );
};

// Brass connector drawn from the card to a person card.
export const Connector: React.FC<{ to: Who; progress: number; from?: { x: number; y: number }; toTop?: number }> = ({
  to,
  progress,
  from = { x: CARD.cx, y: CARD.cy + CARD.h / 2 },
  toTop = PEOPLE_TOP,
}) => {
  if (progress <= 0) return null;
  const x2 = PERSON_X[to];
  const y2 = toTop - 6;
  const d = `M ${from.x} ${from.y} C ${from.x} ${from.y + 70}, ${x2} ${y2 - 80}, ${x2} ${y2}`;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <path d={d} fill="none" stroke={colors.brass} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - progress} />
      <circle cx={from.x} cy={from.y} r={9} fill={colors.brass} opacity={Math.min(1, progress * 4)} />
      {progress > 0.96 ? <circle cx={x2} cy={y2} r={11} fill={colors.brass} /> : null}
    </svg>
  );
};
