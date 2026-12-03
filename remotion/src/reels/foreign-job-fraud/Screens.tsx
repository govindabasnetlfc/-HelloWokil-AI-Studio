import { interpolate } from "remotion";
import { BASE, SCREEN, clamp, pop, ramp, rampIO, shots, type Moments } from "./layout";
import { ShotView, lerpCam, type Cam } from "./parts";

// What the device shows: the DoFE complaint portal, then the real HelloWokil Niti AI search,
// the cited Section 43 link and the Act text. Every image is a capture; highlights sit on
// measured word boxes (shots.json).
const tapT = (f: number, at: number) => interpolate(f, [at, at + 12], [0, 1], clamp);

export const DofeScreen: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  const shot = shots.dofe;
  const camA: Cam = { y: 30, zoom: 0.86 };
  const camB: Cam = { y: 200, zoom: 1 };
  const camC: Cam = { y: 690, zoom: 1 };
  let cam = lerpCam(camA, camB, rampIO(f, m.deptAt - 8, m.deptAt + 8));
  cam = lerpCam(cam, camC, rampIO(f, m.onlineAt + 2, m.onlineAt + 18));
  const signup = shot.marks.signup[0];
  const target = { x: signup.x + signup.w / 2, y: signup.y + signup.h / 2 };
  const move = rampIO(f, m.onlineAt + 16, m.registerAt - 2);
  const cursor = {
    x: interpolate(move, [0, 1], [target.x + 90, target.x]),
    y: interpolate(move, [0, 1], [target.y - 150, target.y]),
    o: ramp(f, m.onlineAt + 14, m.onlineAt + 20),
  };
  return (
    <ShotView
      shot={shot}
      cam={cam}
      marks={[
        { rects: shot.marks["वैदेशिक रोजगार विभाग"], p: ramp(f, m.deptAt, m.deptEnd) },
        { rects: shot.marks["उजुरी तथा मुद्दा व्यवस्थापन प्रणाली"], p: ramp(f, m.ujuriAt, m.ujuriAt + 10) },
        { rects: shot.marks.signup, p: ramp(f, m.registerAt, m.registerAt + 6) },
      ]}
      cursor={f >= m.onlineAt + 14 ? cursor : null}
      tap={{ ...target, t: tapT(f, m.registerAt) }}
    />
  );
};

// Typing frames from the real capture (app-type-00..12) under the real app bar.
// The first 8 CSS px of each typing frame (under the bar) are left out: they hold the edge
// of the greeting line, which names the account holder.
const TYPE_TOP = 8;
const BAR_H = shots["app-bar"].h * BASE;

const Compose: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  const step = Math.round(interpolate(f, [m.typeStart, m.typeEnd], [0, 12], clamp));
  const shot = shots[`app-type-${String(step).padStart(2, "0")}`];
  const send = shots["app-type-12"];
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: "#fff" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: SCREEN.w, height: BAR_H }}>
        <ShotView shot={shots["app-bar"]} cam={{ y: 0, zoom: 1 }} h={BAR_H} />
      </div>
      <div style={{ position: "absolute", left: 0, top: BAR_H, width: SCREEN.w, height: (send.h - TYPE_TOP) * BASE }}>
        <ShotView shot={shot} cam={{ y: TYPE_TOP, zoom: 1 }} h={(send.h - TYPE_TOP) * BASE} tap={{ x: 349.8, y: 182.9, t: tapT(f, m.sendAt) }} />
      </div>
    </div>
  );
};

type Layer = { at: number; el: React.ReactNode; slide?: boolean };

const amountSweep = (f: number, m: Moments, rects: { w: number }[]) => {
  const first = rects[0].w / rects.reduce((a, r) => a + r.w, 0);
  const a = m.amount;
  return interpolate(f, [Math.max(m.lawBodyAt + 1, a[0].start), a[3].end, a[5].start, a[7].end], [0, first, first, 1], clamp);
};

export const AppScreen: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  const link = shots["app-answer-link"];
  const law = shots["law-43"];
  const lawTopCam = lerpCam({ y: 0, zoom: 0.95 }, { y: 190, zoom: 1 }, rampIO(f, m.lawTopAt + 2, m.lawBodyAt + 4));
  // Section 43 body: tight crop, the camera follows the clause being read.
  const tight = (y: number): Cam => ({ x: 34, y, zoom: 1.15 });
  let lawCam = lerpCam(tight(292), tight(338), rampIO(f, m.prisonAt - 4, m.prisonAt + 10));
  lawCam = lerpCam(lawCam, tight(368), rampIO(f, m.halfAt - 4, m.halfAt + 10));
  const dimAfter = (at: number) => ramp(f, at, at + 8);
  const layers: Layer[] = [
    { at: -Infinity, el: <Compose f={f} m={m} /> },
    { at: m.sendAt + 4, el: <ShotView shot={shots["app-searching"]} cam={{ y: 150, zoom: 1 }} /> },
    { at: m.foundAt, el: <ShotView shot={shots["app-found"]} cam={{ y: 150, zoom: 1 }} /> },
    {
      at: m.answerAt,
      el: (
        <ShotView
          shot={link}
          cam={lerpCam({ y: 100, zoom: 1 }, { y: 130, zoom: 1.04 }, rampIO(f, m.answerAt, m.tapAt))}
          marks={[{ rects: link.marks.link, p: ramp(f, m.linkAt, m.linkEnd) }]}
          tap={{ x: 129.6, y: 273.5, t: tapT(f, m.tapAt) }}
        />
      ),
    },
    { at: m.lawTopAt, slide: true, el: <ShotView shot={shots["law-top"]} cam={lawTopCam} /> },
    {
      at: m.lawBodyAt,
      el: (
        <ShotView
          shot={law}
          cam={lawCam}
          marks={[
            { rects: law.marks.promise, p: ramp(f, m.lawBodyAt, m.lawBodyAt + 5), dim: 1 },
            // "लिएको रकम र सोको" while "लिएको रकम मात्र होइन" is said, then "पचास प्रतिशतले … हर्जाना"
            { rects: law.marks.amount, p: amountSweep(f, m, law.marks.amount), dim: dimAfter(m.prisonAt) },
            { rects: law.marks.prison, p: ramp(f, m.prison[1].start, m.prison[3].end), dim: dimAfter(m.halfAt) },
            { rects: law.marks.half, p: ramp(f, m.half[1].start, m.half[6].end) },
          ]}
        />
      ),
    },
  ];
  const visible = layers.filter((l, i) => f >= l.at && !(layers[i + 1] && f >= layers[i + 1].at + 6));
  return (
    <>
      {visible.map((l) => {
        const t = l.at === -Infinity ? 1 : l.slide ? rampIO(f, l.at, l.at + 8) : ramp(f, l.at, l.at + 5);
        const p = l.slide || l.at === -Infinity ? 1 : pop(f, l.at);
        return (
          <div
            key={String(l.at)}
            style={{
              position: "absolute",
              inset: 0,
              opacity: l.slide ? 1 : t,
              translate: l.slide ? `${(1 - t) * SCREEN.w}px 0px` : `0px ${(1 - Math.min(1, p)) * 24}px`,
            }}
          >
            {l.el}
          </div>
        );
      })}
    </>
  );
};
