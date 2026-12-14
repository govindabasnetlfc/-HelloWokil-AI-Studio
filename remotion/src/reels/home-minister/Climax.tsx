import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Shot } from "../safe-nepal/media";
import { LOGO_SRC } from "../traffic-jam/Chrome";
import { clamp, ease, ramp } from "../traffic-jam/theme";
import { F, P, PhotoFrame, hm } from "./kit";
import { at, VOICE_END } from "./timing";

// S10 the climax ("हामीले सत्ता चलाउने मान्छे मात्रै फेर्न खोजेका थिएनौँ, सत्ता चलाउने तरिका पनि फेर्न
// खोजेका थियौँ।"): Singha Durbar and the Kathmandu skyline fade back, the first line builds word by
// word, dims, and the second line rises with "तरिका" dominant; it holds before the logo.
export const climaxCues = () => ({
  hamile: at("हामीले सत्ता"),
  satta: at("सत्ता चलाउने मान्छे"),
  chalaune: at("चलाउने मान्छे"),
  manchhe: at("मान्छे मात्रै फेर्न"),
  matrai: at("मात्रै फेर्न"),
  phern: at("फेर्न खोजेका थिएनौँ"),
  khojeka: at("खोजेका थिएनौँ"),
  thienau: at("थिएनौँ,"),
  satta2: at("सत्ता चलाउने तरिका"),
  chalaune2: at("चलाउने तरिका"),
  tarika: at("तरिका"),
  pani: at("पनि फेर्न खोजेका थियौँ"),
  phern2: at("फेर्न खोजेका थियौँ"),
  khojeka2: at("खोजेका थियौँ"),
  thiyau: at("थियौँ।"),
});

const Word: React.FC<{ w: string; at: number; size: number; color?: string; dim?: number }> = ({ w, at: a, size, color = "#fffdf8", dim = 0 }) => {
  const f = useCurrentFrame();
  const p = ramp(f, a - 1, a + 9, ease.snap);
  return (
    <span style={{ display: "inline-block", overflow: "hidden", padding: `${size * 0.04}px 0 ${size * 0.16}px`, margin: `0 ${size * 0.14}px`, verticalAlign: "bottom" }}>
      <span
        style={{
          display: "inline-block",
          fontFamily: F.dev,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.08,
          color,
          transform: `translateY(${(1 - p) * 105}%)`,
          opacity: (f < a - 1 ? 0 : 1) * (1 - dim * 0.6),
          letterSpacing: interpolate(p, [0, 1], [6, 0]),
        }}
      >
        {w}
      </span>
    </span>
  );
};

