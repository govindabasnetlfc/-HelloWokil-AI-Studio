import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { Grain, Logo } from "../traffic-jam/Chrome";
import { useTrafficFonts } from "../traffic-jam/theme";
import { Captions } from "./Captions";
import { Hook } from "./Hook";
import { News, Support } from "./News";
import { Range } from "./kit";
import { Server } from "./Server";
import { KhushiIntro, KhushiStamps, MeterTrack, Pothole, Traffic } from "./Khushi";
import { Form, Pharmacy, Water } from "./Khushi2";
import { Portal } from "./Portal";
import { Law } from "./Law";
import { Future } from "./Future";
import { Rocket } from "./Rocket";
import { Cta, Ending } from "./Ending";
import { scenes, reelDuration } from "./timing";
import { Sound } from "./Sound";

export const NARRATION = "narration/silicon-valley/take-d/audio.wav";

export const SiliconValleyReel: React.FC = () => {
  useTrafficFonts();
  const s = scenes();
  const seq = (from: number, to: number, name: string, el: React.ReactNode) => (
    <Sequence from={from} durationInFrames={Math.max(1, to - from)} name={name}>
      {el}
    </Sequence>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#030a18" }}>
      {seq(0, s.news, "01 hook", <Hook />)}
      <Range a={s.news} b={s.support}><News /></Range>
      <Range a={s.support} b={s.server}><Support /></Range>
      <Range a={s.server} b={s.portal}><Server /></Range>
      <Range a={s.portal} b={s.khushi}><Portal /></Range>
      <Range a={s.khushi} b={s.traffic}><KhushiIntro /></Range>
      <Range a={s.traffic} b={s.pothole}><Traffic /></Range>
      <Range a={s.pothole} b={s.pharmacy}><Pothole /></Range>
      <Range a={s.pharmacy} b={s.water}><Pharmacy /></Range>
      <Range a={s.water} b={s.form}><Water /></Range>
      <Range a={s.form} b={s.law}><Form /></Range>
      <Range a={s.khushi} b={s.law}><MeterTrack /><KhushiStamps /></Range>
      <Range a={s.law} b={s.future}><Law /></Range>
      <Range a={s.future} b={s.rocket}><Future /></Range>
      <Range a={s.rocket} b={s.ending}><Rocket /></Range>
      <Range a={s.ending} b={s.cta}><Ending /></Range>
      {seq(s.cta, s.end, "15 cta", <Cta />)}
      <Captions hidden={[[0, s.news + 6]]} hideFrom={s.cta} />
      <Logo hideFrom={s.cta} />
      <Grain opacity={0.05} />
      <Audio src={staticFile(NARRATION)} />
      <Sound />
    </AbsoluteFill>
  );
};
export { reelDuration };
