import { Img, interpolate, staticFile } from "remotion";
import { fonts } from "../../brand";
import { Mark, UrlBar } from "./Evidence";
import { clamp, colors, lerp, ramp, rampIO, rampOut, shots, type Moments } from "./layout";

// More real sources, as the owner asked (v2):
// - Opening, on "इटालीले…": Onlinekhabar English's report of today's match (4 Dec 2026), with the
//   article's own photo of two Italy batters bumping fists, its headline and date (a capture),
//   then the article's "Making their One-Day International (ODI) debut…" line (a capture).
// - Two lines from the Kathmandu Post's match analysis (4 Dec 2026), quoted word for word. The
//   paper's web font cannot load here, so they are set as quotes with outlet and date, not
//   shown as screenshots.

const CARD_W = 960;
const CARD_TOP = 236;
const PHOTO_H = (CARD_W * 500) / 900;

export const OpeningCard: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  if (f > m.openOut + 12) return null;
  const head = shots["ok-head"];
  const debut = shots["ok-debut"];
  const s = CARD_W / head.w;
  const headH = head.h * s;
  const debutH = debut.h * s;
  // "पहिलो official ODI": the article scrolls from its headline to the debut line
  const scroll = rampIO(f, m.debutAt, m.debutAt + 10);
  const lowerH = lerp(headH, debutH, scroll);
  const sweep = ramp(f, m.debutMark[0], m.debutMark[1]);
  const fullH = 64 + PHOTO_H + lowerH;
  // "अनि हामीलाई…": the card goes back into his phone
  const out = rampIO(f, m.openOut, m.openOut + 10);
  const cy = CARD_TOP + fullH / 2;
  const toPhone = { x: 0, y: (1180 - cy) * out };
  return (
    <div
      style={{
        position: "absolute",
        left: (1080 - CARD_W) / 2,
        top: CARD_TOP,
        width: CARD_W,
        height: fullH,
        borderRadius: 28,
        overflow: "hidden",
        backgroundColor: "#fff",
        boxShadow: "0 50px 110px -30px rgba(0,0,0,.85)",
        translate: `${toPhone.x}px ${toPhone.y}px`,
        scale: String(lerp(1, 0.34, out)),
        opacity: 1 - ramp(out, 0.55, 1),
      }}
    >
      <UrlBar url="english.onlinekhabar.com" label="आजको खेल" />
      <div style={{ position: "relative", width: CARD_W, height: PHOTO_H, overflow: "hidden" }}>
        <Img
          src={staticFile("reels/cricket-fan-reaction/ok-photo.jpg")}
          style={{ width: CARD_W, height: PHOTO_H, display: "block", scale: String(1 + 0.07 * ramp(f, 0, m.openOut)), transformOrigin: "52% 40%" }}
        />
      </div>
      <div style={{ position: "relative", width: CARD_W, height: lowerH, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: -headH * scroll, width: CARD_W }}>
          <Img src={staticFile("reels/cricket-fan-reaction/ok-head.png")} style={{ width: CARD_W, height: headH, display: "block" }} />
          <div style={{ position: "relative", width: CARD_W, height: debutH }}>
            <Img src={staticFile("reels/cricket-fan-reaction/ok-debut.png")} style={{ width: CARD_W, height: debutH, display: "block" }} />
            {debut.marks.debut.map((r, i) => (
              <Mark key={i} r={r} s={s} p={interpolate(sweep, i === 0 ? [0, 0.62] : [0.62, 1], [0, 1], clamp)} look="fill" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export type Quote = { at: number; until: number; outlet: string; date: string; site: string; before: string; mark: string; after: string; markAt: number; markEnd: number };

export const QuoteCard: React.FC<{ f: number; q: Quote; top?: number }> = ({ f, q, top = 232 }) => {
  if (f < q.at - 2 || f > q.until + 2) return null;
  const a = rampOut(f, q.at, q.at + 10) * (1 - ramp(f, q.until - 8, q.until));
  const p = ramp(f, q.markAt, q.markEnd);
  return (
    <div
      style={{
        position: "absolute",
        left: (1080 - CARD_W) / 2,
        top,
        width: CARD_W,
        boxSizing: "border-box",
        padding: "22px 34px 28px",
        borderRadius: 26,
        backgroundColor: "rgba(9,18,40,.74)",
        backdropFilter: "blur(14px)",
        border: "1.5px solid rgba(255,255,255,.14)",
        boxShadow: "0 40px 90px -30px rgba(0,0,0,.8)",
        fontFamily: fonts.sans,
        opacity: a,
        translate: `0px ${(1 - a) * -26}px`,
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 10 }}>
        <span style={{ fontSize: 54, lineHeight: 0.6, fontWeight: 800, color: colors.gold, translate: "0px 14px" }}>“</span>
        <span style={{ fontSize: 26, fontWeight: 800, color: colors.gold }}>{q.outlet}</span>
        <span style={{ fontSize: 24, fontWeight: 600, color: colors.muted }}>· {q.date}</span>
        <span style={{ marginLeft: "auto", fontSize: 22, fontWeight: 600, color: colors.muted }}>{q.site}</span>
      </div>
      <div style={{ fontSize: 35, fontWeight: 600, lineHeight: 1.4, color: colors.offWhite }}>
        {q.before}
        <span
          style={{
            color: p > 0.5 ? colors.ink : colors.offWhite,
            backgroundImage: `linear-gradient(transparent 10%, ${colors.gold} 10%, ${colors.gold} 92%, transparent 92%)`,
            backgroundRepeat: "no-repeat",
            backgroundSize: `${p * 100}% 100%`,
            borderRadius: 4,
            padding: "0 2px",
          }}
        >
          {q.mark}
        </span>
        {q.after}
      </div>
    </div>
  );
};

export const quotes = (m: Moments): Quote[] => [
  {
    // "माथिका ब्याटर नचल्दा तल इनिङ्स सम्हाल्ने को छ?"
    at: m.orderAt + 4,
    until: m.roomAt - 2,
    outlet: "The Kathmandu Post",
    date: "4 Dec 2026",
    site: "kathmandupost.com",
    before: "Nepal, an established ODI side for eight years, ",
    mark: "batted tamely",
    after: " against the team that came through as one of the Challenge League's top two.",
    markAt: m.topFailAt,
    markEnd: m.topFailAt + 12,
  },
  {
    // "लगातार रन नआए पनि अनुभवकै भरमा फेरि उसैलाई छान्ने हो?"
    at: m.c10[0].start - 2,
    until: m.benchAt - 4,
    outlet: "The Kathmandu Post",
    date: "4 Dec 2026",
    site: "kathmandupost.com",
    before: "In doing so, it taught Nepal a crucial lesson: ODI cricket is won by ",
    mark: "patience, not by pedigree",
    after: ".",
    markAt: m.c10[4].start,
    markEnd: m.c10[5].end,
  },
];
