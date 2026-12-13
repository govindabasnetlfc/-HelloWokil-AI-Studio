import React from "react";
import { C, F } from "./theme";
import { SKIN } from "./RigFace";

// The alarm in his hand. PhoneBack: what the camera sees in the medium shot (the case, his hand round
// it). AlarmCloseUp: his point of view: the screen with a time wheel that rolls 30 minutes earlier at
// each step, his left thumb dragging it, four fingertips round the far edge. A plain, generic alarm
// screen (no brand, no logo). Phone units: 100 × 206, centred at (0, 0).

export const TIMES = ["6:00", "6:30", "7:00", "7:30", "8:00", "8:30", "9:00"];

export const PhoneBack: React.FC<{ id: string; rim?: number }> = ({ id, rim = 1 }) => {
  const g = (n: string) => `${id}-${n}`;
  return (
    <g>
      <defs>
        <linearGradient id={g("case")} x1={0} x2={1} y1={0} y2={0.4}>
          <stop offset="0" stopColor="#14182a" />
          <stop offset="0.6" stopColor="#232a40" />
          <stop offset="1" stopColor="#3a4462" />
        </linearGradient>
      </defs>
      <rect x={-16.5} y={-33} width={33} height={66} rx={6} fill="#0b0e18" />
      <rect x={-15.5} y={-32} width={31} height={64} rx={5.4} fill={`url(#${g("case")})`} />
      {/* camera island */}
      <rect x={-13} y={-29.5} width={12.5} height={12.5} rx={3.4} fill="#151927" stroke="#3b4460" strokeWidth={0.6} />
      <circle cx={-9.6} cy={-26.2} r={2.4} fill="#05070c" stroke="#4a5576" strokeWidth={0.5} />
      <circle cx={-9.6} cy={-20.2} r={2.4} fill="#05070c" stroke="#4a5576" strokeWidth={0.5} />
      <circle cx={-3.8} cy={-23.2} r={1} fill="#c9b07a" opacity={0.7} />
      {/* rim light from the window on the right edge */}
      <path d="M 15 -28 C 15.6 -10 15.6 10 15 28" fill="none" stroke="#ffd9c8" strokeWidth={1} opacity={0.55 * rim} />
      <path d="M -12 -31 L 10 -31" stroke="#ffffff" strokeWidth={0.6} opacity={0.15} />
    </g>
  );
};

