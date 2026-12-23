import React from "react";

// Small flat flags, drawn to each flag's own proportions inside a w-wide box (Nepal keeps its shape).
const star = (cx: number, cy: number, r: number, k = 0.4, n = 5, rot = -90) =>
  Array.from({ length: n * 2 })
    .map((_, i) => {
      const a = ((rot + (i * 180) / n) * Math.PI) / 180;
      const q = i % 2 ? r * k : r;
      return `${i ? "L" : "M"}${(cx + Math.cos(a) * q).toFixed(2)} ${(cy + Math.sin(a) * q).toFixed(2)}`;
    })
    .join("") + "Z";

export const NepalFlag: React.FC<{ h: number; wave?: number; style?: React.CSSProperties }> = ({ h, wave = 0, style }) => (
  <svg width={h * 0.86} height={h} viewBox="-4 -4 180 210" style={{ overflow: "visible", ...style }}>
    <g transform={`skewY(${wave})`}>
      <path d="M4 4 L160 108 L66 108 L160 200 L4 200 Z" fill="#DC143C" stroke="#003893" strokeWidth={11} strokeLinejoin="round" />
      <g fill="#fff">
        <path d={star(52, 82, 21, 0.62, 8, -90)} />
        <path d="M22 66 A31 31 0 0 0 82 66 A33 24 0 0 1 22 66 Z" />
        <path d={star(52, 158, 29, 0.62, 12, -90)} />
      </g>
    </g>
  </svg>
);

export const Flag: React.FC<{ c: "us" | "sg" | "uk"; w: number }> = ({ c, w }) => (
  <svg width={w} height={w * 0.64} viewBox="0 0 100 64" style={{ borderRadius: w * 0.05, boxShadow: "0 10px 26px -8px rgba(0,0,0,.7)", display: "block" }}>
    {c === "us" ? (
      <>
        {Array.from({ length: 13 }).map((_, i) => <rect key={i} y={(i * 64) / 13} width={100} height={64 / 13 + 0.3} fill={i % 2 ? "#fff" : "#B22234"} />)}
        <rect width={42} height={(64 * 7) / 13} fill="#3C3B6E" />
        {Array.from({ length: 20 }).map((_, i) => <circle key={i} cx={4.5 + (i % 5) * 8.2} cy={4.6 + Math.floor(i / 5) * 8.4} r={1.5} fill="#fff" />)}
      </>
    ) : c === "sg" ? (
      <>
        <rect width={100} height={64} fill="#fff" />
        <rect width={100} height={32} fill="#EF3340" />
        <circle cx={22} cy={16} r={11.5} fill="#fff" />
        <circle cx={27} cy={16} r={11.5} fill="#EF3340" />
        {[0, 1, 2, 3, 4].map((i) => { const a = ((-90 + i * 72) * Math.PI) / 180; return <path key={i} d={star(33 + Math.cos(a) * 6.4, 16 + Math.sin(a) * 6.4, 2.6)} fill="#fff" />; })}
      </>
    ) : (
      <>
        <rect width={100} height={64} fill="#012169" />
        <path d="M0 0L100 64M100 0L0 64" stroke="#fff" strokeWidth={13} />
        <path d="M0 0L100 64M100 0L0 64" stroke="#C8102E" strokeWidth={5} />
        <path d="M50 0V64M0 32H100" stroke="#fff" strokeWidth={21} />
        <path d="M50 0V64M0 32H100" stroke="#C8102E" strokeWidth={12} />
      </>
    )}
  </svg>
);
