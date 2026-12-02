import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame, type CalculateMetadataFunction } from "remotion";
import { easeInOut, heroGradient, useBrandFonts } from "../../brand";
import { KaraokeCaptions } from "../../components/KaraokeCaptions";
import { LogoBadge } from "../../components/LogoBadge";
import { SfxTrack, type SfxCue } from "../../components/SfxTrack";
import { loadNarrationTiming, type CueFrames, type NarrationSpec, type ResolvedTiming } from "../narration-timing";
import { HookWords } from "./HookWords";
import { CARD, FIELD_RECT, FPS, OUTRO_FRAMES, PDF_SCALE, clamp, moments, pop, ramp, rampIO, source, type Moments } from "./layout";
import narrationJson from "./narration.json";
import { AskMark, Connector, PersonCard, TopCard } from "./People";
import { Recap } from "./Recap";
import { SourceDevice } from "./SourceDevice";
import { SplitHalves, SplitOutro } from "./SplitOutro";
import { ArrestLine, QuestionBubble, TopChip, WardScene } from "./WardScene";

// "प्रत्येक व्यक्ति" vs "प्रत्येक नागरिक" (Constitution of Nepal, Articles 20(1) and 27).
// 1080x1920, 30 fps. Every cut, highlight and sound sits on an ElevenLabs word timestamp
// (public/narration/constitution-rights/). The last 180 frames are the split-motion CTA.
const narration = narrationJson as unknown as NarrationSpec;

// muteVoice: sound effects alone (QA). cover: no captions, for the cover still.
export type ConstitutionProps = { timing: ResolvedTiming; muteVoice?: boolean; cover?: boolean };

export const calculateConstitutionMetadata: CalculateMetadataFunction<ConstitutionProps> = async ({ props }) => {
  const t = await loadNarrationTiming(narration, FPS, staticFile);
  console.log(`[ConstitutionReel] ${t.note}`);
  const outroAt = t.cues.cta.start - 3;
  return { fps: FPS, durationInFrames: outroAt + OUTRO_FRAMES, props: { ...props, timing: t } };
};

// Page positions (300 dpi page px) for the PDF scenes: the article sits in the upper half
// of the screen with the full sentence (and, for Article 27, the proviso) in view.
const P10 = source.pages.p10;
const P14 = source.pages.p14;
const P10_TARGET = P10.articleLines.top - 520 / PDF_SCALE;
const P14_TARGET = P14.articleLines.top - 420 / PDF_SCALE;

// The highlight reaches each word on its spoken word: [first word start, second word start, settled].
const sweep = (f: number, at: readonly [number, number, number], words: number[][]) => {
  if (f < at[0]) return null;
  return interpolate(f, [at[0], at[1] - 1, at[1], at[2]], [words[0][0], words[0][1], words[1][0], words[1][1]], {
    ...clamp,
    easing: easeInOut,
  });
};

const sfxFor = (m: Moments, c: CueFrames): SfxCue[] => [
  { at: m.bothAt + 8, sfx: "pop", volume: 0.3 }, // both people lit
  { at: m.tapAt, sfx: "click", volume: 0.25 }, // tap on the real search field
  { at: m.citizenAnswerAt + 8, sfx: "pop", volume: 0.3 }, // citizen lit
  { at: m.outroAt, sfx: "whoosh", volume: 0.4 }, // outro split
  { at: c.cta.words?.[5]?.start ?? m.outroAt + 70, sfx: "click", volume: 0.22 }, // like tap
];

