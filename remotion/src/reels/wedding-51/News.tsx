import { Video } from "@remotion/media";
import { Img, Sequence, interpolate, staticFile } from "remotion";
import { fonts } from "../../brand";
import { clamp, colors, lerp, pop, ramp, rampIO, rampOut, shots, type Moments } from "./layout";

// Part 2: the real wedding and the real news.
// - "गृहमन्त्री सुधन गुरुङको बिहेमा": Onlinekhabar's own photos of the groom with the janti
//   (Pusudanda, Gorkha, 17 Mangsir 2083), shown one after another with the publisher, date and
//   headline on screen (captured from the article). A video clip replaces these photos once the
//   owner supplies one with permission.
// - "५१ जना मात्रै बोलाउने खबर आयो": Nagarik's headline (16 Mangsir 2083), captured, with the
//   words "५१ जनामात्रै पाहुना" highlighted.
// - "यो हिसाब कहाँबाट आयो त?": the "५१" turns into a question.

const P = (n: string) => staticFile(`reels/wedding-51/${n}`);
const CARD_W = 960;
const X0 = (1080 - CARD_W) / 2;

export const UrlBar: React.FC<{ url: string; label?: string }> = ({ url, label }) => (
  <div
    style={{
      height: 64,
      display: "flex",
      alignItems: "center",
      gap: 14,
      padding: "0 24px",
      backgroundColor: "#eef0f4",
      borderBottom: "1px solid #d9dce3",
      fontFamily: fonts.sans,
    }}
  >
    <div style={{ display: "flex", gap: 8 }}>
      {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
        <div key={c} style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: c }} />
      ))}
    </div>
    <div style={{ flex: 1, height: 40, borderRadius: 20, backgroundColor: "#fff", display: "flex", alignItems: "center", padding: "0 18px", fontSize: 24, color: "#3b4252", fontWeight: 600 }}>
      <svg width={16} height={20} viewBox="0 0 16 20" style={{ marginRight: 10 }}>
        <rect x={1} y={8} width={14} height={11} rx={2} fill="#5b6475" />
        <path d="M 4 8 V 5.5 a 4 4 0 0 1 8 0 V 8" stroke="#5b6475" strokeWidth={2.2} fill="none" />
      </svg>
      {url}
    </div>
    {label ? <div style={{ fontSize: 22, fontWeight: 700, color: colors.red }}>{label}</div> : null}
  </div>
);

// light yellow marker over real text (multiply keeps the letters crisp)
export const Mark: React.FC<{ r: { x: number; y: number; w: number; h: number }; s: number; p: number }> = ({ r, s, p }) =>
  p <= 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: (r.x - 3) * s,
        top: (r.y - 1) * s,
        width: (r.w + 6) * s * p,
        height: (r.h + 2) * s,
        backgroundColor: colors.hl,
        mixBlendMode: "multiply",
        borderRadius: 4 * s,
        boxShadow: `inset 0 -${3 * s}px 0 ${colors.hlEdge}`,
      }}
    />
  );

const PHOTOS = ["news/ok-photo-1.jpg", "news/ok-photo-2.jpg", "news/ok-photo-3.jpg"];
const PHOTO_CREDIT = "तस्बिर: अनलाइनखबर · पुसुडाँडा, गोरखा";

// The wedding video, once the owner supplies a clip they may use (put it in
// public/reels/wedding-51/news/). It then plays muted in place of the photos for the same 2-3 s.
// Set the file, the second of the clip to start from, and the credit exactly as the source wants.
type Clip = { file: string; fromSec: number; credit: string };
const CLIP = null as Clip | null;

const WeddingCard: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  const a = rampOut(f, m.newsAt, m.newsAt + 12);
  const dim = ramp(f, m.ngAt, m.ngAt + 10);
  const out = rampIO(f, m.hisabAt - 6, m.hisabAt + 8);
  const title = shots["ok-title"];
  const by = shots["ok-byline"];
  const ts = 820 / title.w; // headline capture scale
  const PH = 440;
  // the procession photos, back to back (2.4 s), then the group photo: Ken Burns keeps it moving
  const span = m.ngAt - m.newsAt;
  const k = (f - m.newsAt) / span;
  const idx = Math.min(2, Math.max(0, Math.floor(k * 3)));
  return (
    <div
      style={{
        position: "absolute",
        left: X0,
        top: 236,
        width: CARD_W,
        borderRadius: 28,
        overflow: "hidden",
        backgroundColor: "#fff",
        boxShadow: "0 50px 110px -30px rgba(0,0,0,.85)",
        opacity: a * (1 - out),
        translate: `0px ${(1 - a) * 260 - out * 200}px`,
        scale: String(lerp(1, 0.94, dim)),
        filter: dim > 0 ? `brightness(${1 - 0.45 * dim})` : undefined,
      }}
    >
      <UrlBar url="onlinekhabar.com" label="१७ मंसिर २०८३" />
      <div style={{ position: "relative", width: CARD_W, height: PH, overflow: "hidden", backgroundColor: "#111" }}>
        {CLIP ? (
          <Sequence from={m.newsAt} durationInFrames={m.hisabAt + 10 - m.newsAt} layout="none">
            <Video src={P(CLIP.file)} muted trimBefore={Math.round(CLIP.fromSec * 30)} style={{ position: "absolute", inset: 0, width: CARD_W, height: PH, objectFit: "cover" }} />
          </Sequence>
        ) : null}
        {(CLIP ? [] : PHOTOS).map((p, i) => {
          const local = k * 3 - i;
          const op = i === 0 ? 1 : interpolate(local, [-0.15, 0.1], [0, 1], clamp);
          if (i > idx + 1 || op <= 0) return null;
          return (
            <Img
              key={p}
              src={P(p)}
              style={{
                position: "absolute",
                inset: 0,
                width: CARD_W,
                height: PH,
                objectFit: "cover",
                objectPosition: i === 2 ? "50% 30%" : "35% 30%",
                opacity: op,
                scale: String(1.04 + 0.08 * Math.max(0, Math.min(1, local))),
                transformOrigin: i === 2 ? "45% 35%" : "30% 30%",
              }}
            />
          );
        })}
        <div
          style={{
            position: "absolute",
            left: 18,
            bottom: 16,
            padding: "6px 16px 9px",
            borderRadius: 12,
            backgroundColor: "rgba(0,0,0,.62)",
            color: "#fff",
            fontFamily: fonts.sans,
            fontSize: 25,
            fontWeight: 600,
          }}
        >
          {CLIP ? CLIP.credit : PHOTO_CREDIT}
        </div>
      </div>
      <div style={{ padding: "18px 40px 8px" }}>
        <Img src={P(title.file)} style={{ width: title.w * ts, height: title.h * ts, display: "block" }} />
        <Img src={P(by.file)} style={{ width: by.w * ts, height: by.h * ts, display: "block", marginTop: 6 }} />
      </div>
    </div>
  );
};

