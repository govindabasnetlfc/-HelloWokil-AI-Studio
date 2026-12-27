import React from "react";
import { Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { airportCues, leaveCues } from "./Airport";
import { againCues, bankCues } from "./Bank";
import { askCues, speechCues } from "./End";
import { openCues } from "./Open";
import { scenes } from "./timing";

// Every sound sits on a word or an action. "h:" = synthesized for this reel (scripts/startup/sound.py),
// "s:" = shared studio set, "y:" = the holiday reel's set, "n:" = the logged Mixkit set in sfx/safe-nepal, the rest = the logged Mixkit
// set in sfx/internet-4g. No wind, wave or meme sounds.
const src = (n: string) => staticFile(n.startsWith("h:") ? `sfx/startup/${n.slice(2)}.wav` : n.startsWith("y:") ? `sfx/holidays/${n.slice(2)}.wav` : n.startsWith("s:") ? `sfx/${n.slice(2)}.wav` : n.startsWith("n:") ? `sfx/safe-nepal/${n.slice(2)}.wav` : `sfx/internet-4g/${n}.wav`);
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

      <Sfx at={op.slam} n="h:glass-crack" v={0.2} len={16} />

      {/* the moves between scenes: each has a small sound of its own, never a whoosh */}
      <Sfx at={s.bank - 8} n="h:grow" v={0.11} len={16} />
      {[s.investor, s.tubic, s.again].map((a) => <Sfx key={a} at={a - 3} n="h:panel" v={0.12} len={9} />)}
      <Sfx at={s.agri - 6} n="h:grow" v={0.12} len={16} />
      <Sfx at={s.farm - 6} n="y:page-flip" v={0.2} len={16} />
      <Ticks a={s.loan - 8} n={6} gap={3} v={0.09} />
      <Sfx at={s.law - 6} n="y:page-flip" v={0.16} len={16} />
      <Ticks a={s.site - 8} n={6} gap={3} v={0.08} />
      <Sfx at={s.versus - 2} n="h:panel" v={0.11} len={9} />
      <Sfx at={s.solve - 9} n="h:glass-crack" v={0.17} len={16} />
      <Sfx at={s.solve - 1} n="h:soft-impact" v={0.2} len={15} />
      <Sfx at={s.leave - 6} n="h:bulb-off" v={0.16} len={18} />

      {/* 02 the bank: a quiet room, the proposal crosses the counter, one question, three panels */}
      <Amb a={s.bank - 4} b={s.investor} n="office-ambience-murmur-keys" v={0.06} i={10} o={10} />
      <Sfx at={bk.give} n="papers-rustle" v={0.12} len={14} />
      <Sfx at={bk.lay + 8} n="n:paper-page-turn" v={0.12} len={20} />
      <Sfx at={bk.ask} n="h:soft-impact" v={0.26} len={15} />
      {bk.p.map((a) => <Sfx key={a} at={a} n="h:panel" v={0.15} len={9} />)}

      {/* 11 the same counter again: the question, a held breath, then his work */}
      <Amb a={s.again - 4} b={ag.askEnd} n="office-ambience-murmur-keys" v={0.06} i={10} o={6} />
      <Sfx at={3470} n="n:paper-page-turn" v={0.12} len={20} />
      <Sfx at={ag.ask} n="h:soft-impact" v={0.24} len={15} />
      <Sfx at={ag.box} n="h:soft-impact" v={0.26} len={15} />
      {ag.slips.map((a) => <Sfx key={a} at={a} n="h:tick-soft" v={0.11} len={4} />)}
      <Sfx at={ag.dash} n="h:panel" v={0.12} len={9} />
      <Sfx at={ag.hit} n="h:answer-hit" v={0.24} len={45} />

      {/* 03 the investor: two bubbles, the floor goes on "अरे", then the hardest word */}
      <Sfx at={405} n="laptop-typing-steady" v={0.07} len={24} />
      <Sfx at={438} n="n:phone-message-pop" v={0.14} len={10} />
      <Sfx at={478} n="n:phone-message-pop" v={0.14} len={10} />
      <Sfx at={538} n="n:impact-soft-deep" v={0.26} len={26} />
      {[557, 566].map((a) => <Sfx key={a} at={a} n="h:panel" v={0.11} len={9} />)}
      <Sfx at={588} n="h:doc-slam" v={0.22} len={18} />
      <Sfx at={598} n="h:soft-impact" v={0.2} len={15} />

      {/* 04 the loop: one note for each stop, climbing, and the wrong note when it comes back */}
      {[740, 760, 777, 796, 816].map((a, i) => <Sfx key={a} at={a} n={`h:node-${i + 1}`} v={0.17 + i * 0.012} len={15} />)}
      <Ticks a={665} n={4} gap={9} v={0.08} />
      <Sfx at={816} n="counter-ticking" v={0.1} len={19} />

      {/* 09 the journey */}
      <Sfx at={2493} n="h:bulb-on" v={0.2} len={15} />
      <Sfx at={2548} n="h:coin" v={0.14} len={10} /><Sfx at={2560} n="h:coin" v={0.16} len={10} />
      {[2575, 2597, 2606, 2624, 2637].map((a) => <Sfx key={a} at={a} n="switch-click-quick" v={0.12} len={6} />)}
      <Sfx at={2594} n="h:coin" v={0.14} len={10} /><Sfx at={2617} n="h:coin" v={0.18} len={10} />
      <Sfx at={2621} n="h:grow" v={0.12} len={16} />
      <Sfx at={2660} n="h:sparkle" v={0.17} len={12} />
      <Sfx at={2719} n="papers-rustle" v={0.12} len={14} />
      <Sfx at={2727} n="success-software-tone" v={0.13} len={26} />
      {[2782, 2789, 2797].map((a) => <Sfx key={a} at={a} n="s:pop" v={0.11} len={8} />)}
      {[2839, 2850, 2856, 2862, 2869].map((a, i) => <Sfx key={a} at={a} n="h:tick-soft" v={0.1 + i * 0.01} len={4} />)}
      {[2858, 2867, 2878].map((a) => <Sfx key={a} at={a} n="s:pop" v={0.1} len={8} />)}
      <Sfx at={2889} n="h:sparkle" v={0.16} len={12} />

      {/* 05 the fields, the coverage, the checklist, the battery (frames = where the picture moves) */}
      <Sfx at={859} n="h:panel" v={0.12} len={9} />
      <Sfx at={920} n="h:soft-impact" v={0.2} len={15} />
      <Sfx at={948} n="newspaper-page-turn" v={0.13} len={30} />
      <Sfx at={1064} n="newspaper-page-turn" v={0.12} len={30} />
      {[991, 1044, 1055, 1072, 1088].map((a) => <Sfx key={a} at={a} n="marker-line-squeak" v={0.14} len={11} />)}
      {[1126, 1132, 1138].map((a) => <Sfx key={a} at={a} n="h:tick-soft" v={0.1} len={4} />)}
      {[1175, 1186, 1194].map((a) => <Sfx key={a} at={a} n="s:pop" v={0.12} len={8} />)}
      {[1208, 1222, 1233].map((a) => <Sfx key={a} at={a} n="error-negative-tap" v={0.09} len={10} />)}
      <Sfx at={1245} n="h:panel" v={0.1} len={9} />
      {[1265, 1274, 1284, 1292].map((a, i) => <Sfx key={a} at={a} n="h:drain" v={0.08 + i * 0.012} len={9} />)}
      <Sfx at={1298} n="battery-low-double-beep" v={0.2} len={13} />

      {/* 06 the loan: the lock falls, the counter, 922, this year */}
      <Sfx at={1363} n="h:doc-slam" v={0.2} len={16} />
      <Sfx at={1377} n="switch-click-quick" v={0.18} len={8} />
      <Sfx at={1399} n="h:soft-impact" v={0.16} len={15} />
      <Sfx at={1429} n="newspaper-page-turn" v={0.12} len={30} />
      <Sfx at={1464} n="marker-line-squeak" v={0.14} len={11} />
      <Ticks a={1458} n={15} gap={3} v={0.07} />
      <Sfx at={1518} n="newspaper-page-turn" v={0.11} len={30} />
      <Sfx at={1530} n="h:soft-impact" v={0.32} len={15} />
      <Sfx at={1562} n="marker-line-squeak" v={0.13} len={11} />
      <Sfx at={1572} n="newspaper-page-turn" v={0.1} len={30} />
      <Sfx at={1613} n="h:panel" v={0.13} len={9} />
      <Sfx at={1624} n="marker-line-squeak" v={0.14} len={11} />

      {/* 07 the real app: taps, typing, then दफा ४क(२) */}
      <Sfx at={1651} n="h:panel" v={0.09} len={9} />
      {[1677, 1728, 1745, 1776].map((a) => <Sfx key={a} at={a} n="phone-tap-select" v={0.15} len={8} />)}
      <Sfx at={1684} n="n:phone-typing" v={0.14} len={31} />
      <Sfx at={1759} n="n:phone-typing" v={0.12} len={10} />
      <Sfx at={1808} n="h:grow" v={0.1} len={14} />
      {[1810, 1832, 1873, 1912].map((a) => <Sfx key={a} at={a} n="marker-line-squeak" v={0.14} len={11} />)}
      {[1832, 1842, 1849].map((a) => <Sfx key={a + 0.5} at={a} n="s:pop" v={0.1} len={8} />)}
      <Sfx at={1902} n="h:soft-impact" v={0.18} len={15} />
      <Sfx at={1914} n="h:sparkle" v={0.12} len={12} />

      {/* 08 the centre: three cards, two empty pages, two panels */}
      <Sfx at={1960} n="h:panel" v={0.1} len={9} />
      {[2053, 2073, 2099].map((a) => <Sfx key={a} at={a} n="s:pop" v={0.12} len={8} />)}
      {[2061, 2090, 2123].map((a) => <Sfx key={a} at={a} n="h:coin" v={0.07} len={10} />)}
      <Sfx at={2159} n="laptop-typing-steady" v={0.12} len={17} />
      <Sfx at={2178} n="s:click" v={0.14} len={6} />
      <Sfx at={2225} n="data-scanner-blips" v={0.06} len={31} />
      <Sfx at={2245} n="h:soft-impact" v={0.18} len={15} />
      <Sfx at={2278} n="s:click" v={0.14} len={6} />
      <Sfx at={2302} n="data-scanner-blips" v={0.06} len={31} />
      <Sfx at={2312} n="h:soft-impact" v={0.18} len={15} />
      <Ticks a={2360} n={10} gap={3} v={0.07} />
      <Sfx at={2398} n="h:coin" v={0.08} len={10} />
      <Sfx at={2405} n="h:panel" v={0.1} len={9} />
      <Sfx at={2446} n="h:soft-impact" v={0.24} len={15} />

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
