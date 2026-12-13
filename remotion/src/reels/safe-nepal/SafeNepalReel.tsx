import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Grain, Logo } from "../traffic-jam/Chrome";
import { C, F, useTrafficFonts } from "../traffic-jam/theme";
import { Blackmail, blackmailCues } from "./Blackmail";
import { Captions } from "./Captions";
import { Ending, LogoEnd, endingCues } from "./Ending";
import { Family, familyCues } from "./Family";
import { Govt, govtCues } from "./Govt";
import { Hook, hookCues } from "./Hook";
import { Law, lawCues } from "./Law";
import { Notice, noticeCues } from "./Notice";
import { Power, powerCues } from "./Power";
import { Research, researchCues } from "./Research";
import { School, schoolCues } from "./School";
import { Turn } from "./Turn";
import { Why, whyCues } from "./Why";
import { LOGO_FRAMES, VOICE_END, VOICE_OFFSET, VOICE_TRIM, at, reelDuration, scenes, toFrame } from "./timing";

// HelloWokil "सुरक्षित नेपाल कहिले?" (1080x1920, 30 fps). The approved condensed script, voice Viraj;
// every beat sits on a word timestamp from words.json. Problem half dark (protest, the Ministry's real
// notice, a fictional blackmail case, the law in the real HelloWokil app); from "त्यसो भए" the reel turns
// light (family, school, two studies, five proposals), dark again for power, and ends on a safe street.
export const NARRATION_DIR = "narration/safe-nepal/take-final";
export { reelDuration };

const SN = (n: string) => staticFile(n.includes("/") ? n : `sfx/safe-nepal/${n}`);
const Sfx: React.FC<{ at: number; src: string; volume?: number; len?: number }> = ({ at: a, src, volume = 0.2, len = 40 }) => (
  <Sequence from={Math.max(0, a)} durationInFrames={len} layout="none" name={`sfx ${src}`}>
    <Audio src={SN(src)} volume={volume} />
  </Sequence>
);
const Amb: React.FC<{ a: number; b: number; src: string; volume: number; fade?: number; from?: number }> = ({ a, b, src, volume, fade = 12, from = 0 }) => (
  <Sequence from={Math.max(0, a)} durationInFrames={Math.max(1, b - a)} layout="none" name={`amb ${src}`}>
    <Audio src={SN(src)} trimBefore={from} volume={(fr) => volume * Math.min(1, fr / fade, (b - a - fr) / fade)} />
  </Sequence>
);
const Range: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  return f >= a && f < b ? <>{children}</> : null;
};

