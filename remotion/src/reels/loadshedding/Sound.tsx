import React from "react";
import { Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { hookCues } from "./Hook";
import { homesCues } from "./Households";
import { demandCues, splitCues, weekCues } from "./Middle";
import { billCues, noticeCues, zeroCues } from "./Evidence";
import { dcCues, floodCues, smsCues } from "./Late";
import { at, scenes } from "./timing";

// Every sound sits on a word timestamp. Own synthesized SFX (scripts/loadshedding/sound.py) in
// sfx/loadshedding/, the shared studio set in sfx/ and the logged Mixkit set in sfx/safe-nepal/.
const src = (n: string) => staticFile(n.includes("/") ? n : n.startsWith("sn:") ? `sfx/safe-nepal/${n.slice(3)}.wav` : `sfx/loadshedding/${n}.wav`);

const Sfx: React.FC<{ at: number; n: string; v?: number; len?: number }> = ({ at: a, n, v = 0.2, len = 40 }) => (
  <Sequence from={Math.max(0, Math.round(a))} durationInFrames={len} layout="none" name={`sfx ${n}`}>
    <Audio src={src(n)} volume={v} />
  </Sequence>
);
const Amb: React.FC<{ a: number; b: number; n: string; v: number; fade?: number }> = ({ a, b, n, v, fade = 12 }) => (
  <Sequence from={Math.max(0, a)} durationInFrames={Math.max(1, b - a)} layout="none" name={`amb ${n}`}>
    <Audio src={src(n)} loop volume={(fr) => v * Math.max(0, Math.min(1, fr / fade, (b - a - fr) / fade))} />
  </Sequence>
);

export const Sound: React.FC = () => {
  const s = scenes();
  const h = hookCues();
  const hm = homesCues();
  const wk = weekCues();
  const dm = demandCues();
  const sp = splitCues();
  const nt = noticeCues();
  const bl = billCues();
  const zr = zeroCues();
  const dc = dcCues();
  const sm = smsCues();
  const fl = floodCues();
  const ab = at("अब यही");
  return (
    <>
      <Audio src={staticFile("reels/loadshedding/audio/bed.wav")} volume={0.28} />

      {/* S01 night valley: city ambience, three switch-offs, the pole sparks */}
      <Amb a={0} b={hm.jhyapp + 2} n="sn:city-night-ambience" v={0.1} fade={8} />
      <Sfx at={h.off1} n="switch-off" v={0.22} len={27} />
      <Sfx at={h.off2} n="switch-off" v={0.24} len={27} />
      <Sfx at={h.off3} n="switch-off" v={0.28} len={27} />
      <Sfx at={h.off3} n="spark" v={0.16} len={15} />
      <Amb a={h.off3} b={h.off3 + 26} n="buzz" v={0.05} fade={6} />

      {/* S02 three homes: induction hum/stirring, page, door; all off on "झ्याप्प" */}
      <Sfx at={hm.khana} n="sfx/pop.wav" v={0.08} len={10} />
      <Sfx at={hm.padhne} n="sn:paper-page-turn" v={0.12} len={24} />
      <Sfx at={hm.office} n="sfx/click.wav" v={0.1} len={10} />
      <Sfx at={hm.jhyapp - 1} n="switch-off" v={0.34} len={27} />
      <Sfx at={hm.jhyapp} n="sn:impact-soft-deep" v={0.18} len={40} />

      {/* S03 calendar ticks, bulbs off */}
      <Sfx at={wk.from + 2} n="sn:whoosh-air-soft" v={0.1} len={20} />
      {Array.from({ length: 7 }).map((_, i) => (
        <Sfx key={i} at={wk.saat + 3 + i * 4} n="sfx/tick.wav" v={0.12} len={8} />
      ))}
      <Sfx at={wk.nagaeko - 2} n="sfx/swoosh.wav" v={0.08} len={20} />

      {/* S04 cold, heater click, load rising, the real headline */}
      <Sfx at={dm.jado} n="wind" v={0.08} len={40} />
      <Sfx at={dm.heater - 2} n="heater-click" v={0.22} len={36} />
      <Sfx at={dm.manche + 6} n="sn:paper-page-turn" v={0.1} len={24} />
      <Sfx at={dm.demand - 2} n="buzz" v={0.06} len={30} />

      {/* S05 split: calendar flip, the late bulb */}
      <Sfx at={sp.from + 2} n="sn:whoosh-air-soft" v={0.1} len={20} />
      <Sfx at={sp.jadoAye} n="sn:paper-page-turn" v={0.12} len={24} />
      <Sfx at={sp.real} n="sfx/chime.wav" v={0.08} len={30} />

      {/* S06 notice (paper), dusk cut, blackout, headline, ringing with no answer */}
      <Sfx at={nt.from + 2} n="sn:paper-page-turn-big" v={0.14} len={30} />
      <Sfx at={nt.notice + 6} n="sfx/pop.wav" v={0.1} len={10} />
      <Sfx at={nt.achanak - 1} n="switch-off" v={0.3} len={27} />
      <Sfx at={nt.achanak + 2} n="sn:impact-soft-deep" v={0.14} len={40} />
      <Sfx at={nt.phone - 2} n="sfx/ring.wav" v={0.14} len={20} />
      <Sfx at={nt.phone + 16} n="sfx/callend.wav" v={0.1} len={14} />

      {/* S07 billing machine gears, the penalty stamp; the empty system only spins */}
      <Amb a={bl.from} b={bl.tara} n="gears" v={0.08} />
      <Sfx at={bl.jariwana} n="sn:stamp-thud-substitute-wood-hit" v={0.24} len={16} />
      <Sfx at={bl.tara - 2} n="sfx/swoosh.wav" v={0.08} len={20} />
      <Sfx at={bl.kasai} n="sfx/hit.wav" v={0.08} len={14} />

      {/* S08 headline, the zero slam, the fall and the floor */}
      <Sfx at={zr.karya - 2} n="sn:paper-page-turn" v={0.12} len={24} />
      <Sfx at={zr.zero1} n="sn:impact-deep-whoosh" v={0.22} len={36} />
      <Sfx at={zr.dhanna} n="fall" v={0.18} len={33} />
      <Sfx at={zr.tala} n="sn:stamp-thud-substitute-wood-hit" v={0.28} len={16} />

      {/* S09 heater vs data centre */}
      <Sfx at={dc.heater - 2} n="heater-click" v={0.2} len={36} />
      <Amb a={dc.hamme} b={dc.uta} n="buzz" v={0.05} />
      <Sfx at={dc.uta - 1} n="sn:whoosh-cinematic" v={0.12} len={30} />
      <Sfx at={dc.store} n="sfx/hit.wav" v={0.12} len={14} />

      {/* S10–S11 calm; the dream badge; the badge boxed away */}
      <Sfx at={s.pm + 2} n="sn:whoosh-air-soft" v={0.08} len={20} />
      <Sfx at={at("सबैभन्दा")} n="sfx/chime.wav" v={0.1} len={30} />
      <Sfx at={at("बनाइहाल्नुपर्दैन।") + 2} n="sfx/swoosh.wav" v={0.1} len={20} />

      {/* S12 lights back on, the SMS arrives */}
      <Sfx at={sm.hos} n="power-up" v={0.24} len={39} />
      <Sfx at={sm.batti2 + 6} n="vibrate" v={0.18} len={21} />
      <Sfx at={sm.batti2 + 8} n="sn:phone-notification-soft" v={0.16} len={30} />
      <Sfx at={sm.kin} n="sfx/tick.wav" v={0.08} len={8} />
      <Sfx at={sm.kati + 6} n="sfx/tick.wav" v={0.08} len={8} />
      <Sfx at={sm.sms} n="sfx/tick.wav" v={0.08} len={8} />

      {/* S13 winter wind, soft */}
      <Amb a={fl.from} b={s.people + 4} n="wind" v={0.1} fade={14} />
      <Sfx at={fl.badhi + 6} n="sn:paper-page-turn" v={0.08} len={24} />

      {/* S14 people: murmur under the street */}
      <Amb a={s.people} b={s.stunt} n="sn:crowd-murmur-bed" v={0.07} fade={14} />
      <Sfx at={at("Frustration")} n="sfx/pop.wav" v={0.08} len={10} />
      <Sfx at={at("Frustration") + 6} n="sfx/pop.wav" v={0.07} len={10} />
      <Sfx at={at("Frustration") + 12} n="sfx/pop.wav" v={0.07} len={10} />

      {/* S15 speech, dream, stunt flashes, wall of screens */}
      <Sfx at={at("ठूला")} n="sn:impact-soft-deep" v={0.12} len={40} />
      <Sfx at={at("Stunt")} n="sn:stamp-thud-substitute-wood-hit" v={0.24} len={16} />
      <Sfx at={at("Stunt") + 1} n="shutters" v={0.16} len={48} />
      <Sfx at={at("हामीले") - 2} n="sfx/whoosh.wav" v={0.08} len={20} />

      {/* S15b the ballot */}
      <Sfx at={at("जिताएको") - 14} n="ballot" v={0.22} len={24} />
      <Sfx at={at("आशा")} n="sfx/chime.wav" v={0.08} len={30} />

      {/* S16 the valley comes back, cluster by cluster */}
      {Array.from({ length: 8 }).map((_, i) => (
        <Sfx key={i} at={ab + 2 + i * 8} n="power-up" v={0.1 + 0.015 * i} len={39} />
      ))}
      <Amb a={ab} b={s.cta} n="sn:city-night-ambience" v={0.08} fade={20} />

      {/* CTA */}
      <Sfx at={s.cta} n="sn:whoosh-air-soft" v={0.12} len={20} />
      <Sfx at={s.cta + 2} n="sfx/chime.wav" v={0.1} len={40} />
    </>
  );
};
