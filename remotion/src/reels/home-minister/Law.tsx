import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { PHONE_H, PHONE_W, PhoneBody } from "../safe-nepal/AppPhone";
import { clamp, ease, ramp } from "../traffic-jam/theme";
import { Bg, Chip, Marker, Pop, Src } from "./kit";
import { at } from "./timing";

// S06 the law in the real HelloWokil app (app.hellowokil.com, demo account, recorded 13 Dec 2026 by
// scripts/safe-nepal/capture-app-lawsearch.cjs): "संविधान १७" → धारा १७ स्वतन्त्रताको हक, then
// "अपराध २००" → मुलुकी अपराध संहिता २०७४, दफा २००. Every frame of the phone is a recorded screenshot;
// the marker sits on the measured words (both texts checked against the Law Commission PDFs).
export const lawCues = () => ({
  samvidhan: at("संविधानको धारा"),
  dhara: at("धारा १७"),
  n17: at("१७ ले"),
  swatantrata: at("स्वतन्त्रताको हक"),
  hak: at("हक दिएको"),
  apradh: at("अपराध संहिताको"),
  dafa: at("दफा २००"),
  n200: at("२०० ले"),
  badniyat: at("बदनियतपूर्वक"),
  thunama: at("थुनामा राख्न"),
  lagaun: at("राख्न लगाउन"),
  nishedh: at("निषेध"),
  end: at("काम गरेन"),
});

const cap = (d: string, f: string) => `reels/home-minister/app/${d}/${f}`;
const pad = (n: number) => String(n).padStart(3, "0");

// 17(1): three line boxes; 200(1): words measured from the screenshot (CSS px)
const L17 = [
  { x: 66.7, y: 280.6, w: 187.7, h: 22 },
  { x: 66.7, y: 312.9, w: 242.8, h: 22 },
  { x: 66.7, y: 345.2, w: 56.1, h: 22 },
];
const L200 = [
  { x: 66.7, y: 281.0, w: 222.6, h: 22 },
  { x: 66.7, y: 313.3, w: 243.6, h: 22 },
  { x: 66.7, y: 345.5, w: 208.7, h: 22 },
];
const BADNIYAT = [{ x: 107.3, y: 313.3, w: 84.3, h: 22 }];
const THUNAMA = [{ x: 67.7, y: 345.5, w: 74.0, h: 22 }];
const LAGAUN = [{ x: 164.0, y: 345.5, w: 79.6, h: 22 }];
const SEARCH = { x: 68, y: 222, w: 290, h: 54 };
const HIT = { x: 27, y: 326, w: 336, h: 59 };

// Recorded screenshots on a local schedule: [[frame, file], ...]
const Shots: React.FC<{ d: string; seq: [number, string][] }> = ({ d, seq }) => {
  const f = useCurrentFrame();
  let cur = seq[0][1];
  for (const [a, file] of seq) if (f >= a) cur = file;
  return <Img src={staticFile(cap(d, cur))} style={{ position: "absolute", left: 0, top: 0, width: PHONE_W, height: PHONE_H }} />;
};

const Tap: React.FC<{ at: number; box: { x: number; y: number; w: number; h: number } }> = ({ at: a, box }) => {
  const f = useCurrentFrame();
  if (f < a || f > a + 16) return null;
  const p = ramp(f, a, a + 16, ease.out);
  return (
    <div
      style={{
        position: "absolute",
        left: box.x + box.w * 0.5 - 28,
        top: box.y + box.h * 0.5 - 28,
        width: 56,
        height: 56,
        borderRadius: 28,
        background: `rgba(227,20,31,${0.35 * (1 - p)})`,
        border: `3px solid rgba(227,20,31,${1 - p})`,
        transform: `scale(${0.6 + p * 0.9})`,
      }}
    />
  );
};

