import React from "react";
import { Img, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { wordAt } from "./Agri";
import { Crop, L, Mark, Note, url } from "./kit";
import { Kinetic, Phone, Stage } from "./Props";
import { scenes } from "./timing";

// 07 the law, in the real HelloWokil app: कानून → typing the Act → the Act → ४क → दफा ४क → उपदफा (२), then the subsection lifts out.
// Every screen is a real capture (public/footage/startup/app); boxes come from app/capture.json (css px).
const SW = 580, K = SW / 390, B = SW * 0.032, PX = (1080 - SW - B * 2) / 2, PY = 246;
const CARD: [number, number, number, number] = [66, 1036, 996, 404]; // उपदफा (२) in 10-section.jpg px
const CW = 980, CK = CW / CARD[2], CX = 50, CY = 372;

const Tap: React.FC<{ at: number; x: number; y: number; f: number }> = ({ at: a, x, y, f }) => {
  if (f < a - 6 || f > a + 12) return null;
  const c = ramp(f, a - 6, a), r = ramp(f, a, a + 11);
  return (
    <div style={{ position: "absolute", left: x * K, top: y * K }}>
      <div style={{ position: "absolute", left: -34, top: -34, width: 68, height: 68, borderRadius: 40, background: "rgba(49,133,255,.42)", border: "4px solid #fff", boxShadow: "0 6px 20px rgba(0,0,0,.35)", opacity: c * (1 - ramp(f, a + 6, a + 12)), transform: `translate(${(1 - c) * 60}px, ${(1 - c) * 90}px) scale(${f >= a && f < a + 4 ? 0.82 : 1})` }} />
      {f >= a && <div style={{ position: "absolute", left: -90, top: -90, width: 180, height: 180, borderRadius: 100, border: "6px solid #3185FF", opacity: 1 - r, transform: `scale(${0.3 + 0.8 * r})` }} />}
    </div>
  );
};

export const Law: React.FC = () => {
  const f = useCurrentFrame();
  const s = scenes(), a = s.law;
  const aud = wordAt("औद्योगिक", a), ain = wordAt("ऐन", a), sah = wordAt("२०७६", a), dafa = wordAt("दफा", a), ka = wordAt("४क", a), stu = wordAt("Startup", ka), say = wordAt("सहयोग", ka);
  const tin = wordAt("तीनै", say), tah = wordAt("तहका", say), sar = wordAt("सरकारले", say), bus = wordAt("Business", say), inc = wordAt("Incubation", say), cen = wordAt("Centre", say), san = wordAt("सञ्चालन", say), gar = wordAt("गर्न", san), sak = wordAt("सक्ने", say);
  // which real screen is up
  const t0 = aud - 5, step = (ain + 5 - (aud + 2)) / 7;
  const type = Array.from({ length: 8 }).map((_, i) => [Math.round(aud + 2 + step * i), `02-type-${i + 1}`] as [number, string]);
  const hit = sah + 8, act = hit + 4, foc = dafa - 4, y1 = ka - 4, sug = ka + 3, tap4 = ka + 11, open = tap4 + 4;
  const seq: [number, string][] = [[0, "00-laws"], ...type, [ain + 7, "03-suggest"], [act, "04-act"], [foc + 2, "05-open-search"], [y1, "06-sec-1"], [ka, "06-sec-2"], [sug, "07-sec-suggest"], [open, "08-enter"]];
  let cur = seq[0], prev = seq[0];
  for (const q of seq) if (f >= q[0]) { prev = cur; cur = q; }
  const mix = ["04-act", "08-enter"].includes(cur[1]) ? ramp(f, cur[0], cur[0] + 4) : 1;
  const sc = ramp(f, open + 4, stu + 9, ease.inOut), inSec = f >= open + 4;
  const lf = say - 1, lift = ramp(f, lf, lf + 13, ease.inOut);
  const pin = ramp(f, a - 7, a + 9, ease.snap);
  const x0 = PX + B + (CARD[0] / 3) * K, y0 = PY + B + (CARD[1] / 3) * K, s0 = ((CARD[2] / 3) * K) / CW;
  const img = (n: string, o = 1) => <Img key={n} src={url(`startup/app/${n}.jpg`)} style={{ position: "absolute", left: 0, top: 0, width: "100%", opacity: o }} />;
  const mk = (from: number, r: [number, number, number, number], dur: number, color?: string) => <Mark at={from} dur={dur} k={CK} x={r[0] * 3} y={r[1] * 3} w={r[2] * 3} h={r[3] * 3} color={color} crop={CARD} />;
  const chip = (t: string, from: number) => {
    const p = ramp(f, from, from + 7, ease.snap);
    return <div key={t} style={{ width: 300, textAlign: "center", padding: "10px 0 14px", borderRadius: 26, background: "#fff", color: L.ink, fontFamily: F.dev, fontWeight: 800, fontSize: 66, lineHeight: 1.2, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 44}px) scale(${0.8 + 0.2 * p})`, boxShadow: "0 22px 50px -18px rgba(0,0,0,.75), inset 0 -7px 0 #3185FF" }}>{t}</div>;
  };
  return (
    <Stage tone="blue" cy={44} grid>
      {/* title */}
      <div style={{ position: "absolute", left: 48, top: 98, opacity: ramp(f, aud - 2, aud + 7), transform: `translateX(${(1 - ramp(f, aud - 2, aud + 9)) * -60}px)` }}>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 56, lineHeight: 1.2, color: "#fff", whiteSpace: "nowrap" }}>औद्योगिक व्यवसाय ऐन, २०७६</div>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 56, lineHeight: 1.2, color: L.yellow, whiteSpace: "nowrap", opacity: ramp(f, dafa, dafa + 7) }}>दफा ४क(२)</div>
      </div>
      <Note at={a + 6} style={{ left: 336, top: 176, fontSize: 28, opacity: ramp(f, dafa + 2, dafa + 10) }}>HelloWokil app मा असली खोज</Note>
      {/* the whole phone */}
      <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, pin * 1.5) * (1 - 0.68 * lift) * (1 - ramp(f, sar, bus + 4)), filter: lift ? `blur(${7 * lift}px)` : undefined, transform: `translateY(${(1 - pin) * 700}px) scale(${1 - 0.05 * lift})`, transformOrigin: "540px 900px" }}>
        <Phone w={SW} style={{ left: PX, top: PY }}>
          {!inSec && mix < 1 && img(prev[1])}
          {!inSec && img(cur[1], mix)}
          {inSec && img("10-section")}
          {inSec && (
            <div style={{ position: "absolute", left: 0, top: 220 * K, width: SW, height: 500 * K, overflow: "hidden" }}>
              <Img src={url("startup/app/section-4ka.jpg")} style={{ position: "absolute", left: 0, top: -(597 * sc) * K, width: SW }} />
            </div>
          )}
          <Tap at={t0} x={200} y={249} f={f} />
          <Tap at={hit} x={150} y={355} f={f} />
          <Tap at={foc} x={120} y={134} f={f} />
          <Tap at={tap4} x={190} y={237} f={f} />
        </Phone>
      </div>
      {/* उपदफा (२) lifts out of the screen: the same pixels, larger */}
      {f >= lf && (
        <div style={{ position: "absolute", left: x0 + (CX - x0) * lift, top: y0 + (CY - y0) * lift, width: CW, transformOrigin: "0 0", transform: `scale(${s0 + (1 - s0) * lift})`, borderRadius: 30, overflow: "hidden", background: "#fff", boxShadow: `0 60px 120px -30px rgba(0,0,0,${0.9 * lift}), 0 0 0 ${4 * lift}px rgba(255,212,71,.9)` }}>
          <Crop src="startup/app/10-section.jpg" srcW={1170} crop={CARD} w={CW}>
            {mk(say + 1, [215, 356, 53, 22], 6)}
            {mk(say + 7, [66, 388, 127, 22], 10)}
            {mk(tin, [195, 388, 89, 22], 6, "rgba(49,133,255,.34)")}
            {mk(tin + 6, [66, 420, 170, 22], 12, "rgba(49,133,255,.34)")}
            {mk(bus, [250, 420, 33, 22], 5)}
            {mk(bus + 6, [66, 452, 85, 22], cen - bus)}
            {mk(san, [169, 452, 128, 22], sak + 6 - san, "rgba(47,224,160,.55)")}
          </Crop>
        </div>
      )}
      <div style={{ position: "absolute", left: 50, right: 50, top: 832, display: "flex", justifyContent: "space-between" }}>{[["सङ्घ", tin], ["प्रदेश", tah], ["स्थानीय", tah + 6]].map(([t, x]) => chip(t as string, x as number))}</div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 976, textAlign: "center", fontFamily: F.dev, fontWeight: 700, fontSize: 46, color: L.text, opacity: ramp(f, sar, sar + 8) }}>तीनै तहका सरकारले</div>
      <Kinetic size={128} style={{ top: 1066 }} words={[{ t: "BUSINESS", at: bus }]} />
      <Kinetic size={128} style={{ top: 1202 }} words={[{ t: "INCUBATION", at: inc, c: L.yellow }]} />
      <Kinetic size={128} style={{ top: 1338 }} words={[{ t: "CENTRE", at: cen }]} />
      {f >= san && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1482, display: "flex", justifyContent: "center", opacity: ramp(f, san, san + 5), transform: `scale(${interpolate(f, [san, san + 8], [1.18, 1], { ...clamp, easing: ease.out })})` }}>
          <div style={{ padding: "2px 40px 8px", borderRadius: 44, background: L.green, color: "#04261a", fontFamily: F.dev, fontWeight: 800, fontSize: 56, lineHeight: 1.3 }}>सञ्चालन <span style={{ opacity: ramp(f, gar, gar + 4) }}>गर्न</span> <span style={{ opacity: ramp(f, sak, sak + 4) }}>सक्ने</span></div>
        </div>
      )}
    </Stage>
  );
};
