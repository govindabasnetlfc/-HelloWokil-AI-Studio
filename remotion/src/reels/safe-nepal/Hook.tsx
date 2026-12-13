import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Flash } from "../traffic-jam/Chrome";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { FOOT } from "./assets";
import { Hit, K, NightBg, Q3D, SpokenLine, useShake } from "./kit";
import { Credit, Shade, ShotAt } from "./media";
import { at } from "./timing";

// S01 (0 – "आकृति"): the real protest chant, then the question the reel answers.
// The chant's own beats (protest-chant.wav): the leader's "…बलात्कारीलाई" at the very start, the crowd's
// "फाँसी दे" from 2.0 s, repeated at 2.5 and 2.8 s.
export const hookCues = () => ({
  rape: 2,
  fansi: 60,
  deu: 72,
  again: 84,
  every: at("हरेकपटक"),
  yahi: at("यही आवाज"),
  aawaj: at("आवाज"),
  uth: at("उठ्छ"),
  tara: at("तर फाँसी"),
  fansi2: at("फाँसी दिन"),
  din: at("दिन नमिल्ने"),
  na: at("नमिल्ने देशमा"),
  desh: at("देशमा"),
  apradhi: at("अपराधीलाई कानुनको"),
  kanun: at("कानुनको डर"),
  dar: at("डर कसरी"),
  kasari: at("कसरी पैदा"),
  paida: at("पैदा गर्ने"),
  garne: at("गर्ने?"),
  end: at("आकृति"),
});

