import React from "react";
import { Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { agendaFx } from "./Agenda";
import { buildFx } from "./Build";
import { daysFx } from "./Days";
import { endFx } from "./End";
import { fineFx } from "./Fine";
import { hookFx } from "./Hook";
import type { Fx } from "./kit";
import { lawFx } from "./Law";
import { loopFx } from "./Loop";
import { onlineFx } from "./Online";
import { orderFx } from "./Order";
import { S } from "./timing";
import { worldFx } from "./World";

// Every sound sits on a word or an action: each scene lists its own cues, this file only sets the level of each sound.
// Effects are made by scripts/photocopy/sound.py. No wind, wave, whoosh or meme sounds.
const LEVEL: Record<string, [number, number]> = {
  // name: [level, length in frames]
  buzz: [0.16, 11], click: [0.2, 6], coin: [0.13, 13], confirm: [0.15, 21], copier: [0.34, 57], data: [0.08, 24], ding: [0.15, 27], eject: [0.2, 13], error: [0.13, 15], flip: [0.2, 10], folder: [0.2, 22], key: [0.16, 13], marker: [0.15, 11],
  paper: [0.17, 17], pay: [0.16, 24], pop: [0.13, 9], printer: [0.16, 45], scooter: [0.2, 66], scroll: [0.15, 9], stamp: [0.27, 17], step: [0.15, 5], thud: [0.26, 18], tick: [0.1, 4], token: [0.17, 33], track: [0.13, 12], upload: [0.12, 17], verify: [0.18, 36],
};
const Amb: React.FC<{ a: number; b: number; n: string; v: number; i?: number; o?: number }> = ({ a, b, n, v, i = 10, o = 10 }) => (
  <Sequence from={Math.max(0, Math.round(a))} durationInFrames={Math.max(1, Math.round(b - a))} layout="none" name={`amb ${n}`}>
    <Audio src={staticFile(`sfx/internet-4g/${n}.wav`)} loop volume={(f) => v * Math.max(0, Math.min(1, (f + 1) / i, (b - a - f) / o))} />
  </Sequence>
);
export const allFx = (): Fx[] => [...hookFx(), ...loopFx(), ...onlineFx(), ...daysFx(), ...fineFx(), ...lawFx(), ...worldFx(), ...agendaFx(), ...buildFx(), ...orderFx(), ...endFx()];
export const Sound: React.FC = () => (
  <>
    <Audio src={staticFile("reels/photocopy/audio/bed.wav")} volume={(f) => 0.4 + 0.5 * Math.max(0, Math.min(1, (f - S.outro + 8) / 8))} />
    <Amb a={0} b={S.loop} n="road-traffic-ambience" v={0.05} i={3} />
    <Amb a={S.day1 + 40} b={S.fine} n="office-ambience-murmur-keys" v={0.07} />
    <Amb a={S.again} b={S.law} n="office-ambience-murmur-keys" v={0.06} />
    <Amb a={S.who} b={S.estonia} n="city-traffic-distant-ambience" v={0.05} />
    <Amb a={S.file} b={S.dream} n="office-ambience-murmur-keys" v={0.06} />
    <Amb a={S.dream} b={S.dream + 90} n="city-traffic-distant-ambience" v={0.05} />
    <Amb a={S.dream + 80} b={S.outro} n="office-ambience-murmur-keys" v={0.05} />
    {allFx().map((x, i) => {
      const [g, len] = LEVEL[x.s] ?? [0.12, 20], v = x.v ?? 0.8;
      return <Sequence key={i} from={Math.max(0, Math.round(x.f))} durationInFrames={len} layout="none" name={`sfx ${x.s}`}><Audio src={staticFile(`sfx/photocopy/${x.s}.wav`)} volume={(f) => g * v * Math.min(1, (len - f) / 4)} /></Sequence>;
    })}
  </>
);
