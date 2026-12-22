import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { Grain } from "../traffic-jam/Chrome";
import { useTrafficFonts } from "../traffic-jam/theme";
import { BrandLogo, L, Range } from "./kit";
import { Climb, Cta, Film, Outro } from "./Film";
import { Bought, Inside, Law, Paid, Sms, Suggest, Validity } from "./Story";
import { Battery, Hood } from "./Network";
import { Claim, Fine, Income, Proof, Slow } from "./Evidence";
import { Captions } from "./Captions";
import { Sound } from "./Sound";
import { scenes } from "./timing";

export const NARRATION = "narration/internet-4g/final/audio.wav";

// Every scene reads the absolute frame (Range only mounts it), so cues are plain word frames.
export const Internet4GReel: React.FC = () => {
  useTrafficFonts();
  const s = scenes();
  return (
    <AbsoluteFill style={{ backgroundColor: L.night }}>
      <Range a={0} b={s.bought}><Film /></Range>
      <Range a={s.bought} b={s.inside}><Bought /></Range>
      <Range a={s.inside} b={s.climb}><Inside /></Range>
      <Range a={s.climb} b={s.validity}><Climb /></Range>
      <Range a={s.validity} b={s.why}><Validity /></Range>
      <Range a={s.why} b={s.battery}><Hood /></Range>
      <Range a={s.battery} b={s.claim}><Battery /></Range>
      <Range a={s.claim} b={s.income}><Claim /></Range>
      <Range a={s.income} b={s.law}><Income /></Range>
      <Range a={s.law} b={s.fine}><Law /></Range>
      <Range a={s.fine} b={s.slow}><Fine /></Range>
      <Range a={s.slow} b={s.proof}><Slow /></Range>
      <Range a={s.proof} b={s.suggest}><Proof /></Range>
      <Range a={s.suggest} b={s.sms}><Suggest /></Range>
      <Range a={s.sms} b={s.paid}><Sms /></Range>
      <Range a={s.paid} b={s.cta}><Paid /></Range>
      <Range a={s.cta} b={s.outro}><Cta /></Range>
      <Range a={s.outro} b={s.fin}><Outro /></Range>
      <Captions hideFrom={s.outro} />
      <BrandLogo hideFrom={s.outro} />
      <Grain opacity={0.045} />
      <Audio src={staticFile(NARRATION)} />
      <Sound />
    </AbsoluteFill>
  );
};