// Everything before the CTA. Also drawn (split in two) under the outro.
const Story: React.FC<{ f: number; c: CueFrames; m: Moments }> = ({ f, c, m }) => {
  const scene2 = f >= m.citizenAt - 2 && f < m.morphEnd + 6;
  const scene4 = f >= m.peopleBackAt && f < m.zoom27[1] + 2;
  const inDevice20 = f >= m.d20 && f < m.deviceOutAt + 14;
  const inDevice27 = f >= m.zoom27[0] && f < m.recapAt + 14;

  // Scene 2 card: "पक्राउको कारण", then it travels into the real search field.
  const morph = rampIO(f, m.d20, m.morphEnd);
  const cardRect = {
    x: CARD.cx - CARD.w / 2 + (FIELD_RECT.x - (CARD.cx - CARD.w / 2)) * morph,
    y: CARD.cy - CARD.h / 2 + (FIELD_RECT.y - (CARD.cy - CARD.h / 2)) * morph,
    w: CARD.w + (FIELD_RECT.w - CARD.w) * morph,
    h: CARD.h + (FIELD_RECT.h - CARD.h) * morph,
  };
  const bothPulse = interpolate(f - (m.bothAt + 8), [0, 4, 10], [0, 0.05, 0], clamp);
  const citizenPulse = interpolate(f - (m.citizenAnswerAt + 8), [0, 4, 10], [0, 0.05, 0], clamp);

  // Scene 4: the connector folds back into an underline, then the card opens into the PDF.
  const fold = ramp(f, m.underlineAt, m.underlineAt + 8);
  const card27Rect = { x: CARD.cx - CARD.w / 2, y: CARD.cy - CARD.h / 2, w: CARD.w, h: CARD.h };

  return (
    <AbsoluteFill>
      {f < m.hookOutAt + 14 ? <HookWords c={c} m={m} /> : null}
      {f >= m.exampleAt - 2 && f < m.d20 + 8 ? (
        <TopChip text="एउटा उदाहरण" appear={ramp(f, m.exampleAt - 2, m.exampleAt + 8) * (1 - ramp(f, m.d20 - 2, m.d20 + 6))} />
      ) : null}

      {scene2 ? (
        <>
          {c.arrested.words ? <ArrestLine f={f} words={c.arrested.words} dimAt={m.reasonCardAt} /> : null}
          <PersonCard who="citizen" appear={pop(f, m.citizenAt)} cuffs={ramp(f, m.cuffAt, m.cuffAt + 8)} lit={ramp(f, m.bothAt + 7, m.bothAt + 11)} pulse={bothPulse} />
          <PersonCard who="tourist" appear={pop(f, m.touristAt)} cuffs={ramp(f, m.cuffAt + 2, m.cuffAt + 10)} lit={ramp(f, m.bothAt + 7, m.bothAt + 11)} pulse={bothPulse} />
          <AskMark who="citizen" appear={ramp(f, m.askAt - 2, m.askAt + 6)} answered={f >= m.bothAt + 8 ? 1 : 0} bob={f} />
          <AskMark who="tourist" appear={ramp(f, m.askAt, m.askAt + 8)} answered={f >= m.bothAt + 8 ? 1 : 0} bob={f + 3} />
          <Connector to="citizen" progress={ramp(f, m.bothAt, m.bothAt + 9) * (1 - ramp(f, m.d20, m.d20 + 4))} />
          <Connector to="tourist" progress={ramp(f, m.bothAt, m.bothAt + 9) * (1 - ramp(f, m.d20, m.d20 + 4))} />
        </>
      ) : null}

      {scene4 ? (
        <>
          <WardScene f={f} appear={ramp(f, m.peopleBackAt, m.peopleBackAt + 14)} wardLit={ramp(f, m.wardAt, m.wardAt + 14)} />
          <PersonCard who="citizen" appear={ramp(f, m.peopleBackAt, m.peopleBackAt + 12)} lit={ramp(f, m.citizenAnswerAt + 7, m.citizenAnswerAt + 11)} pulse={citizenPulse} />
          <PersonCard who="tourist" appear={ramp(f, m.peopleBackAt + 2, m.peopleBackAt + 14)} />
          <AskMark who="citizen" appear={ramp(f, m.ask27At - 2, m.ask27At + 6)} answered={f >= m.citizenAnswerAt + 8 ? 1 : 0} bob={f} />
          <AskMark who="tourist" appear={ramp(f, m.ask27At, m.ask27At + 8)} fade={ramp(f, m.citizenAnswerAt + 4, m.citizenAnswerAt + 12)} bob={f + 3} />
          <Connector to="citizen" progress={ramp(f, m.citizenAnswerAt, m.citizenAnswerAt + 10) * (1 - fold)} />
          {m.roadWords ? (
            <QuestionBubble f={f} words={m.roadWords} appear={pop(f, m.bubbleAt - 1)} leave={ramp(f, m.card27At - 2, m.card27At + 10)} />
          ) : null}
        </>
      ) : null}

      {inDevice20 ? (
        <SourceDevice
          reveal={rampIO(f, m.d20, m.morphEnd)}
          from={FIELD_RECT}
          exit={rampIO(f, m.deviceOutAt, m.deviceOutAt + 12)}
          mode={rampIO(f, m.switchAt, m.switchEnd)}
          focused={f >= m.tapAt}
          tap={f >= m.tapAt ? ramp(f, m.tapAt, m.tapAt + 12) : 0}
          page="p10"
          scrollTop={interpolate(f, m.scroll20, [P10_TARGET - 480, P10_TARGET], { ...clamp, easing: easeInOut })}
          highlightTo={sweep(f, m.hl20, P10.highlight.words)}
          underline={0}
        />
      ) : null}

      {inDevice27 ? (
        <SourceDevice
          reveal={rampIO(f, m.zoom27[0], m.zoom27[1])}
          from={card27Rect}
          exit={rampIO(f, m.recapAt - 2, m.recapAt + 8)}
          mode={1}
          focused={false}
          tap={0}
          page="p14"
          scrollTop={interpolate(f, m.scroll27, [0, P14_TARGET], { ...clamp, easing: easeInOut })}
          highlightTo={sweep(f, m.hl27, P14.highlight.words)}
          underline={ramp(f, m.scroll27[1] - 4, m.scroll27[1] + 6)}
        />
      ) : null}

      {/* The cards are drawn above the device: each one becomes the device (match-cut). */}
      {scene2 && f >= m.reasonCardAt - 2 ? (
        <TopCard appear={ramp(f, m.reasonCardAt - 2, m.reasonCardAt + 8)} rect={cardRect} opacity={1 - ramp(f, m.morphEnd - 4, m.morphEnd + 2)}>
          पक्राउको कारण
        </TopCard>
      ) : null}
      {scene4 && f >= m.card27At ? (
        <TopCard
          appear={ramp(f, m.card27At + 2, m.card27At + 12)}
          rect={card27Rect}
          underline={ramp(f, m.underlineAt + 2, m.underlineAt + 10)}
          opacity={1 - ramp(f, m.zoom27[0] + 4, m.zoom27[1])}
        >
          धारा २७ · सूचना माग्ने हक
        </TopCard>
      ) : null}

      {f >= m.recapAt + 4 ? <Recap f={f} at={m.recapAt + 6} personAt={m.personAt} citizenAt={m.citizenMeansAt} /> : null}
    </AbsoluteFill>
  );
};

