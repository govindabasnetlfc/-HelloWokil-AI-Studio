import { fonts } from "../../brand";
import { colors, lerp } from "./layout";

// The one fan of this reel: same face, hair, red Nepal scarf, off-white tee and phone in every
// scene. Original 2D illustration (no real person). Drawn on the 1080x1920 frame; the reel
// moves it with a camera transform.
//   look   0 = eyes down at the phone, 1 = straight at us
//   brow   1 = held-back anger, 0 = neutral, -1 = worried
//   blink  0..1
//   phoneY phone offset (it drops a little at the end)
//   thumb  where the right thumb tip is (frame coordinates), press 0..1
export type FanPose = {
  look: number;
  brow: number;
  blink: number;
  breathe: number; // -1..1
  phoneY: number;
  thumb: { x: number; y: number; press: number };
  sad?: number; // 0..1 mouth corners down
  grip?: number; // 0 = hands mid-phone (score), 1 = hands at the bottom corners (typing)
};

export const thumbBase = (pose: FanPose) => {
  const g = pose.grip ?? 0;
  return { x: lerp(742, 800, g), y: lerp(1352, 1580, g) + pose.phoneY };
};

const SKIN = "#c58a5e";
const SKIN_SH = "#a46c45";
const SKIN_HI = "#d89c73";
const HAIR = "#17110d";
const TEE = "#efe8da";
const TEE_SH = "#d5ccba";

export const PHONE = { x: 345, y: 760, w: 390, h: 840, r: 54, bezel: 14 };
export const SCREEN = { x: PHONE.x + PHONE.bezel, y: PHONE.y + PHONE.bezel, w: PHONE.w - 2 * PHONE.bezel, h: PHONE.h - 2 * PHONE.bezel };

const Eye: React.FC<{ cx: number; cy: number; look: number; blink: number; id: string }> = ({ cx, cy, look, blink, id }) => {
  const almond = `M ${cx - 31} ${cy} Q ${cx - 4} ${cy - 25} ${cx + 31} ${cy - 2} Q ${cx + 2} ${cy + 19} ${cx - 31} ${cy} Z`;
  const lid = Math.min(1, lerp(0.42, 0.08, look) + blink); // share of the eye the upper lid covers
  const gy = lerp(8, 0, look);
  const gx = lerp(-3, 0, look);
  const lidY = cy - 24 + 44 * lid;
  return (
    <g>
      <clipPath id={id}>
        <path d={almond} />
      </clipPath>
      <path d={almond} fill="#f7f1e8" />
      <g clipPath={`url(#${id})`}>
        <circle cx={cx + gx} cy={cy + gy} r={14} fill="#3a2214" />
        <circle cx={cx + gx} cy={cy + gy} r={7} fill="#0d0805" />
        <circle cx={cx + gx + 4} cy={cy + gy - 5} r={3.2} fill="#fff" opacity={0.9} />
        <rect x={cx - 40} y={cy - 40} width={80} height={lidY - (cy - 40)} fill={SKIN} />
        <path d={`M ${cx - 40} ${lidY} Q ${cx} ${lidY - 6 * (1 - lid)} ${cx + 40} ${lidY}`} stroke="#2a1a12" strokeWidth={5} fill="none" />
      </g>
      <path d={`M ${cx - 31} ${cy} Q ${cx - 4} ${cy - 25} ${cx + 31} ${cy - 2}`} stroke="#2a1a12" strokeWidth={4} fill="none" opacity={lid > 0.9 ? 0 : 1} />
    </g>
  );
};

