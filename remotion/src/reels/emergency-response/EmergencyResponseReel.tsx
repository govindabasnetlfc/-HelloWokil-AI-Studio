import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Grain, Logo } from "../traffic-jam/Chrome";
import { C, F, useTrafficFonts } from "../traffic-jam/theme";
import { Captions } from "./Captions";
import { Delivery, deliveryCues } from "./Delivery";
import { Ending, LogoEnd, endingCues } from "./Ending";
import { Govt } from "./Govt";
import { Ledger, ledgerCues } from "./Ledger";
import { MapScene, mapCues } from "./MapScene";
import { Opening, openingCues } from "./Opening";
import { Sos, sosCues } from "./Sos";
import { Team, teamCues } from "./Team";
import { Turn } from "./Turn";
import { LOGO_FRAMES, VOICE_END, at, reelDuration, scenes } from "./timing";

// HelloWokil "Emergency Response" reel (1080x1920, 30 fps). The owner's locked script word for word;
// every beat sits on a word timestamp from words.json. Problem half dark (the sister's real notebook),
// solution half light (proposed systems, all labelled). Sound: voice first; clock ticks, a marker,
// soft UI clicks and confirmations; no sirens, no music.
export const NARRATION_DIR = "narration/emergency-response/take-final";
export const HAS_VOICE = true; // set once the approved take is in public/
export { reelDuration };

const SFX = (n: string) => staticFile(n.startsWith("sfx/") || n.startsWith("reels/") ? n : `reels/women-safety/sfx/${n}`);
const TJ = (n: string) => `reels/traffic-jam/sfx/${n}`;
// a background bed that fades in and out over its range
const Amb: React.FC<{ a: number; b: number; src: string; volume: number; fade?: number; from?: number }> = ({ a, b, src, volume, fade = 12, from = 0 }) => (
  <Sequence from={Math.max(0, a)} durationInFrames={Math.max(1, b - a)} layout="none" name={`amb ${src}`}>
    <Audio src={SFX(src)} trimBefore={from} volume={(fr) => volume * Math.min(1, fr / fade, (b - a - fr) / fade)} />
  </Sequence>
);
const Sfx: React.FC<{ at: number; src: string; volume?: number; len?: number }> = ({ at: a, src, volume = 0.2, len = 40 }) => (
  <Sequence from={Math.max(0, a)} durationInFrames={len} layout="none" name={`sfx ${src}`}>
    <Audio src={SFX(src)} volume={volume} />
  </Sequence>
);

const Range: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  return f >= a && f < b ? <>{children}</> : null;
};

