import React from "react";
import { AbsoluteFill, Composition, Img, staticFile } from "remotion";
import { colors, fonts, useBrandFonts } from "../../brand";
import { Icon } from "./stage";
import type { BodyId } from "./data";

// YouTube thumbnails for the nine feature tutorials (30 Dec 2026): one shared design, the title, the icon and the
// real app screen change per video. 1280×720. Render: npx remotion still Tut6Thumb-02 out.png
type Crop = { x: number; y: number; w: number }; // CSS px of the 1600×900 capture; height follows the card ratio
type T = { n: string; title: [string, string]; gold: 0 | 1; sub: string; icon: BodyId; shot: string; crop: Crop; size?: number };
const CAP = (f: string) => staticFile(`tutorial-capture/${f}.png`);

export const THUMBS: Record<string, T> = {
  "01": { n: "०१", title: ["Login र", "आज page"], gold: 1, sub: "पेशी, तारेख र म्याद एकै page मा", icon: "home", shot: "t_login/001-login", crop: { x: 0, y: 0, w: 1600 }, size: 100 },
  "02": { n: "०२", title: ["नजिर", "खोज"], gold: 0, sub: "English अक्षरमा लेखे पनि भेटिन्छ", icon: "najir", shot: "t_najir/007-results", crop: { x: 70, y: 30, w: 1000 } },
  "03": { n: "०३", title: ["नीति AI", "र कागजात"], gold: 0, sub: "दफा र नजिरसहित उत्तर", icon: "niti", shot: "niti/029-answer-final", crop: { x: 380, y: 60, w: 1180 }, size: 100 },
  "04": { n: "०४", title: ["ऐन, दफा", "र धारा"], gold: 0, sub: "सेकेन्डमै सिधै दफासम्म", icon: "laws", shot: "t_deep/024-act", crop: { x: 20, y: 40, w: 940 } },
  "05": { n: "०५", title: ["मस्यौदा", "तीन तरिका"], gold: 0, sub: "फिरादपत्रदेखि निवेदनसम्म", icon: "draft", shot: "t_draft/001-three-ways", crop: { x: 90, y: 60, w: 1200 }, size: 96 },
  "06": { n: "०६", title: ["मुद्दा", "र पेशी"], gold: 1, sub: "तारेख र म्याद नछुटोस्", icon: "cases", shot: "t_deep/040-calendar", crop: { x: 80, y: 40, w: 1500 } },
  "07": { n: "०७", title: ["वकिलका", "नोट्स"], gold: 1, sub: "बोलेर लेख्ने, एक click मा सार", icon: "notes", shot: "t_notes2/009-typed", crop: { x: 80, y: 50, w: 1100 } },
  "08": { n: "०८", title: ["कम्पनी", "दर्ता"], gold: 0, sub: "प्रबन्धपत्र र नियमावली AI बाट", icon: "company", shot: "t_company/026-filling-10", crop: { x: 150, y: 120, w: 1400 } },
  "09": { n: "०९", title: ["वकिलका", "उपकरण"], gold: 1, sub: "शुल्क, ब्याज, जग्गा, म्याद", icon: "tools", shot: "t_tools/001-grid", crop: { x: 80, y: 60, w: 1500 } },
};

const CARD = { x: 600, y: 150, w: 620, h: 400 }; // browser card on the right
const GOLD = "linear-gradient(135deg, #f3dca4 0%, #d9b779 45%, #a9873f 100%)";

