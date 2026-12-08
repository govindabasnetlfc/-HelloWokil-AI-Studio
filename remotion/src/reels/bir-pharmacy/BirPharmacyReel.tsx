import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, type CalculateMetadataFunction } from "remotion";
import { useBrandFonts } from "../../brand";
import { loadNarrationTiming, type NarrationSpec, type ResolvedTiming } from "../narration-timing";
import { AppScene } from "./AppScene";
import { Captions, timedPages, type CaptionPage } from "./Captions";
import { Cta, Logo } from "./Cta";
import { Errand } from "./Errand";
import headline from "./headline.json";
import { HeadlineScene } from "./Headline";
import { CAPTION_BOTTOM, FPS, HEAD_AT, OPEN, clamp, colors, moments, ramp, shiftCues } from "./layout";
import narrationJson from "./narration.json";
import { PrescriptionScene } from "./Opening";
import { Packets, ProcNote } from "./Packets";
import { PANEL_H, RunPanel, runPhase } from "./RunPanel";
import { Wish } from "./Wish";
import { ECG_BEEP, ECG_PERIOD, Today, World } from "./World";

// "वीरको फार्मेसी" storytelling reel for HelloWokil, 1080x1920, 30 fps (v3: about 64.5 s).
// The owner's script word for word (ElevenLabs "Prince - Warm, Confident Nepali", eleven_v4,
// one take used as generated). v3 opens with Kantipur's headline read aloud by the same voice
// (its own take, public/narration/bir-pharmacy/headline/), each word marked on the card as it is
// said, over a symbolic Bir Hospital front; then the doctor writes the prescription, the Bir
// Hospital pharmacy gives two of ten, and so on. A 3.3 s end card without voice.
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

  // music from the first frame, low under both voices, lower still from "तर औषधि त बिरामीलाई आजै
  // चाहिन्छ", a touch up for the end card
  const music = (fr: number) =>
    (0.09 - 0.06 * ramp(fr, m.finalAt - 6, m.finalAt + 14)) * (1 - ramp(fr, m.ctaAt - 2, m.ctaAt + 4)) +
    0.08 * ramp(fr, m.ctaAt - 2, m.ctaAt + 8) * (1 - ramp(fr, m.end - 24, m.end));
  // hospital ambience: present in the illustrated hospital scenes, faint elsewhere
  const amb = (fr: number) => {
    const inWorld = Math.max(
      ramp(fr, m.docIn, m.docIn + 12) * (1 - ramp(fr, m.errIn, m.errIn + 10)),
      ramp(fr, m.toHand, m.toHand + 12) * (1 - ramp(fr, m.appIn, m.appIn + 12)),
      ramp(fr, m.cutAt - 4, m.cutAt + 6) * (1 - ramp(fr, m.ctaAt - 4, m.ctaAt + 8)),
    );
    return interpolate(fr, [0, 12], [0, 1], clamp) * (0.03 + 0.1 * inWorld);
  };
  const H = m.head;
  const scribbles = [m.linesIn[0], m.linesIn[0] + 26];
  const w = m.wish;
  const walkSteps = stepsOf(w.back[0], w.back[1], (fr) => (fr - w.back[0]) / 10);

  return (
    <AbsoluteFill style={{ background: `radial-gradient(70% 45% at 50% 32%, ${colors.ink700} 0%, ${colors.ink900} 58%, ${colors.ink950} 100%)`, overflow: "hidden" }}>
      <World f={f} m={m} />
      <RunPanel f={f} m={m} />
      <ProcNote f={f} m={m} />
      <Today f={f} m={m} />
      <PrescriptionScene f={f} m={m} />
      <Errand f={f} m={m} />
      <HeadlineScene f={f} m={m} />
      <AppScene f={f} m={m} />
      <Packets f={f} m={m} />
      <Wish f={f} m={m} />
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
      {/* the headline, read aloud; under it the news sting, and a sound on each picture beat */}
      <Sequence from={HEAD_AT} name="Headline voice" layout="none">
        <Audio src={staticFile(headline.audio)} volume={1} />
      </Sequence>
      <Sfx at={0} src={AUDIO("sting")} volume={0.16} len={72} />
      <Sfx at={H[2].start} src={staticFile("sfx/pop.wav")} volume={0.12} />
      <Sfx at={H[3].start} src={staticFile("sfx/swoosh.wav")} volume={0.3} len={12} />
      {[0, 1, 2, 3].map((i) => (
        <Sfx key={`slot${i}`} at={H[4].start + i * 6} src={staticFile("sfx/tick.wav")} volume={0.16} len={4} />
      ))}
      <Sfx at={H[8].start} src={AUDIO("marker")} volume={0.14} len={20} />
      <Sfx at={H[11].start} src={staticFile("sfx/hit.wav")} volume={0.3} len={16} />
      <Sfx at={m.headOut[0]} src={staticFile("sfx/whoosh.wav")} volume={0.32} len={22} />
      {/* the doctor writes; "१०"; a whip to the pharmacy; two boxes; eight empty slots */}
      <Sfx at={m.docIn + 4} src={staticFile("sfx/pop.wav")} volume={0.1} />
      {scribbles.map((at) => (
        <Sfx key={`sc${at}`} at={at} src={staticFile("sfx/scribble.wav")} volume={0.32} len={27} />
      ))}
      <Sfx at={m.tenAt} src={staticFile("sfx/pop.wav")} volume={0.24} />
      <Sfx at={m.pharmFrom} src={AUDIO("swipe")} volume={0.4} len={20} />
      <Sfx at={m.twoAt} src={staticFile("sfx/pop.wav")} volume={0.3} />
      <Sfx at={m.twoAt + 6} src={staticFile("sfx/pop.wav")} volume={0.3} />
      {Array.from({ length: 8 }, (_, i) => (
        <Sfx key={`e${i}`} at={m.eightAt + i * 2} src={staticFile("sfx/tick.wav")} volume={0.1} len={4} />
      ))}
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
      {/* c12: the administration card, word by word */}
      <Sfx at={m.procAt} src={staticFile("sfx/pop.wav")} volume={0.16} />
      <Sfx at={m.buyAt} src={staticFile("sfx/pop.wav")} volume={0.16} />
      <Sfx at={m.supplyAt} src={staticFile("sfx/pop.wav")} volume={0.16} />
      <Sfx at={m.problemAt} src={staticFile("sfx/hit.wav")} volume={0.18} len={14} />
      {/* c14: the wish flow */}
      <Sfx at={w.doctor} src={staticFile("sfx/pop.wav")} volume={0.16} />
      <Sfx at={w.hospital} src={staticFile("sfx/pop.wav")} volume={0.16} />
      <Sfx at={w.bought} src={staticFile("sfx/chime.wav")} volume={0.12} len={30} />
      <Sfx at={w.straight - 2} src={staticFile("sfx/swoosh.wav")} volume={0.26} len={12} />
      <Sfx at={w.bed} src={staticFile("sfx/pop.wav")} volume={0.16} />
      {walkSteps.map((at) => (
        <Sfx key={`ws${at}`} at={at} src={AUDIO("step")} volume={0.06} len={6} />
      ))}
      <Sfx at={w.when} src={staticFile("sfx/pop.wav")} volume={0.2} />
      <Sfx at={m.ctaAt} src={AUDIO("brand")} volume={0.4} />
    </AbsoluteFill>
  );
};
