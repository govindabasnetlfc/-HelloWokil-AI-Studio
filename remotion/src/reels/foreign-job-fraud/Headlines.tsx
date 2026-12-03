import { interpolate } from "remotion";
import { colors, fonts, glass } from "../../brand";
import type { TimedWord } from "../narration-timing";
import { KineticLine, ShotView, type MarkDraw } from "./parts";
import { clamp, pop, ramp, rampIO, shots, type Moments, type Shot } from "./layout";

// Opening: three real Nepali news headlines (सिएन नेपाल, नागरिक, अनलाइनखबर), one hard cut per
// headline. The voice reads each one: a gold line runs under each word as it is spoken and the
// key phrase gets a yellow marker. Then the cards fan out behind the "many people" line with
// the department's caseload from the same Onlinekhabar report.
type Part = { shot: Shot };
type Card = {
  parts: Part[];
  head: Shot; // the part that holds the headline words
  spoken: (m: Moments) => TimedWord[];
  map: number[][]; // card word indexes (marks w0..) under each spoken word
  key: string; // highlighted phrase (mark name)
  keyFrom: (m: Moments) => number;
  keyTo: (m: Moments) => number;
  ul: number; // underline position inside a word box (fraction of its height)
  look?: "fill" | "box"; // marker look (box on a dark header)
};

const CARDS: Card[] = [
  {
    parts: [{ shot: shots["np-a-mast"] }, { shot: shots["np-a-head"] }],
    head: shots["np-a-head"],
    spoken: (m) => m.t1,
    map: [[0], [1], [2], [3], [4], [5]],
    key: "चार पक्राउ",
    keyFrom: (m) => m.t1[4].start,
    keyTo: (m) => m.t1[5].end,
    ul: 0.84,
  },
  {
    parts: [{ shot: shots["np-b-mast"] }, { shot: shots["np-b-head"] }],
    head: shots["np-b-head"],
    spoken: (m) => m.t2,
    map: [[7], [8], [9], [10], [11]],
    key: "४७ आरोपित विभागको सम्पर्कमा",
    keyFrom: (m) => m.t2[1].start,
    keyTo: (m) => m.t2[4].end,
    ul: 0.9,
    look: "box",
  },
  {
    parts: [{ shot: shots["np-c-mast"] }, { shot: shots["np-c-head"] }, { shot: shots["np-c-date"] }],
    head: shots["np-c-head"],
    spoken: (m) => m.t3,
    map: [[2], [3], [4], [5], [6], [7, 8]],
    key: "किन चाहियो विशेष कार्यदल ?",
    keyFrom: (m) => m.t3[2].start,
    keyTo: (m) => m.t3[5].end,
    ul: 0.78,
  },
];

export const CARD_W = 960;
const S = CARD_W / 390;
export const cardHeight = (c: Card) => c.parts.reduce((a, p) => a + p.shot.h * S, 0);

// One headline card (real page parts stacked), with the reading line and the key marker.
const NewsCard: React.FC<{ i: number; f: number; m: Moments; done?: boolean }> = ({ i, f, m, done }) => {
  const c = CARDS[i];
  const words = c.spoken(m);
  let y = 0;
  return (
    <div style={{ position: "relative", width: CARD_W, height: cardHeight(c), borderRadius: 26, overflow: "hidden", backgroundColor: "#fff" }}>
      {c.parts.map((p, k) => {
        const ph = p.shot.h * S;
        const isHead = p.shot === c.head;
        const marks: MarkDraw[] = isHead
          ? [{ rects: p.shot.marks[c.key], p: done ? 1 : ramp(f, c.keyFrom(m), c.keyTo(m)), inset: c.look === "box" ? 0.04 : 0.16, look: c.look }]
          : [];
        const el = (
          <div key={k} style={{ position: "absolute", left: 0, top: y, width: CARD_W, height: ph }}>
            <ShotView shot={p.shot} cam={{ y: 0, zoom: 1 }} w={CARD_W} h={ph} marks={marks} />
            {isHead
              ? c.map.flatMap((idxs, wi) =>
                  idxs.flatMap((ci) =>
                    p.shot.marks[`w${ci}`].map((r, ri) => {
                      const g = done ? 1 : ramp(f, words[wi].start - 1, words[wi].start + 5);
                      if (g <= 0) return null;
                      return (
                        <div
                          key={`${wi}-${ci}-${ri}`}
                          style={{
                            position: "absolute",
                            left: r.x * S,
                            top: (r.y + r.h * c.ul) * S,
                            width: r.w * S * g,
                            height: 3.2 * S,
                            borderRadius: 4,
                            backgroundColor: "#b8862f",
                          }}
                        />
                      );
                    }),
                  ),
                )
              : null}
          </div>
        );
        y += ph;
        return el;
      })}
    </div>
  );
};

const NOTE = "समाचार शीर्षक · पक्राउ वा आरोप भनेको दोष ठहर होइन";