export const SafeNepalReel: React.FC = () => {
  useTrafficFonts();
  const s = scenes();
  const h = hookCues();
  const n = noticeCues();
  const b = blackmailCues();
  const l = lawCues();
  const w = whyCues();
  const fa = familyCues();
  const sc = schoolCues();
  const r = researchCues();
  const g = govtCues();
  const p = powerCues();
  const e = endingCues();
  const end = s.end;

  const hidden: [number, number][] = [
    [0, n.kanun],
    [at("त्यसो भए") - 2, fa.end],
    [sc.rel - 2, sc.end],
    [p.ani - 2, p.end],
    [e.pahila - 2, end + LOGO_FRAMES],
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink950, fontFamily: F.dev }}>
      <Range a={0} b={n.akriti}>
        <Hook />
      </Range>
      <Range a={n.akriti} b={b.tara}>
        <Notice />
      </Range>
      <Range a={b.tara} b={l.rise + 20}>
        <Blackmail />
      </Range>
      <Range a={l.rise} b={w.ra}>
        <Law />
      </Range>
      <Range a={w.ra} b={w.end}>
        <Why />
      </Range>
      <Range a={w.end} b={fa.chhori - 4}>
        <Turn />
      </Range>
      <Range a={fa.chhori - 4} b={sc.school - 4}>
        <Family />
      </Range>
      <Range a={sc.school - 4} b={r.usa - 2}>
        <School />
      </Range>
      <Range a={r.usa - 2} b={g.ab - 2}>
        <Research />
      </Range>
      <Range a={g.ab - 2} b={p.ani - 2}>
        <Govt />
      </Range>
      <Range a={p.ani - 2} b={e.dakshin - 2}>
        <Power />
      </Range>
      <Range a={e.dakshin - 2} b={end + 2}>
        <Ending />
      </Range>
      <Sequence from={end} durationInFrames={LOGO_FRAMES} name="logo">
        <LogoEnd />
      </Sequence>

      <Captions hidden={hidden} />
      <Logo hideFrom={end} />
      <Grain opacity={0.05} />

      {/* ---------- audio ---------- */}
      {/* the real chant opens the reel; the narrator comes in on its last "फाँसी दे" (take trimmed before "हरेकपटक") */}
      <Sequence from={0} durationInFrames={198} layout="none" name="protest chant">
        <Audio
          src={SN("protest-chant.wav")}
          volume={(fr) => interpolate(fr, [0, 86, 96, 186, 198], [0.62, 0.62, 0.13, 0.1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
      </Sequence>
      <Sequence from={toFrame(VOICE_TRIM + VOICE_OFFSET)} layout="none" name="narration">
        <Audio src={staticFile(`${NARRATION_DIR}/audio.wav`)} trimBefore={toFrame(VOICE_TRIM)} />
      </Sequence>
      <Audio src={staticFile("reels/safe-nepal/audio/bed.wav")} volume={0.24} />
      {/* S01 protest: a low angry crowd under the cry, hits on the slams */}
      <Amb a={0} b={h.tara + 6} src="crowd-protest-angry-murmur.wav" volume={0.16} fade={8} />
      <Sfx at={h.fansi - 1} src="impact-deep-whoosh.wav" volume={0.32} len={40} />
      <Sfx at={h.deu} src="sfx/hit.wav" volume={0.2} len={16} />
      <Sfx at={h.tara - 1} src="impact-soft-deep.wav" volume={0.24} len={40} />
      <Sfx at={h.na} src="whoosh-air-soft.wav" volume={0.14} len={24} />
      <Sfx at={h.apradhi - 4} src="whoosh-cinematic.wav" volume={0.14} len={40} />
      <Sfx at={h.dar} src="impact-soft-deep.wav" volume={0.24} len={40} />
      {/* S02 notice */}
      <Sfx at={n.kanun + 10} src="paper-page-turn-big.wav" volume={0.22} len={40} />
      {[n.id, n.parents, n.written].map((x) => (
        <Sfx key={x} at={x} src="sfx/pop.wav" volume={0.08} len={15} />
      ))}
      <Sfx at={n.two - 4} src="paper-page-turn.wav" volume={0.18} len={30} />
      <Sfx at={n.written - 6} src="paper-page-turn.wav" volume={0.18} len={30} />
      <Sfx at={n.consent + 14} src="pen-signing-fast.wav" volume={0.18} len={24} />
      <Sfx at={n.ramro + 4} src="sfx/chime.wav" volume={0.08} len={30} />
      {/* S03 blackmail */}
      <Sfx at={b.tara} src="impact-soft-deep.wav" volume={0.22} len={40} />
      <Sfx at={b.blackmail + 1} src="phone-notification-soft.wav" volume={0.22} len={30} />
      <Amb a={b.blackmail} b={b.herau + 10} src="heartbeat-slow-low.wav" volume={0.16} fade={10} />
      <Sfx at={b.hotel - 2} src="whoosh-air-soft.wav" volume={0.1} len={24} />
      <Sfx at={b.kagaj + 6} src="pen-signing-scratch.wav" volume={0.16} len={40} />
      <Sfx at={b.ra - 2} src="sfx/hit.wav" volume={0.1} len={16} />
      {/* S04–S05 law in the app */}
      <Sfx at={l.rise} src="whoosh-cinematic.wav" volume={0.1} len={36} />
      <Amb a={l.rise + 12} b={l.rise + 28} src="phone-typing.wav" volume={0.14} fade={3} />
      {[l.rise + 31, l.swap41 + 4, l.swap16 + 6].map((x) => (
        <Sfx key={x} at={x} src="sfx/click.wav" volume={0.12} len={12} />
      ))}
      {[l.sat + 2, l.janma, l.hatya + 2, l.jiwan, l.mrityu].map((x) => (
        <Sfx key={x} at={x} src="sfx/scribble.wav" volume={0.05} len={16} />
      ))}
      <Sfx at={l.fansi} src="sfx/hit.wav" volume={0.14} len={16} />
      <Sfx at={w.ra - 2} src="whoosh-air-soft.wav" volume={0.12} len={24} />
      <Sfx at={w.commit - 2} src="sfx/chime.wav" volume={0.09} len={30} />
      {/* S06–S11 light half */}
      <Sfx at={at("त्यसो भए") - 2} src="whoosh-cinematic.wav" volume={0.1} len={40} />
      {[fa.chhoto, fa.rati, fa.chhora + 6].map((x) => (
        <Sfx key={x} at={x} src="sfx/pop.wav" volume={0.08} len={15} />
      ))}
      <Sfx at={fa.sikaincha + 6} src="impact-soft-deep.wav" volume={0.16} len={40} />
      {[sc.formula, sc.rejection, sc.consent, sc.rel].map((x) => (
        <Sfx key={x} at={x} src="chalk-line.wav" volume={0.18} len={24} />
      ))}
      <Sfx at={sc.kasle} src="sfx/hit.wav" volume={0.1} len={16} />
      <Sfx at={r.n26} src="sfx/pop.wav" volume={0.07} len={15} />
      <Sfx at={r.n21} src="sfx/chime.wav" volume={0.08} len={30} />
      <Sfx at={r.nepal - 6} src="whoosh-air-soft.wav" volume={0.12} len={24} />
      <Sfx at={r.n27} src="sfx/chime.wav" volume={0.08} len={30} />
      {[g.edu - 6, g.rape - 4, g.pramanit - 4, g.jel - 4, g.sajay - 4].map((x) => (
        <Sfx key={x} at={x} src="whoosh-air-soft.wav" volume={0.07} len={20} />
      ))}
      <Sfx at={g.banau} src="sfx/chime.wav" volume={0.07} len={30} />
      <Sfx at={g.anivarya} src="stamp-thud-substitute-wood-hit.wav" volume={0.22} len={20} />
      {/* S12 power */}
      {[p.paisa, p.power, p.political].map((x) => (
        <Sfx key={x} at={x} src="impact-soft-deep.wav" volume={0.18} len={30} />
      ))}
      <Sfx at={p.bhaePani - 2} src="whoosh-cinematic.wav" volume={0.12} len={36} />
      <Sfx at={p.dar} src="stamp-thud-substitute-wood-hit.wav" volume={0.3} len={20} />
      {/* S13 ending */}
      <Sfx at={e.surakshit - 2} src="sfx/chime.wav" volume={0.09} len={30} />
      <Amb a={e.kinaki - 4} b={end} src="city-night-ambience.wav" volume={0.1} fade={14} />
    </AbsoluteFill>
  );
};

export const SN_DURATION = reelDuration();
export { VOICE_END };