// "यही आवाज": the chant echoing outward (outlined copies that grow and fade)
const Echo: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const f = useCurrentFrame();
  if (f < from || f > to + 20) return null;
  const out = interpolate(f, [to, to + 20], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: out }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const t = ((f - from) / 26 + i / 5) % 1;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: 1180,
              fontFamily: F.dev,
              fontWeight: 800,
              fontSize: 170,
              color: "transparent",
              WebkitTextStroke: `2px rgba(255,90,82,${0.55 * (1 - t)})`,
              transform: `scale(${0.7 + t * 1.5})`,
              whiteSpace: "nowrap",
            }}
          >
            फाँसी दे!
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// red light beams sweeping (a crowd at night, without showing anyone)
const Beams: React.FC<{ strength?: number }> = ({ strength = 1 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden", mixBlendMode: "screen", opacity: strength }}>
      {[0, 1, 2, 3].map((i) => {
        const x = 540 + Math.sin(f / 22 + i * 1.7) * 420;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - 90,
              top: -200,
              width: 180,
              height: 2400,
              background: "linear-gradient(180deg, rgba(255,60,50,.0), rgba(255,60,50,.16) 40%, rgba(255,60,50,0))",
              transform: `rotate(${Math.sin(f / 30 + i) * 14}deg)`,
              filter: "blur(30px)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// a thick red slash drawn across a word
const Slash: React.FC<{ at: number; width: number; top: number }> = ({ at: a, width, top }) => {
  const f = useCurrentFrame();
  const p = ramp(f, a, a + 7, ease.snap);
  if (f < a) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 540 - width / 2,
        top,
        width: width * p,
        height: 30,
        borderRadius: 16,
        background: K.crimson,
        boxShadow: "0 0 40px rgba(227,20,31,.7)",
        transform: "rotate(-11deg)",
        transformOrigin: "0 50%",
      }}
    />
  );
};

export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const c = hookCues();
  const shake = useShake([c.fansi, c.deu, c.na], 16, 11);
  const clips = FOOT.protest;
  const stackOut = ramp(f, c.every - 6, c.every + 4, ease.inOut);
  const partB = f >= c.tara - 1 && f < c.apradhi;
  const partC = f >= c.apradhi - 2;
  const pulse = Math.max(0, 1 - Math.abs(f - c.fansi) / 16) + Math.max(0, 1 - Math.abs(f - c.deu) / 14);

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: K.night }}>
      <NightBg pulse={pulse} y={40} />
      {/* real protest footage when available; otherwise light and type only */}
      {/* the owner's protest clip, one continuous shot (victim photos, names and the banner blurred beforehand) */}
      {clips.length ? <ShotAt a={0} b={c.tara + 2} src={clips[0]} grade="day" zoom={[1.0, 1.06]} fadeOut={3} /> : null}
      {clips.length && f < c.tara + 2 ? (
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,9,19,0) 0%, rgba(5,9,19,0) 44%, rgba(5,9,19,.72) 58%, rgba(5,9,19,.9) 100%)" }} />
      ) : null}
      {f < c.tara ? <Beams strength={clips.length ? 0.3 : 1} /> : null}
      {partC && FOOT.bars ? <ShotAt a={c.apradhi - 2} b={c.end + 2} src={FOOT.bars} grade="night" zoom={[1.18, 1.06]} fadeIn={6} /> : null}
      <Shade top={0.55} bottom={0.75} />
      {partC ? <AbsoluteFill style={{ background: "rgba(5,9,19,.55)" }} /> : null}

      <AbsoluteFill style={{ transform: `translate(${shake.x}px, ${shake.y}px)` }}>
        {/* A: "बलात्कारीलाई फाँसी देऊ!" */}
        {f < c.every + 6 ? (
          <AbsoluteFill style={{ opacity: 1 - stackOut, transform: `translateY(${-stackOut * 120}px) scale(${1 - stackOut * 0.12})` }}>
            <div style={{ position: "absolute", top: 1010, left: 0, right: 0, textAlign: "center" }}>
              <Hit text="बलात्कारीलाई" at={c.rape} size={118} />
            </div>
            <div style={{ position: "absolute", top: 1140, left: 0, right: 0, textAlign: "center" }}>
              <Hit text="फाँसी" at={c.fansi} size={290} color="#ff3b30" ring />
            </div>
            <div style={{ position: "absolute", top: 1480, left: 0, right: 0, textAlign: "center" }}>
              <Hit text="दे!" at={c.deu} size={190} />
            </div>
          </AbsoluteFill>
        ) : null}

        {/* B: "हरेकपटक यही आवाज उठ्छ।" — the chant echoes */}
        {f >= c.every - 2 && f < c.tara + 2 ? (
          <>
            <Echo from={c.yahi - 4} to={c.tara - 4} />
            <div style={{ position: "absolute", top: 1180, left: 60, right: 60, opacity: interpolate(f, [c.tara - 6, c.tara + 2], [1, 0], clamp) }}>
              <SpokenLine
                words={[
                  ["हरेकपटक", c.every],
                  ["यही", c.yahi],
                  ["आवाज", c.aawaj],
                  ["उठ्छ।", c.uth],
                ]}
                size={96}
                hi={{ आवाज: "#ff5a52" }}
              />
            </div>
          </>
        ) : null}

        {/* C: "तर फाँसी दिन नमिल्ने देशमा" */}
        {partB ? (
          <AbsoluteFill style={{ opacity: interpolate(f, [c.apradhi - 6, c.apradhi], [1, 0], clamp) }}>
            <div style={{ position: "absolute", top: 430, left: 0, right: 0, textAlign: "center" }}>
              <Hit text="तर" at={c.tara} size={110} color="rgba(255,255,255,.85)" />
            </div>
            <div style={{ position: "absolute", top: 600, left: 0, right: 0, textAlign: "center" }}>
              <Hit text="फाँसी" at={c.fansi2} size={300} color="#fff" stroke />
            </div>
            <Slash at={c.na} width={640} top={800} />
            <div style={{ position: "absolute", top: 1080, left: 60, right: 60 }}>
              <SpokenLine
                words={[
                  ["दिन", c.din],
                  ["नमिल्ने", c.na],
                  ["देशमा", c.desh],
                ]}
                size={104}
                hi={{ नमिल्ने: "#ff5a52" }}
              />
            </div>
          </AbsoluteFill>
        ) : null}

        {/* D: "अपराधीलाई कानुनको डर कसरी पैदा गर्ने?" + the 3D question mark */}
        {partC ? (
          <>
            <div style={{ position: "absolute", top: 300, left: 50, right: 50 }}>
              <SpokenLine
                words={[
                  ["अपराधीलाई", c.apradhi],
                  ["कानुनको", c.kanun],
                ]}
                size={88}
              />
            </div>
            <div style={{ position: "absolute", top: 430, left: 0, right: 0, textAlign: "center" }}>
              <Hit text="डर" at={c.dar} size={300} color={K.goldHi} ring />
            </div>
            <div style={{ position: "absolute", top: 800, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
              <Q3D at={c.kasari - 2} size={430} />
            </div>
            <div style={{ position: "absolute", top: 1330, left: 50, right: 50 }}>
              <SpokenLine
                words={[
                  ["कसरी", c.kasari],
                  ["पैदा", c.paida],
                  ["गर्ने?", c.garne],
                ]}
                size={100}
                hi={{ "गर्ने?": K.goldHi }}
              />
            </div>
          </>
        ) : null}
      </AbsoluteFill>

      {clips.length && f < c.tara ? <Credit at={4} bottom={150}>फाइल भिडियो · न्याय माग्दै भएको प्रदर्शन · पीडितको तस्बिर र नाम धमिलो पारिएको</Credit> : null}
      <Flash at={c.fansi} color="#ff2a22" max={0.5} />
      <Flash at={c.tara} color="#000" max={0.6} dur={5} />
      <Flash at={c.apradhi - 2} color="#fff" max={0.25} dur={6} />
    </AbsoluteFill>
  );
};
