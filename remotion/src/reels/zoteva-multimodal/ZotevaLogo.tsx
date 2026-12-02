import type React from "react";
import { LOGO_ELEMENTS, LOGO_GRADIENTS, type LogoEl } from "./logo-data";
import { easeOut, mix, pop, prog } from "./zoteva-brand";

// The official Zoteva logo (public/brand/zoteva/zoteva-logo.svg) drawn from its own layers.
// `t` = seconds since the build-up started (omit for the finished logo).
// `shine` = 0..1 progress of a light sweep across the finished logo (omit for none).
const VIEW = { x: 40, y: 26, w: 196, h: 244 }; // the logo's artwork inside its 288 x 288 page
export const LOGO_ASPECT = VIEW.h / VIEW.w;
export const LOGO_BUILD_SECONDS = 2.1;

const BODY = [2, 9, 1, 5, 6]; // navy Z body, left block, right arm, lower slabs
const TOP = 4;
const FACE = [3, 7, 8]; // neck, face, eye
const FILLED = [...BODY, TOP, ...FACE];

const renderEl = (e: LogoEl, key: React.Key, extra?: React.SVGProps<SVGElement>) => {
  const style = { ...e.style } as React.CSSProperties;
  const props = { key, style, ...(e.attrs as Record<string, string>), ...extra } as Record<string, unknown>;
  if (e.tag === "path") return <path {...props} />;
  if (e.tag === "polygon") return <polygon {...props} />;
  if (e.tag === "polyline") return <polyline {...props} />;
  if (e.tag === "circle") return <circle {...props} />;
  if (e.tag === "line") return <line {...props} />;
  return null;
};

export const ZotevaLogo: React.FC<{ width: number; id: string; t?: number; shine?: number; style?: React.CSSProperties }> = ({
  width, id, t, shine, style,
}) => {
  const a = t ?? 99;
  const url = (s: unknown) => (typeof s === "string" ? s.replace(/url\(#(\w+)\)/, `url(#${id}-$1)`) : s);
  const el = (i: number) => {
    const e = LOGO_ELEMENTS[i];
    return { ...e, style: { ...e.style, fill: url(e.style.fill) as string } } as LogoEl;
  };

  const strokes = LOGO_ELEMENTS.map((e, i) => ({ e, i })).filter(({ e }) => e.group === "connector");
  const text = LOGO_ELEMENTS[35];
  const txt = text.text ?? "";
  const typed = Math.floor(prog(a, 1.6, 2.05, (x) => x) * txt.length + 1e-6);

  return (
    <svg width={width} height={width * LOGO_ASPECT} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} style={{ overflow: "visible", ...style }}>
      <defs>
        {LOGO_GRADIENTS.map((g) => (
          <linearGradient key={g.id} id={`${id}-${g.id}`} gradientUnits="userSpaceOnUse" x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2}>
            {g.stops.map(([o, c], k) => <stop key={k} offset={o} stopColor={c} />)}
          </linearGradient>
        ))}
        <clipPath id={`${id}-clip`}>{FILLED.map((i) => renderEl(LOGO_ELEMENTS[i], i, { style: {} }))}</clipPath>
        <linearGradient id={`${id}-shine`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {BODY.map((i, k) => {
        const p = prog(a, k * 0.08, k * 0.08 + 0.5);
        return <g key={i} opacity={p} transform={`translate(0 ${mix(26, 0, p)})`}>{renderEl(el(i), i)}</g>;
      })}
      {(() => {
        const p = prog(a, 0.3, 0.8);
        return <g opacity={p} transform={`translate(0 ${mix(-40, 0, p)})`}>{renderEl(el(TOP), TOP)}</g>;
      })()}
      {FACE.map((i, k) => {
        const p = prog(a, 0.6 + k * 0.06, 1.15 + k * 0.06);
        return <g key={i} opacity={p} transform={`translate(${mix(24, 0, p)} 0)`}>{renderEl(el(i), i)}</g>;
      })}
      {(() => {
        const p = pop(a, 0.95, 0.55, 0.2);
        return (
          <g opacity={Math.min(1, p * 3)} style={{ transformBox: "fill-box", transformOrigin: "center", transform: `scale(${Math.max(0, p)}) rotate(${mix(-90, 0, easeOut(Math.min(1, Math.max(0, (a - 0.95) / 0.55))))}deg)` }}>
            {renderEl(el(10), 10)}
            {renderEl(el(11), 11)}
          </g>
        );
      })()}
      {strokes.map(({ e, i }, k) => {
        if (e.tag === "circle") {
          const p = pop(a, 1.3 + k * 0.035, 0.35, 0.3);
          return <g key={i} opacity={Math.min(1, p * 2)} style={{ transformBox: "fill-box", transformOrigin: "center", transform: `scale(${Math.max(0, p)})` }}>{renderEl(e, i)}</g>;
        }
        const p = prog(a, 1.15 + k * 0.04, 1.6 + k * 0.04);
        return renderEl(e, i, { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p, opacity: p > 0 ? 1 : 0 } as React.SVGProps<SVGElement>);
      })}
      <text transform={text.attrs.transform} fill="#FFFFFF" fontFamily='"League Spartan", sans-serif' fontWeight={700} fontSize={12}>
        {txt.slice(0, typed)}
      </text>

      {shine !== undefined && shine > 0 && shine < 1 ? (
        <g clipPath={`url(#${id}-clip)`}>
          <rect x={mix(VIEW.x - 120, VIEW.x + VIEW.w + 40, shine)} y={VIEW.y - 40} width={70} height={VIEW.h + 80}
            fill={`url(#${id}-shine)`} transform={`skewX(-18)`} />
        </g>
      ) : null}
    </svg>
  );
};
