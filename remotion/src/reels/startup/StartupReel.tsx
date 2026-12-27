import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { Grain } from "../traffic-jam/Chrome";
import { useTrafficFonts } from "../traffic-jam/theme";
import { BrandLogo, L } from "./kit";
import { KEEP, Shot } from "./shot";
import { Open } from "./Open";
import { Again, Bank } from "./Bank";
import { Meeting } from "./Investor";
import { Loop } from "./Loop";
import { Agri, Farm } from "./Agri";
import { Loan } from "./Loan";
import { Law } from "./Law";
import { Site, Tubic, Versus } from "./Tubic";
import { Solve } from "./Solve";
import { Airport, Leave } from "./Airport";
import { Ask, Outro, Speech } from "./End";
import { Captions } from "./Captions";
import { Sound } from "./Sound";
import { scenes } from "./timing";

export const NARRATION = "narration/startup/take-final/audio.wav";

// Every scene reads the absolute frame (Shot only mounts it), so cues are plain word frames.
export const StartupReel: React.FC = () => {
  useTrafficFonts();
  const s = scenes();
  return (
    <AbsoluteFill style={{ backgroundColor: L.night }}>
      <Shot a={0} b={s.bank} how="cut"><Open /></Shot>
      <Shot a={s.bank} b={s.investor}><Bank /></Shot>
      <Shot a={s.investor} b={s.loop} how="left"><Meeting /></Shot>
      <Shot a={s.loop} b={s.agri} how="out"><Loop /></Shot>
      <Shot a={s.agri} b={s.farm}><Agri /></Shot>
      <Shot a={s.farm} b={s.loan}><Farm /></Shot>
      <Shot a={s.loan} b={s.law} how="up"><Loan /></Shot>
      <Shot a={s.law} b={s.tubic}><Law /></Shot>
      <Shot a={s.tubic} b={s.site}><Tubic /></Shot>
      <Shot a={s.site} b={s.versus} how="left"><Site /></Shot>
      <Shot a={s.versus} b={s.solve}><Versus /></Shot>
      <Shot a={s.solve} b={s.leave} how="out"><Solve /></Shot>
      <Shot a={s.leave} b={s.airport}><Leave /></Shot>
      <Shot a={s.airport} b={s.speech}><Airport /></Shot>
      <Shot a={s.speech} b={s.again}><Speech /></Shot>
      <Shot a={s.again} b={s.ask} how="out"><Again /></Shot>
      <Shot a={s.ask} b={s.outro} how="up"><Ask /></Shot>
      <Shot a={s.outro} b={s.fin - KEEP}><Outro /></Shot>
      <Captions hideFrom={s.outro} />
      <BrandLogo hideFrom={s.outro} />
      <Grain opacity={0.035} />
      <Audio src={staticFile(NARRATION)} />
      <Sound />
    </AbsoluteFill>
  );
};
