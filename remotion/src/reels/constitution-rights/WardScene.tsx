import { interpolate } from "remotion";
import { colors, fonts, glass } from "../../brand";
import type { TimedWord } from "../narration-timing";
import { CARD, CITIZEN_X, TOURIST_X, ramp } from "./layout";

// Scene 4 backdrop: a short road under construction and the ward office with its
// expense notice. The amount is left as "?" on purpose: no figures are invented.
const TOP = 250;

export const WardScene: React.FC<{ f: number; appear: number; wardLit: number }> = ({ f, appear, wardLit }) => {
  const drift = interpolate(f, [0, 2000], [0, -40]);
  return (
    <div style={{ position: "absolute", left: 0, top: TOP, width: 1080, height: 380, opacity: appear, translate: `0px ${(1 - appear) * -30}px` }}>
      <svg viewBox="0 0 1080 380" width={1080} height={380} style={{ overflow: "visible" }}>
        <defs>
          <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2a3b63" />
            <stop offset="100%" stopColor="#1a2748" />
          </linearGradient>
        </defs>
        {/* road (side view) with a moving centre line */}
        <rect x={0} y={296} width={1080} height={74} fill="url(#road)" />
        <rect x={0} y={292} width={1080} height={5} fill="rgba(255,255,255,0.35)" />
        <rect x={0} y={368} width={1080} height={5} fill="rgba(255,255,255,0.35)" />
        {Array.from({ length: 12 }, (_, i) => {
          const x = ((i * 110 + drift * 3) % 1320 + 1320) % 1320 - 120;
          return <rect key={i} x={x} y={329} width={64} height={8} rx={4} fill={colors.brass} opacity={0.9} />;
        })}
        {/* road-work cones */}
        {[
          [430, 318],
          [560, 318],
        ].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path d="M-18 30 L0 -28 L18 30 Z" fill={colors.seal} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
            <rect x={-11} y={-2} width={22} height={7} fill="#fff" />
            <rect x={-26} y={28} width={52} height={8} rx={3} fill={colors.ink700} stroke="#fff" strokeWidth={2} />
          </g>
        ))}

        {/* notice board: road construction expense */}
        <g transform="translate(70 40)">
          <rect x={30} y={190} width={10} height={110} fill={colors.ink700} />
          <rect x={210} y={190} width={10} height={110} fill={colors.ink700} />
          <rect x={0} y={0} width={250} height={200} rx={16} fill={colors.paper} stroke="#fff" strokeWidth={3} />
          <text x={125} y={46} textAnchor="middle" fontFamily={fonts.sans} fontWeight={700} fontSize={30} fill={colors.heading}>
            सडक निर्माण
          </text>
          <text x={125} y={84} textAnchor="middle" fontFamily={fonts.sans} fontWeight={600} fontSize={24} fill={colors.muted}>
            खर्च विवरण
          </text>
          {[112, 138].map((y) => (
            <rect key={y} x={28} y={y} width={194} height={8} rx={4} fill={colors.line} />
          ))}
          <text x={28} y={186} fontFamily={fonts.sans} fontWeight={700} fontSize={28} fill={colors.seal}>
            रु. ?
          </text>
        </g>

        {/* ward office */}
        <g transform="translate(770 30)">
          <rect x={-10} y={30} width={280} height={232} rx={14} fill={colors.ink700} stroke="#fff" strokeWidth={4} />
          <path d="M-26 40 L130 -34 L286 40 Z" fill={colors.ink800} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
          {[24, 104, 184].map((x) => (
            <rect key={x} x={x} y={130} width={56} height={56} rx={8} fill="#3f6db8" opacity={0.75} stroke="#fff" strokeWidth={2} />
          ))}
          <rect x={100} y={196} width={60} height={66} rx={6} fill={colors.brass} stroke="#fff" strokeWidth={3} />
          <rect x={14} y={54} width={232} height={58} rx={10} fill={colors.paper} stroke={wardLit > 0.5 ? colors.brass : "#fff"} strokeWidth={wardLit > 0.5 ? 5 : 3} />
          <text x={130} y={94} textAnchor="middle" fontFamily={fonts.sans} fontWeight={700} fontSize={32} fill={colors.heading}>
            वडा कार्यालय
          </text>
        </g>
        {wardLit > 0 ? (
          <circle cx={900} cy={108} r={150} fill="none" stroke={colors.brass} strokeWidth={3} opacity={(1 - wardLit) * 0.8} transform={`translate(0 0)`} style={{ transformOrigin: "900px 108px", scale: String(0.6 + wardLit * 0.6) }} />
        ) : null}
      </svg>
    </div>
  );
};

