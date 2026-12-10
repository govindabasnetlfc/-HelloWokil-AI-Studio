import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Grain, Logo } from "../traffic-jam/Chrome";
import { C, F, useTrafficFonts } from "../traffic-jam/theme";
import { Aakriti } from "./Aakriti";
import { Captions } from "./Captions";
import { Cases } from "./Cases";
import { dispatchCues } from "./cues";
import { Dispatch } from "./Dispatch";
import { Street } from "./Street";
import { Ending, LogoReveal } from "./Ending";
import { Hook } from "./Hook";
import { Stats } from "./Stats";
import { Threat } from "./Threat";
import { LOGO_FRAMES, SILENCE, VOICE_END, at, reelDuration, scenes } from "./timing";

// HelloWokil social reel: blackmail, women's safety and emergency response (1080x1920, 30 fps).
// The owner's locked script word for word, voice "Aswin" (ElevenLabs eleven_v4, the traffic reel's
// voice). Every beat sits on a word timestamp from words.json. No music: voice, light street
// ambience, a phone vibration and muted clicks only.
export const NARRATION = staticFile("narration/women-safety/take-final3/audio.wav");
export { reelDuration };

const SFX = (n: string) => staticFile(`reels/women-safety/sfx/${n}`);
const Sfx: React.FC<{ at: number; src: string; volume?: number; len?: number; trim?: number }> = ({ at, src, volume = 0.2, len = 40, trim = 0 }) => (
  <Sequence from={at} durationInFrames={len} layout="none" name={`sfx ${src}`}>
    <Audio src={SFX(src)} volume={volume} trimBefore={trim} />
  </Sequence>
);

// Mount a scene only around its own range (frames inside stay absolute).
const Range: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  return f >= a && f < b ? <>{children}</> : null;
};

export const WomenSafetyReel: React.FC = () => {
  useTrafficFonts();
  const s = scenes();
  const d = dispatchCues();
  const help = at("सहयोग मागेको") - 8;
  const aaja = at("आज blackmail") - 6;
  const dar = at("डर");
  const head = at("headline");
  const family = at("परिवारका अनुसार") - 10;
  const but = at("तर परिवारको") - 6;
  const cut = at("यहाँ खुलेर") - 6;

  // light street ambience only under real footage; it drops at "मलाई डर" and stops at the freeze
  const amb = (fr: number) => {
    if (fr < dar) return 0.16;
    if (fr < head - 4) return 0.16 - 0.1 * Math.min(1, (fr - dar) / 25);
    if (fr < head + 4) return 0.06 * (1 - (fr - (head - 4)) / 8);
    if (fr >= family && fr < but) return 0.05;
    if (fr >= s.ending && fr < cut) return 0.1;
    if (fr >= cut && fr < VOICE_END) return 0.05 * (1 - (fr - cut) / Math.max(1, VOICE_END - cut));
    return 0;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink950, fontFamily: F.dev }}>
      <Range a={0} b={s.aakriti + 2}>
        <Hook end={s.aakriti + 2} />
      </Range>
      <Range a={s.aakriti - 2} b={s.us + 2}>
        <Aakriti from={s.aakriti} end={s.us + 2} />
      </Range>
      <Sequence from={d.from} durationInFrames={d.dur + 2} name="911 vs 100">
        <Dispatch c={d.c} />
      </Sequence>
      {/* the 911 / 100 story on the street, cut in around the operator's console */}
      <Range a={s.us - 2} b={at("operator") - 18}>
        <Street kind="us" />
      </Range>
      <Range a={at("तुरुन्त police") + 3} b={at("हाम्रो नेपालमा") - 6}>
        <Street kind="us" />
      </Range>
      <Range a={at("हाम्रो नेपालमा") - 6} b={at("उठ्यो भने पनि")}>
        <Street kind="np" />
      </Range>
      <Range a={at("सुन्नुपर्‍यो भने")} b={s.cases + 2}>
        <Street kind="np" />
      </Range>
      <Range a={s.cases - 2} b={s.stats + 2}>
        <Cases from={s.cases} end={s.stats + 2} />
      </Range>
      <Range a={s.stats - 2} b={s.threat + 2}>
        <Stats from={s.stats} end={s.threat + 2} />
      </Range>
      <Range a={s.threat - 2} b={s.ending + 2}>
        <Threat from={s.threat} end={s.ending + 2} />
      </Range>
      <Range a={s.ending - 2} b={s.end}>
        <Ending from={s.ending} end={s.end} />
      </Range>
      <Sequence from={s.end} durationInFrames={LOGO_FRAMES} name="logo">
        <LogoReveal />
      </Sequence>

      <Captions hideFrom={s.ending} hidden={[[0, s.aakriti], [help, s.us], [aaja, s.ending]]} />
      <Logo hideFrom={VOICE_END} />
      <Grain opacity={0.06} />

      {/* audio: voice first and clear */}
      <Audio src={NARRATION} />
      <Audio src={SFX("mixkit-2930-city-traffic-ambience.mp3")} volume={(fr) => amb(fr)} />
      {/* news cards: very soft paper */}
      <Sfx at={s.aakriti} src="mixkit-1530-paper-slide.mp3" volume={0.06} />
      <Sfx at={but} src="mixkit-1530-paper-slide.mp3" volume={0.06} />
      <Sfx at={s.cases} src="mixkit-1530-paper-slide.mp3" volume={0.06} />
      <Sfx at={at("गरिमा") - 10} src="mixkit-1530-paper-slide.mp3" volume={0.06} />
      {/* the phone in her hand: light vibration; the operator: muted clicks */}
      <Sfx at={d.from + d.c.dial + 2} src="phone-buzz.wav" volume={0.32} len={30} />
      <Sfx at={d.from + d.c.connect} src="mixkit-1117-classic-click.mp3" volume={0.1} len={15} />
      <Sfx at={d.from + d.c.location} src="mixkit-2577-interface-device-click.mp3" volume={0.08} len={15} />
      <Sfx at={d.from + d.c.danger} src="mixkit-2577-interface-device-click.mp3" volume={0.08} len={15} />
      <Sfx at={d.from + d.c.dial100 + 2} src="phone-buzz.wav" volume={0.3} len={20} />
      {/* Nepal: three tries — a buzz for each ring, a muted click when it drops, a click when answered */}
      <Sfx at={at("फोन उठ्छ")} src="phone-buzz.wav" volume={0.3} len={24} />
      <Sfx at={at("ग्यारेन्टी") + 2} src="mixkit-1117-classic-click.mp3" volume={0.09} len={12} />
      <Sfx at={at("भन्ने") + 2} src="phone-buzz.wav" volume={0.28} len={12} />
      <Sfx at={at("छैन।") + 2} src="mixkit-1117-classic-click.mp3" volume={0.09} len={12} />
      <Sfx at={at("छैन।") + 8} src="phone-buzz.wav" volume={0.28} len={10} />
      <Sfx at={d.from + d.c.pickup} src="mixkit-1117-classic-click.mp3" volume={0.1} len={15} />
      {/* soft whooshes on the street / console cuts */}
      {[at("operator") - 18, at("तुरुन्त police") + 3, at("सुन्नुपर्‍यो भने")].map((x) => (
        <Sfx key={x} at={x - 3} src="mixkit-1489-air-woosh.mp3" volume={0.05} len={20} />
      ))}
      {/* the app: one tap */}
      <Sfx at={s.threat + 39} src="mixkit-2577-interface-device-click.mp3" volume={0.12} len={15} />
    </AbsoluteFill>
  );
};

export const WS_DURATION = reelDuration();
export const WS_SILENCE = SILENCE;
