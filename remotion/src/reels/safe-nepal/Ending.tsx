import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { LOGO_SRC } from "../traffic-jam/Chrome";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { FOOT } from "./assets";
import { Hit, K, Label, SpokenLine } from "./kit";
import { Shade, ShotAt } from "./media";
import { at } from "./timing";

// S13: "विकसित देश" speeches → "पहिला सुरक्षित नेपाल।" → राति १२ बजे, बत्ती, and a woman walking
// without fear. Then the logo.
export const endingCues = () => ({
  dakshin: at("दक्षिण"),
  bikasit: at("विकसित"),
  bhashan: at("भाषण"),
  suniyo: at("सुनियो"),
  sarkar: at("सरकार।"),
  pahila: at("पहिला"),
  bishwa: at("विश्वकै"),
  surakshit: at("सुरक्षित देश"),
  kinaki: at("किनकि"),
  bikas: at("विकास भनेको"),
  rati: at("राति १२"),
  n12: at("१२ बजेसम्म"),
  batti: at("बत्ती"),
  matrai: at("मात्रै"),
  tyahi: at("त्यही"),
  mahila: at("महिला"),
  nadarai: at("नडराई"),
  hidna: at("हिँड्न"),
  ni: at("नि।"),
});

const Clock: React.FC<{ at: number }> = ({ at: a }) => {
  const f = useCurrentFrame();
  const p = ramp(f, a - 6, a + 10, ease.out);
  const h = interpolate(f, [a - 6, a + 6], [300, 360], clamp);
  return (
    <div style={{ width: 230, height: 230, borderRadius: 999, background: "rgba(10,18,38,.7)", border: `5px solid ${C.goldHi}`, position: "relative", opacity: p, transform: `scale(${0.7 + 0.3 * p})`, boxShadow: "0 0 60px rgba(232,185,84,.35)" }}>
      {[...Array(12)].map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 113, top: 10, width: 4, height: 16, background: "rgba(255,255,255,.6)", transformOrigin: "2px 105px", transform: `rotate(${i * 30}deg)` }} />
      ))}
      <div style={{ position: "absolute", left: 110, top: 50, width: 10, height: 66, borderRadius: 5, background: "#fff", transformOrigin: "5px 65px", transform: `rotate(${h}deg)` }} />
      <div style={{ position: "absolute", left: 111, top: 28, width: 8, height: 88, borderRadius: 4, background: C.goldHi, transformOrigin: "4px 87px", transform: `rotate(${h * 12}deg)` }} />
      <div style={{ position: "absolute", left: 103, top: 103, width: 24, height: 24, borderRadius: 99, background: C.goldHi }} />
    </div>
  );
};

