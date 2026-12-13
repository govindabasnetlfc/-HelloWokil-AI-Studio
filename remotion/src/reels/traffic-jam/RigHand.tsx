import React from "react";
import { SKIN } from "./RigFace";

// Anatomical hands for the commuter (and reused at small scale by the cast). Local units: wrist at
// (0, 0), fingers along +y; a hand is ~78 units long for a 100-unit head. Every finger is its own
// two-segment capsule with a joint, so grips are bends, never stretched blobs.
//
// view "back":  back of the hand to camera; finger curl foreshortens the fingers (they bend away).
// view "side":  thumb side to camera, palm facing +x; curls are in-plane bends toward the palm.
// view "palm":  palm to camera (lighter palm, creases).

export type HandPose = {
  view: "back" | "side" | "palm";
  curl: [number, number, number, number]; // index, middle, ring, pinky (0 straight … 1 fist)
  tip?: [number, number, number, number]; // extra distal bend (side view)
  spread?: number; // degrees between fingers
  thumb?: number; // thumb swing (deg)
  thumbCurl?: number;
  side?: 1 | -1; // which side the thumb is on (back/palm views) or which way the palm faces (side view)
  scale?: number;
  squash?: number; // vertical foreshortening (hand pointing toward the camera)
  hideThumb?: boolean; // thumb hidden (e.g. wrapped round to the far side of a phone)
};

const FINGERS = [
  // knuckle x (thumb side +), knuckle y, length, width
  { kx: 12.5, ky: 40, len: 34, w: 10.2 },
  { kx: 3.6, ky: 43, len: 38, w: 10.6 },
  { kx: -5.2, ky: 42, len: 35, w: 9.8 },
  { kx: -13.2, ky: 38.5, len: 28, w: 8.6 },
];

// a tapered capsule from (0,0) along +y with length l, widths w0 → w1
const cap = (l: number, w0: number, w1: number) => {
  const a = w0 / 2, b = w1 / 2;
  return `M ${-a} 0 C ${-a} ${l * 0.45} ${-b} ${l * 0.7} ${-b} ${l} A ${b} ${b} 0 0 0 ${b} ${l} C ${b} ${l * 0.7} ${a} ${l * 0.45} ${a} 0 A ${a} ${a} 0 0 0 ${-a} 0 Z`;
};