export const Headlines: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  if (f >= m.manyAt) return null;
  const starts = [0, m.cut2, m.cut3];
  const i = f >= m.cut3 ? 2 : f >= m.cut2 ? 1 : 0;
  const lf = f - starts[i];
  const len = (i < 2 ? starts[i + 1] : m.manyAt) - starts[i];
  const h = cardHeight(CARDS[i]);
  const top = 905 - h / 2;
  // a fast swipe in (fast-forward feel), a punch, then a slow push
  const swipe = rampIO(f, starts[i], starts[i] + 6);
  const scale = interpolate(lf, [0, 5, len], [1.08, 1, 1.04], clamp);
  const flash = interpolate(lf, [0, 3], [0.55, 0], clamp);
  const hud = ramp(f, 0, 5);
  return (
    <>
      <div style={{ position: "absolute", top: 196, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, opacity: hud }}>
        {[0, 1, 2].map((k) => (
          <div
            key={k}
            style={{
              width: k === i ? 120 : 46,
              height: 14,
              borderRadius: 7,
              backgroundColor: k === i ? colors.seal : k < i ? colors.brass : "rgba(255,255,255,.25)",
            }}
          />
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          top: 232,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: fonts.sans,
          fontWeight: 700,
          fontSize: 44,
          color: colors.onInk2,
          opacity: hud,
        }}
      >
        आजका समाचार
      </div>
      <div
        style={{
          position: "absolute",
          left: (1080 - CARD_W) / 2,
          top,
          boxShadow: "0 40px 90px -30px rgba(0,0,0,.8)",
          borderRadius: 26,
          scale: String(scale),
          translate: `0px ${(1 - swipe) * 320}px`,
          filter: swipe < 1 ? `blur(${(1 - swipe) * 10}px)` : undefined,
        }}
      >
        <NewsCard i={i} f={f} m={m} />
      </div>
      <div style={{ position: "absolute", inset: 0, backgroundColor: "#fff", opacity: i === 0 ? 0 : flash }} />
      <div style={{ position: "absolute", top: 1500, left: 80, right: 80, textAlign: "center", fontFamily: fonts.sans, fontWeight: 600, fontSize: 30, color: colors.onInk2 }}>
        {NOTE}
      </div>
    </>
  );
};

const toNe = (s: string) => s.replace(/[0-9]/g, (d) => "०१२३४५६७८९"[Number(d)]);
const withCommas = (n: number) => {
  const s = String(Math.round(n));
  if (s.length <= 3) return s;
  const last = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${rest},${last}`;
};

// "आजकल यस्ता घटनामा धेरै नेपाली ठगिइरहेका छन्": the three reports fan out, the caseload counts up.
export const ManyScene: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  const exit = ramp(f, m.chatAt - 2, m.chatAt + 8);
  if (f < m.manyAt - 1 || exit >= 1) return null;
  const go = rampIO(f, m.manyAt - 1, m.manyAt + 12);
  const slots = [
    { x: -250, y: 0, r: -8 },
    { x: 250, y: 0, r: 8 },
    { x: 0, y: -20, r: 0 },
  ];
  const FAN_S = 0.4;
  const fanY = 720;
  const countAt = m.many[3].start; // "धेरै"
  const count = interpolate(f, [countAt, countAt + 24], [0, 35000], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const stat = pop(f, countAt - 2);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - exit, translate: `0px ${-exit * 40}px` }}>
      <KineticLine
        f={f}
        top={238}
        size={84}
        words={m.many.map((w, k) => ({ text: w.text, at: w.start, accent: k === 3 ? "gold" : k === 5 ? "red" : undefined }))}
      />
      {[0, 1, 2].map((k) => {
        const c = CARDS[k];
        const h = cardHeight(c);
        const s = slots[k];
        // card 3 (on screen) shrinks into the middle slot; cards 1 and 2 fly in from the sides
        const from = k === 2 ? { x: 0, y: 905 - fanY, r: 0, sc: 1 } : { x: k === 0 ? -900 : 900, y: 80, r: s.r * 2, sc: FAN_S };
        const t = k === 2 ? go : rampIO(f, m.manyAt + 2 + k * 3, m.manyAt + 14 + k * 3);
        const x = interpolate(t, [0, 1], [from.x, s.x]);
        const y = interpolate(t, [0, 1], [from.y, s.y]);
        const r = interpolate(t, [0, 1], [from.r, s.r]);
        const sc = interpolate(t, [0, 1], [from.sc, FAN_S]);
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: 540 - CARD_W / 2,
              top: fanY - h / 2,
              width: CARD_W,
              height: h,
              translate: `${x}px ${y}px`,
              rotate: `${r}deg`,
              scale: String(sc),
              boxShadow: "0 50px 120px -30px rgba(0,0,0,.85)",
              borderRadius: 26,
              opacity: k === 2 ? 1 : Math.min(1, t * 2),
              zIndex: k === 2 ? 2 : 1,
            }}
          >
            <NewsCard i={k} f={f} m={m} done />
          </div>
        );
      })}
      <div
        style={{
          ...glass,
          position: "absolute",
          left: 90,
          top: 960,
          width: 900,
          padding: "26px 40px 30px",
          borderRadius: 34,
          textAlign: "center",
          opacity: Math.min(1, stat * 1.5),
          scale: String(interpolate(stat, [0, 1], [0.85, 1])),
          zIndex: 3,
        }}
      >
        <div style={{ fontFamily: fonts.sans, fontWeight: 800, fontSize: 132, lineHeight: 1.1, color: colors.brass }}>{toNe(withCommas(count))}+</div>
        <div style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 42, lineHeight: 1.35, color: colors.onInk }}>
          ठगीका मुद्दा वैदेशिक रोजगार विभागमा अनुसन्धानमा
        </div>
        <div style={{ fontFamily: fonts.sans, fontWeight: 600, fontSize: 36, lineHeight: 1.4, color: colors.onInk2, marginTop: 6 }}>
          हरेक वर्ष करिब ५,००० नयाँ उजुरी
        </div>
        <div style={{ fontFamily: fonts.sans, fontWeight: 500, fontSize: 26, color: colors.onInk3, marginTop: 10 }}>स्रोत: अनलाइनखबर, २०८३ मंसिर ११</div>
      </div>
    </div>
  );
};