const NagarikCard: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  const a = rampOut(f, m.ngAt, m.ngAt + 12);
  const out = rampIO(f, m.hisabAt - 6, m.hisabAt + 8);
  const head = shots["ng-head"];
  const mast = shots["ng-mast"];
  const s = CARD_W / head.w;
  const ms = 560 / mast.w;
  const sweep = ramp(f, m.ngMark[0], m.ngMark[1]);
  // "सायद तपाईंले पनि पहिलोपटक सुन्नुभयो होला": the headline slowly comes closer while it is read
  const closer = rampIO(f, m.c04[11]?.start ?? m.ngMark[1], m.hisabAt);
  return (
    <div
      style={{
        position: "absolute",
        left: X0,
        top: 730,
        width: CARD_W,
        borderRadius: 28,
        overflow: "hidden",
        backgroundColor: "#fff",
        boxShadow: "0 50px 110px -30px rgba(0,0,0,.9)",
        opacity: a * (1 - out),
        scale: String(lerp(0.92, 1, a) * lerp(1, 0.6, out) * (1 + 0.06 * closer)),
        translate: `0px ${(1 - a) * 300 - out * 160 - closer * 70}px`,
      }}
    >
      <UrlBar url="nagariknews.com" label="१६ मंसिर २०८३" />
      <div style={{ display: "flex", justifyContent: "center", padding: "10px 0 4px", backgroundColor: "#fff" }}>
        <Img src={P(mast.file)} style={{ width: mast.w * ms, height: mast.h * ms, display: "block" }} />
      </div>
      <div style={{ position: "relative", width: CARD_W, height: head.h * s }}>
        <Img src={P(head.file)} style={{ width: CARD_W, height: head.h * s, display: "block" }} />
        {/* on the dark band the marker is a yellow underline-box, not multiply */}
        {[head.rects.m1, head.rects.m2].map((r, i) => {
          const p = interpolate(sweep, i === 0 ? [0, 0.25] : [0.25, 1], [0, 1], clamp);
          return p > 0 ? (
            <div
              key={i}
              style={{
                position: "absolute",
                left: (r.x - 3) * s,
                top: (r.y + r.h - 2) * s,
                width: (r.w + 6) * s * p,
                height: 5 * s,
                borderRadius: 3 * s,
                backgroundColor: colors.hl,
                boxShadow: `0 0 ${10 * s}px ${colors.hlEdge}`,
              }}
            />
          ) : null;
        })}
      </div>
    </div>
  );
};

// "यो हिसाब कहाँबाट आयो त?"
const Hisab: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  if (f < m.hisabAt - 4 || f > m.phoneAt + 10) return null;
  const a = pop(f, m.hisabAt + 2, 12);
  const q = pop(f, m.c05[4].start - 2, 9);
  const out = rampIO(f, m.phoneAt - 4, m.phoneAt + 8);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 600,
        textAlign: "center",
        fontFamily: fonts.sans,
        fontWeight: 700,
        color: "#fff",
        opacity: Math.min(1, a) * (1 - out),
        scale: String(lerp(0.6, 1, Math.min(1, a)) * lerp(1, 0.5, out)),
        translate: `0px ${-out * 220}px`,
      }}
    >
      <div style={{ fontSize: 64, color: colors.muted }}>यो हिसाब</div>
      <div style={{ fontSize: 260, lineHeight: 1.05, color: colors.redHi }}>
        ५१
        <span style={{ display: "inline-block", scale: String(q), color: "#fff" }}>?</span>
      </div>
      <div style={{ fontSize: 80 }}>कहाँबाट आयो?</div>
    </div>
  );
};

export const News: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  if (f < m.newsAt - 2 || f > m.phoneAt + 12) return null;
  return (
    <>
      {f < m.hisabAt + 10 ? <WeddingCard f={f} m={m} /> : null}
      {f >= m.ngAt - 2 && f < m.hisabAt + 10 ? <NagarikCard f={f} m={m} /> : null}
      <Hisab f={f} m={m} />
    </>
  );
};
