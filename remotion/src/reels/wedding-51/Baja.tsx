import { colors, lerp } from "./layout";

// The panche baja player: one original character for the whole reel (no real person).
// White daura-suruwal, red patuka and turban band, a sahanai, and the wedding's guest list.
// Drawn in a 300x560 box with the feet at (150, 556); the reel places and scales the box.
//   walk   0..1 walking phase strength (legs swing, body bobs)
//   t      frame, drives the walk cycle and small idles
//   search 0..1 list up in front of his face, eyes scanning it
//   ask    0..1 shrug with question marks (is he in the 51 or not?)
//   happy  0..1 inside the circle: list away, sahanai up, playing
export type BajaPose = { walk: number; t: number; search: number; ask: number; happy: number; face?: number };

const SKIN = "#b97b50";
const SKIN_SH = "#9a6038";
const CLOTH = "#f4efe4";
const CLOTH_SH = "#dcd3c2";
const BRASS = "#d9a43a";
const BRASS_SH = "#a97818";

export const Baja: React.FC<{ pose: BajaPose }> = ({ pose }) => {
  const { walk, t, search, ask, happy } = pose;
  const cyc = Math.sin(t / 3.2);
  const swing = cyc * 15 * walk;
  const bob = Math.abs(Math.sin(t / 3.2)) * -7 * walk;
  const scan = Math.sin(t / 5) * 6 * search; // eyes left-right over the list
  const tilt = lerp(0, -5, search) + lerp(0, 6, ask) + Math.sin(t / 7) * 3 * happy;
  const shrug = ask * 14;
  const play = happy * (1 + Math.sin(t / 2.4) * 0.04);
  const face = pose.face ?? 1; // 1 = facing left (towards the circle)
  return (
    <svg width={300} height={560} viewBox="0 0 300 560" style={{ overflow: "visible", display: "block" }}>
      <g transform={`scale(${face} 1) translate(${face < 0 ? -300 : 0} 0)`}>
        {/* shadow */}
        <ellipse cx={150} cy={556} rx={78} ry={10} fill="rgba(0,0,0,.28)" />
        {/* legs: tight suruwal */}
        <g transform={`translate(0 ${bob})`}>
          <g transform={`rotate(${swing} 138 400)`}>
            <path d="M 126 400 L 152 400 L 146 538 L 124 538 Z" fill={CLOTH_SH} />
            <path d="M 112 534 C 112 524 124 522 146 524 L 150 546 L 110 546 Z" fill="#3a2a20" />
          </g>
          <g transform={`rotate(${-swing} 162 400)`}>
            <path d="M 150 400 L 176 400 L 178 538 L 156 538 Z" fill={CLOTH} />
            <path d="M 154 534 C 154 524 168 522 190 524 L 192 546 L 152 546 Z" fill="#3a2a20" />
          </g>
        </g>
        <g transform={`translate(0 ${bob}) rotate(${tilt * 0.3} 150 420)`}>
          {/* daura: long tunic to the knees, crossed front */}
          <path d="M 96 214 C 100 196 122 184 150 184 C 178 184 200 196 204 214 L 222 430 C 190 444 110 444 78 430 Z" fill={CLOTH} />
          <path d="M 150 190 L 120 262 L 136 300 Z" fill={CLOTH_SH} />
          <path d="M 120 262 L 200 236" stroke={CLOTH_SH} strokeWidth={3} />
          <path d="M 110 300 L 194 300" stroke={CLOTH_SH} strokeWidth={2} />
          {/* patuka (red sash) */}
          <path d="M 92 318 C 120 326 180 326 208 318 L 210 346 C 180 354 120 354 90 346 Z" fill={colors.red} />
          <path d="M 196 330 C 210 360 214 384 206 404 L 194 402 C 198 382 194 360 186 340 Z" fill={colors.redDeep} />
          {/* istakot (dark vest) */}
          <path d="M 104 212 C 112 198 130 192 140 196 L 132 318 L 96 314 Z" fill={colors.ink800} />
          <path d="M 196 212 C 188 198 170 192 160 196 L 168 318 L 204 314 Z" fill={colors.ink800} />
          {/* neck */}
          <path d="M 138 160 L 136 194 L 164 194 L 162 160 Z" fill={SKIN_SH} />
          {/* head */}
          <g transform={`translate(0 ${-shrug * 0.4}) rotate(${tilt} 150 170)`}>
            <ellipse cx={150} cy={126} rx={44} ry={50} fill={SKIN} />
            <ellipse cx={107} cy={130} rx={8} ry={12} fill={SKIN_SH} />
            {/* turban: white wraps with a red band */}
            <path d="M 104 108 C 100 64 128 50 152 50 C 182 50 202 66 198 110 C 186 96 166 90 150 90 C 132 90 114 96 104 108 Z" fill={CLOTH} />
            <path d="M 104 100 C 128 84 172 82 198 100 L 198 110 C 172 94 128 96 104 110 Z" fill={colors.red} />
            <path d="M 118 70 C 140 60 168 62 186 76" stroke={CLOTH_SH} strokeWidth={4} fill="none" />
            <circle cx={150} cy={74} r={6} fill={colors.marigold} />
            {/* brows: up when searching / asking */}
            <path d={`M 120 ${112 - 6 * (search + ask)} q 12 -6 22 0`} stroke="#2a1a12" strokeWidth={5} fill="none" strokeLinecap="round" />
            <path d={`M 160 ${112 - 6 * (search + ask) - 3 * ask} q 12 -6 22 0`} stroke="#2a1a12" strokeWidth={5} fill="none" strokeLinecap="round" />
            {/* eyes */}
            {happy > 0.5 ? (
              <>
                <path d="M 124 128 q 9 -8 18 0" stroke="#1a0f08" strokeWidth={5} fill="none" strokeLinecap="round" />
                <path d="M 160 128 q 9 -8 18 0" stroke="#1a0f08" strokeWidth={5} fill="none" strokeLinecap="round" />
              </>
            ) : (
              <>
                <ellipse cx={133} cy={127} rx={9} ry={10} fill="#fbf6ee" />
                <ellipse cx={169} cy={127} rx={9} ry={10} fill="#fbf6ee" />
                <circle cx={133 - 3 + scan} cy={128 + 3 * search} r={5} fill="#1a0f08" />
                <circle cx={169 - 3 + scan} cy={128 + 3 * search} r={5} fill="#1a0f08" />
              </>
            )}
            <path d="M 150 132 q -6 14 2 18" stroke={SKIN_SH} strokeWidth={4} fill="none" strokeLinecap="round" />
            {/* moustache and mouth */}
            <path d="M 126 160 C 136 150 146 152 150 156 C 154 152 164 150 174 160 C 162 158 156 162 150 160 C 144 162 138 158 126 160 Z" fill="#20140c" />
            {happy > 0.3 ? null : ask > 0.3 ? <ellipse cx={152} cy={170} rx={6} ry={7} fill="#5a2418" /> : <path d="M 142 170 q 9 4 18 0" stroke="#5a2418" strokeWidth={4} fill="none" strokeLinecap="round" />}
          </g>

          {/* arms */}
          {/* far arm (his left, our right): holds the list, or the sahanai's end when playing */}
          <g transform={`rotate(${lerp(lerp(0, -62, search), -48, happy) - shrug * 1.6 + swing * 0.4 * (1 - search)} 196 214)`}>
            <path d="M 186 206 C 202 204 214 214 212 232 L 206 330 L 186 330 Z" fill={CLOTH} />
            <circle cx={198} cy={336} r={13} fill={SKIN} />
          </g>
          {/* near arm (his right, our left) */}
          <g transform={`rotate(${lerp(lerp(swing * -0.4, 40, search), 58, happy) + shrug * 1.6} 104 214)`}>
            <path d="M 114 206 C 98 204 86 214 88 232 L 94 330 L 114 330 Z" fill={CLOTH} />
            <circle cx={102} cy={336} r={13} fill={SKIN} />
          </g>

          {/* the guest list (a long paper strip) */}
          {happy < 0.95 ? (
            <g opacity={1 - happy} transform={`translate(${lerp(196, 150, search)} ${lerp(330, 196, search)}) rotate(${lerp(8, -4, search)})`}>
              <path d="M -46 0 L 46 0 L 42 150 C 20 158 -20 142 -44 154 Z" fill="#fffaf0" stroke="#d7cbb3" strokeWidth={2} />
              <rect x={-46} y={-8} width={92} height={14} rx={7} fill="#e8dcc2" />
              {Array.from({ length: 9 }).map((_, i) => (
                <rect key={i} x={-34} y={16 + i * 14} width={i % 3 === 2 ? 42 : 64} height={5} rx={2.5} fill="#7b7f90" opacity={0.75} />
              ))}
              {/* his finger runs down the names */}
              {search > 0.5 ? <circle cx={30} cy={20 + ((t * 2.2) % 120)} r={7} fill={SKIN} /> : null}
            </g>
          ) : null}

          {/* sahanai: under the arm, then up at the mouth when he plays */}
          <g
            transform={
              happy > 0
                ? `translate(${lerp(92, 150, happy)} ${lerp(300, 168, happy)}) rotate(${lerp(-70, 32, happy)}) scale(${play})`
                : `translate(92 300) rotate(-70)`
            }
          >
            <path d="M 0 -4 L 120 -10 L 120 10 L 0 4 Z" fill="#6b3d1e" />
            <path d="M 118 -12 C 140 -16 156 -30 164 -40 L 164 40 C 156 30 140 16 118 12 Z" fill={BRASS} />
            <path d="M 160 -38 L 166 -40 L 166 40 L 160 38 Z" fill={BRASS_SH} />
            {[30, 54, 78, 98].map((x) => (
              <circle key={x} cx={x} cy={0} r={3} fill="#2a160a" />
            ))}
          </g>
        </g>

        {/* question marks over his head */}
        {ask > 0
          ? [0, 1].map((k) => (
              <text
                key={k}
                x={k === 0 ? 206 : 236}
                y={k === 0 ? 40 : 6}
                fontFamily="Noto Sans Devanagari, sans-serif"
                fontWeight={700}
                fontSize={k === 0 ? 64 : 48}
                fill={k === 0 ? colors.redHi : "#fff"}
                opacity={Math.min(1, ask * 1.4 - k * 0.3)}
                transform={`rotate(${k === 0 ? 10 : -8} 220 30)`}
              >
                ?
              </text>
            ))
          : null}
        {/* music notes when he plays */}
        {happy > 0.4
          ? [0, 1, 2].map((k) => {
              const p = ((t / 30 + k / 3) % 1) * happy;
              return (
                <g key={k} transform={`translate(${310 + p * 60 + k * 8} ${150 - p * 120})`} opacity={1 - p} fill={colors.marigold}>
                  <ellipse cx={0} cy={0} rx={10} ry={7} transform="rotate(-20)" />
                  <rect x={7} y={-34} width={4} height={34} />
                  <path d="M 11 -34 q 14 6 12 20 q -4 -8 -12 -10 Z" />
                </g>
              );
            })
          : null}
      </g>
    </svg>
  );
};
