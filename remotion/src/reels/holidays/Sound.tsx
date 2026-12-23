import React from "react";
import { Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { happyCues, openCues, weekendCues } from "./Opening";
import { respectCues } from "./Respect";
import { barCues, rankCues, worldCues } from "./World";
import { kartikCues, yearCues } from "./Year";
import { bankCues, billCues, citizenCues, schoolCues } from "./Citizen";
import { essentialCues, keepCues, onlineCues, reviewCues } from "./Solve";
import { pollCues, siteCues } from "./End";
import { scenes } from "./timing";

// Every sound sits on a word or an action. "h:" = synthesized for this reel (scripts/holidays/sound.py),
// "s:" = shared studio set, "n:" = the logged Mixkit set in sfx/safe-nepal, the rest = the logged Mixkit
// set in sfx/internet-4g. Nothing but music and a soft sweep plays over the festivals.
const src = (n: string) => staticFile(n.startsWith("h:") ? `sfx/holidays/${n.slice(2)}.wav` : n.startsWith("s:") ? `sfx/${n.slice(2)}.wav` : n.startsWith("n:") ? `sfx/safe-nepal/${n.slice(2)}.wav` : `sfx/internet-4g/${n}.wav`);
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
const Ticks: React.FC<{ a: number; n: number; gap: number; v?: number }> = ({ a, n, gap, v = 0.09 }) => <>{Array.from({ length: n }).map((_, i) => <Sfx key={i} at={a + i * gap} n="h:tick-soft" v={v} len={5} />)}</>;

export const Sound: React.FC = () => {
  const s = scenes();
  const o = openCues(), h = happyCues(), w = weekendCues(), r = respectCues();
  const wo = worldCues(), ra = rankCues(), ba = barCues(), y = yearCues(), k = kartikCues();
  const ci = citizenCues(), bi = billCues(), sc = schoolCues(), bk = bankCues();
  const ke = keepCues(), re = reviewCues(), es = essentialCues(), on = onlineCues(), si = siteCues(), po = pollCues();
  return (
    <>
      <Audio src={staticFile("reels/holidays/audio/bed.wav")} volume={(f) => 0.42 + 0.5 * Math.max(0, Math.min(1, (f - s.outro + 8) / 8))} />

      {/* S01 the calendar: four stamps */}
      <Sfx at={0} n="h:page-flip" v={0.3} len={10} />
      <Sfx at={8} n="h:page-flip" v={0.2} len={10} />
      {o.c.map((a, i) => <Sfx key={a} at={a} n="h:stamp" v={0.26 + i * 0.03} len={8} />)}
      <Sfx at={o.four} n="h:grow" v={0.08} len={15} />
      <Sfx at={o.bida} n="h:sparkle" v={0.14} len={12} />

      {/* S02 three happy panels, S03 the stop */}
      {h.p.map((a) => <Sfx key={a} at={a - 3} n="whoosh-quick-accent" v={0.08} len={11} />)}
      {h.k.map((a) => <Sfx key={a} at={a} n="s:pop" v={0.12} len={8} />)}
      <Sfx at={h.all} n="n:whoosh-air-soft" v={0.1} len={18} />
      <Sfx at={h.allk} n="h:sparkle" v={0.15} len={12} />
      <Sfx at={h.wait} n="h:music-stop" v={0.42} len={19} />
      <Sfx at={h.ek} n="h:tick-soft" v={0.12} len={5} />

      {/* S04 two good days */}
      <Sfx at={s.weekend - 3} n="n:whoosh-air-soft" v={0.09} len={18} />
      <Ticks a={s.weekend + 6} n={7} gap={2} v={0.06} />
      <Sfx at={w.good} n="phone-tap-soft-tone" v={0.09} len={5} />
      {[w.rest, w.family, w.trip].map((a) => <Sfx key={a} at={a - 3} n="n:whoosh-air-soft" v={0.08} len={18} />)}

      {/* S04b the festivals: music only, one soft sweep in and one out */}
      <Sfx at={r.in - 4} n="n:whoosh-air-soft" v={0.09} len={18} />
      <Sfx at={r.ham - 5} n="n:whoosh-air-soft" v={0.09} len={18} />
      <Sfx at={r.sew} n="s:pop" v={0.08} len={8} />

      {/* S05–S07 the numbers */}
      <Sfx at={s.world - 4} n="whoosh-air-sweep" v={0.09} len={22} />
      <Ticks a={wo.n193 - 6} n={9} gap={3} />
      <Ticks a={wo.n168 - 6} n={9} gap={3} />
      <Sfx at={wo.sat} n="s:pop" v={0.1} len={8} /><Sfx at={wo.sun} n="s:pop" v={0.1} len={8} />
      <Sfx at={s.rank - 4} n="newspaper-page-turn" v={0.12} len={30} />
      <Sfx at={ra.wpr} n="marker-line-squeak" v={0.14} len={11} />
      <Sfx at={ra.y26} n="marker-line-squeak" v={0.14} len={11} />
      <Ticks a={ra.list} n={8} gap={4} v={0.07} />
      <Sfx at={ra.nepal} n="marker-line-squeak" v={0.2} len={11} />
      <Sfx at={ra.first} n="h:stamp" v={0.3} len={8} />
      <Sfx at={s.bars - 3} n="whoosh-quick-accent" v={0.08} len={11} />
      {[ba.us11, ba.sg11, ba.uk8].map((a) => <Sfx key={a} at={a - 8} n="h:grow" v={0.09} len={15} />)}
      <Sfx at={ba.np35 - 10} n="h:grow" v={0.16} len={15} />
      <Sfx at={ba.np35} n="h:soft-impact" v={0.3} len={15} />

      {/* S08 365 squares, S09 Kartik */}
      <Sfx at={s.year - 4} n="h:page-flip" v={0.24} len={10} />
      <Ticks a={y.w104 - 6} n={13} gap={2} v={0.08} />
      <Sfx at={y.dup} n="papers-rustle" v={0.1} len={16} />
      <Sfx at={y.gor - 4} n="newspaper-page-turn" v={0.13} len={30} />
      <Sfx at={y.ana} n="marker-line-squeak" v={0.18} len={11} />
      <Sfx at={y.n130} n="h:soft-impact" v={0.32} len={15} />
      <Sfx at={k.in - 2} n="h:page-flip" v={0.24} len={10} />
      <Ticks a={k.off} n={10} gap={2.6} v={0.08} />
      <Sfx at={k.n11} n="h:stamp" v={0.28} len={8} />

      {/* S10 the villager: bus, office, clock, four mornings */}
      <Amb a={ci.a - 4} b={ci.off + 8} n="h:bus-ride" v={0.12} i={6} o={10} />
      <Amb a={ci.a - 4} b={ci.off + 8} n="road-traffic-ambience" v={0.03} />
      <Sfx at={ci.arrive - 16} n="h:bus-door" v={0.14} len={15} />
      <Amb a={ci.arrive - 10} b={ci.desk} n="city-traffic-distant-ambience" v={0.035} />
      <Amb a={ci.desk - 4} b={ci.cal} n="office-ambience-murmur-keys" v={0.07} />
      <Sfx at={ci.desk} n="papers-rustle" v={0.14} len={16} />
      <Sfx at={ci.miss} n="h:stamp" v={0.32} len={8} />
      <Amb a={ci.cal - 2} b={ci.hotel} n="clock-wall-tick-tock" v={0.1} i={3} o={6} />
      <Sfx at={ci.mon - 4} n="h:page-flip" v={0.18} len={10} />
      {ci.red.map((a) => <Sfx key={a} at={a} n="h:tick-soft" v={0.12} len={5} />)}
      <Amb a={ci.hotel} b={ci.end} n="room-tone-low" v={0.03} />
      {ci.day.map((a) => <Sfx key={a} at={a - 3} n="h:page-flip" v={0.17} len={10} />)}

      {/* S11 holiday here, bill there */}
      <Sfx at={s.bill - 5} n="whoosh-quick-accent" v={0.08} len={11} />
      {bi.day.slice(1).map((a) => <Sfx key={a} at={a - 2} n="h:page-flip" v={0.15} len={10} />)}
      <Sfx at={bi.here - 6} n="whoosh-air-sweep" v={0.07} len={22} />
      <Sfx at={bi.rows[0]} n="h:receipt-print" v={0.16} len={27} />
      <Sfx at={bi.rows[3] - 2} n="h:receipt-print" v={0.13} len={20} />
      <Sfx at={bi.bill} n="h:soft-impact" v={0.28} len={15} />

      {/* S12 school, approval, interest */}
      <Sfx at={s.school - 5} n="h:page-flip" v={0.2} len={10} />
      {sc.off.map((a) => <Sfx key={a} at={a} n="h:tick-soft" v={0.1} len={5} />)}
      <Sfx at={sc.same} n="s:hit" v={0.16} len={15} />
      <Sfx at={s.bank - 5} n="whoosh-quick-accent" v={0.08} len={11} />
      <Sfx at={bk.stop} n="motor-wind-down-power-off" v={0.1} len={22} />
      <Amb a={bk.int - 6} b={bk.end} n="counter-ticking" v={0.3} i={3} o={5} />
      <Sfx at={bk.run} n="h:grow" v={0.1} len={15} />

      {/* S13 the suggestion: clean, positive */}
      <Sfx at={s.keep - 4} n="n:whoosh-air-soft" v={0.09} len={18} />
      <Sfx at={ke.two} n="phone-tap-select" v={0.09} len={13} />
      <Sfx at={ke.keep} n="confirmation-tone" v={0.09} len={24} />
      <Sfx at={s.review - 4} n="papers-rustle" v={0.13} len={16} />
      <Ticks a={re.ph + 6} n={3} gap={9} v={0.1} />
      <Sfx at={re.rev} n="h:soft-impact" v={0.22} len={15} />
      {[0, 6, 12, 18].map((d) => <Sfx key={d} at={es.ess + 3 + d} n="switch-click-quick" v={0.12} len={6} />)}
      <Sfx at={es.kaam - 4} n="s:pop" v={0.08} len={8} />
      <Sfx at={es.sys - 6} n="papers-rustle" v={0.12} len={16} />
      <Sfx at={es.sys + 4} n="marker-line-squeak" v={0.15} len={11} />
      <Sfx at={on.in - 4} n="whoosh-air-sweep" v={0.07} len={22} />
      {on.step.map((a) => <Sfx key={a} at={a} n="phone-tap-soft-tone" v={0.11} len={5} />)}
      <Sfx at={on.done} n="success-software-tone" v={0.12} len={32} />

      {/* S14 the website goes to sleep */}
      <Sfx at={si.click} n="s:click" v={0.24} len={8} />
      <Ticks a={si.click + 4} n={4} gap={3} v={0.07} />
      <Sfx at={si.click + 16} n="sms-ping-3-digital" v={0.1} len={20} />
      <Sfx at={si.lai + 6} n="h:snore" v={0.1} len={40} />

      {/* S15 three equal choices, S16 the brand */}
      <Sfx at={s.poll - 5} n="whoosh-quick-accent" v={0.08} len={11} />
      <Sfx at={po.a} n="h:choice-a" v={0.16} len={11} />
      <Sfx at={po.b} n="h:choice-b" v={0.16} len={11} />
      <Sfx at={po.c} n="h:choice-c" v={0.16} len={11} />
      <Sfx at={po.last - 16} n="n:phone-message-pop" v={0.14} len={16} />
      <Sfx at={s.outro - 3} n="n:whoosh-air-soft" v={0.12} len={18} />
      <Sfx at={s.outro + 2} n="h:sparkle" v={0.16} len={12} />
      <Sfx at={s.outro + 11} n="s:pop" v={0.12} len={8} />
    </>
  );
};