export const Climax: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = climaxCues();
  const dim1 = ramp(f, c.satta2 - 6, c.satta2 + 6);
  const t = f >= c.tarika ? spring({ frame: f - c.tarika, fps, config: { damping: 16, stiffness: 120 } }) : 0;
  const sweep = interpolate(f, [c.tarika + 6, c.tarika + 40], [-40, 140], clamp);
  const skyline = ramp(f, c.satta2 - 10, c.satta2 + 20, ease.inOut);
  return (
    <AbsoluteFill style={{ background: P.night }}>
      {/* Singha Durbar first, then the Kathmandu skyline */}
      <AbsoluteFill style={{ opacity: 0.55 * (1 - skyline) }}>
        <Img src={hm("photos/singha-durbar.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "80% 50%", filter: "brightness(.5) saturate(.7) contrast(1.05)", transform: `scale(${1.3 + 0.06 * ramp(f, c.hamile, c.satta2, ease.inOut)})`, transformOrigin: "80% 50%" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: 0.5 * skyline }}>
        <Shot src="traffic-jam/kathmandu-rooftops-skyline-establishing.mp4" dur={VOICE_END + 40 - c.satta2} grade="warm" zoom={[1.05, 1.12]} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,15,.75) 0%, rgba(4,7,15,.35) 40%, rgba(4,7,15,.9) 100%)" }} />

      {/* line 1 */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 330 - dim1 * 60, textAlign: "center", transform: `scale(${1 - dim1 * 0.12})` }}>
        <div>
          <Word w="हामीले" at={c.hamile} size={66} dim={dim1} /> <Word w="सत्ता" at={c.satta} size={66} dim={dim1} /> <Word w="चलाउने" at={c.chalaune} size={66} dim={dim1} />
        </div>
        <div>
          <Word w="मान्छे" at={c.manchhe} size={96} color={P.yellow} dim={dim1} /> <Word w="मात्रै…" at={c.matrai} size={96} dim={dim1} />
        </div>
        <div>
          <Word w="फेर्न" at={c.phern} size={60} dim={dim1} /> <Word w="खोजेका" at={c.khojeka} size={60} dim={dim1} /> <Word w="थिएनौँ," at={c.thienau} size={60} dim={dim1} />
        </div>
      </div>

      {/* line 2 */}
      {f >= c.satta2 - 2 ? (
        <div style={{ position: "absolute", left: 40, right: 40, top: 760, textAlign: "center" }}>
          <div>
            <Word w="सत्ता" at={c.satta2} size={78} /> <Word w="चलाउने" at={c.chalaune2} size={78} />
          </div>
          <div style={{ position: "relative", display: "inline-block", marginTop: 4 }}>
            {f >= c.tarika - 1 ? (
              <div
                style={{
                  fontFamily: F.dev,
                  fontWeight: 800,
                  fontSize: 250,
                  lineHeight: 1.05,
                  color: P.red,
                  transform: `scale(${0.6 + 0.4 * t})`,
                  opacity: Math.min(1, t * 1.6),
                  textShadow: `0 0 ${50 * t}px rgba(227,20,31,.55)`,
                  backgroundImage: `linear-gradient(110deg, ${P.red} ${sweep - 14}%, #ff8a80 ${sweep}%, ${P.red} ${sweep + 14}%)`,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  paddingBottom: 20,
                }}
              >
                तरिका
              </div>
            ) : (
              <div style={{ fontSize: 250, lineHeight: 1.05, opacity: 0, fontFamily: F.dev }}>तरिका</div>
            )}
          </div>
          <div>
            <Word w="पनि" at={c.pani} size={78} /> <Word w="फेर्न" at={c.phern2} size={78} /> <Word w="खोजेका" at={c.khojeka2} size={78} /> <Word w="थियौँ।" at={c.thiyau} size={78} />
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// End card (2.6 s): soft logo pop, a gold sweep, "कानुन सबैका लागि बराबर।", "Follow @HelloWokil".
export const LogoEnd: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 4, fps, config: { damping: 20, stiffness: 110 } });
  const sweep = interpolate(f, [8, 50], [-30, 130], clamp);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(80% 50% at 50% 46%, rgba(32,53,102,.85), ${P.night} 75%)`, opacity: ramp(f, 0, 10, ease.out) }}>
      <AbsoluteFill style={{ background: `linear-gradient(115deg, rgba(255,255,255,0) ${sweep - 12}%, rgba(255,255,255,.08) ${sweep}%, rgba(255,255,255,0) ${sweep + 12}%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center" }}>
        <Img src={LOGO_SRC} style={{ width: 520, height: "auto", opacity: Math.min(1, s * 1.4), transform: `scale(${0.88 + 0.12 * s})`, filter: "drop-shadow(0 24px 50px rgba(0,0,0,.55))" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 66, color: "#fff", opacity: ramp(f, 10, 22), transform: `translateY(${(1 - ramp(f, 10, 24, ease.out)) * 20}px)` }}>
        कानुन सबैका लागि बराबर।
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1090, display: "flex", justifyContent: "center", opacity: ramp(f, 18, 30), transform: `translateY(${(1 - ramp(f, 18, 32, ease.out)) * 20}px)` }}>
        <div style={{ padding: "14px 40px 18px", borderRadius: 999, background: P.red, fontFamily: F.en, fontWeight: 800, fontSize: 46, color: "#fff" }}>Follow @HelloWokil</div>
      </div>
    </AbsoluteFill>
  );
};

// Vertical thumbnail: the minister's static photo, Bir Hospital and Singha Durbar, the question.
export const Thumb: React.FC = () => (
  <AbsoluteFill style={{ background: P.night, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 980, overflow: "hidden" }}>
      <Img src={hm("photos/bir-2019.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "55% 30%", filter: "brightness(.55) saturate(.85)" }} />
    </div>
    <div style={{ position: "absolute", left: 0, top: 940, width: 1080, height: 980, overflow: "hidden" }}>
      <Img src={hm("photos/singha-durbar.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "80% 55%", filter: "brightness(.45) saturate(.8)", transform: "scale(1.3)", transformOrigin: "80% 55%" }} />
    </div>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,15,.35) 0%, rgba(60,4,8,.35) 45%, rgba(4,7,15,.92) 100%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 930, height: 26, background: P.red, boxShadow: `0 0 40px ${P.red}` }} />
    <div style={{ position: "absolute", left: 300, top: 170 }}>
      <PhotoFrame src="photos/gurung-commons.png" w={720} h={764} pos="50% 30%" border="rgba(255,253,248,.95)" />
    </div>
    <div style={{ position: "absolute", left: 50, right: 50, top: 1000 }}>
      <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 112, lineHeight: 1.05, color: "#fff", textShadow: "0 10px 40px rgba(0,0,0,.7)" }}>गृहमन्त्रीको</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 24, marginTop: 6 }}>
        <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 200, lineHeight: 1, color: "#fff", padding: "0 26px 14px", background: P.red, borderRadius: 26 }}>ACTION</div>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 112, color: "#fff" }}>कि</div>
      </div>
      <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 118, lineHeight: 1.1, color: "#fff", marginTop: 14, textShadow: "0 10px 40px rgba(0,0,0,.7)" }}>
        पदको दुरुपयोग<span style={{ color: P.red, fontSize: 150 }}>?</span>
      </div>
    </div>
    <div style={{ position: "absolute", top: 64, right: 44, width: 150 }}>
      <Img src={LOGO_SRC} style={{ width: "100%", height: "auto", filter: "drop-shadow(0 4px 10px rgba(0,0,0,.5))" }} />
    </div>
  </AbsoluteFill>
);