const Thumb: React.FC<{ id: string }> = ({ id }) => {
  useBrandFonts();
  const t = THUMBS[id];
  const inner = { w: CARD.w - 16, h: CARD.h - 50 };
  const scale = inner.w / t.crop.w; // capture CSS px → card px
  return (
    <AbsoluteFill style={{ background: "radial-gradient(90% 90% at 78% 40%, #24407a 0%, rgba(36,64,122,0) 60%), linear-gradient(160deg, #13234a 0%, #0e1a33 55%, #0b1428 100%)", fontFamily: fonts.sans, overflow: "hidden" }}>
      {/* faint grid and a gold glow behind the card */}
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(217,183,121,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(217,183,121,.06) 1px, transparent 1px)", backgroundSize: "48px 48px", maskImage: "radial-gradient(70% 80% at 70% 50%, #000 30%, transparent 80%)" }} />
      <div style={{ position: "absolute", left: 640, top: 120, width: 620, height: 520, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(217,183,121,.35), rgba(217,183,121,0))", filter: "blur(30px)" }} />
      {/* big faint number */}
      <div style={{ position: "absolute", right: 24, bottom: -70, fontFamily: fonts.serif, fontWeight: 700, fontSize: 330, lineHeight: 1, color: "rgba(255,255,255,.05)" }}>{t.n}</div>

      {/* browser card with the real app screen */}
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, transform: "perspective(1600px) rotateY(-9deg) rotateZ(-1.5deg)", transformOrigin: "left center", borderRadius: 22, padding: 8, background: "rgba(255,255,255,.12)", border: "1px solid rgba(255,255,255,.28)", boxShadow: "0 40px 90px -20px rgba(0,0,0,.75), 0 0 0 2px rgba(217,183,121,.35)" }}>
        <div style={{ height: 30, display: "flex", alignItems: "center", gap: 7, paddingLeft: 10 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 11, height: 11, borderRadius: 6, background: c }} />)}
          <div style={{ marginLeft: 14, height: 18, width: 250, borderRadius: 9, background: "rgba(255,255,255,.14)", color: "#d8deee", fontSize: 11, display: "flex", alignItems: "center", paddingLeft: 10, fontFamily: "sans-serif" }}>app.hellowokil.com</div>
        </div>
        <div style={{ position: "relative", width: inner.w, height: inner.h, overflow: "hidden", borderRadius: 12, background: "#fff" }}>
          <Img src={CAP(t.shot)} style={{ position: "absolute", left: -t.crop.x * scale, top: -t.crop.y * scale, width: 1600 * scale, height: 900 * scale }} />
        </div>
      </div>

      {/* icon badge on the card's corner */}
      <div style={{ position: "absolute", left: CARD.x - 64, top: CARD.y - 58, width: 150, height: 150, borderRadius: 75, background: GOLD, boxShadow: "0 18px 40px -8px rgba(0,0,0,.6), inset 0 2px 0 rgba(255,255,255,.55)", display: "flex", alignItems: "center", justifyContent: "center", border: "4px solid #0e1a33" }}>
        <Icon name={t.icon} size={84} color={colors.ink900} width={2.1} />
      </div>

      {/* logo */}
      <div style={{ position: "absolute", right: 30, top: 26, padding: "8px 16px", borderRadius: 18, background: "rgba(247,244,237,.95)", boxShadow: "0 10px 30px -10px rgba(0,0,0,.6)" }}>
        <Img src={staticFile("brand/hello-wokil-logo.png")} style={{ width: 118, display: "block" }} />
      </div>

      {/* left: label, title, subtitle */}
      <div style={{ position: "absolute", left: 58, top: 62, display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ padding: "8px 18px", borderRadius: 30, background: colors.seal, color: "#fff", fontWeight: 700, fontSize: 30, letterSpacing: 1 }}>TUTORIAL {t.n}</div>
        <div style={{ color: colors.onInk2, fontSize: 28, fontWeight: 600 }}>HelloWokil</div>
      </div>
      <div style={{ position: "absolute", left: 52, top: 150, width: 600 }}>
        {t.title.map((line, i) => (
          <div key={i} style={{ fontWeight: 700, fontSize: t.size ?? 118, lineHeight: 1.18, whiteSpace: "nowrap", color: i === t.gold ? "transparent" : "#fff", backgroundImage: i === t.gold ? GOLD : undefined, WebkitBackgroundClip: i === t.gold ? "text" : undefined, textShadow: i === t.gold ? undefined : "0 6px 24px rgba(0,0,0,.45)" }}>{line}</div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 58, top: 476, width: 540, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 8, alignSelf: "stretch", borderRadius: 4, background: colors.brass }} />
        <div style={{ color: "#fff", fontSize: 40, fontWeight: 600, lineHeight: 1.3 }}>{t.sub}</div>
      </div>
      <div style={{ position: "absolute", left: 58, bottom: 52, display: "flex", alignItems: "center", gap: 14, padding: "10px 22px 10px 12px", borderRadius: 40, background: "rgba(255,255,255,.10)", border: "1px solid rgba(255,255,255,.22)" }}>
        <div style={{ width: 44, height: 44, borderRadius: 22, background: colors.seal, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="play" size={22} color="#fff" width={2.4} />
        </div>
        <div style={{ color: colors.onInk, fontSize: 30, fontWeight: 600 }}>step by step, नेपालीमा</div>
      </div>
    </AbsoluteFill>
  );
};

export const Tut6ThumbCompositions: React.FC = () => (
  <>
    {Object.keys(THUMBS).map((id) => (
      <Composition key={id} id={`Tut6Thumb-${id}`} component={Thumb} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{ id }} />
    ))}
  </>
);