export const Ending: React.FC = () => {
  const f = useCurrentFrame();
  const c = endingCues();
  const night = f >= c.kinaki - 4;
  const strike = ramp(f, c.pahila + 4, c.pahila + 14, ease.snap);
  const swap = ramp(f, c.surakshit - 4, c.surakshit + 6, ease.out);
  const lamps = (i: number) => ramp(f, c.batti + i * 3, c.batti + i * 3 + 6);
  const fadeOut = interpolate(f, [c.ni + 14, c.ni + 26], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: K.night }}>
      {/* day: Kathmandu, the speeches */}
      {!night || f < c.kinaki + 6 ? (
        <AbsoluteFill style={{ opacity: interpolate(f, [c.kinaki - 4, c.kinaki + 6], [1, 0], clamp) }}>
          {FOOT.ktmDay ? <ShotAt a={c.dakshin - 6} b={c.pahila} src={FOOT.ktmDay} grade="day" zoom={[1.08, 1.2]} /> : null}
          {FOOT.ktmDay2 ? <ShotAt a={c.pahila} b={c.kinaki + 6} src={FOOT.ktmDay2} grade="warm" zoom={[1.1, 1.18]} /> : null}
          <Shade top={0.45} bottom={0.6} />
          {f < c.pahila + 2 ? (
            <div style={{ position: "absolute", top: 520, left: 50, right: 50 }}>
              <SpokenLine words={[["दक्षिण", c.dakshin], ["एसियाकै", c.dakshin + 11]]} size={80} />
              <div style={{ height: 10 }} />
              <SpokenLine words={[["विकसित", c.bikasit], ["देश", c.bikasit + 14]]} size={150} hi={{ विकसित: K.goldHi }} />
              <div style={{ height: 40 }} />
              <div style={{ display: "flex", justifyContent: "center" }}>
                <Label at={c.bhashan} tone="dark" size={40}>
                  भाषण धेरै सुनियो
                </Label>
              </div>
            </div>
          ) : null}
          {f >= c.pahila - 2 ? (
            <AbsoluteFill style={{ background: `rgba(247,241,228,${0.88 * ramp(f, c.pahila - 2, c.pahila + 8)})` }}>
              <div style={{ position: "absolute", top: 470, left: 0, right: 0, textAlign: "center" }}>
                <Hit text="पहिला" at={c.pahila} size={110} color={K.sub} weight={700} />
              </div>
              <div style={{ position: "absolute", top: 640, left: 0, right: 0, height: 220, textAlign: "center" }}>
                <div style={{ position: "relative", display: "inline-block", opacity: 1 - swap }}>
                  <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 180, color: K.ink }}>विकसित</span>
                  <div style={{ position: "absolute", left: -10, top: "52%", height: 18, width: `${strike * 104}%`, background: K.crimson, borderRadius: 9, transform: "rotate(-6deg)" }} />
                </div>
                <div style={{ position: "absolute", left: 0, right: 0, top: 0, opacity: swap, transform: `translateY(${(1 - swap) * 40}px)`, fontFamily: F.dev, fontWeight: 800, fontSize: 190, color: K.green }}>सुरक्षित</div>
              </div>
              <div style={{ position: "absolute", top: 880, left: 0, right: 0, textAlign: "center" }}>
                <Hit text="नेपाल।" at={c.pahila + 8} size={190} color={K.ink} />
              </div>
              <div style={{ position: "absolute", top: 1180, left: 0, right: 0, textAlign: "center", fontFamily: F.dev, fontWeight: 700, fontSize: 52, color: K.gold, opacity: ramp(f, c.bishwa, c.bishwa + 8) }}>
                विश्वकै सुरक्षित देश बनाऔँ न।
              </div>
            </AbsoluteFill>
          ) : null}
        </AbsoluteFill>
      ) : null}

      {/* night: the street at 12, lights, a woman walking without fear */}
      {night ? (
        <AbsoluteFill style={{ opacity: ramp(f, c.kinaki - 4, c.kinaki + 6) }}>
          {FOOT.nightRoad ? <ShotAt a={c.kinaki - 4} b={c.tyahi + 2} src={FOOT.nightRoad} grade="night" zoom={[1.08, 1.18]} /> : null}
          {f >= c.tyahi - 2 && (FOOT.womanWalk ?? FOOT.ktmNight) ? <ShotAt a={c.tyahi - 2} b={c.ni + 30} src={(FOOT.womanWalk ?? FOOT.ktmNight) as string} grade="warm" zoom={[1.1, 1.2]} fadeIn={6} /> : null}
          <Shade top={0.5} bottom={0.65} />
          {/* street lamps along the top switch on with "बत्ती" */}
          {f < c.tyahi + 4 ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 230, display: "flex", justifyContent: "space-around", opacity: interpolate(f, [c.tyahi - 4, c.tyahi + 4], [1, 0], clamp) }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} style={{ position: "relative", width: 60, height: 60 }}>
                  <div style={{ position: "absolute", left: -90, top: -60, width: 240, height: 240, borderRadius: 999, background: `radial-gradient(closest-side, rgba(255,214,140,${0.5 * lamps(i)}), rgba(0,0,0,0))` }} />
                  <div style={{ position: "absolute", left: 14, top: 14, width: 32, height: 32, borderRadius: 99, background: lamps(i) > 0.5 ? "#ffe9b8" : "#3a3f4c", boxShadow: lamps(i) > 0.5 ? "0 0 40px #ffd27a" : "none" }} />
                </div>
              ))}
            </div>
          ) : null}
          {f < c.tyahi + 2 ? (
            <AbsoluteFill style={{ opacity: interpolate(f, [c.tyahi - 4, c.tyahi + 2], [1, 0], clamp) }}>
              <div style={{ position: "absolute", top: 470, left: 0, right: 0, display: "flex", justifyContent: "center" }}>{f >= c.rati - 6 ? <Clock at={c.n12} /> : null}</div>
              <div style={{ position: "absolute", top: 760, left: 50, right: 50 }}>
                <SpokenLine words={[["विकास", c.bikas], ["भनेको", c.bikas + 12]]} size={90} />
                <SpokenLine words={[["राति", c.rati], ["१२", c.n12], ["बजेसम्म", c.n12 + 10]]} size={130} hi={{ "१२": K.goldHi }} />
                <SpokenLine words={[["बत्ती", c.batti], ["बल्नु", c.batti + 8], ["मात्रै", c.matrai], ["हो", c.matrai + 10], ["र?", c.matrai + 20]]} size={96} hi={{ बत्ती: "#ffe9b8" }} />
              </div>
            </AbsoluteFill>
          ) : null}
          {f >= c.tyahi ? (
            <>
              <div style={{ position: "absolute", top: 440, left: 50, right: 50 }}>
                <SpokenLine words={[["एउटी", c.mahila - 9], ["महिला", c.mahila]]} size={90} />
                <SpokenLine words={[["राति", c.mahila + 20], ["१२", c.mahila + 32], ["बजे", c.mahila + 39], ["पनि", c.mahila + 46]]} size={90} hi={{ "१२": K.goldHi }} />
              </div>
              <div style={{ position: "absolute", top: 980, left: 0, right: 0, textAlign: "center" }}>
                <Hit text="नडराई हिँड्न सक्नु" at={c.nadarai} size={112} color={K.goldHi} />
              </div>
              <div style={{ position: "absolute", top: 1150, left: 0, right: 0, textAlign: "center" }}>
                <Hit text="पनि त हो नि।" at={c.ni - 12} size={84} weight={700} />
              </div>
              <div style={{ position: "absolute", left: 44, bottom: 120 }}>
                <Label at={c.tyahi}>{FOOT.womanWalk ? "प्रतीकात्मक दृश्य" : "काठमाडौँ, राति"}</Label>
              </div>
            </>
          ) : null}
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ background: "#000", opacity: fadeOut * 0.8 }} />
    </AbsoluteFill>
  );
};