export const FanBody: React.FC<{ pose: FanPose }> = ({ pose }) => {
  const { look, brow, blink, breathe } = pose;
  const lift = lerp(10, -10, look); // the head comes up when he looks at us
  const fy = lerp(7, -3, look); // features slide down a touch when the face tilts to the phone
  const b = breathe * 4;
  // brows: inner ends drop with anger, rise with worry
  const inner = brow >= 0 ? brow * 11 : brow * 12;
  const sad = pose.sad ?? 0;
  const mouthCorner = 588 + fy + sad * 9 + Math.max(0, brow) * 3;
  const mouthMid = 584 + fy - sad * 2;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="tee" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={TEE_SH} />
          <stop offset="0.25" stopColor={TEE} />
          <stop offset="0.75" stopColor={TEE} />
          <stop offset="1" stopColor={TEE_SH} />
        </linearGradient>
        <linearGradient id="scarf" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#e0273a" />
          <stop offset="1" stopColor="#b0192a" />
        </linearGradient>
      </defs>

      {/* torso and arms */}
      <g transform={`translate(0 ${b})`}>
        <path d="M 150 1920 L 168 960 C 180 842 300 764 440 728 L 640 728 C 780 764 900 842 912 960 L 930 1920 Z" fill="url(#tee)" />
        {/* upper arms (sleeves, then skin) and forearms rising to the phone */}
        <path d="M 172 930 C 150 1010 142 1090 150 1170 L 268 1186 C 268 1090 276 1000 300 920 Z" fill={TEE} />
        <path d="M 908 930 C 930 1010 938 1090 930 1170 L 812 1186 C 812 1090 804 1000 780 920 Z" fill={TEE} />
        <path d="M 152 1168 L 268 1184 L 290 1920 L 160 1920 Z" fill={SKIN_SH} />
        <path d="M 928 1168 L 812 1184 L 790 1920 L 920 1920 Z" fill={SKIN_SH} />
        <g transform={`translate(0 ${228 * (pose.grip ?? 0) + pose.phoneY})`}>
          <path d="M 170 1620 C 200 1560 290 1470 360 1400 L 420 1470 C 360 1540 290 1640 250 1720 L 250 2200 L 170 2200 Z" fill={SKIN} />
          <path d="M 910 1620 C 880 1560 790 1470 720 1400 L 660 1470 C 720 1540 790 1640 830 1720 L 830 2200 L 910 2200 Z" fill={SKIN} />
        </g>
        <path d="M 168 1170 C 210 1180 240 1184 268 1186" stroke={TEE_SH} strokeWidth={6} fill="none" />
        <path d="M 912 1170 C 870 1180 840 1184 812 1186" stroke={TEE_SH} strokeWidth={6} fill="none" />
      </g>

      {/* neck */}
      <path d="M 488 590 L 480 740 L 600 740 L 592 590 Z" fill={SKIN_SH} transform={`translate(0 ${lift * 0.4})`} />

      {/* scarf: collar and the two ends (white text नेपाल on the left end) */}
      <g transform={`translate(0 ${b * 0.8})`}>
        <path d="M 440 692 C 400 762 334 800 304 862 L 266 1150 L 350 1160 L 376 884 C 398 822 440 782 472 742 Z" fill="url(#scarf)" />
        <path d="M 640 692 C 690 762 752 800 780 862 L 814 1132 L 730 1142 L 708 884 C 690 822 650 782 610 742 Z" fill="url(#scarf)" />
        {[0, 1].map((k) => (
          <g key={k}>
            <path d={k === 0 ? "M 272 1100 L 356 1110 L 352 1140 L 268 1130 Z" : "M 806 1082 L 722 1092 L 726 1122 L 810 1112 Z"} fill={colors.navy700} />
            <path d={k === 0 ? "M 274 1080 L 358 1090" : "M 804 1062 L 720 1072"} stroke="#fff" strokeWidth={5} />
          </g>
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <path key={`l${i}`} d={`M ${270 + i * 11} ${1152 + i * 1.2} l -2 28`} stroke="#b0192a" strokeWidth={5} strokeLinecap="round" />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <path key={`r${i}`} d={`M ${734 + i * 11} ${1140 - i * 1.2} l 2 28`} stroke="#b0192a" strokeWidth={5} strokeLinecap="round" />
        ))}
        <text x={0} y={0} transform="translate(318 1040) rotate(-86)" textAnchor="middle" fontFamily={fonts.sans} fontWeight={800} fontSize={40} fill="#fff">
          नेपाल
        </text>
        <path d="M 420 640 C 470 712 610 712 660 640 L 678 700 C 616 784 464 784 402 700 Z" fill="url(#scarf)" />
        <path d="M 410 676 C 470 744 610 744 670 676" stroke={colors.navy700} strokeWidth={12} fill="none" />
        <path d="M 412 690 C 470 758 610 758 668 690" stroke="#fff" strokeWidth={4} fill="none" opacity={0.85} />
      </g>

      {/* head */}
      <g transform={`translate(0 ${lift})`}>
        <ellipse cx={388} cy={470 + fy} rx={22} ry={40} fill={SKIN_SH} />
        <ellipse cx={692} cy={470 + fy} rx={22} ry={40} fill={SKIN_SH} />
        <path d="M 392 420 C 392 290 470 250 540 250 C 610 250 688 290 688 420 L 684 500 C 676 580 610 642 540 646 C 470 642 404 580 396 500 Z" fill={SKIN} />
        <path d="M 404 520 C 420 590 470 636 540 646 C 610 636 660 590 676 520 C 660 600 610 650 540 652 C 470 650 420 600 404 520 Z" fill={SKIN_SH} opacity={0.5} />
        <ellipse cx={450} cy={520 + fy} rx={34} ry={18} fill={SKIN_HI} opacity={0.35} />
        <ellipse cx={630} cy={520 + fy} rx={34} ry={18} fill={SKIN_HI} opacity={0.35} />
        {/* hair */}
        <path
          d="M 384 452 C 372 360 392 280 452 240 C 500 208 590 204 640 230 C 700 262 714 340 698 452 C 690 410 682 382 664 360 C 640 374 600 378 572 366 C 548 382 500 386 470 372 C 446 386 420 402 404 430 C 398 438 390 446 384 452 Z"
          fill={HAIR}
        />
        <path d="M 452 244 C 470 214 500 200 530 204 C 516 214 506 226 500 240 Z M 560 206 C 596 200 628 212 650 236 C 620 228 596 226 574 232 Z M 410 300 C 420 270 440 250 462 240 C 448 262 440 282 438 300 Z" fill="#2a1f18" />
        {/* brows */}
        <path d={`M 438 ${410 + fy} Q 470 ${396 + fy} ${512} ${404 + fy + inner}`} stroke={HAIR} strokeWidth={13} strokeLinecap="round" fill="none" />
        <path d={`M 642 ${410 + fy} Q 610 ${396 + fy} ${568} ${404 + fy + inner}`} stroke={HAIR} strokeWidth={13} strokeLinecap="round" fill="none" />
        <Eye cx={478} cy={452 + fy} look={look} blink={blink} id="eyeL" />
        <Eye cx={602} cy={452 + fy} look={look} blink={blink} id="eyeR" />
        {/* nose */}
        <path d={`M 546 ${470 + fy} C 552 ${500 + fy} 562 ${526 + fy} 554 ${540 + fy} C 546 ${548 + fy} 530 ${548 + fy} 522 ${541 + fy}`} stroke={SKIN_SH} strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* mouth */}
        <path d={`M 506 ${mouthCorner} Q 540 ${mouthMid} 574 ${mouthCorner}`} stroke="#6d3826" strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d={`M 520 ${mouthCorner + 16} Q 540 ${mouthCorner + 20} 560 ${mouthCorner + 16}`} stroke={SKIN_SH} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />
      </g>
    </svg>
  );
};

