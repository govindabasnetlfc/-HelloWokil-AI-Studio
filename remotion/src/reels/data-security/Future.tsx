import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import nepal from "../women-safety/nepal-outline.json";
import { C, Chip, Chip3, Db, F, Foot, Link, Node, SectionTag, Stage, ease, ramp } from "./kit";
import { S } from "./timing";

// 08 Coming next: Nepal's outline draws, the camera moves to Kathmandu, and two upcoming pieces connect with dotted
// lines (planned, not running yet): data infrastructure in Kathmandu and HelloWokil's own local AI model.
const N = nepal as unknown as { w: number; h: number; path: string; claim: string; points: { kathmandu: [number, number] } };
export const Future: React.FC = () => {
  const f = useCurrentFrame();
  const a = S.future + 4, ktm = S.ktm, local = S.local, more = S.more;
  const draw = ramp(f, a, a + 50, ease.inOut);
  const zoom = ramp(f, ktm - 20, ktm + 14, ease.inOut);
  const MW = 900, k = MW / N.w, ox = 110, oy = 330;
  const [kx, ky] = [ox + N.points.kathmandu[0] * k, oy + N.points.kathmandu[1] * k];
  const s = 1 + 0.12 * zoom, tx = -kx * 0.12 * zoom + (560 - kx) * 0.1 * zoom, ty = -ky * 0.12 * zoom + (560 - ky) * 0.1 * zoom;
  const P: [number, number] = [kx * s + tx, ky * s + ty]; // Kathmandu on screen after the move
  return (
    <Stage tint="#f1f4f9">
      <SectionTag n="Coming Next" en="विकासको क्रममा" ne="अझै सञ्चालनमा आइसकेको छैन" a={S.future + 4} />
      <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: "0 0" }}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <g transform={`translate(${ox} ${oy}) scale(${k})`}>
            <path d={N.path} fill={`${C.navy}${draw >= 1 ? "12" : "00"}`} stroke={C.navy} strokeWidth={2.2 / k} strokeDasharray={4000} strokeDashoffset={4000 * (1 - draw)} strokeLinejoin="round" />
            <path d={N.claim} fill="none" stroke={C.navy} strokeWidth={2.2 / k} opacity={draw} />
          </g>
          {f >= ktm - 6 && [0, 1, 2].map((i) => { const t = ((f - ktm) / 50 + i / 3) % 1; return <circle key={i} cx={kx} cy={ky} r={10 + 60 * t} fill="none" stroke={C.brass} strokeWidth={3} opacity={(1 - t) * ramp(f, ktm - 6, ktm + 6)} />; })}
          <circle cx={kx} cy={ky} r={11 * ramp(f, ktm - 6, ktm + 6, ease.back)} fill={C.brass} stroke="#fff" strokeWidth={3} />
        </svg>
        <div style={{ position: "absolute", left: kx - 90, top: ky + 20, width: 180, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 26, color: C.ink, opacity: ramp(f, ktm, ktm + 10) }}>काठमाडौं</div>
      </AbsoluteFill>
      {/* the planned pieces, joined with dotted lines */}
      <Link a={P} b={[1380, 360]} at={ktm + 8} color={C.brass} dashed dots={0} />
      <Link a={P} b={[1380, 700]} at={local} color={C.brass} dashed dots={0} />
      <Node x={1460} y={360} a={ktm + 8} r={74} future icon={<Db s={58} c={C.brass} />} label="Kathmandu Data Infrastructure" sub="डेटा काठमाडौंमै" />
      <Node x={1460} y={700} a={local} r={74} future icon={<Chip3 s={58} c={C.brass} />} label="Local AI Model" sub="आफ्नै AI मोडल" />
      <Chip a={ktm + 14} tone="brass" size={22} style={{ left: 1560, top: 300 }}>विकासको क्रममा</Chip>
      <Chip a={local + 6} tone="brass" size={22} style={{ left: 1560, top: 640 }}>विकासको क्रममा</Chip>
      {/* "other layers too" */}
      {["HTTPS", "स्वतः साइन आउट", "फर्मबीच छुट्टै डेटा", "असामान्य गतिविधि निगरानी"].map((t, i) => <Chip key={t} a={more + 6 + i * 8} tone="green" size={22} style={{ left: 110 + [0, 150, 410, 720][i], top: 220 }}>{t}</Chip>)}
      <Foot a={more} style={{ left: 110, top: 925 }}>हरियो: अहिले लागू (hellowokil.com/security र privacy) · सुनौलो थोप्ले रेखा: भविष्यको योजना</Foot>
    </Stage>
  );
};
