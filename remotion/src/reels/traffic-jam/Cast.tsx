import React from "react";

// STUB (owned by the character agent): supporting-character vignettes for the rush-hour scene.
export type CastKind = "govt" | "school" | "parents" | "private" | "it";
export const Vignette: React.FC<{ kind: CastKind; t: number }> = ({ kind }) => (
  <svg viewBox="0 0 420 300" width="100%" height="100%">
    <rect width={420} height={300} rx={24} fill="#203566" />
    <text x={210} y={160} textAnchor="middle" fill="#fff" fontSize={36}>{kind}</text>
  </svg>
);