// Phone bezel; the screen content is passed in (HTML, so Devanagari shapes correctly).
export const Phone: React.FC<{ y: number; children: React.ReactNode }> = ({ y, children }) => (
  <div
    style={{
      position: "absolute",
      left: PHONE.x,
      top: PHONE.y + y,
      width: PHONE.w,
      height: PHONE.h,
      borderRadius: PHONE.r,
      background: "linear-gradient(160deg, #2b2f38, #0d0f14 60%)",
      boxShadow: "0 40px 80px -20px rgba(0,0,0,.7), inset 0 0 0 3px #3a3f4a",
    }}
  >
    <div
      style={{
        position: "absolute",
        left: PHONE.bezel,
        top: PHONE.bezel,
        width: SCREEN.w,
        height: SCREEN.h,
        borderRadius: PHONE.r - PHONE.bezel,
        overflow: "hidden",
        backgroundColor: colors.navy950,
      }}
    >
      {children}
      <div style={{ position: "absolute", top: 12, left: SCREEN.w / 2 - 50, width: 100, height: 26, borderRadius: 13, backgroundColor: "#000" }} />
    </div>
  </div>
);

// Hands over the phone: the left hand's fingers on the left edge, the right hand with the thumb.
export const Hands: React.FC<{ pose: FanPose }> = ({ pose }) => {
  const g = pose.grip ?? 0;
  const py = pose.phoneY;
  const base = thumbBase(pose);
  const tip = { x: pose.thumb.x, y: pose.thumb.y + pose.thumb.press * 6 };
  const ang = Math.atan2(tip.y - base.y, tip.x - base.x);
  const len = Math.max(40, Math.hypot(tip.x - base.x, tip.y - base.y));
  const deg = (ang * 180) / Math.PI;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
      {/* left hand: palm under the phone corner, fingers on the edge */}
      <g transform={`translate(0 ${py + 200 * g})`}>
        <path d="M 300 1330 C 300 1290 330 1270 356 1276 L 372 1460 C 340 1480 300 1460 296 1420 Z" fill={SKIN} />
        {[0, 1, 2].map((k) => (
          <rect key={k} x={336} y={1196 + k * 46} width={34} height={42} rx={17} fill={SKIN} stroke={SKIN_SH} strokeWidth={3} />
        ))}
      </g>
      {/* right hand */}
      <g transform={`translate(${58 * g} ${py + 228 * g})`}>
        <path d="M 780 1300 C 800 1300 812 1330 806 1380 L 790 1470 C 760 1490 724 1470 716 1440 L 712 1350 Z" fill={SKIN} />
      </g>
      {/* thumb (a capsule from the base of the hand to the tip) */}
      <g transform={`translate(${base.x} ${base.y}) rotate(${deg})`}>
        <rect x={-10} y={-25} width={len + 22} height={50} rx={25} fill={SKIN} stroke={SKIN_SH} strokeWidth={3} />
        <rect x={len - 22} y={-15} width={30} height={30} rx={13} fill="#e6b99a" opacity={0.9} />
      </g>
    </svg>
  );
};
