import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Grain } from "../traffic-jam/Chrome";
import { ease, ramp, useTrafficFonts } from "../traffic-jam/theme";
import { BrandLogo, L, Range } from "./kit";
import { Cta, Outro } from "./Film";
import { Film, Neighbours } from "./Opening";
import { Bought, Law, Paid, Sms, Suggest, Validity } from "./Story";
import { Battery, Hood } from "./Network";
import { Claim, Fine, Income, Proof, Slow } from "./Evidence";
import { Captions } from "./Captions";
import { Sound } from "./Sound";
import { scenes } from "./timing";

export const NARRATION = "narration/internet-4g/final/audio.wav";

// A scene that comes in over the last one: half a second, one calm move, so the eye can follow.
// up = slides up over it · fade = melts in · out = the camera pulls back into it
const IN = 9, HOLD = 7;
const Shot: React.FC<{ a: number; b: number; how?: "up" | "fade" | "out"; children: React.ReactNode }> = ({ a, b, how = "fade", children }) => {
  const f = useCurrentFrame();
  if (f < a - IN || f >= b + HOLD) return null;
  const p = ramp(f, a - IN, a + HOLD, ease.inOut);
  const style: React.CSSProperties = p >= 1 ? {} : how === "up" ? { transform: `translateY(${(1 - p) * 1920}px)`, boxShadow: "0 -40px 90px rgba(0,0,0,.55)" } : { opacity: Math.min(1, p * 1.25), transform: `scale(${how === "out" ? 1.16 - 0.16 * p : 1.05 - 0.05 * p})` };
  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};

// Every scene reads the absolute frame (Range only mounts it), so cues are plain word frames.
export const Internet4GReel: React.FC = () => {
  useTrafficFonts();
  const s = scenes();
  return (
    <AbsoluteFill style={{ backgroundColor: L.night }}>
      <Range a={0} b={s.ask + HOLD}><Film /></Range>
      <Shot a={s.ask} b={s.bought} how="out"><Neighbours /></Shot>
      <Shot a={s.bought} b={s.validity}><Bought /></Shot>
      <Shot a={s.validity} b={s.why}><Validity /></Shot>
      <Shot a={s.why} b={s.battery - HOLD}><Hood /></Shot>
      <Range a={s.battery} b={s.claim + HOLD}><Battery /></Range>
      <Shot a={s.claim} b={s.income} how="up"><Claim /></Shot>
      <Shot a={s.income} b={s.law}><Income /></Shot>
      <Shot a={s.law} b={s.fine}><Law /></Shot>
      <Shot a={s.fine} b={s.slow}><Fine /></Shot>
      <Shot a={s.slow} b={s.proof}><Slow /></Shot>
      <Shot a={s.proof} b={s.suggest}><Proof /></Shot>
      <Shot a={s.suggest} b={s.sms} how="up"><Suggest /></Shot>
      <Shot a={s.sms} b={s.paid}><Sms /></Shot>
      <Shot a={s.paid} b={s.cta}><Paid /></Shot>
      <Shot a={s.cta} b={s.outro} how="out"><Cta /></Shot>
      <Shot a={s.outro} b={s.fin}><Outro /></Shot>
      <Captions hideFrom={s.outro} />
      <BrandLogo hideFrom={s.outro} />
      <Grain opacity={0.045} />
      <Audio src={staticFile(NARRATION)} />
      <Sound />
    </AbsoluteFill>
  );
};

// Sound only: the same mix without the pictures, so the audio render takes a couple of minutes.
export const Internet4GSound: React.FC = () => (
  <AbsoluteFill>
    <Audio src={staticFile(NARRATION)} />
    <Sound />
  </AbsoluteFill>
);