export const ConstitutionReel: React.FC<ConstitutionProps> = ({ timing, muteVoice, cover }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const c = timing.cues;
  if (!c.cta) return <AbsoluteFill style={{ background: heroGradient }} />;
  const m = moments(c);
  const outro = f >= m.outroAt;

  return (
    <AbsoluteFill style={{ background: heroGradient }}>
      {/* +2.9 dB: louder on phones; peaks stay below -1.5 dBFS */}
      {timing.audio && !muteVoice ? <Audio name="Narration" src={timing.audio} volume={1.4} /> : null}
      <SfxTrack cues={sfxFor(m, c)} />
      {outro ? (
        <>
          <SplitOutro f={f} at={m.outroAt} words={c.cta.words ?? []} />
          <SplitHalves f={f} at={m.outroAt}>
            <AbsoluteFill style={{ background: heroGradient }}>
              <Story f={f} c={c} m={m} />
            </AbsoluteFill>
          </SplitHalves>
        </>
      ) : (
        <Story f={f} c={c} m={m} />
      )}
      <KaraokeCaptions captions={timing.captions} bottom={150} accentCurrent={false} hidden={outro || cover} />
      <AbsoluteFill style={{ opacity: 1 - ramp(f, m.outroAt + 2, m.outroAt + 12) }}>
        <LogoBadge />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
