import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, type CalculateMetadataFunction } from "remotion";
import { useBrandFonts } from "../../brand";
import { loadNarrationTiming, type NarrationSpec, type ResolvedTiming } from "../narration-timing";
import { AppScene } from "./AppScene";
import { Captions, timedPages, type CaptionPage } from "./Captions";
import { Cta, Logo } from "./Cta";
import { FPS, OPEN, clamp, colors, moments, ramp, shiftCues } from "./layout";
import narrationJson from "./narration.json";
import { FlyingStroke, Headline, PrescriptionScene } from "./Opening";
import { Packets, ProcNote } from "./Packets";
import { Today, World } from "./World";

// "वीरको फार्मेसी" storytelling reel for HelloWokil, 1080x1920, 30 fps, under 60 s.
// The owner's script word for word (ElevenLabs "Prince - Warm, Confident Nepali", eleven_v4,
// one take used as generated), after a 2.2 s silent headline; a 3.5 s end card without voice.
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

  // music low under the voice, lower still from "तर औषधि त बिरामीलाई आजै चाहिन्छ", a touch up for the end card
  const music = (fr: number) =>
    interpolate(fr, [m.morph[0], m.morph[0] + 20], [0, 1], clamp) *
      (0.09 - 0.06 * ramp(fr, m.finalAt - 6, m.finalAt + 14)) *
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
      <ProcNote f={f} m={m} />
      <Today f={f} m={m} />
      <PrescriptionScene f={f} m={m} />
      <Headline f={f} m={m} />
      <FlyingStroke f={f} m={m} />
      <AppScene f={f} m={m} />
      <Packets f={f} m={m} />
      <Cta f={f} m={m} />

      {cover ? null : <Captions f={f} pages={pages} hide={() => f >= m.ctaAt - 4} />}
      <Logo f={f} m={m} />

      {/* sound: voice in front; low music and ambience; a few soft effects */}
      <Audio name="Music" src={AUDIO("bed")} volume={music} />
      <Audio name="Hospital ambience" src={AUDIO("amb")} volume={amb} />
      {timing.audio ? (
        <Sequence from={OPEN} name="Voice" layout="none">
          <Audio src={timing.audio} volume={1} />
        </Sequence>
      ) : null}
      <Sfx at={m.morph[0] + 2} src={AUDIO("swipe")} volume={0.5} len={20} />
      <Sfx at={m.twoAt} src={staticFile("sfx/pop.wav")} volume={0.3} />
      <Sfx at={m.twoAt + 6} src={staticFile("sfx/pop.wav")} volume={0.3} />
      <Sfx at={m.tapLaw} src={staticFile("sfx/click.wav")} volume={0.16} />
      <Sfx at={m.enterAt} src={staticFile("sfx/click.wav")} volume={0.26} />
      <Sfx at={m.ctaAt} src={AUDIO("brand")} volume={0.4} />
    </AbsoluteFill>
  );
};
