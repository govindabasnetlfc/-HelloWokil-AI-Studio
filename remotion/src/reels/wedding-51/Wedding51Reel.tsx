import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, type CalculateMetadataFunction } from "remotion";
import { useBrandFonts } from "../../brand";
import { loadNarrationTiming, type NarrationSpec, type ResolvedTiming } from "../narration-timing";
import { Captions, timedPages, type CaptionPage } from "./Captions";
import { Cta, Logo } from "./Cta";
import { Home, homeMusicDip } from "./Home";
import { FPS, clamp, colors, moments, ramp, shiftCues, OPEN } from "./layout";
import narrationJson from "./narration.json";
import { News } from "./News";
import { PhoneSearch } from "./Phone";
import { Share } from "./Share";
import { Stage } from "./Stage";

// "बिहेमा ५१ जना?" HelloWokil reel, 1080x1920, 30 fps, about 49 s.
// The owner's script word for word (ElevenLabs "Aswin - Nepali Young Male", eleven_v4), then a
// 4 s end card without voice. Every move sits on a word timestamp
// (public/narration/wedding-51/). Proof on screen is real: Onlinekhabar's wedding photos and
// headline, Nagarik's "५१ जना" headline, and hellowokil.com's own Acts pages (captured).
const narration = narrationJson as unknown as NarrationSpec & { captionPages: CaptionPage[] };

export type Wedding51Props = { timing: ResolvedTiming; cover?: boolean };

export const calculateWedding51Metadata: CalculateMetadataFunction<Wedding51Props> = async ({ props }) => {
  const t = await loadNarrationTiming(narration, FPS, staticFile);
  const m = moments(shiftCues(t.cues));
  return { fps: FPS, durationInFrames: m.end, props: { ...props, timing: t } };
};

const AUDIO = (n: string) => staticFile(`reels/wedding-51/audio/${n}.wav`);
const Sfx: React.FC<{ at: number; src: string; volume: number; len?: number }> = ({ at, src, volume, len = 45 }) =>
  at < 0 ? null : (
    <Sequence from={at} durationInFrames={len} layout="none" name={`SFX ${src.split("/").pop()}`}>
      <Audio src={src} volume={volume} />
    </Sequence>
  );

export const Wedding51Reel: React.FC<Wedding51Props> = ({ timing, cover }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const C = shiftCues(timing.cues);
  if (!C.c14?.words) return <AbsoluteFill style={{ backgroundColor: colors.ink950 }} />;
  const m = moments(C);
  const pages = timedPages(narration.captionPages, C);

  // music: low under the voice, lower still for the father's line, up a little for the end card
  const music = (fr: number) =>
    0.11 * homeMusicDip(fr, m) * (1 - 0.35 * ramp(fr, m.c12[0].start, m.c12[0].start + 10) * (1 - ramp(fr, m.paloEnd + 6, m.paloEnd + 20))) +
    0.1 * ramp(fr, m.ctaAt - 4, m.ctaAt + 10) * (1 - ramp(fr, m.end - 30, m.end));
  const bajaVol = (fr: number) => interpolate(fr, [0, 6, 40, 72], [0.42, 0.34, 0.22, 0], clamp);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(70% 45% at 50% 32%, ${colors.ink700} 0%, ${colors.ink900} 58%, ${colors.ink950} 100%)`,
        overflow: "hidden",
      }}
    >
      <Stage f={f} m={m} />
      <News f={f} m={m} />
      <PhoneSearch f={f} m={m} />
      <Home f={f} m={m} />
      <Share f={f} m={m} />
      <Cta f={f} m={m} />

      {cover ? null : <Captions f={f} pages={pages} hide={(cue) => cue === "c13" || f >= m.ctaAt - 4} />}
      <Logo f={f} m={m} />

      {/* sound: voice in front; low music; a few effects only */}
      <Audio name="Music" src={AUDIO("bed")} volume={music} />
      <Sequence from={0} durationInFrames={80} layout="none" name="Baja tune">
        <Audio src={AUDIO("baja")} volume={bajaVol} />
      </Sequence>
      {timing.audio ? (
        <Sequence from={OPEN} name="Voice" layout="none">
          <Audio src={timing.audio} volume={1} />
        </Sequence>
      ) : null}
      <Sfx at={m.qAt} src={staticFile("sfx/pop.wav")} volume={0.42} />
      <Sfx at={m.goAt} src={staticFile("sfx/click.wav")} volume={0.25} />
      <Sfx at={m.s7Mark[0]} src={staticFile("sfx/tick.wav")} volume={0.32} />
      <Sfx at={m.s8Mark[0]} src={staticFile("sfx/tick.wav")} volume={0.32} />
      <Sfx at={m.cross1} src={staticFile("sfx/scribble.wav")} volume={0.18} len={12} />
      <Sfx at={m.cross2} src={staticFile("sfx/scribble.wav")} volume={0.18} len={12} />
      <Sfx at={m.turnAt} src={AUDIO("paper")} volume={0.5} />
      <Sfx at={m.ctaAt} src={AUDIO("brand")} volume={0.45} />
    </AbsoluteFill>
  );
};
