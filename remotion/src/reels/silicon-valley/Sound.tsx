import React from "react";
import { Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { hookCues } from "./Hook";
import { newsCues, supportCues } from "./News";
import { serverCues } from "./Server";
import { khushiCues, introCues, potholeCues, trafficCues } from "./Khushi";
import { formCues, pharmacyCues, waterCues } from "./Khushi2";
import { portalCues } from "./Portal";
import { lawCues } from "./Law";
import { futureCues } from "./Future";
import { rocketCues } from "./Rocket";
import { endingCues } from "./Ending";
import { scenes } from "./timing";

// Every sound sits on a word timestamp. Own synthesized SFX (scripts/silicon-valley/sound.py) in
// sfx/silicon-valley/, the shared studio set in sfx/ and the logged Mixkit set in sfx/safe-nepal/.
const src = (n: string) =>
  staticFile(n.includes("/") ? n : n.startsWith("sn:") ? `sfx/safe-nepal/${n.slice(3)}.wav` : `sfx/silicon-valley/${n}.wav`);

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
  const nw = newsCues();
  const sp = supportCues();
  const sv = serverCues();
  const kh = khushiCues();
  const ki = introCues();
  const tr = trafficCues();
  const ph = potholeCues();
  const pm = pharmacyCues();
  const fm = formCues();
  const wt = waterCues();
  const po = portalCues();
  const lw = lawCues();
  const fu = futureCues();
  const rk = rocketCues();
  const en = endingCues();
  return (
    <>
      <Audio src={staticFile("reels/silicon-valley/audio/bed.wav")} volume={0.3} />

      {/* 01 hook: the cut to the tuin, the bridge, "बस्!". No river, no data-centre hum and no air whoosh under
          "सरकारको सपना" (the owner heard them as waves): only the voice and the music bed there. */}
      <Sfx at={h.janta - 6} n="glitch" v={0.13} len={8} />
      <Sfx at={h.janta - 1} n="sn:impact-deep-whoosh" v={0.2} len={36} />
      <Sfx at={h.janta + 1} n="sfx/hit.wav" v={0.1} len={14} />
      <Sfx at={h.pul} n="sfx/chime.wav" v={0.1} len={40} />
      <Sfx at={h.bas} n="sn:stamp-thud-substitute-wood-hit" v={0.26} len={14} />
      <Sfx at={h.bas + 1} n="thud" v={0.18} len={20} />

      {/* 02 news, 03 support */}
      <Sfx at={nw.from} n="sn:paper-page-turn-big" v={0.18} len={26} />
      <Sfx at={nw.sadhe} n="counter" v={0.12} len={36} />
      <Sfx at={nw.prastav + 4} n="sn:stamp-thud-substitute-wood-hit" v={0.24} len={12} />
      <Sfx at={sp.bilkul} n="sfx/pop.wav" v={0.12} len={8} />
      {[sp.inv, sp.job, sp.hun, sp.eco, sp.grow].map((x, i) => (
        <Sfx key={i} at={x} n="sfx/tick.wav" v={0.14} len={4} />
      ))}
      <Sfx at={sp.grow + 8} n="sfx/chime.wav" v={0.07} len={40} />

      {/* 04 server */}
      <Sfx at={sv.tar - 3} n="sn:whoosh-cinematic" v={0.14} />
      <Sfx at={sv.sarkar + 2} n="sn:phone-message-pop" v={0.16} len={14} />
      <Amb a={sv.world - 6} b={sv.hamro} n="data-hum" v={0.12} fade={8} />
      <Sfx at={sv.hamro - 3} n="sfx/whoosh.wav" v={0.16} len={20} />
      <Sfx at={sv.server} n="error" v={0.16} len={18} />
      <Sfx at={sv.server + 6} n="glitch" v={0.14} len={14} />
      <Sfx at={sv.chalai} n="sfx/pop.wav" v={0.14} len={8} />
      <Sfx at={sv.alikati - 2} n="sfx/swoosh.wav" v={0.12} len={12} />

      {/* 04b portal + customer care (satire) */}
      <Sfx at={po.from} n="sn:whoosh-air-soft" v={0.12} />
      <Sfx at={po.web} n="counter" v={0.1} len={40} />
      <Sfx at={po.bis} n="sfx/pop.wav" v={0.14} len={8} />
      <Sfx at={po.server - 2} n="error" v={0.15} len={18} />
      <Sfx at={po.server + 2} n="glitch" v={0.12} len={14} />
      <Sfx at={po.dn + 7} n="thud" v={0.22} len={20} />
      <Sfx at={po.cust - 5} n="sfx/swoosh.wav" v={0.12} len={12} />
      <Sfx at={po.phone} n="sfx/click.wav" v={0.16} len={4} />
      {[po.ghanti, po.baj1, po.baj2, po.baj2 + 14].map((x, i) => (
        <Sfx key={i} at={x} n="sfx/ring.wav" v={0.1} len={34} />
      ))}
      <Sfx at={po.kohi} n="sfx/callend.wav" v={0.16} len={16} />

      {/* 05 khushi intro */}
      <Sfx at={ki.from} n="sn:whoosh-air-soft" v={0.1} />
      <Sfx at={ki.pardaina} n="sfx/hit.wav" v={0.12} len={14} />

      {/* the khushi meter: one recognisable "हामी खुसी" sound, bigger on "झन् खुसी" */}
      {kh.k.slice(0, 4).map((x, i) => (
        <Sfx key={i} at={x} n="khushi" v={0.16} len={40} />
      ))}
      <Sfx at={kh.k[4]} n="khushi-big" v={0.2} len={60} />

      {/* 06 traffic */}
      <Sfx at={tr.batoma} n="horn" v={0.1} len={18} />
      <Sfx at={tr.dedh} n="counter" v={0.1} len={36} />
      <Sfx at={tr.jam} n="horn" v={0.12} len={18} />
      <Sfx at={tr.jam + 6} n="sfx/hit.wav" v={0.12} len={14} />

      {/* 07 pothole */}
      <Sfx at={ph.chhal - 2} n="sn:whoosh-air-soft" v={0.12} />
      <Sfx at={ph.khaldoma + 2} n="thud" v={0.22} len={18} />
      <Sfx at={ph.khaldoma + 3} n="splash" v={0.16} len={22} />
      <Sfx at={ph.bike} n="sfx/chime.wav" v={0.06} len={40} />

      {/* 08 hospital queue, then the pharmacy */}
      <Amb a={pm.from} b={pm.napare + 6} n="sn:crowd-murmur-bed" v={0.05} fade={8} />
      <Sfx at={pm.bihana} n="sfx/tick.wav" v={0.14} len={4} />
      <Sfx at={pm.napare + 2} n="sfx/chime.wav" v={0.06} len={30} />
      <Sfx at={pm.lekheko - 6} n="sfx/swoosh.wav" v={0.1} len={12} />
      <Sfx at={pm.lekheko} n="sn:pen-signing-fast" v={0.12} len={30} />
      <Sfx at={pm.pharm - 4} n="sfx/swoosh.wav" v={0.1} len={12} />
      <Sfx at={pm.pae} n="sfx/pop.wav" v={0.12} len={8} />

      {/* 11 form: the climax */}
      <Amb a={fm.online + 2} b={fm.bhari} n="sn:phone-typing" v={0.13} fade={3} />
      <Sfx at={fm.bhari + 2} n="sfx/click.wav" v={0.2} len={4} />
      <Sfx at={fm.bhari + 6} n="sfx/chime.wav" v={0.06} len={30} />
      <Sfx at={fm.pheri} n="tapestop" v={0.12} len={20} />
      <Sfx at={fm.print + 2} n="printer" v={0.16} len={20} />
      <Amb a={fm.line - 4} b={s.law} n="sn:crowd-murmur-bed" v={0.08} fade={6} />
      <Sfx at={fm.line - 4} n="sfx/whoosh.wav" v={0.12} len={20} />

      {/* 10 water */}
      {[0, 14, 28, 42].map((d) => (
        <Sfx key={d} at={wt.dhara + d} n="drip" v={0.14} len={12} />
      ))}
      <Sfx at={wt.cal} n="sn:paper-page-turn" v={0.16} len={12} />
      <Sfx at={wt.napare} n="water" v={0.16} len={72} />

      {/* 12 law */}
      <Sfx at={lw.from} n="sn:paper-page-turn-big" v={0.18} len={26} />
      {[lw.sarkari, lw.suvidha, lw.nagarik, lw.sunis].map((x, i) => (
        <Sfx key={i} at={x} n="sfx/scribble.wav" v={0.08} len={24} />
      ))}
      <Sfx at={lw.rajya} n="sfx/hit.wav" v={0.1} len={14} />

      {/* 13 future */}
      <Sfx at={fu.sarkar + 2} n="sn:phone-message-pop" v={0.16} len={14} />
      <Sfx at={fu.future - 2} n="sfx/swoosh.wav" v={0.12} len={12} />
      <Sfx at={fu.present - 2} n="sfx/swoosh.wav" v={0.12} len={12} />
      <Sfx at={fu.sahaj} n="sfx/chime.wav" v={0.08} len={40} />

      {/* 14 rocket, then the ambulance */}
      <Sfx at={rk.rocket} n="rocket" v={0.2} len={80} />
      <Sfx at={rk.chhainau} n="tapestop" v={0.14} len={20} />
      <Sfx at={rk.amb - 4} n="sn:whoosh-cinematic" v={0.14} />
      <Amb a={rk.amb} b={s.ending} n="siren" v={0.07} fade={14} />
      <Sfx at={rk.naad} n="sn:whoosh-air-soft" v={0.12} />

      {/* 15 ending, CTA */}
      <Sfx at={en.kharba} n="counter" v={0.12} len={36} />
      <Sfx at={en.hora} n="sfx/hit.wav" v={0.1} len={14} />
      <Sfx at={en.euta - 4} n="sn:whoosh-air-soft" v={0.1} />
      <Sfx at={s.cta} n="sn:impact-soft-deep" v={0.14} len={60} />
      <Sfx at={s.cta + 6} n="sfx/chime.wav" v={0.08} len={40} />
    </>
  );
};
