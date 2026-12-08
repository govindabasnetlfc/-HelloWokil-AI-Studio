import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, type CalculateMetadataFunction } from "remotion";
import { useBrandFonts } from "../../brand";
import { loadNarrationTiming, type NarrationSpec, type ResolvedTiming } from "../narration-timing";
import { AppScene } from "./AppScene";
import { Captions, timedPages, type CaptionPage } from "./Captions";
import { Cta, Logo } from "./Cta";
import { Errand } from "./Errand";
import { CAPTION_BOTTOM, FPS, OPEN, clamp, colors, moments, ramp, shiftCues } from "./layout";
import narrationJson from "./narration.json";
import { FlyingStroke, Headline, PrescriptionScene } from "./Opening";
import { Packets, ProcNote } from "./Packets";
import { PANEL_H, RunPanel, runPhase } from "./RunPanel";
import { ECG_BEEP, ECG_PERIOD, Today, World } from "./World";

// "वीरको फार्मेसी" storytelling reel for HelloWokil, 1080x1920, 30 fps, under 60 s.
// The owner's script word for word (ElevenLabs "Prince - Warm, Confident Nepali", eleven_v4,
// one take used as generated). The headline is on screen from frame 0 with a short news sting,
// the music and a marker sound; the voice starts at 1.2 s and on "पर्चामा" the headline's yellow
// stroke becomes line 1 of the prescription. A 3.5 s end card without voice.
// One prescription links every scene. Every move sits on a word timestamp
// (public/narration/bir-pharmacy/). Real proof: Kantipur's headline (re-typed card), The
// Kathmandu Post's report (10 vs 2), and धारा ३५(१) in the HelloWokil app (captured).
const narration = narrationJson as unknown as NarrationSpec & { captionPages: CaptionPage[] };

export type BirPharmacyProps = { timing: ResolvedTiming; cover?: boolean };

export const calculateBirPharmacyMetadata: CalculateMetadataFunction<BirPharmacyProps> = async ({ props }) => {
  const t = await loadNarrationTiming(narration, FPS, staticFile);
  const m = moments(shiftCues(t.cues));
  return { fps: FPS, durationInFrames: m.end, props: { ...props, timing: t } };
};

const AUDIO = (n: string) => staticFile(`reels/bir-pharmacy/audio/${n}.wav`);
const Sfx: React.FC<{ at: number; src: string; volume: number; len?: number }> = ({ at, src, volume, len = 45 }) =>
  at < 0 ? null : (
    <Sequence from={at} durationInFrames={len} layout="none" name={`SFX ${src.split("/").pop()}`}>
      <Audio src={src} volume={volume} />
    </Sequence>
  );

