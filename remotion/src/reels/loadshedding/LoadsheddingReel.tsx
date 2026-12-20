import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { Grain } from "../traffic-jam/Chrome";
import { useTrafficFonts } from "../traffic-jam/theme";
import { BrandLogo, Range } from "./kit";
import { Hook } from "./Hook";
import { Households } from "./Households";
import { Demand, Split, Week } from "./Middle";
import { Bill, Notice, Zero } from "./Evidence";
import { Cta, DataCentre, Dreams, End, Flood, PM, People, Sms, Stunt, Vote } from "./Late";
import { Captions } from "./Captions";
import { Sound } from "./Sound";
import { scenes, reelDuration } from "./timing";

export const NARRATION = "narration/loadshedding/take-final/audio.wav";

export const LoadsheddingReel: React.FC = () => {
  useTrafficFonts();
  const s = scenes();
  return (
    <AbsoluteFill style={{ backgroundColor: "#040914" }}>
      <Range a={0} b={s.homes}><Hook /></Range>
      <Range a={s.homes} b={s.week}><Households /></Range>
      <Range a={s.week} b={s.demand}><Week /></Range>
      <Range a={s.demand} b={s.split}><Demand /></Range>
      <Range a={s.split} b={s.notice}><Split /></Range>
      <Range a={s.notice} b={s.bill}><Notice /></Range>
      <Range a={s.bill} b={s.zero}><Bill /></Range>
      <Range a={s.zero} b={s.dc}><Zero /></Range>
      <Range a={s.dc} b={s.pm}><DataCentre /></Range>
      <Range a={s.pm} b={s.dreams}><PM /></Range>
      <Range a={s.dreams} b={s.sms}><Dreams /></Range>
      <Range a={s.sms} b={s.flood}><Sms /></Range>
      <Range a={s.flood} b={s.people}><Flood /></Range>
      <Range a={s.people} b={s.stunt}><People /></Range>
      <Range a={s.stunt} b={s.vote}><Stunt /></Range>
      <Range a={s.vote} b={s.end}><Vote /></Range>
      <Range a={s.end} b={s.cta}><End /></Range>
      <Range a={s.cta} b={s.fin}><Cta /></Range>
      <Captions hideFrom={s.cta} />
      <BrandLogo hideFrom={s.cta} />
      <Grain opacity={0.05} />
      <Audio src={staticFile(NARRATION)} />
      <Sound />
    </AbsoluteFill>
  );
};
export { reelDuration };
void Sequence;