// Logo with the reel's call to action.
export const LogoEnd: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 4, fps, config: { damping: 20, stiffness: 110 } });
  const sweep = interpolate(f, [8, 46], [-30, 130], clamp);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(80% 50% at 50% 46%, rgba(32,53,102,.85), ${C.ink950} 75%)`, opacity: ramp(f, 0, 10, ease.out) }}>
      <AbsoluteFill style={{ background: `linear-gradient(115deg, rgba(232,185,84,0) ${sweep - 12}%, rgba(255,226,160,.12) ${sweep}%, rgba(232,185,84,0) ${sweep + 12}%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 540, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 64, color: "#fff", opacity: ramp(f, 2, 14) }}>
        कानुन बुझौँ। सचेत बनौँ।
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 690, display: "flex", justifyContent: "center" }}>
        <Img src={LOGO_SRC} style={{ width: 500, height: "auto", opacity: Math.min(1, s * 1.4), transform: `scale(${0.88 + 0.12 * s})`, filter: "drop-shadow(0 24px 50px rgba(0,0,0,.55))" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1100, display: "flex", justifyContent: "center", opacity: ramp(f, 14, 26), transform: `translateY(${(1 - ramp(f, 14, 28, ease.out)) * 20}px)` }}>
        <div style={{ padding: "14px 40px 18px", borderRadius: 999, border: `2px solid ${C.goldHi}`, fontFamily: F.en, fontWeight: 800, fontSize: 44, color: C.goldHi }}>Follow @HelloWokil</div>
      </div>
    </AbsoluteFill>
  );
};