export const BirPharmacyReel: React.FC<BirPharmacyProps> = ({ timing, cover }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const C = shiftCues(timing.cues);
  if (!C.c14?.words) return <AbsoluteFill style={{ backgroundColor: colors.ink950 }} />;
  const m = moments(C);
  const pages = timedPages(narration.captionPages, C);
  // footsteps: one per foot contact (two per running cycle)
  const stepsOf = (from: number, to: number, phase: (fr: number) => number) => {
    const out: number[] = [];
    for (let fr = from + 1; fr < to; fr++) if (Math.floor(2 * phase(fr) - 0.6) > Math.floor(2 * phase(fr - 1) - 0.6)) out.push(fr);
    return out;
  };
  const shopsEnd = m.shopsAt[m.shopsAt.length - 1];
  const routeSteps = stepsOf(m.routeAt + 2, shopsEnd, (fr) => (fr - m.routeAt) / 13);
  const runSteps = stepsOf(m.splitAt + 2, m.appIn + 10, (fr) => runPhase(fr, m));
  const beeps: number[] = [];
  for (let fr = m.bedFrom + 8; fr < m.appIn; fr++) if (fr % ECG_PERIOD === ECG_BEEP) beeps.push(fr);

  // music from the first frame (a little higher before the voice), low under the voice, lower still
  // from "तर औषधि त बिरामीलाई आजै चाहिन्छ", a touch up for the end card
  const music = (fr: number) =>
    (0.09 + 0.08 * (1 - ramp(fr, OPEN - 6, OPEN + 6)) - 0.06 * ramp(fr, m.finalAt - 6, m.finalAt + 14)) *
      (1 - ramp(fr, m.ctaAt - 2, m.ctaAt + 4)) +
    0.08 * ramp(fr, m.ctaAt - 2, m.ctaAt + 8) * (1 - ramp(fr, m.end - 24, m.end));
  // hospital ambience: present in the illustrated scenes, faint elsewhere
  const amb = (fr: number) => {
    const inWorld = Math.max(
      ramp(fr, m.toHand, m.toHand + 12) * (1 - ramp(fr, m.appIn, m.appIn + 12)),
      ramp(fr, m.cutAt - 4, m.cutAt + 6) * (1 - ramp(fr, m.ctaAt - 4, m.ctaAt + 8)),
    );
    return interpolate(fr, [OPEN - 10, OPEN + 10], [0, 1], clamp) * (0.035 + 0.1 * inWorld);
  };

  return (
    <AbsoluteFill style={{ background: `radial-gradient(70% 45% at 50% 32%, ${colors.ink700} 0%, ${colors.ink900} 58%, ${colors.ink950} 100%)`, overflow: "hidden" }}>
      <World f={f} m={m} />
      <RunPanel f={f} m={m} />
      <ProcNote f={f} m={m} />
      <Today f={f} m={m} />
      <PrescriptionScene f={f} m={m} />
      <Errand f={f} m={m} />
      <Headline f={f} m={m} />
      <FlyingStroke f={f} m={m} />
      <AppScene f={f} m={m} />
      <Packets f={f} m={m} />
      <Cta f={f} m={m} />

      {/* during the split screen the caption sits on the seam, so it does not cover him running */}
      {cover ? null : <Captions f={f} pages={pages} hide={() => f >= m.ctaAt - 4} bottom={f >= m.splitAt && f < m.appIn + 8 ? 1920 - PANEL_H + 24 : CAPTION_BOTTOM} />}
      <Logo f={f} m={m} />

      {/* sound: voice in front; low music and ambience; a few soft effects */}
      <Audio name="Music" src={AUDIO("bed")} volume={music} />
      <Audio name="Hospital ambience" src={AUDIO("amb")} volume={amb} />
      {timing.audio ? (
        <Sequence from={OPEN} name="Voice" layout="none">
          <Audio src={timing.audio} volume={1} />
        </Sequence>
      ) : null}
      <Sfx at={0} src={AUDIO("sting")} volume={0.3} len={72} />
      <Sfx at={m.lineDraw[0]} src={AUDIO("marker")} volume={0.3} len={20} />
      <Sfx at={m.morph[0] + 2} src={AUDIO("swipe")} volume={0.5} len={20} />
      <Sfx at={m.twoAt} src={staticFile("sfx/pop.wav")} volume={0.3} />
      <Sfx at={m.twoAt + 6} src={staticFile("sfx/pop.wav")} volume={0.3} />
      <Sfx at={m.tapLaw} src={staticFile("sfx/click.wav")} volume={0.16} />
      <Sfx at={m.enterAt} src={staticFile("sfx/click.wav")} volume={0.26} />
      {/* wallet and the route from shop to shop */}
      <Sfx at={m.walletAt} src={staticFile("sfx/pop.wav")} volume={0.22} />
      {[0, 4, 8].map((d) => (
        <Sfx key={`fl${d}`} at={m.notesAt + d} src={AUDIO("flick")} volume={0.32} len={10} />
      ))}
      {m.shopsAt.map((at, i) => (
        <Sfx key={`shop${i}`} at={at - 1} src={staticFile("sfx/pop.wav")} volume={0.2} />
      ))}
      {routeSteps.map((at) => (
        <Sfx key={`rs${at}`} at={at} src={AUDIO("step")} volume={0.1} len={6} />
      ))}
      {/* bedside monitor while the bed is on screen; his steps while he runs */}
      {beeps.map((at) => (
        <Sfx key={`bp${at}`} at={at} src={AUDIO("beep")} volume={0.07} len={6} />
      ))}
      <Sfx at={m.splitAt} src={AUDIO("swipe")} volume={0.4} len={20} />
      {runSteps.map((at) => (
        <Sfx key={`st${at}`} at={at} src={AUDIO("step")} volume={0.32 * (1 - ramp(at, m.appIn - 4, m.appIn + 10))} len={6} />
      ))}
      <Sfx at={m.ctaAt} src={AUDIO("brand")} volume={0.4} />
    </AbsoluteFill>
  );
};
