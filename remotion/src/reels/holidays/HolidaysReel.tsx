import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Grain } from "../traffic-jam/Chrome";
import { ease, ramp, useTrafficFonts } from "../traffic-jam/theme";
import { BrandLogo, L, Range } from "./kit";
import { Open, Happy, Weekend } from "./Opening";
import { Respect } from "./Respect";
import { Bars, Rank, World } from "./World";
import { Kartik, Year } from "./Year";
import { Bank, Bill, Citizen, School } from "./Citizen";
import { Essential, Keep, Online, Review } from "./Solve";
import { Outro, Poll, Website } from "./End";
import { Captions } from "./Captions";
import { Sound } from "./Sound";
import { scenes } from "./timing";

export const NARRATION = "narration/holidays/take-final/audio.wav";

// A scene that comes in over the last one: one calm move, so the eye can follow.
const IN = 7, HOLD = 6;
const Shot: React.FC<{ a: number; b: number; how?: "up" | "fade" | "out" | "cut" | "left"; children: React.ReactNode }> = ({ a, b, how = "fade", children }) => {
  const f = useCurrentFrame();
  const i = how === "cut" ? 0 : IN;
  if (f < a - i || f >= b + HOLD) return null;
  const p = how === "cut" ? 1 : ramp(f, a - IN, a + HOLD, ease.inOut);
  const style: React.CSSProperties =
    p >= 1 ? {} : how === "up" ? { transform: `translateY(${(1 - p) * 1920}px)`, boxShadow: "0 -40px 90px rgba(0,0,0,.55)" } : how === "left" ? { transform: `translateX(${(1 - p) * 1080}px)`, boxShadow: "-40px 0 90px rgba(0,0,0,.55)" } : { opacity: Math.min(1, p * 1.25), transform: `scale(${how === "out" ? 1.16 - 0.16 * p : 1.05 - 0.05 * p})` };
  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};

// Every scene reads the absolute frame (Range / Shot only mount it), so cues are plain word frames.
export const HolidaysReel: React.FC = () => {
  useTrafficFonts();
  const s = scenes();
  return (
    <AbsoluteFill style={{ backgroundColor: L.night }}>
      <Range a={0} b={s.happy + HOLD}><Open /></Range>
      <Shot a={s.happy} b={s.weekend} how="up"><Happy /></Shot>
      <Shot a={s.weekend} b={s.respect}><Weekend /></Shot>
      <Shot a={s.respect} b={s.world}><Respect /></Shot>
      <Shot a={s.world} b={s.rank} how="out"><World /></Shot>
      <Shot a={s.rank} b={s.bars} how="up"><Rank /></Shot>
      <Shot a={s.bars} b={s.year}><Bars /></Shot>
      <Shot a={s.year} b={s.kartik} how="out"><Year /></Shot>
      <Shot a={s.kartik} b={s.citizen}><Kartik /></Shot>
      <Shot a={s.citizen} b={s.bill}><Citizen /></Shot>
      <Shot a={s.bill} b={s.school} how="left"><Bill /></Shot>
      <Shot a={s.school} b={s.bank} how="up"><School /></Shot>
      <Shot a={s.bank} b={s.keep} how="up"><Bank /></Shot>
      <Shot a={s.keep} b={s.review}><Keep /></Shot>
      <Shot a={s.review} b={s.essential}><Review /></Shot>
      <Shot a={s.essential} b={s.online}><Essential /></Shot>
      <Shot a={s.online} b={s.website} how="out"><Online /></Shot>
      <Shot a={s.website} b={s.poll}><Website /></Shot>
      <Shot a={s.poll} b={s.outro} how="up"><Poll /></Shot>
      <Shot a={s.outro} b={s.fin}><Outro /></Shot>
      <Captions hideFrom={s.outro} />
      <BrandLogo hideFrom={s.outro} />
      <Grain opacity={0.04} />
      <Audio src={staticFile(NARRATION)} />
      <Sound />
    </AbsoluteFill>
  );
};

// Sound only: the same mix without the pictures, so the audio render takes a couple of minutes.
export const HolidaysSound: React.FC = () => (
  <AbsoluteFill>
    <Audio src={staticFile(NARRATION)} />
    <Sound />
  </AbsoluteFill>
);