// A schedule for one search: laws, focus, typed graphemes, suggestion, Enter frames, arrival, stop.
const schedule = (start: number, typed: number, enterN: number, typeEvery = 3) => {
  const seq: [number, string][] = [];
  let t = start;
  let n = 1;
  seq.push([t, `${pad(n++)}-laws.png`]);
  t += 5;
  seq.push([t, `${pad(n++)}-focus.png`]);
  const typeAt = t + 4;
  t = typeAt;
  for (let i = 0; i < typed; i++) {
    seq.push([t, `${pad(n++)}-type.png`]);
    t += typeEvery;
  }
  const suggestAt = t;
  seq.push([t, `${pad(n++)}-suggest.png`]);
  t += 9;
  const enterAt = t;
  for (let i = 0; i < enterN; i++) {
    seq.push([t, `${pad(n++)}-enter.png`]);
    t += 1;
  }
  seq.push([t, `${pad(n++)}-arrive.png`]);
  t += 3;
  seq.push([t, `${pad(n++)}-stop1.png`]);
  return { seq, focusAt: start + 5, typeAt, suggestAt, enterAt, stopAt: t };
};

export const Law: React.FC = () => {
  const f = useCurrentFrame();
  const c = lawCues();
  const s17 = schedule(c.samvidhan - 10, 7, 8);
  const s200 = schedule(c.apradh - 4, 8, 8, 2.5);
  const second = f >= c.apradh - 4;
  const k = 1.5;
  const shrink = ramp(f, c.nishedh - 6, c.nishedh + 10, ease.inOut);
  const phoneIn = ramp(f, c.samvidhan - 14, c.samvidhan + 2, ease.out);

  return (
    <AbsoluteFill>
      <Bg tone="navy" y={40} />
      {/* heading for the current law */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center" }}>
        {!second ? (
          <Pop at={c.dhara}>
            <Chip tone="white" size={40}>
              नेपालको संविधान · धारा १७(१)
            </Chip>
          </Pop>
        ) : (
          <Pop at={c.dafa}>
            <Chip tone="white" size={40}>
              मुलुकी अपराध संहिता, २०७४ · दफा २००(१)
            </Chip>
          </Pop>
        )}
      </div>
      {/* the phone */}
      <div
        style={{
          position: "absolute",
          left: (1080 - PHONE_W * k) / 2,
          top: 270,
          transform: `translateY(${(1 - phoneIn) * 220 - shrink * 30}px) scale(${1 - shrink * 0.2})`,
          transformOrigin: "50% 0",
          opacity: phoneIn,
        }}
      >
        <PhoneBody k={k}>
          {!second ? (
            <>
              <Shots d="dhara-17" seq={s17.seq} />
              <Tap at={s17.focusAt} box={SEARCH} />
              <Tap at={s17.enterAt - 3} box={HIT} />
              {f >= s17.stopAt ? <Marker boxes={L17} at={c.swatantrata - 6} per={9} /> : null}
            </>
          ) : (
            <>
              <Shots d="dafa-200" seq={s200.seq} />
              <Tap at={s200.focusAt} box={SEARCH} />
              <Tap at={s200.enterAt - 3} box={HIT} />
              {f >= s200.stopAt ? (
                <>
                  <Marker boxes={L200} at={s200.stopAt + 4} per={7} color="#fff3b8" />
                  <Marker boxes={BADNIYAT} at={c.badniyat} per={10} />
                  <Marker boxes={THUNAMA} at={c.thunama} per={10} />
                  <Marker boxes={LAGAUN} at={c.lagaun} per={10} />
                </>
              ) : null}
            </>
          )}
        </PhoneBody>
      </div>
      {/* the two questions */}
      {shrink > 0 ? (
        <div style={{ position: "absolute", left: 40, right: 40, top: 1290, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, opacity: shrink }}>
          <Pop at={c.nishedh}>
            <Chip tone="white" size={46}>कानुनी अधिकार थियो?</Chip>
          </Pop>
          <Pop at={c.nishedh + 8}>
            <Chip tone="red" size={46}>पदको दुरुपयोगको प्रश्न?</Chip>
          </Pop>
          <Src style={{ fontSize: 24, opacity: interpolate(f, [c.nishedh + 14, c.nishedh + 22], [0, 1], clamp) }}>प्रश्न मात्र; दोष ठहर्ने काम अदालतको</Src>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
