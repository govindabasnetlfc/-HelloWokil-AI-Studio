import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Grain } from "../traffic-jam/Chrome";
import { ease, ramp, useTrafficFonts } from "../traffic-jam/theme";
import { BrandLogo, L } from "../holidays/kit";
import { Bank, Eye, Land, Open, Swing, Three } from "./PartA";
import { Days, Dots, Form, Loan, Queue, Reason, What } from "./PartB";
import { Answer, Buy, Door, Outro, Poll, Road, Steps } from "./PartC";
import { Captions } from "./Captions";
import { Sound } from "./Sound";
import { scenes } from "./timing";

export const NARRATION = "narration/startup/take-final/audio.wav";
type How = "cut" | "up" | "left" | "zoom" | "iris";
// A scene arrives over the last one in one clean move, finished just after its first word starts.
const Shot: React.FC<{ a: number; b: number; how: How; children: React.ReactNode }> = ({ a, b, how, children }) => {
  const f = useCurrentFrame(), IN = how === "cut" ? 0 : 5;
  if (f < a - IN || f >= b + 6) return null;
  const p = how === "cut" ? 1 : ramp(f, a - IN, a + 5, ease.inOut);
  const st: React.CSSProperties = p >= 1 ? {} : { up: { transform: `translateY(${(1 - p) * 1920}px)`, boxShadow: "0 -40px 90px rgba(0,0,0,.55)" }, left: { transform: `translateX(${(1 - p) * 1080}px)`, boxShadow: "-40px 0 90px rgba(0,0,0,.55)" }, zoom: { opacity: Math.min(1, p * 1.4), transform: `scale(${1.22 - 0.22 * p})` }, iris: { clipPath: `circle(${p * 1180}px at 540px 860px)` }, cut: {} }[how];
  return <AbsoluteFill style={{ overflow: "hidden", ...st }}>{children}</AbsoluteFill>;
};
export const StartupReel: React.FC = () => {
  useTrafficFonts();
  const s = scenes();
  const S: [keyof typeof s, React.FC, How][] = [["open", Open, "cut"], ["land", Land, "left"], ["bank", Bank, "zoom"], ["three", Three, "up"], ["eye", Eye, "iris"], ["swing", Swing, "left"], ["loan", Loan, "up"], ["dots", Dots, "zoom"], ["queue", Queue, "iris"], ["what", What, "iris"], ["form", Form, "up"], ["days", Days, "left"], ["reason", Reason, "up"], ["buy", Buy, "left"], ["steps", Steps, "iris"], ["road", Road, "zoom"], ["door", Door, "zoom"], ["answer", Answer, "iris"], ["poll", Poll, "up"], ["outro", Outro, "zoom"]];
  return (
    <AbsoluteFill style={{ backgroundColor: L.night }}>
      {S.map(([k, C, how], i) => <Shot key={k} a={s[k]} b={i + 1 < S.length ? s[S[i + 1][0]] : s.fin + 9} how={how}><C /></Shot>)}
      <Captions hideFrom={s.outro} />
      <BrandLogo hideFrom={s.outro} />
      <Grain opacity={0.04} />
      <StartupSound />
    </AbsoluteFill>
  );
};
export const StartupSound: React.FC = () => <><Audio src={staticFile(NARRATION)} /><Sound /></>;