// ---------- POV close-up ----------
// c: wheel position (index into TIMES, continuous); drag: thumb travel 0…1 of a row; lift 0 (pressed)…1;
// flash: haptic tick 0…1 on the selection band.
export const AlarmCloseUp: React.FC<{ id: string; c: number; drag: number; lift: number; flash: number; f: number }> = ({ id, c, drag, lift, flash, f }) => {
  const g = (n: string) => `${id}-${n}`;
  const WY = -14; // wheel centre
  const R = 62;
  const STEP = 25; // degrees per row
  const rows = TIMES.map((t, i) => {
    const a = (i - c) * STEP;
    if (Math.abs(a) > 84) return null;
    const rad = (a * Math.PI) / 180;
    const y = WY + Math.sin(rad) * R;
    const sy = Math.cos(rad);
    const near = Math.max(0, 1 - Math.abs(a) / STEP);
    const col = near > 0.5 ? "#ffffff" : "#8d9bbd";
    return (
      <g key={t} transform={`translate(0 ${y.toFixed(2)}) scale(1 ${sy.toFixed(3)})`} opacity={0.28 + 0.72 * Math.max(near, sy * 0.45)}>
        <text x={-4} y={8.6} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={25} letterSpacing={-0.6} fill={col}>{t}</text>
        <text x={31} y={8.6} textAnchor="start" fontFamily={F.en} fontWeight={700} fontSize={9.5} fill={col} opacity={0.9}>AM</text>
      </g>
    );
  });
  // thumb: base outside the left edge, tip on the wheel's lower-left, travelling down one row per drag
  const tipX = -24 + lift * 3 + Math.sin(f * 0.6) * 0.3, tipY = 18 + drag * 24 - lift * 4 + Math.sin(f * 0.45 + 1) * 0.3;
  const baseX = -60, baseY = 76 + drag * 7;
  const ang = Math.atan2(tipY - baseY, tipX - baseX);
  const len = Math.hypot(tipX - baseX, tipY - baseY);
  const deg = (ang * 180) / Math.PI;
  const tw = 27; // thumb width
  return (
    <g>
      <defs>
        <linearGradient id={g("scr")} x1={0} x2={0.3} y1={0} y2={1}>
          <stop offset="0" stopColor="#18264a" />
          <stop offset="0.55" stopColor="#0e1631" />
          <stop offset="1" stopColor="#090f22" />
        </linearGradient>
        <linearGradient id={g("glass")} x1={0} x2={1} y1={0} y2={1}>
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.12} />
          <stop offset="0.35" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={g("fade")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor="#0e1631" stopOpacity={1} />
          <stop offset="0.28" stopColor="#0e1631" stopOpacity={0} />
          <stop offset="0.72" stopColor="#0e1631" stopOpacity={0} />
          <stop offset="1" stopColor="#0e1631" stopOpacity={1} />
        </linearGradient>
        <linearGradient id={g("skin")} x1={0} x2={1} y1={1} y2={0}>
          <stop offset="0" stopColor={SKIN.shade} />
          <stop offset="0.55" stopColor={SKIN.base} />
          <stop offset="1" stopColor={SKIN.light} />
        </linearGradient>
        <linearGradient id={g("tip")} x1={0} x2={1}>
          <stop offset="0" stopColor={SKIN.shade} />
          <stop offset="0.6" stopColor={SKIN.base} />
          <stop offset="1" stopColor={SKIN.light} />
        </linearGradient>
        <filter id={g("soft")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={3} />
        </filter>
        <clipPath id={g("wheel")}>
          <rect x={-46} y={WY - 44} width={92} height={88} />
        </clipPath>
        <clipPath id={g("screen")}>
          <rect x={-46} y={-99} width={92} height={198} rx={12} />
        </clipPath>
      </defs>

      {/* four fingertips curling round the right edge (behind the phone) */}
      {[
        [-4, 19, 9],
        [15, 20, 10],
        [34, 19, 9],
        [52, 16.5, 6.5],
      ].map(([y, w, out], i) => (
        <g key={i} transform={`translate(${44 + out} ${y + 10})`}>
          <path d={`M -14 ${-w / 2} L 0 ${-w / 2} A ${w / 2} ${w / 2} 0 0 1 0 ${w / 2} L -14 ${w / 2} Z`} fill={`url(#${g("tip")})`} />
          <path d={`M -2 ${-w * 0.3} A ${w * 0.32} ${w * 0.32} 0 0 1 -2 ${w * 0.3}`} fill="none" stroke="#e0b394" strokeWidth={1.6} opacity={0.65} />
          <path d={`M -10 ${w / 2 - 0.5} L 1 ${w / 2 - 0.5}`} stroke={SKIN.deep} strokeWidth={1} opacity={0.45} />
        </g>
      ))}

      {/* phone body */}
      <rect x={-52} y={-105} width={104} height={210} rx={16} fill="#2c3346" />
      <rect x={-50.5} y={-103.5} width={101} height={207} rx={15} fill="#0c0f18" />
      <rect x={-46} y={-99} width={92} height={198} rx={12} fill={`url(#${g("scr")})`} />
      <g clipPath={`url(#${g("screen")})`}>
        {/* status bar: signal + battery only */}
        <g opacity={0.8}>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={26 + i * 2.6} y={-88 - i * 1.2} width={1.8} height={3 + i * 1.2} rx={0.5} fill="#cfd8ec" />
          ))}
          <rect x={37.5} y={-91.5} width={7.5} height={4.4} rx={1.2} fill="none" stroke="#cfd8ec" strokeWidth={0.7} />
          <rect x={38.4} y={-90.6} width={4.6} height={2.6} rx={0.6} fill="#cfd8ec" />
        </g>
        <rect x={-12} y={-96} width={24} height={6} rx={3} fill="#000" />
        {/* header */}
        <text x={-39} y={-74} textAnchor="start" fontFamily={F.dev} fontWeight={500} fontSize={8.6} fill="#9fb3d9">रद्द</text>
        <text x={0} y={-74} textAnchor="middle" fontFamily={F.dev} fontWeight={700} fontSize={10.5} fill="#ffffff">अलार्म</text>
        <text x={39} y={-74} textAnchor="end" fontFamily={F.dev} fontWeight={700} fontSize={8.6} fill={C.gold}>सेभ</text>
        <text x={0} y={-60} textAnchor="middle" fontFamily={F.dev} fontWeight={500} fontSize={7.6} fill="#8d9bbd">भोलि बिहान</text>
        {/* selection band */}
        <rect x={-42} y={WY - 13} width={84} height={26} rx={8} fill="#ffffff" opacity={0.08 + flash * 0.1} />
        <rect x={-42} y={WY - 13} width={84} height={26} rx={8} fill="none" stroke={C.gold} strokeWidth={0.8} opacity={0.25 + flash * 0.6} />
        {/* the wheel */}
        <g clipPath={`url(#${g("wheel")})`}>{rows}</g>
        <rect x={-46} y={WY - 44} width={92} height={88} fill={`url(#${g("fade")})`} />
        {/* settings rows */}
        <path d="M -40 44 L 40 44" stroke="#24345e" strokeWidth={0.8} />
        <text x={-39} y={58} textAnchor="start" fontFamily={F.dev} fontWeight={500} fontSize={8.6} fill="#c9d6f2">लेबल</text>
        <text x={39} y={58} textAnchor="end" fontFamily={F.dev} fontWeight={700} fontSize={8.6} fill="#ffffff">अफिस</text>
        <path d="M -40 66 L 40 66" stroke="#24345e" strokeWidth={0.8} />
        <text x={-39} y={80} textAnchor="start" fontFamily={F.dev} fontWeight={500} fontSize={8.6} fill="#c9d6f2">हरेक दिन</text>
        <rect x={24} y={72} width={16} height={9} rx={4.5} fill={C.gold} />
        <circle cx={35.5} cy={76.5} r={3.6} fill="#ffffff" />
        {/* thumb shadow on the glass */}
        <g filter={`url(#${g("soft")})`} opacity={0.55 - lift * 0.3}>
          <g transform={`translate(${baseX + 4 + lift * 4} ${baseY + 5 + lift * 5}) rotate(${deg - 90})`}>
            <path d={`M ${-tw / 2} 0 L ${-tw * 0.42} ${len - 10} A ${tw * 0.42} ${tw * 0.42} 0 0 0 ${tw * 0.42} ${len - 10} L ${tw / 2} 0 Z`} fill="#000" />
          </g>
        </g>
      </g>
      <rect x={-46} y={-99} width={92} height={198} rx={12} fill={`url(#${g("glass")})`} />

      {/* the base of the thumb wrapping the left edge, then the thumb over the screen */}
      <path d={`M ${baseX - 18} ${baseY + 70} C ${baseX - 26} ${baseY + 30} ${baseX - 22} ${baseY - 2} ${baseX - 6} ${baseY - 12} C ${baseX + 8} ${baseY - 18} ${baseX + 16} ${baseY - 6} ${baseX + 18} ${baseY + 12} C ${baseX + 20} ${baseY + 40} ${baseX + 14} ${baseY + 70} ${baseX + 8} ${baseY + 90} Z`} fill={`url(#${g("skin")})`} />
      <g transform={`translate(${baseX} ${baseY}) rotate(${deg - 90})`}>
        {/* proximal + distal segments as one tapered capsule with a slight bend */}
        <path
          d={`M ${-tw / 2} -6 C ${-tw / 2 - 1} ${len * 0.35} ${-tw * 0.47} ${len * 0.6} ${-tw * 0.42} ${len - 11} A ${tw * 0.42} ${tw * 0.42} 0 0 0 ${tw * 0.42} ${len - 11} C ${tw * 0.45} ${len * 0.6} ${tw / 2 + 1} ${len * 0.35} ${tw / 2} -6 Z`}
          fill={`url(#${g("tip")})`}
        />
        {/* knuckle creases at the joint */}
        <path d={`M ${-tw * 0.36} ${len * 0.5} q ${tw * 0.36} ${-2.5} ${tw * 0.72} 0 M ${-tw * 0.3} ${len * 0.5 + 3.4} q ${tw * 0.3} ${-1.8} ${tw * 0.6} 0`} fill="none" stroke={SKIN.deep} strokeWidth={1} opacity={0.45} />
        {/* nail */}
        <path d={`M ${-tw * 0.26} ${len - 24} C ${-tw * 0.28} ${len - 14} ${-tw * 0.22} ${len - 8.5} 0 ${len - 7.5} C ${tw * 0.22} ${len - 8.5} ${tw * 0.28} ${len - 14} ${tw * 0.26} ${len - 24} C ${tw * 0.12} ${len - 26} ${-tw * 0.12} ${len - 26} ${-tw * 0.26} ${len - 24} Z`} fill="#dcb29a" />
        <path d={`M ${-tw * 0.2} ${len - 11} C ${-tw * 0.1} ${len - 9} ${tw * 0.1} ${len - 9} ${tw * 0.2} ${len - 11}`} fill="none" stroke="#f3dccd" strokeWidth={1.4} opacity={0.8} />
        <path d={`M ${-tw * 0.18} ${len - 22} C ${-tw * 0.06} ${len - 23} ${tw * 0.06} ${len - 23} ${tw * 0.18} ${len - 22}`} fill="none" stroke="#b9876c" strokeWidth={0.9} opacity={0.6} />
        {/* screen light catching the thumb's edge */}
        <path d={`M ${tw * 0.44} ${len * 0.2} C ${tw * 0.48} ${len * 0.5} ${tw * 0.44} ${len * 0.75} ${tw * 0.36} ${len - 9}`} fill="none" stroke="#bcd0ff" strokeWidth={1.4} opacity={0.35} />
      </g>
    </g>
  );
};