// "यो सडक बनाउन कति खर्च भयो?" asked by both: the bubble opens on the question and
// each word appears as it is spoken. Two tails point at the two people.
export const QuestionBubble: React.FC<{ f: number; words: TimedWord[]; appear: number; leave: number }> = ({ f, words, appear, leave }) => {
  if (appear <= 0 || leave >= 1) return null;
  const w = 860;
  const h = 150;
  const x = CARD.cx - w / 2;
  const y = CARD.cy - h / 2 - 6;
  const shown = words.map((wd) => ramp(f, wd.start - 2, wd.start + 3));
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        opacity: appear * (1 - leave),
        scale: String(interpolate(appear, [0, 1], [0.6, 1]) * interpolate(leave, [0, 1], [1, 0.5])),
        translate: `${leave * 200}px ${leave * -260}px`,
        transformOrigin: "50% 100%",
      }}
    >
      <svg width={w} height={h + 60} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d={`M ${CITIZEN_X - x - 40} ${h - 2} L ${CITIZEN_X - x - 10} ${h + 56} L ${CITIZEN_X - x + 50} ${h - 2} Z`} fill={colors.paper} />
        <path d={`M ${TOURIST_X - x - 50} ${h - 2} L ${TOURIST_X - x + 10} ${h + 56} L ${TOURIST_X - x + 40} ${h - 2} Z`} fill={colors.paper} />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 40,
          backgroundColor: colors.paper,
          boxShadow: "0 26px 60px -22px rgba(0,0,0,.7)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
          fontFamily: fonts.serif,
          fontWeight: 700,
          fontSize: 52,
          color: colors.heading,
        }}
      >
        <span style={{ color: colors.brassInk }}>“</span>
        {words.map((wd, i) => (
          <span key={i} style={{ opacity: shown[i], translate: `0px ${(1 - shown[i]) * 10}px`, display: "inline-block" }}>
            {wd.text.replace(/[“”]/g, "")}
          </span>
        ))}
        <span style={{ color: colors.brassInk, opacity: shown[shown.length - 1] }}>”</span>
      </div>
    </div>
  );
};

// Small chip at the top of scene 2 ("एउटा उदाहरण").
export const TopChip: React.FC<{ text: string; appear: number }> = ({ text, appear }) => (
  <div style={{ position: "absolute", top: 300, width: "100%", display: "flex", justifyContent: "center", opacity: appear }}>
    <div
      style={{
        ...glass,
        borderRadius: 999,
        padding: "8px 34px 12px",
        fontFamily: fonts.sans,
        fontWeight: 700,
        fontSize: 44,
        color: colors.brass,
        translate: `0px ${(1 - appear) * -20}px`,
      }}
    >
      {text}
    </div>
  </div>
);

// Scene 2 kinetic line "नेपालमा पक्राउ परे।", word by word; "पक्राउ" is the key word.
// It steps back (dims) when the "पक्राउको कारण" card arrives, so one thing leads at a time.
export const ArrestLine: React.FC<{ f: number; words: TimedWord[]; dimAt: number }> = ({ f, words, dimAt }) => {
  const dim = ramp(f, dimAt - 2, dimAt + 8);
  return (
    <div
      style={{
        position: "absolute",
        top: 432,
        width: "100%",
        textAlign: "center",
        fontFamily: fonts.serif,
        fontWeight: 700,
        fontSize: 84,
        lineHeight: 1.5,
        opacity: 1 - dim * 0.65,
        scale: String(1 - dim * 0.12),
      }}
    >
      {words.map((w, i) => {
        const s = ramp(f, w.start - 2, w.start + 4);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              marginRight: 22,
              opacity: s,
              translate: `0px ${(1 - s) * 24}px`,
              color: w.text.startsWith("पक्राउ") ? colors.brass : colors.paper,
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};
