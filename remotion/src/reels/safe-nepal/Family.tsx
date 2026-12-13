import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ramp } from "../traffic-jam/theme";
import { FOOT } from "./assets";
import { K, Label, usePop } from "./kit";
import { ShotAt } from "./media";
import { at } from "./timing";

// S07 ("छोरीलाई सिकाउँछौँ…" – "कति घरमा सिकाइन्छ?"): split screen. Top: the rules a daughter hears.
// Bottom: the son, and the sentence nobody tells him (an empty bubble). Stock, labelled.
export const familyCues = () => ({
  chhori: at("छोरीलाई"),
  chhoto: at("छोटो लुगा"),
  nalaga: at("नलगा"),
  rati: at("राति एक्लै"),
  nahid: at("नहिँड"),
  tara: at("तर छोरालाई"),
  chhora: at("छोरालाई"),
  ketile: at("केटीले"),
  decision: at("decision"),
  respect: at("respect"),
  gar: at("गर भनेर"),
  kati: at("कति घरमा"),
  sikaincha: at("सिकाइन्छ?"),
  end: at("School मा"),
});

const seg = (s: string) => Array.from(new Intl.Segmenter("ne", { granularity: "grapheme" }).segment(s), (x) => x.segment);

const Bubble: React.FC<{ at: number; children: React.ReactNode; tail?: "left" | "right"; style?: React.CSSProperties; ghost?: boolean }> = ({ at: a, children, tail = "left", style, ghost }) => {
  const p = usePop(a);
  return (
    <div style={{ position: "absolute", transform: `scale(${0.5 + 0.5 * p})`, transformOrigin: tail === "left" ? "0% 100%" : "100% 100%", opacity: Math.min(1, p * 1.6), ...style }}>
      <div
        style={{
          position: "relative",
          padding: "20px 34px 24px",
          borderRadius: 34,
          background: ghost ? "rgba(255,253,248,.18)" : K.ivory,
          border: ghost ? "3px dashed rgba(255,253,248,.85)" : "none",
          boxShadow: ghost ? "none" : "0 24px 60px -20px rgba(0,0,0,.6)",
          backdropFilter: ghost ? "blur(10px)" : undefined,
          fontFamily: F.dev,
          fontWeight: 800,
          fontSize: 54,
          lineHeight: 1.25,
          color: ghost ? "#fff" : K.ink,
        }}
      >
        {children}
        <div
          style={{
            position: "absolute",
            bottom: -22,
            [tail]: 46,
            width: 0,
            height: 0,
            borderLeft: "18px solid transparent",
            borderRight: "18px solid transparent",
            borderTop: `24px solid ${ghost ? "rgba(255,253,248,.85)" : K.ivory}`,
          }}
        />
      </div>
    </div>
  );
};

const LINE = "केटीले “मन पराउँदिनँ” भन्दा, उसको decision respect गर।";

export const Family: React.FC = () => {
  const f = useCurrentFrame();
  const c = familyCues();
  const sonOn = ramp(f, c.tara - 2, c.chhora + 6);
  const daughterDim = interpolate(f, [c.tara - 2, c.chhora + 6], [0, 0.55], clamp);
  const g = seg(LINE);
  const n = Math.floor(interpolate(f, [c.ketile, c.gar + 4], [0, g.length], clamp));
  const no = usePop(c.sikaincha + 6, true);
  const qm = usePop(c.kati);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: K.ink }}>
      {/* top: daughter */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 950, overflow: "hidden" }}>
        {FOOT.daughter ? <ShotAt a={c.chhori - 6} b={c.end + 4} src={FOOT.daughter} grade="warm" zoom={[1.08, 1.16]} pos="50% 58%" /> : null}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,11,24,.55) 0%, rgba(6,11,24,0) 40%, rgba(6,11,24,.25) 100%)" }} />
        <AbsoluteFill style={{ background: "#000", opacity: daughterDim }} />
      </div>
      {/* bottom: son (grey until the voice reaches him) */}
      <div style={{ position: "absolute", left: 0, top: 970, width: 1080, height: 950, overflow: "hidden", filter: `grayscale(${1 - sonOn}) brightness(${0.55 + 0.45 * sonOn})` }}>
        {FOOT.son ? <ShotAt a={c.chhori - 6} b={c.end + 4} src={FOOT.son} grade="warm" zoom={[1.1, 1.18]} pos="50% 36%" /> : null}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,11,24,.35) 0%, rgba(6,11,24,0) 30%, rgba(6,11,24,.55) 100%)" }} />
      </div>
      {/* divider */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 950, height: 20, background: `linear-gradient(90deg, ${K.gold}, ${K.goldHi}, ${K.gold})`, boxShadow: "0 0 30px rgba(232,185,84,.5)" }} />

      <div style={{ position: "absolute", left: 44, top: 250 }}>
        <Label at={c.chhori} tone="gold" size={40}>
          छोरीलाई
        </Label>
      </div>
      <Bubble at={c.chhoto} tail="right" style={{ right: 44, top: 440 }}>
        छोटो लुगा नलगा।
      </Bubble>
      <Bubble at={c.rati} tail="right" style={{ right: 44, top: 640 }}>
        राति एक्लै नहिँड।
      </Bubble>

      <div style={{ position: "absolute", left: 44, top: 1010 }}>
        <Label at={c.chhora} tone="gold" size={40}>
          छोरालाई?
        </Label>
      </div>
      {/* the sentence a son rarely hears: a dashed, almost-empty bubble */}
      <Bubble at={c.chhora + 6} tail="left" ghost style={{ left: 44, right: 44, top: 1120 }}>
        <span style={{ opacity: 0.85 }}>{n ? g.slice(0, n).join("") : "…"}</span>
      </Bubble>
      {f >= c.kati ? (
        <div style={{ position: "absolute", right: 60, top: 990, width: 110, height: 110, borderRadius: 99, background: K.crimson, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.en, fontWeight: 800, fontSize: 80, transform: `scale(${qm}) rotate(${(1 - qm) * -30}deg)`, boxShadow: "0 20px 50px -10px rgba(0,0,0,.6)" }}>
          ?
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 44, bottom: 120 }}>
        <Label at={c.chhori}>प्रतीकात्मक दृश्य</Label>
      </div>

      {/* "उसको निर्णयको सम्मान गर। NO भनेको NO हो।" */}
      {f >= c.sikaincha + 6 ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(6,11,24,${0.55 * no})` }}>
          <div style={{ transform: `scale(${0.7 + 0.3 * no})`, opacity: Math.min(1, no * 1.5), textAlign: "center", padding: "36px 56px 44px", borderRadius: 40, background: K.ivory, boxShadow: "0 40px 90px -30px rgba(0,0,0,.8)" }}>
            <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 46, color: K.sub }}>उसको निर्णयको सम्मान गर।</div>
            <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 120, lineHeight: 1.1, color: K.ink, whiteSpace: "nowrap" }}>
              <span style={{ fontFamily: F.en, color: K.crimson }}>NO</span> भनेको <span style={{ fontFamily: F.en, color: K.crimson }}>NO</span> हो।
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