export const EmergencyResponseReel: React.FC = () => {
  useTrafficFonts();
  const s = scenes();
  const o = openingCues();
  const d = deliveryCues();
  const m = mapCues();
  const so = sosCues();
  const t = teamCues();
  const l = ledgerCues();
  const e = endingCues();

  // captions are hidden where the same words are already on screen as big type
  const hidden: [number, number][] = [
    [o.sister - 2, o.dial],
    [o.why, s.food],
    [at("भयो भने") - 2, s.govt],
    [at("अब नागरिकको") - 4, s.ending],
    [at("जिन्दगीभरि") - 4, s.back],
    [e.last - 4, s.end + LOGO_FRAMES],
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink950, fontFamily: F.dev }}>
      <Range a={0} b={s.food + 4}>
        <Opening end={s.food + 4} />
      </Range>
      <Range a={s.food - 2} b={s.turn + 2}>
        <Delivery />
      </Range>
      <Range a={s.turn - 2} b={s.map + 6}>
        <Turn />
      </Range>
      <Range a={s.map - 2} b={s.sos + 2}>
        <MapScene />
      </Range>
      <Range a={s.sos - 2} b={s.team + 2}>
        <Sos />
      </Range>
      <Range a={s.team - 2} b={s.ledger + 2}>
        <Team />
      </Range>
      <Range a={s.ledger - 2} b={s.govt + 2}>
        <Ledger />
      </Range>
      <Range a={s.govt - 2} b={s.ending + 2}>
        <Govt />
      </Range>
      <Range a={s.ending - 2} b={s.end + 2}>
        <Ending />
      </Range>
      <Sequence from={s.end} durationInFrames={LOGO_FRAMES} name="logo">
        <LogoEnd />
      </Sequence>

      <Captions hidden={hidden} />
      <Logo hideFrom={s.end} />
      <Grain opacity={0.05} />

      {/* ---------- audio ---------- */}
      {HAS_VOICE ? <Audio src={staticFile(`${NARRATION_DIR}/audio.wav`)} /> : null}
      {/* soft synthesized music bed (A minor pad → C–G–Am–F with a quiet pluck → calm close), ducked under the words */}
      <Audio src={staticFile("reels/emergency-response/audio/bed.wav")} volume={0.28} />
      {/* opening: a clock tick and a marker stroke on every spoken time */}
      {o.t.map((x, i) => (
        <React.Fragment key={i}>
          <Sfx at={x} src="sfx/tick.wav" volume={0.22} len={12} />
          <Sfx at={x + 3} src="mixkit-2998-pen-marker-line.mp3" volume={0.07} len={18} />
        </React.Fragment>
      ))}
      <Sfx at={o.look - 2} src="mixkit-1530-paper-slide.mp3" volume={0.06} />
      <Sfx at={o.contact} src="phone-buzz.wav" volume={0.22} len={20} />
      <Sfx at={o.why + 2} src="mixkit-1530-paper-slide.mp3" volume={0.05} />
      {/* delivery vs emergency: UI clicks and notifications */}
      <Sfx at={d.where - 6} src="mixkit-1489-air-woosh.mp3" volume={0.05} len={20} />
      <Sfx at={d.where + 2} src="mixkit-2577-interface-device-click.mp3" volume={0.1} len={15} />
      <Sfx at={d.mins + 4} src="sfx/pop.wav" volume={0.08} len={15} />
      <Sfx at={d.live} src="mixkit-2577-interface-device-click.mp3" volume={0.1} len={15} />
      <Sfx at={d.split - 2} src="mixkit-1489-air-woosh.mp3" volume={0.06} len={20} />
      {/* a quiet Kathmandu street under the rider, gone once the phone takes over */}
      <Amb a={d.from} b={d.where + 10} src="mixkit-2930-city-traffic-ambience.mp3" volume={0.1} fade={10} from={60} />
      {/* the turn to solutions */}
      <Sfx at={at("आज solution") - 2} src="mixkit-1489-air-woosh.mp3" volume={0.06} len={24} />
      {/* solution 1: soft confirmations on the chips */}
      {[m.ktm, m.coord + 8, m.own + 6].map((x) => (
        <Sfx key={x} at={x} src="sfx/chime.wav" volume={0.07} len={30} />
      ))}
      <Sfx at={m.surkhet + 2} src="phone-buzz.wav" volume={0.18} len={18} />
      {/* solution 2: the long press, two alerts, a confirmation */}
      <Sfx at={so.press} src="mixkit-1117-classic-click.mp3" volume={0.1} len={15} />
      <Sfx at={so.police} src="sfx/pop.wav" volume={0.07} len={15} />
      <Sfx at={so.contact} src="sfx/pop.wav" volume={0.07} len={15} />
      <Sfx at={so.loc + 4} src={TJ("mixkit-2356-dry-pop.mp3")} volume={0.06} len={15} />
      <Sfx at={so.alert + 4} src="sfx/chime.wav" volume={0.08} len={30} />
      {/* solution 3 */}
      <Sfx at={t.complaint} src="sfx/pop.wav" volume={0.07} len={15} />
      <Sfx at={t.action + 4} src="sfx/chime.wav" volume={0.07} len={30} />
      <Amb a={t.risk} b={t.risk + 40} src={TJ("mixkit-2531-laptop-typing.mp3")} volume={0.06} fade={6} />
      {/* accountability: ticks land quietly; then "जिम्मेवार को?" lands with two clean impacts */}
      {[l.picked, l.when2, l.arrived + 2].map((x) => (
        <Sfx key={x} at={x} src="mixkit-2577-interface-device-click.mp3" volume={0.08} len={15} />
      ))}
      <Sfx at={l.ifso - 2} src={TJ("mixkit-1492-cinematic-whoosh-fast.mp3")} volume={0.05} len={40} />
      <Sfx at={l.who + 3} src={TJ("mixkit-772-quick-zoom-impact.mp3")} volume={0.09} len={36} />
      <Sfx at={l.ko + 3} src="sfx/hit.wav" volume={0.22} len={16} />
      {/* Kathmandu from above: the city, low */}
      <Amb a={s.govt} b={at("अब नागरिकको") + 6} src="mixkit-2930-city-traffic-ambience.mp3" volume={0.07} fade={14} from={300} />
      <Sfx at={s.govt + 2} src={TJ("mixkit-1490-fast-whoosh.mp3")} volume={0.05} len={20} />
      {/* ending: quiet ticks that slow down */}
      {endTicks(e.from, e.life, e.back).map((x) => (
        <Sfx key={x} at={x} src="sfx/tick.wav" volume={0.12} len={10} />
      ))}
    </AbsoluteFill>
  );
};

// the frames of the ending clock's ticks (same rule as the second hand in Ending.tsx)
const endTicks = (from: number, slow: number, stop: number) => {
  const out: number[] = [];
  for (let x = from + 30; x < slow; x += 30) out.push(x);
  let fr = slow, gap = 36;
  while (fr + gap < stop) {
    fr += gap;
    out.push(fr);
    gap += 12;
  }
  return out;
};

export const ER_DURATION = reelDuration();
export { VOICE_END };
