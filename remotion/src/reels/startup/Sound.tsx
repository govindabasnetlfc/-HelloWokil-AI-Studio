import React from "react";
import { Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { airportCues, leaveCues } from "./Airport";
import { againCues, bankCues } from "./Bank";
import { askCues, speechCues } from "./End";
import { openCues } from "./Open";
import { scenes } from "./timing";

// Every sound sits on a word or an action. "h:" = synthesized for this reel (scripts/startup/sound.py),
// "s:" = shared studio set, "n:" = the logged Mixkit set in sfx/safe-nepal, the rest = the logged Mixkit
// set in sfx/internet-4g. No wind, wave or meme sounds.
const src = (n: string) => staticFile(n.startsWith("h:") ? `sfx/startup/${n.slice(2)}.wav` : n.startsWith("s:") ? `sfx/${n.slice(2)}.wav` : n.startsWith("n:") ? `sfx/safe-nepal/${n.slice(2)}.wav` : `sfx/internet-4g/${n}.wav`);
const Sfx: React.FC<{ at: number; n: string; v?: number; len?: number; skip?: number }> = ({ at: a, n, v = 0.12, len = 30, skip = 0 }) => (
  <Sequence from={Math.max(0, Math.round(a))} durationInFrames={len} layout="none" name={`sfx ${n}`}>
    <Audio src={src(n)} trimBefore={skip || undefined} volume={(f) => v * Math.min(1, (len - f) / 4)} />
  </Sequence>
);
const Amb: React.FC<{ a: number; b: number; n: string; v: number; i?: number; o?: number }> = ({ a, b, n, v, i = 8, o = 8 }) => (
  <Sequence from={Math.max(0, Math.round(a))} durationInFrames={Math.max(1, Math.round(b - a))} layout="none" name={`amb ${n}`}>
    <Audio src={src(n)} loop volume={(f) => v * Math.max(0, Math.min(1, (f + 1) / i, (b - a - f) / o))} />
  </Sequence>
);
const Ticks: React.FC<{ a: number; n: number; gap: number; v?: number }> = ({ a, n, gap, v = 0.09 }) => <>{Array.from({ length: n }).map((_, i) => <Sfx key={i} at={a + i * gap} n="h:tick-soft" v={v} len={4} />)}</>;

export const Sound: React.FC = () => {
  const s = scenes(), op = openCues(), bk = bankCues(), ag = againCues();
  const lv = leaveCues(), ai = airportCues(), sp = speechCues(), ak = askCues();
  return (
    <>
      <Audio src={staticFile("reels/startup/audio/bed.wav")} volume={(f) => 0.42 + 0.5 * Math.max(0, Math.min(1, (f - s.outro + 8) / 8))} />
      {/* 01 the idea glows, goes out, and the paper lands. Sound from the first frame. */}
      <Amb a={0} b={op.off} n="laptop-typing-steady" v={0.09} i={2} o={6} />
      <Sfx at={op.idea} n="h:bulb-on" v={0.18} len={15} />
      <Sfx at={op.off} n="light-switch-off-click" v={0.26} len={8} />
      <Sfx at={op.off + 1} n="h:bulb-off" v={0.24} len={18} />
      <Sfx at={op.slam} n="h:doc-slam" v={0.42} len={18} />
      <Sfx at={op.need} n="h:soft-impact" v={0.2} len={15} />

      {/* 02 the bank: a quiet room, the proposal crosses the counter, one question, three panels */}
      <Amb a={s.bank - 4} b={s.investor} n="office-ambience-murmur-keys" v={0.06} i={10} o={10} />
      <Sfx at={bk.give} n="papers-rustle" v={0.12} len={14} />
      <Sfx at={bk.lay + 8} n="n:paper-page-turn" v={0.12} len={20} />
      <Sfx at={bk.ask} n="h:soft-impact" v={0.26} len={15} />
      {bk.p.map((a) => <Sfx key={a} at={a} n="h:panel" v={0.15} len={9} />)}

      {/* 11 the same counter again: the question, a held breath, then his work */}
      <Amb a={s.again - 4} b={ag.askEnd} n="office-ambience-murmur-keys" v={0.06} i={10} o={6} />
      <Sfx at={2966} n="n:paper-page-turn" v={0.12} len={20} />
      <Sfx at={ag.ask} n="h:soft-impact" v={0.24} len={15} />
      <Sfx at={ag.box} n="h:soft-impact" v={0.26} len={15} />
      {ag.slips.map((a) => <Sfx key={a} at={a} n="h:tick-soft" v={0.11} len={4} />)}
      <Sfx at={ag.dash} n="h:panel" v={0.12} len={9} />
      <Sfx at={ag.hit} n="h:answer-hit" v={0.44} len={45} />

      {/* 03 the investor: two bubbles, the floor goes on "अरे", then the hardest word */}
      <Sfx at={336} n="laptop-typing-steady" v={0.07} len={24} />
      <Sfx at={362} n="n:phone-message-pop" v={0.14} len={10} />
      <Sfx at={391} n="n:phone-message-pop" v={0.14} len={10} />
      <Sfx at={443} n="n:impact-soft-deep" v={0.26} len={26} />
      {[455, 464].map((a) => <Sfx key={a} at={a} n="h:panel" v={0.11} len={9} />)}
      <Sfx at={483} n="h:doc-slam" v={0.22} len={18} />
      <Sfx at={493} n="h:soft-impact" v={0.2} len={15} />

      {/* 04 the loop: one note for each stop, climbing, and the wrong note when it comes back */}
      {[612, 629, 645, 661, 677].map((a, i) => <Sfx key={a} at={a} n={`h:node-${i + 1}`} v={0.17 + i * 0.012} len={15} />)}
      <Ticks a={550} n={4} gap={9} v={0.08} />
      <Sfx at={677} n="counter-ticking" v={0.1} len={19} />

      {/* 09 the journey */}
      <Sfx at={2113} n="h:bulb-on" v={0.2} len={15} />
      <Sfx at={2164} n="h:coin" v={0.14} len={10} /><Sfx at={2175} n="h:coin" v={0.16} len={10} />
      {[2192, 2206, 2214, 2230, 2240].map((a) => <Sfx key={a} at={a} n="switch-click-quick" v={0.12} len={6} />)}
      <Sfx at={2203} n="h:coin" v={0.14} len={10} /><Sfx at={2224} n="h:coin" v={0.18} len={10} />
      <Sfx at={2228} n="h:grow" v={0.12} len={16} />
      <Sfx at={2262} n="h:sparkle" v={0.17} len={12} />
      <Sfx at={2316} n="papers-rustle" v={0.12} len={14} />
      <Sfx at={2322} n="success-software-tone" v={0.13} len={26} />
      {[2371, 2378, 2385].map((a) => <Sfx key={a} at={a} n="s:pop" v={0.11} len={8} />)}
      {[2422, 2428, 2434, 2440, 2446].map((a, i) => <Sfx key={a} at={a} n="h:tick-soft" v={0.1 + i * 0.01} len={4} />)}
      {[2436, 2444, 2454].map((a) => <Sfx key={a} at={a} n="s:pop" v={0.1} len={8} />)}
      <Sfx at={2462} n="h:sparkle" v={0.16} len={12} />

      {/* 05 the fields, the coverage, the checklist, the battery (frames = where the picture moves) */}
      <Sfx at={708} n="h:panel" v={0.12} len={9} />
      <Sfx at={759} n="h:soft-impact" v={0.2} len={15} />
      <Sfx at={784} n="newspaper-page-turn" v={0.13} len={30} />
      <Sfx at={884} n="newspaper-page-turn" v={0.12} len={30} />
      {[817, 865, 875, 891, 906].map((a) => <Sfx key={a} at={a} n="marker-line-squeak" v={0.14} len={11} />)}
      {[936, 941, 946].map((a) => <Sfx key={a} at={a} n="h:tick-soft" v={0.1} len={4} />)}
      {[980, 990, 998].map((a) => <Sfx key={a} at={a} n="s:pop" v={0.12} len={8} />)}
      {[1011, 1023, 1034].map((a) => <Sfx key={a} at={a} n="error-negative-tap" v={0.09} len={10} />)}
      <Sfx at={1043} n="h:panel" v={0.1} len={9} />
      {[1062, 1070, 1078, 1086].map((a, i) => <Sfx key={a} at={a} n="h:drain" v={0.08 + i * 0.012} len={9} />)}
      <Sfx at={1092} n="battery-low-double-beep" v={0.2} len={13} />

      {/* 06 the loan: the lock falls, the counter, 922, this year */}
      <Sfx at={1144} n="h:doc-slam" v={0.2} len={16} />
      <Sfx at={1157} n="switch-click-quick" v={0.18} len={8} />
      <Sfx at={1177} n="h:soft-impact" v={0.16} len={15} />
      <Sfx at={1201} n="newspaper-page-turn" v={0.12} len={30} />
      <Sfx at={1232} n="marker-line-squeak" v={0.14} len={11} />
      <Ticks a={1226} n={15} gap={3} v={0.07} />
      <Sfx at={1282} n="newspaper-page-turn" v={0.11} len={30} />
      <Sfx at={1291} n="h:soft-impact" v={0.32} len={15} />
      <Sfx at={1320} n="marker-line-squeak" v={0.13} len={11} />
      <Sfx at={1330} n="newspaper-page-turn" v={0.1} len={30} />
      <Sfx at={1360} n="h:panel" v={0.13} len={9} />
      <Sfx at={1370} n="marker-line-squeak" v={0.14} len={11} />

      {/* 07 the real app: taps, typing, then दफा ४क(२) */}
      <Sfx at={1396} n="h:panel" v={0.09} len={9} />
      {[1412, 1459, 1474, 1503].map((a) => <Sfx key={a} at={a} n="phone-tap-select" v={0.15} len={8} />)}
      <Sfx at={1419} n="n:phone-typing" v={0.14} len={31} />
      <Sfx at={1487} n="n:phone-typing" v={0.12} len={10} />
      <Sfx at={1531} n="h:grow" v={0.1} len={14} />
      {[1533, 1551, 1587, 1623].map((a) => <Sfx key={a} at={a} n="marker-line-squeak" v={0.14} len={11} />)}
      {[1551, 1560, 1566].map((a) => <Sfx key={a + 0.5} at={a} n="s:pop" v={0.1} len={8} />)}
      <Sfx at={1614} n="h:soft-impact" v={0.18} len={15} />
      <Sfx at={1625} n="h:sparkle" v={0.12} len={12} />

      {/* 08 the centre: three cards, two empty pages, two panels */}
      <Sfx at={1670} n="h:panel" v={0.1} len={9} />
      {[1744, 1765, 1786].map((a) => <Sfx key={a} at={a} n="s:pop" v={0.12} len={8} />)}
      {[1751, 1776, 1805].map((a) => <Sfx key={a} at={a} n="h:coin" v={0.07} len={10} />)}
      <Sfx at={1831} n="laptop-typing-steady" v={0.12} len={17} />
      <Sfx at={1849} n="s:click" v={0.14} len={6} />
      <Sfx at={1887} n="data-scanner-blips" v={0.06} len={31} />
      <Sfx at={1905} n="h:soft-impact" v={0.18} len={15} />
      <Sfx at={1934} n="s:click" v={0.14} len={6} />
      <Sfx at={1954} n="data-scanner-blips" v={0.06} len={31} />
      <Sfx at={1964} n="h:soft-impact" v={0.18} len={15} />
      <Ticks a={2001} n={10} gap={3} v={0.07} />
      <Sfx at={2036} n="h:coin" v={0.08} len={10} />
      <Sfx at={2047} n="h:panel" v={0.1} len={9} />
      <Sfx at={2075} n="h:soft-impact" v={0.24} len={15} />

      {/* 10 the laptop shuts, the suitcase rolls, the door, the terminal */}
      <Sfx at={lv.shutEnd - 3} n="h:laptop-close" v={0.34} len={9} />
      <Sfx at={lv.up + 2} n="h:suitcase-wheels" v={0.13} len={70} />
      <Sfx at={lv.door - 12} n="sliding-door-light-open" v={0.09} len={24} />
      <Sfx at={ai.in - 2} n="h:terminal-chime" v={0.16} len={51} />
      <Amb a={ai.in - 6} b={ai.out} n="n:crowd-murmur-bed" v={0.05} i={10} o={18} />
      <Sfx at={ai.sil + 2} n="h:plane-far" v={0.13} len={78} />

      {/* 11 the speech, then real work */}
      <Sfx at={sp.line} n="h:soft-impact" v={0.22} len={15} />
      {sp.e.map((a, i) => <Sfx key={a} at={a} n="h:panel" v={0.11 - i * 0.016} len={9} />)}
      <Sfx at={sp.desh} n="h:sparkle" v={0.13} len={12} />
      <Sfx at={sp.ubhi} n="h:soft-impact" v={0.2} len={15} />

      {/* 12 the comment box, the four chips, the end card */}
      <Sfx at={s.ask - 2} n="phone-tap-soft-tone" v={0.1} len={6} />
      <Sfx at={ak.type} n="n:phone-typing" v={0.13} len={Math.max(10, ak.typeEnd - ak.type)} />
      <Sfx at={ak.idea} n="h:bulb-on" v={0.16} len={15} />
      {ak.chips.map((a) => <Sfx key={a} at={a} n="s:pop" v={0.13} len={8} />)}
      <Sfx at={s.outro} n="h:sparkle" v={0.18} len={12} />
      <Ticks a={s.outro + 4} n={5} gap={3} v={0.08} />
      <Sfx at={s.outro + 15} n="phone-tap-select" v={0.13} len={8} />
    </>
  );
};
