import React from "react";
import { Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { ctaCues } from "./Film";
import { filmCues } from "./Opening";
import { boughtCues, lawCues, paidCues, smsCues, suggestCues, validityCues } from "./Story";
import { claimCues, fineCues, incomeCues, proofCues, slowCues } from "./Evidence";
import { netCues } from "./NetCues";
import { scenes } from "./timing";

// Every sound sits on a word or an action. Files: the logged Mixkit set in sfx/internet-4g/, "s:" the
// shared studio set in sfx/, "l:" our synthesized set in sfx/loadshedding/. Music: scripts/internet-4g/sound.py.
const src = (n: string) => staticFile(n.startsWith("s:") ? `sfx/${n.slice(2)}.wav` : n.startsWith("l:") ? `sfx/loadshedding/${n.slice(2)}.wav` : `sfx/internet-4g/${n}.wav`);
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

export const Sound: React.FC = () => {
  const s = scenes();
  const fl = filmCues(), bo = boughtCues(), va = validityCues(), n = netCues();
  const cm = claimCues(), inc = incomeCues(), la = lawCues(), fi = fineCues(), sl = slowCues(), pr = proofCues();
  const su = suggestCues(), sm = smsCues(), pa = paidCues(), ct = ctaCues();
  return (
    <>
      <Audio src={staticFile("reels/internet-4g/audio/bed.wav")} volume={0.27} />

      {/* the room: the meeting is running on frame 0, the mains hums … झ्याप्प, and it is really quiet */}
      <Amb a={0} b={fl.off} n="office-ambience-murmur-keys" v={0.28} i={1} o={1} />
      <Amb a={0} b={fl.off} n="electric-hum-low-100hz" v={0.05} i={1} o={1} />
      <Sfx at={0} n="call-join-tone" v={0.12} len={18} />
      <Sfx at={fl.off} n="light-switch-off-click" v={0.5} len={5} />
      <Sfx at={fl.off} n="l:switch-off" v={0.36} len={27} />
      <Sfx at={fl.off + 1} n="motor-wind-down-power-off" v={0.22} len={60} />
      <Sfx at={fl.off + 26} n="call-disconnected-tone" v={0.06} len={28} />
      <Amb a={fl.off} b={fl.bal} n="room-tone-low" v={0.06} />
      <Sfx at={fl.gayo + 24} n="error-negative-tap" v={0.07} len={12} />

      {/* his phone: Data on, 4G … and the wait */}
      <Sfx at={fl.data - 1} n="phone-tap-select" v={0.1} len={13} />
      <Sfx at={fl.load - 2} n="phone-tap-soft-tone" v={0.1} len={5} />
      <Sfx at={fl.load + 14} n="phone-tap-soft-tone" v={0.1} len={5} />
      <Sfx at={fl.phoneOut - 6} n="phone-tap-soft-tone" v={0.1} len={5} />

      {/* up, out of the door, the balcony */}
      <Sfx at={fl.rise} n="chair-wood-squeak" v={0.1} len={18} />
      <Sfx at={fl.rise + 12} n="footsteps-hard-floor-echo" v={0.5} len={30} />
      <Sfx at={fl.bal - 13} n="sliding-door-light-open" v={0.14} len={34} />
      <Amb a={fl.bal - 6} b={fl.stairs + 6} n="city-traffic-distant-ambience" v={0.13} i={14} o={10} />
      <Sfx at={fl.stop + 16} n="phone-tap-soft-tone" v={0.09} len={5} />

      {/* the stairs, the roof */}
      <Sfx at={fl.stairs - 4} n="footsteps-hard-floor-echo" v={0.95} len={fl.roof - fl.stairs + 6} />
      <Amb a={fl.roof - 5} b={fl.end} n="rooftop-wind-ambience" v={0.1} i={14} o={10} />
      <Amb a={fl.roof - 5} b={fl.end} n="city-traffic-distant-ambience" v={0.09} i={14} o={10} />
      <Sfx at={fl.roofline - 6} n="phone-tap-soft-tone" v={0.09} len={5} />
      <Sfx at={fl.wide} n="whoosh-air-sweep" v={0.07} len={24} />
      {/* every roof has one */}
      {[0, 7, 14, 21, 28, 36].map((d, i) => <Sfx key={d} at={fl.ask + 8 + d} n={i % 2 ? "sms-ping-2-dry-pop" : "sms-ping-1-bubble"} v={0.04} len={9} />)}

      {/* S05 bought it for what? */}
      <Sfx at={bo.a} n="whoosh-fast-sweep" v={0.12} len={20} />
      <Sfx at={bo.wifi} n="phone-tap-soft-tone" v={0.12} len={5} />
      <Sfx at={bo.no} n="error-negative-tap" v={0.12} len={11} />
      <Sfx at={bo.buy - 2} n="phone-tap-select" v={0.08} len={13} />
      <Sfx at={bo.buy + 6} n="confirmation-tone" v={0.08} len={24} />
      <Amb a={bo.wait - 8} b={bo.spin} n="clock-wall-tick-tock" v={0.12} i={3} o={3} />
      <Sfx at={bo.spin} n="whoosh-quick-accent" v={0.12} len={11} />
      <Sfx at={bo.q} n="s:hit" v={0.24} len={15} />

      {/* S07 network dies; validity never does */}
      <Sfx at={va.a} n="whoosh-air-sweep" v={0.1} len={22} />
      <Sfx at={va.down} n="device-fail-glitch" v={0.2} len={26} />
      <Sfx at={va.down} n="bass-hit-short" v={0.1} len={24} />
      <Sfx at={va.no} n="error-click" v={0.13} len={14} />
      <Sfx at={va.but - 6} n="whoosh-fast-sweep" v={0.12} len={20} />
      <Amb a={va.but} b={va.end} n="counter-ticking" v={0.5} i={3} o={3} />
      <Sfx at={va.val} n="success-software-tone" v={0.09} len={32} />
      <Sfx at={va.never} n="s:hit" v={0.22} len={15} />

      {/* S08 the neighbourhood: blackout wave, phones wake, the jam */}
      <Sfx at={n.start - 2} n="whoosh-windy-transition" v={0.12} len={50} />
      <Amb a={n.start} b={n.swoop} n="city-traffic-distant-ambience" v={0.07} />
      <Sfx at={n.out} n="l:switch-off" v={0.36} len={27} />
      <Sfx at={n.out + 2} n="motor-wind-down-power-off" v={0.2} len={50} />
      {[0, 7, 13].map((d) => <Sfx key={d} at={n.wifi + d} n="error-click" v={0.08} len={10} />)}
      <Sfx at={n.band} n="s:hit" v={0.2} len={15} />
      {[0, 6, 11, 16, 20, 24].map((d, i) => <Sfx key={d} at={n.phones + d} n={i % 2 ? "sms-ping-2-dry-pop" : "sms-ping-1-bubble"} v={0.05 + i * 0.008} len={9} />)}
      <Sfx at={n.capacity} n="switch-click-quick" v={0.18} len={6} />
      <Amb a={n.users} b={n.swoop + 6} n="data-scanner-blips" v={0.07} />
      <Sfx at={n.dherai - 2} n="electric-charge-swell" v={0.13} len={22} />
      <Sfx at={n.swoop} n="whoosh-fast-sweep" v={0.14} len={20} />
      <Amb a={n.network} b={n.battery + 6} n="road-traffic-ambience" v={0.14} i={5} />
      <Sfx at={n.traffic} n="car-horn-small" v={0.12} len={11} />
      <Sfx at={n.jam} n="car-horn-double" v={0.06} len={24} />
      <Sfx at={n.jam} n="bass-hit-short" v={0.06} len={26} />

      {/* S09 tower battery */}
      <Sfx at={n.battery} n="sliding-door-wooden" v={0.11} len={30} />
      <Amb a={n.battery + 4} b={n.dead} n="electric-hum-low-100hz" v={0.06} o={2} />
      <Sfx at={n.bhane - 6} n="battery-low-double-beep" v={0.07} len={13} />
      <Sfx at={n.bhane + 9} n="battery-low-double-beep" v={0.08} len={13} />
      <Sfx at={n.dead} n="l:switch-off" v={0.36} len={27} />
      <Sfx at={n.dead + 1} n="motor-wind-down-power-off" v={0.2} len={40} />

      {/* S10 the company's own claim, then the stopwatch */}
      <Sfx at={cm.from} n="newspaper-page-turn" v={0.16} len={34} />
      <Sfx at={cm.dive - 2} n="whoosh-air-sweep" v={0.12} len={22} />
      <Sfx at={cm.char} n="marker-line-squeak" v={0.3} len={11} />
      {[0, 6, 12, 18, 24].map((d) => <Sfx key={d} at={cm.paanch + d} n="s:tick" v={0.3} len={2} />)}
      <Sfx at={cm.backup} n="confirmation-tone" v={0.09} len={24} />
      <Sfx at={cm.split - 1} n="whoosh-fast-sweep" v={0.13} len={20} />
      <Sfx at={cm.batti} n="l:switch-off" v={0.32} len={27} />
      <Amb a={cm.five - 6} b={cm.data} n="clock-wall-tick-tock" v={0.14} i={2} o={2} />
      <Sfx at={cm.data} n="fail-system-beep" v={0.13} len={9} />
      <Sfx at={cm.kina} n="s:hit" v={0.26} len={15} />

      {/* S11 income reels, the slam, the shop before the tower */}
      <Amb a={inc.from + 4} b={inc.thaha} n="counter-ticking-electric" v={0.5} o={3} />
      <Sfx at={inc.thaha} n="switch-click-quick" v={0.16} len={6} />
      <Sfx at={inc.thaha + 6} n="switch-click-quick" v={0.18} len={6} />
      <Sfx at={inc.gata - 8} n="whoosh-fast-sweep" v={0.12} len={20} />
      {Array.from({ length: 9 }).map((_, i) => <Sfx key={i} at={inc.nau + i * 2.2} n="s:tick" v={0.3} len={2} />)}
      <Sfx at={inc.ntc - 2} n="papers-rustle" v={0.18} len={14} />
      <Sfx at={inc.ncell - 2} n="papers-rustle" v={0.18} len={14} skip={30} />
      <Sfx at={inc.slam} n="bass-hit-short" v={0.13} len={29} />
      <Sfx at={inc.arba} n="s:hit" v={0.24} len={15} />
      <Sfx at={inc.data1 - 2} n="whoosh-air-sweep" v={0.1} len={22} />
      <Sfx at={inc.bechnu} n="phone-tap-select" v={0.1} len={13} />
      <Sfx at={inc.tyo - 3} n="whoosh-quick-accent" v={0.1} len={11} />
      <Sfx at={inc.infra} n="error-negative-tap" v={0.13} len={11} />

      {/* S12 the real answer, then the official page: quiet hands, clear marks */}
      <Sfx at={la.a} n="whoosh-fast-sweep" v={0.1} len={20} />
      <Sfx at={la.a + 20} n="laptop-typing-burst-search" v={0.4} len={33} />
      <Sfx at={la.a + 54} n="phone-tap-select" v={0.12} len={13} />
      <Sfx at={la.a + 78} n="sms-ping-5-soft-ding" v={0.08} len={28} />
      <Sfx at={la.rule - 7} n="newspaper-page-turn" v={0.15} len={34} />
      <Sfx at={la.v - 8} n="newspaper-page-turn" v={0.13} len={26} />
      {[la.n11, la.pack, la.down, la.service, la.claim, la.fair].map((a) => <Sfx key={a} at={a} n="marker-line-squeak" v={0.24} len={11} />)}
      {[la.pack, la.down, la.service, la.claim].map((a) => <Sfx key={a} at={a + 2} n="s:pop" v={0.12} len={6} />)}
      <Sfx at={la.fair + 4} n="success-software-tone" v={0.1} len={40} />

      {/* S13 the Ncell decision */}
      <Sfx at={fi.tear} n="papers-rustle" v={0.3} len={18} />
      <Sfx at={fi.tear} n="news-intro-boom" v={0.14} len={50} skip={9} />
      <Sfx at={fi.clock} n="whoosh-air-sweep" v={0.11} len={22} />
      <Amb a={fi.teen} b={fi.rokiyo + 12} n="clock-wall-tick-tock" v={0.16} i={3} o={6} />
      <Sfx at={fi.ncell - 4} n="newspaper-page-turn" v={0.13} len={26} />
      <Sfx at={fi.stamp} n="bass-hit-short" v={0.11} len={22} />
      <Sfx at={fi.stamp} n="s:hit" v={0.15} len={15} />
      <Sfx at={fi.grahak - 2} n="whoosh-quick-accent" v={0.1} len={11} />
      <Sfx at={fi.thapi - 6} n="electric-charge-swell" v={0.12} len={22} />
      <Sfx at={fi.nirnaya} n="success-software-tone" v={0.09} len={24} />

      {/* S14 slow is not down */}
      <Sfx at={sl.tara} n="s:hit" v={0.16} len={15} />
      <Sfx at={sl.slow} n="signal-interference-glitch" v={0.08} len={18} />
      <Sfx at={sl.auto} n="switch-click-quick" v={0.12} len={6} />
      <Sfx at={sl.kshati} n="whoosh-quick-accent" v={0.09} len={11} />
      <Sfx at={sl.hoina} n="error-reject-tone" v={0.13} len={20} />

      {/* S15 checklist and complaint */}
      <Sfx at={pr.risa} n="l:vibrate" v={0.2} len={20} />
      <Sfx at={pr.flip} n="whoosh-quick-accent" v={0.11} len={11} />
      {[pr.samaya, pr.loc, pr.rec].map((a) => <Sfx key={a} at={a + 4} n="phone-tap-select" v={0.1} len={13} />)}
      <Sfx at={pr.rakhnus} n="confirmation-tone" v={0.07} len={22} />
      <Sfx at={pr.company} n="phone-keypad-taps" v={0.16} len={24} />
      <Sfx at={pr.number} n="papers-rustle" v={0.2} len={16} />
      <Sfx at={pr.nepal} n="laptop-typing-burst-search" v={0.4} len={36} />
      <Sfx at={pr.save} n="switch-click-quick" v={0.14} len={6} />

      {/* S16 a polite letter, a flood of offers, one quiet request */}
      <Sfx at={su.a} n="papers-rustle" v={0.22} len={20} />
      {Array.from({ length: 13 }).map((_, i) => <Sfx key={i} at={su.naya + i * 5.5} n={i % 2 ? "sms-ping-2-dry-pop" : "s:pop"} v={(i % 2 ? 0.06 : 0.12) + i * 0.003} len={6} />)}
      <Sfx at={su.net - 9} n="whoosh-air-sweep" v={0.12} len={22} />
      <Sfx at={su.net} n="error-click" v={0.1} len={12} />
      <Sfx at={su.tower} n="error-click" v={0.1} len={12} />
      <Sfx at={su.bat} n="error-click" v={0.1} len={12} />
      <Sfx at={su.fix} n="l:power-up" v={0.15} len={34} />

      {/* S16b SMS, SMS, SMS … and no internet */}
      {["sms-ping-1-bubble", "sms-ping-3-digital", "sms-ping-2-dry-pop", "sms-ping-5-soft-ding", "sms-ping-4-long-pop"].flatMap((q, i) => [0, 1].map((j) => <Sfx key={q + j} at={sm.sms - 8 + (i + j * 5) * 9.5} n={q} v={0.085} len={14} />))}
      <Sfx at={sm.gb} n="l:vibrate" v={0.18} len={20} />
      <Sfx at={sm.some - 4} n="whoosh-air-sweep" v={0.08} len={22} />
      <Sfx at={sm.works} n="confirmation-tone" v={0.07} len={24} />

      {/* S17 into the corner of the phone, then the full stop */}
      <Sfx at={pa.paisa} n="phone-tap-select" v={0.08} len={13} />
      <Sfx at={pa.corner - 2} n="sub-bass-knock-rise" v={0.16} len={32} />
      <Sfx at={pa.no} n="bass-hit-short" v={0.18} len={18} />
      <Sfx at={pa.no} n="fail-system-beep" v={0.11} len={9} />

      {/* CTA: vote, the lights return, comment, follow */}
      <Amb a={ct.a} b={ct.end} n="city-traffic-distant-ambience" v={0.08} />
      <Amb a={ct.a} b={ct.end} n="rooftop-wind-ambience" v={0.045} />
      <Sfx at={ct.ntc} n="s:pop" v={0.22} len={6} />
      <Sfx at={ct.ncell} n="s:pop" v={0.22} len={6} />
      <Sfx at={ct.both} n="s:pop" v={0.24} len={6} />
      <Sfx at={ct.power} n="electronics-power-up-hum" v={0.08} len={46} />
      <Sfx at={ct.power + 8} n="reconnect-chime-crystal" v={0.13} len={38} />
      <Sfx at={ct.comment - 10} n="laptop-typing-burst-search" v={0.4} len={26} />
      <Sfx at={ct.follow} n="phone-tap-select" v={0.13} len={13} />
      <Sfx at={s.outro - 3} n="whoosh-air-sweep" v={0.1} len={22} />
      <Sfx at={s.outro + 2} n="s:chime" v={0.14} len={42} />
    </>
  );
};
