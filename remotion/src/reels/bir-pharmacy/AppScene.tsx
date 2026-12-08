import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { fonts } from "../../brand";
import captureJson from "../../../public/reels/bir-pharmacy/app/capture.json";
import { PAPER_H, PAPER_W, Paper, fullPaper } from "./Paper";
import { clamp, colors, lerp, pop, ramp, rampIO, rampOut, type Moments } from "./layout";

// 3. The real HelloWokil app (demo account, captured with Playwright 2026-12-08): कानून ->
//    "नेपालको संविधान" -> यस संविधानभित्र "३५" -> धारा ३५. The app first, then a zoom so the
//    real words "आधारभूत स्वास्थ्य सेवा निःशुल्क" are readable and marked where they are.
//    Then the same prescription below it, with only a question: no marks on its lines.
type Rect = { x: number; y: number; w: number; h: number };
type Step = { file: string; hit?: Rect; phrase?: Rect[] };
const steps = (captureJson as { steps: Step[] }).steps;
const step = (name: string) => steps.find((s) => s.file.startsWith(name))!;

const K = 1.6; // CSS px -> screen px
const PHONE = { x: (1080 - 390 * K) / 2, y: 190, w: 390 * K, h: 844 * K };
const FOCUS = { x: 197, y: 435 }; // CSS px: centre of the धारा ३५ card (heading + उपधारा १)
const CARD_Y = [312, 552]; // CSS px: the card kept for the comparison

const frameOf = (f: number, m: Moments) => {
  const seq: [number, string][] = [
    [m.appIn, "01-laws"],
    ...[1, 2, 3, 4, 5, 6].map((i) => [m.appIn + 4 + i * 3, `02-type-${i}`] as [number, string]),
    [m.suggestAt, "03-suggest"],
    [m.lawTop, "04-law-top"],
    [m.art1, "05-art-1"],
    [m.art2, "05-art-2"],
    [m.artSuggest, "06-art-suggest"],
    [m.enterAt + 2, "07-arrive"],
    [m.articleAt, "08-article"],
  ];
  let cur = seq[0][1];
  let at = seq[0][0];
  for (const [fr, name] of seq) if (f >= fr) [cur, at] = [name, fr];
  return { cur, at };
};

const Tap: React.FC<{ f: number; at: number; r?: Rect }> = ({ f, at, r }) => {
  if (!r || f < at || f > at + 12) return null;
  const t = ramp(f, at, at + 12);
  return (
    <div
      style={{
        position: "absolute",
        left: (r.x + r.w * 0.3) * K - 34,
        top: (r.y + r.h / 2) * K - 34,
        width: 68,
        height: 68,
        borderRadius: "50%",
        border: `5px solid ${colors.red}`,
        backgroundColor: "rgba(200,33,58,.18)",
        scale: String(lerp(0.5, 1.5, t)),
        opacity: 1 - t,
      }}
    />
  );
};

