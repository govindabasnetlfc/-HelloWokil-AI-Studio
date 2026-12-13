import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Flash } from "../traffic-jam/Chrome";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { FOOT } from "./assets";
import { Hit, K, Label, NightBg, SpokenLine, useShake } from "./kit";
import { Shade, ShotAt } from "./media";
import { at } from "./timing";

// S12 ("अनि जतिसुकै पैसा, power र political connection भए पनि…"): the three shields fall, then the law.
export const powerCues = () => ({
  ani: at("अनि जतिसुकै"),
  paisa: at("पैसा,"),
  power: at("power"),
  political: at("political"),
  connection: at("connection"),
  bhaePani: at("भए पनि अपराध"),
  apradh: at("अपराध गरेपछि"),
  umkin: at("उम्किन"),
  sakdina: at("सक्दिनँ"),
  dar: at("डर पैदा"),
  gar: at("गर्नुपर्\u200dयो।", 2),
  end: at("दक्षिण"),
});

export const Power: React.FC = () => {
  const f = useCurrentFrame();
  const c = powerCues();
  const shake = useShake([c.paisa, c.power, c.political, c.dar], 12, 10);
  const fall = ramp(f, c.bhaePani - 2, c.bhaePani + 16, ease.in);
  const law = f >= c.dar - 2;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: K.night }}>
      <NightBg pulse={0.2} />
      {FOOT.cash ? <ShotAt a={c.ani - 2} b={c.power} src={FOOT.cash} grade="night" zoom={[1.26, 1.42]} pos="35% 50%" fadeIn={8} /> : null}
      {FOOT.car ? <ShotAt a={c.power} b={c.political} src={FOOT.car} grade="night" zoom={[1.5, 1.6]} pos="50% 78%" /> : null}
      {FOOT.cuffedHands ? <ShotAt a={c.apradh - 2} b={c.dar} src={FOOT.cuffedHands} grade="night" zoom={[1.15, 1.25]} fadeIn={4} /> : null}
      {FOOT.gavel ? <ShotAt a={c.dar - 2} b={c.end + 4} src={FOOT.gavel} grade="night" zoom={[1.1, 1.18]} from={2} fadeIn={3} /> : null}
      <Shade top={0.55} bottom={0.75} />
      <AbsoluteFill style={{ background: "rgba(5,9,19,.35)" }} />

      {/* "अनि जतिसुकै" lead-in, gone as पैसा lands */}
      {f >= c.ani && f < c.paisa + 2 ? (
        <div style={{ position: "absolute", top: 470, left: 0, right: 0, textAlign: "center", opacity: interpolate(f, [c.paisa - 3, c.paisa + 2], [1, 0], clamp) }}>
          <Hit text="जतिसुकै…" at={c.ani + 6} size={150} color={K.ivory} />
        </div>
      ) : null}
      {/* the three shields */}
      {f < c.apradh + 4 ? (
        <AbsoluteFill style={{ transform: `translate(${shake.x}px, ${shake.y + fall * 900}px) rotate(${fall * 9}deg)`, opacity: 1 - fall }}>
          <div style={{ position: "absolute", top: 420, left: 0, right: 0, textAlign: "center" }}>
            <Hit text="पैसा," at={c.paisa} size={210} color={K.goldHi} />
          </div>
          <div style={{ position: "absolute", top: 700, left: 0, right: 0, textAlign: "center" }}>
            <Hit text="POWER" at={c.power} size={190} font={F.en} />
          </div>
          <div style={{ position: "absolute", top: 950, left: 0, right: 0, textAlign: "center" }}>
            <Hit text="POLITICAL" at={c.political} size={130} font={F.en} color="#ff8a80" />
          </div>
          <div style={{ position: "absolute", top: 1100, left: 0, right: 0, textAlign: "center" }}>
            <Hit text="CONNECTION" at={c.connection} size={130} font={F.en} color="#ff8a80" />
          </div>
        </AbsoluteFill>
      ) : null}
      {f >= c.bhaePani - 2 && f < c.dar ? (
        <div style={{ position: "absolute", top: 560, left: 50, right: 50, opacity: interpolate(f, [c.dar - 6, c.dar], [1, 0], clamp) }}>
          <SpokenLine
            words={[
              ["अपराध", c.apradh],
              ["गरेपछि", c.apradh + 13],
            ]}
            size={96}
          />
          <div style={{ height: 30 }} />
          <SpokenLine
            words={[
              ["उम्किन", c.umkin],
              ["सक्दिनँ", c.sakdina],
            ]}
            size={150}
            hi={{ सक्दिनँ: "#ff5a52" }}
          />
        </div>
      ) : null}
      {law ? (
        <>
          <div style={{ position: "absolute", top: 520, left: 0, right: 0, textAlign: "center" }}>
            <Hit text="डर पैदा गर्नुपर्‍यो।" at={c.dar} size={118} color={K.goldHi} ring />
          </div>
          <div style={{ position: "absolute", top: 1000, left: 60, right: 60, display: "flex", justifyContent: "center", opacity: ramp(f, c.gar, c.gar + 8), transform: `translateY(${(1 - ramp(f, c.gar, c.gar + 10, ease.out)) * 30}px)` }}>
            <div style={{ padding: "22px 40px 26px", borderRadius: 26, background: K.ivory, fontFamily: F.dev, fontWeight: 800, fontSize: 62, color: K.ink, whiteSpace: "nowrap", boxShadow: "0 30px 70px -20px rgba(0,0,0,.7)" }}>
              कानुनभन्दा माथि कोही छैन।
            </div>
          </div>
        </>
      ) : null}
      <div style={{ position: "absolute", left: 44, bottom: 120 }}>
        <Label at={c.paisa}>प्रतीकात्मक दृश्य</Label>
      </div>
      <Flash at={c.bhaePani} color="#fff" max={0.25} dur={6} />
      <Flash at={c.dar} color="#fff" max={0.3} dur={6} />
    </AbsoluteFill>
  );
};
