import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Captions } from "./Captions";
import { C, Logo, ramp, useFonts } from "./kit";
import { SCENES } from "./scenes";
import { Sound } from "./Sound";
import { S } from "./timing";

export const NARRATION = "narration/data-security/take-final/audio.wav";

// "HelloWokil | हजुरहरूको डेटा कति सुरक्षित छ?" (landscape 1920×1080): one confidential paper travels through every
// security layer. Each scene is placed on the narration's own clock and melts into the next.
const Scene: React.FC<{ a: number; b: number; i: number; children: React.ReactNode }> = ({ a, b, i, children }) => {
  const f = useCurrentFrame();
  const X = 10;
  if (f < a - X || f >= b + X) return null;
  const pin = ramp(f, a - X, a + X), pout = 1 - ramp(f, b - X, b + X);
  const o = Math.min(pin, pout);
  return <AbsoluteFill style={{ opacity: o, transform: `scale(${1.03 - 0.03 * pin + 0.02 * (1 - pout)})`, zIndex: i }}>{children}</AbsoluteFill>;
};

export const DataSecurityReel: React.FC<{ silent?: boolean }> = ({ silent }) => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      {SCENES.map((s, i) => <Scene key={i} a={s.a} b={s.b} i={i}><Sequence layout="none">{s.el}</Sequence></Scene>)}
      <AbsoluteFill style={{ zIndex: 50 }}><Captions hideFrom={S.end} /><Logo hideFrom={S.end} /></AbsoluteFill>
      {!silent && <Audio src={staticFile(NARRATION)} />}
      {!silent && <Sound />}
    </AbsoluteFill>
  );
};