export const Hand: React.FC<HandPose & { id: string; light?: number }> = ({ id, view, curl, tip, spread = 4, thumb = 0, thumbCurl = 0.2, side = 1, scale = 1, light = 1, squash = 1, hideThumb = false }) => {
  const g = (n: string) => `${id}-${n}`;
  const defs = (
    <defs>
      <linearGradient id={g("sk")} x1={light > 0 ? 0 : 1} x2={light > 0 ? 1 : 0}>
        <stop offset="0" stopColor={SKIN.shade} />
        <stop offset="0.55" stopColor={SKIN.base} />
        <stop offset="1" stopColor={SKIN.light} />
      </linearGradient>
      <linearGradient id={g("pl")} x1={0} x2={1}>
        <stop offset="0" stopColor="#c08a66" />
        <stop offset="1" stopColor="#d9a885" />
      </linearGradient>
    </defs>
  );
  if (view === "side") {
    // palm faces +x (side = 1) ; mirrored with side = -1
    const tips = tip ?? curl.map((c) => c * 0.9);
    return (
      <g transform={`scale(${side * scale} ${scale})`}>
        {defs}
        {/* fingers from the farthest (pinky) to the nearest (index), each offset so all four read */}
        {[3, 2, 1, 0].map((i) => {
          const F = FINGERS[i];
          const l1 = F.len * 0.52, l2 = F.len * 0.48;
          const a1 = -curl[i] * 88 + (i - 1.5) * 1.5;
          const a2 = -tips[i] * 95;
          return (
            <g key={i} transform={`translate(${-1.5 - i * 1.6} ${F.ky - 2 - i * 1.2}) rotate(${a1})`}>
              <path d={cap(l1 + 2, F.w, F.w * 0.93)} fill={`url(#${g("sk")})`} />
              <g transform={`translate(0 ${l1}) rotate(${a2})`}>
                <path d={cap(l2, F.w * 0.93, F.w * 0.8)} fill={`url(#${g("sk")})`} />
                <path d={`M ${-F.w * 0.32} ${l2 - 2} q ${F.w * 0.1} ${3} ${F.w * 0.42} ${3.4}`} fill="none" stroke="#e7b99a" strokeWidth={1.4} opacity={0.6} />
                <path d={`M ${-F.w * 0.48} 1.5 q ${F.w * 0.3} -1.4 ${F.w * 0.55} -0.2`} fill="none" stroke={SKIN.deep} strokeWidth={0.8} opacity={0.4} />
              </g>
            </g>
          );
        })}
        {/* palm block seen from the thumb side */}
        <path d="M -10 0 C -12 14 -12.5 30 -9 44 C -5 48 6 47 9 42 C 12 30 13 14 10 0 Z" fill={`url(#${g("sk")})`} />
        <path d="M -9 40 C -5 45 4 45 8 40" fill="none" stroke={SKIN.deep} strokeWidth={1} opacity={0.35} />
        {/* thumb: in front, from the palm base, bending toward the fingers */}
        <g transform={`translate(8 13) rotate(${-38 + thumb})`}>
          <path d={cap(20, 13, 11)} fill={`url(#${g("sk")})`} />
          <g transform={`translate(0 18) rotate(${-thumbCurl * 50})`}>
            <path d={cap(16, 11, 9.4)} fill={`url(#${g("sk")})`} />
            <path d="M -3.6 13 q 1.2 3 4.6 3.2" fill="none" stroke="#e7b99a" strokeWidth={1.4} opacity={0.6} />
          </g>
        </g>
        <path d="M 2 4 C 6 10 9 14 12 22" fill="none" stroke={SKIN.deep} strokeWidth={0.9} opacity={0.3} />
      </g>
    );
  }
  // back / palm view
  const palmView = view === "palm";
  return (
    <g transform={`scale(${side * scale} ${scale * squash})`}>
      {defs}
      {/* thumb (behind the palm edge in the back view, in front in the palm view) */}
      {!palmView && !hideThumb && <Thumb g={g} thumb={thumb} thumbCurl={thumbCurl} />}
      {FINGERS.map((F, i) => {
        const c = curl[i];
        const ang = (i - 1.2) * -spread;
        const f1 = Math.cos(Math.min(1, c) * 1.2); // proximal foreshortening
        const f2 = Math.cos(Math.min(1.45, c * 2.1)); // distal: disappears when curled under
        const l1 = F.len * 0.52 * f1;
        const l2 = F.len * 0.48 * Math.max(0, f2);
        return (
          <g key={i} transform={`translate(${F.kx} ${F.ky - 4}) rotate(${ang})`}>
            <path d={cap(l1 + 4, F.w, F.w * 0.94)} fill={`url(#${g(palmView ? "pl" : "sk")})`} />
            {l2 > 1.5 && (
              <g transform={`translate(0 ${l1 + 3})`}>
                <path d={cap(l2, F.w * 0.94, F.w * 0.82)} fill={`url(#${g(palmView ? "pl" : "sk")})`} />
                {!palmView && f2 > 0.5 && <path d={`M ${-F.w * 0.3} ${l2 - 6.5} h ${F.w * 0.6} v 4 a ${F.w * 0.3} ${F.w * 0.3} 0 0 1 ${-F.w * 0.6} 0 Z`} fill="#d6a98c" opacity={0.75} />}
                <path d={`M ${-F.w * 0.4} 0 q ${F.w * 0.4} 1.6 ${F.w * 0.8} 0`} fill="none" stroke={SKIN.deep} strokeWidth={0.8} opacity={0.4} />
              </g>
            )}
            {/* knuckle (back view): a highlight bump that grows as the finger bends */}
            {!palmView && <ellipse cx={0} cy={2 + l1 * 0.05} rx={F.w * 0.34} ry={2 + c * 2} fill="#d59e78" opacity={0.35 + c * 0.3} />}
            {c > 0.45 && <ellipse cx={0} cy={l1 + 3} rx={F.w * 0.38} ry={2.2} fill={SKIN.deep} opacity={0.25} />}
          </g>
        );
      })}
      {/* palm / back of the hand */}
      <path
        d="M -13 0 C -16 12 -19 26 -18.5 38 C -17 43 -10 44.5 -4 45 C 3 45.5 10 45 15 41 C 19 36 20 26 18 16 C 17 9 15 4 13 0 Z"
        fill={`url(#${g(palmView ? "pl" : "sk")})`}
      />
      {!palmView && (
        <g opacity={0.4}>
          {/* tendons + knuckle line */}
          <path d="M 2 6 C 4 18 8 28 11 38 M -2 6 C -1 18 1 28 3 40 M -6 7 C -6 18 -5 28 -5 39" fill="none" stroke={SKIN.light} strokeWidth={1.3} opacity={0.5} />
          <path d="M -17 38 C -8 42 6 42 16 37" fill="none" stroke={SKIN.shade} strokeWidth={1.1} />
        </g>
      )}
      {palmView && (
        <g opacity={0.5}>
          <path d="M -15 30 C -6 27 6 26 15 31 M -14 22 C -6 20 2 19 9 21 M 12 6 C 6 14 2 22 -1 34" fill="none" stroke="#9a6649" strokeWidth={1} />
        </g>
      )}
      {palmView && <Thumb g={g} thumb={thumb} thumbCurl={thumbCurl} palm />}
    </g>
  );
};

const Thumb: React.FC<{ g: (n: string) => string; thumb: number; thumbCurl: number; palm?: boolean }> = ({ g, thumb, thumbCurl, palm }) => (
  <g transform={`translate(14 10) rotate(${-34 + thumb})`}>
    <path d={cap(22, 15, 12)} fill={`url(#${g(palm ? "pl" : "sk")})`} />
    <g transform={`translate(0 20) rotate(${thumbCurl * 30})`}>
      <path d={cap(17, 12, 10)} fill={`url(#${g(palm ? "pl" : "sk")})`} />
      {!palm && <path d="M -3.2 10 h 6.4 v 4 a 3.2 3.2 0 0 1 -6.4 0 Z" fill="#d6a98c" opacity={0.7} />}
    </g>
  </g>
);

export const HAND = {
  relaxed: { view: "back", curl: [0.35, 0.45, 0.55, 0.6], spread: 3, thumb: 6, thumbCurl: 0.3 } as HandPose,
  flat: { view: "back", curl: [0.02, 0.02, 0.04, 0.06], spread: 2.5, thumb: -4, thumbCurl: 0.05 } as HandPose,
  spread: { view: "back", curl: [0.25, 0.2, 0.25, 0.3], spread: 9, thumb: -10, thumbCurl: 0.1 } as HandPose,
  typeSide: { view: "side", curl: [0.45, 0.5, 0.55, 0.6], tip: [0.45, 0.5, 0.5, 0.55], thumb: 4, thumbCurl: 0.3 } as HandPose,
  restSide: { view: "side", curl: [0.35, 0.45, 0.55, 0.65], tip: [0.4, 0.45, 0.5, 0.55], thumb: 10, thumbCurl: 0.35 } as HandPose,
};