export const AppScene: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  if (f < m.appIn - 2 || f > m.shelfAt + 2) return null;
  const { cur, at } = frameOf(f, m);
  const inA = ramp(f, m.appIn - 2, m.appIn + 8);
  const phoneOut = ramp(f, m.c09[0].start - 2, m.c09[0].start + 10);
  // zoom onto धारा ३५(१), then lift it up to make room for the prescription
  const z1 = rampIO(f, m.zoomFrom, m.zoomAt);
  const up = rampIO(f, m.compareAt, m.compareAt + 16);
  const Z = lerp(lerp(1, 1.85, z1), 1.4, up);
  const fx = PHONE.x + FOCUS.x * K;
  const fy = PHONE.y + FOCUS.y * K;
  const target = { x: lerp(fx, 540, z1), y: lerp(lerp(fy, 610, z1), 480, up) };
  const scroll = cur === "08-article" ? 1 - rampOut(f, at, at + 9) : 0;
  const a35 = step("08-article");
  const hl = (r: Rect, from: number, to: number) => {
    const p = rampOut(f, from, to);
    return p <= 0 ? null : (
      <div
        style={{
          position: "absolute",
          left: (r.x - 3) * K,
          top: (r.y - 1) * K,
          width: (r.w + 6) * K * p,
          height: (r.h + 4) * K,
          backgroundColor: colors.hl,
          mixBlendMode: "multiply",
          borderRadius: 6,
        }}
      />
    );
  };
  // the prescription under the law (c08), then centre stage for c09
  const pIn = rampOut(f, m.compareAt + 4, m.compareAt + 18);
  const center = rampIO(f, m.c09[0].start, m.c09[0].start + 14);
  const toCorner = rampIO(f, m.shelfAt - 6, m.shelfAt + 2);
  const pScale = lerp(0.46, 0.62, center);
  const pCy = lerp(1095 + (1 - pIn) * 700, 820, center);
  const ask = pop(f, m.askAt, 10);
  const price = pop(f, m.priceAt, 10);
  const priceFall = rampIO(f, m.priceOut, m.priceOut + 14);
  return (
    <AbsoluteFill style={{ opacity: inA }}>
      <AbsoluteFill style={{ background: `radial-gradient(70% 45% at 50% 40%, ${colors.ink700} 0%, ${colors.ink900} 60%, ${colors.ink950} 100%)` }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1080,
          height: 1920,
          transformOrigin: "0 0",
          transform: `translate(${target.x - fx * Z}px, ${target.y - fy * Z}px) scale(${Z})`,
          opacity: 1 - phoneOut,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: PHONE.x - 14,
            top: PHONE.y - 14,
            width: PHONE.w + 28,
            height: PHONE.h + 28,
            borderRadius: 70,
            backgroundColor: "#05080f",
            boxShadow: "0 50px 120px -30px rgba(0,0,0,.8), inset 0 0 0 2px rgba(255,255,255,.12)",
            opacity: 1 - up,
            translate: `0px ${(1 - rampOut(f, m.appIn - 2, m.appIn + 10)) * 260}px`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: PHONE.x,
            top: PHONE.y,
            width: PHONE.w,
            height: PHONE.h,
            borderRadius: 58,
            overflow: "hidden",
            backgroundColor: "#fff",
            clipPath: up > 0 ? `inset(${CARD_Y[0] * K * up}px 0px ${(844 - CARD_Y[1]) * K * up}px 0px round ${lerp(58, 18, up)}px)` : undefined,
            translate: `0px ${(1 - rampOut(f, m.appIn - 2, m.appIn + 10)) * 260}px`,
          }}
        >
          {cur === "08-article" && scroll > 0 ? (
            <Img src={staticFile("reels/bir-pharmacy/app/07-arrive.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
          ) : null}
          <Img
            name={`App ${cur}`}
            src={staticFile(`reels/bir-pharmacy/app/${cur}.jpg`)}
            style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", opacity: 1 - scroll, translate: `0px ${scroll * 90}px` }}
          />
          {cur === "08-article" ? (
            <>
              {a35.phrase?.[0] ? hl(a35.phrase[0], m.hl1[0], m.hl1[1]) : null}
              {a35.phrase?.[1] ? hl(a35.phrase[1], m.hl2[0], m.hl2[1]) : null}
            </>
          ) : null}
          <Tap f={f} at={m.tapLaw} r={step("03-suggest").hit} />
          <Tap f={f} at={m.enterAt} r={step("06-art-suggest").hit} />
        </div>
      </div>
      {/* label: what this is */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 158,
          display: "flex",
          justifyContent: "center",
          opacity: ramp(f, m.compareAt + 8, m.compareAt + 16) * (1 - phoneOut),
        }}
      >
        <div style={{ padding: "8px 26px 12px", borderRadius: 28, backgroundColor: "rgba(11,20,40,.85)", color: "#fff", fontFamily: fonts.sans, fontSize: 32, fontWeight: 700 }}>
          HelloWokil · नेपालको संविधान, धारा ३५(१)
        </div>
      </div>
      {/* the prescription, unchanged: only a question beside it */}
      {f >= m.compareAt ? (
        <div
          style={{
            position: "absolute",
            left: lerp(540, 220, toCorner) - PAPER_W / 2,
            top: lerp(pCy, 410, toCorner) - PAPER_H / 2,
            width: PAPER_W,
            height: PAPER_H,
            scale: String(lerp(pScale, 0.3, toCorner)),
            rotate: `${lerp(-3, -5, center)}deg`,
            opacity: pIn,
          }}
        >
          <Paper s={fullPaper} />
          {/* price tag on "मूल्यभन्दा", dropped on "पहिलाकै" */}
          {f >= m.priceAt ? (
            <div
              style={{
                position: "absolute",
                right: -70,
                top: 40,
                width: 260,
                height: 150,
                transformOrigin: "20px 75px",
                rotate: `${lerp(-8, 70, priceFall)}deg`,
                translate: `0px ${priceFall * 500}px`,
                scale: String(Math.min(1, price)),
                opacity: 1 - ramp(f, m.priceOut + 6, m.priceOut + 14),
                backgroundColor: colors.red,
                borderRadius: "16px 30px 30px 16px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontFamily: fonts.sans,
                fontSize: 96,
                fontWeight: 800,
                boxShadow: "0 20px 40px -14px rgba(0,0,0,.6)",
              }}
            >
              रु
            </div>
          ) : null}
        </div>
      ) : null}
      {f >= m.askAt && f < m.c09[0].start + 8 ? (
        <div
          style={{
            position: "absolute",
            left: 540,
            top: 802,
            translate: "-50% -50%",
            scale: String(interpolate(ask, [0, 1], [0.3, 1], clamp)),
            opacity: 1 - ramp(f, m.c09[0].start, m.c09[0].start + 8),
            width: 120,
            height: 120,
            borderRadius: "50%",
            backgroundColor: colors.red,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: fonts.sans,
            fontSize: 84,
            fontWeight: 800,
            boxShadow: "0 0 0 10px rgba(200,33,58,.25), 0 20px 40px -10px rgba(0,0,0,.6)",
          }}
        >
          ?
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
