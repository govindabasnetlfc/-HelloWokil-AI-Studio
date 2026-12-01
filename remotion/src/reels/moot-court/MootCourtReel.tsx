import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile, useCurrentFrame, type CalculateMetadataFunction } from "remotion";
import { heroGradient, useBrandFonts } from "../../brand";
import { KaraokeCaptions } from "../../components/KaraokeCaptions";
import { LogoBadge } from "../../components/LogoBadge";
import { SfxTrack, type SfxCue, type SfxName } from "../../components/SfxTrack";
import { loadNarrationTiming, type CueFrames, type NarrationSpec, type ResolvedTiming } from "../narration-timing";
import { EndCard, ExampleChip, FlowStrip, GlowRing } from "./Accents";
import { demoMoments, HomepageDemo } from "./HomepageDemo";
import narrationJson from "./narration.json";
import { graphemes } from "../../components/TypeOn";
import { demoTyping, FieldsNote, StoryNote } from "./PracticeNote";
import { EndingQuestion, OpeningQuestion } from "./QuestionTypography";
import { ResultsScene, resultsMoments } from "./ResultsScene";

// Moot court reel (1080x1920, 30 fps). All scene timing comes from the narration:
// ElevenLabs timestamps when public/narration/moot-court/ has matching audio,
// otherwise an estimate (silent motion preview). Length = speech + 4.5 s ending hold
// (time to read the demo note, the flow and the end card).
const narration = narrationJson as NarrationSpec;
const END_HOLD_SEC = 4.5;
const FLOW_TOP = 1000;
const END_CARD_TOP = 1170;
const flowAt = (c: CueFrames) => c.answer.end + 2;
const endCardAt = (c: CueFrames) => c.answer.end + 34;

// muteVoice: for checking the sound effects on their own (not used in normal renders).
export type MootCourtProps = { timing: ResolvedTiming; muteVoice?: boolean };

export const calculateMootCourtMetadata: CalculateMetadataFunction<MootCourtProps> = async ({ props }) => {
  const fps = 30;
  const t = await loadNarrationTiming(narration, fps, staticFile);
  console.log(`[MootCourtReel] ${t.note}`);
  const end = Math.max(t.speechEndSec, t.audioDurationSec) + END_HOLD_SEC;
  return { fps, durationInFrames: Math.ceil(end * fps), props: { ...props, timing: t } };
};

// Soft key ticks while the demo values type (every other akshara, so it stays light).
const typingTicks = (c: CueFrames): SfxCue[] => {
  const t = demoTyping(c);
  const spread = (text: string, start: number, end: number) => {
    const n = graphemes(text).length;
    return Array.from({ length: Math.ceil(n / 2) }, (_, i) => ({
      at: Math.round(start + ((2 * i) / n) * (end - start)),
      sfx: "tick" as SfxName,
      volume: 0.09,
    }));
  };
  return [
    { at: t.numberAt, sfx: "tick", volume: 0.16 },
    ...spread(`(${narrationJson.demoNote.citation})`, t.citeStart, t.citeEnd),
    ...spread(narrationJson.demoNote.relation, t.relStart, t.relEnd),
  ];
};

// Sound effects under the voice (levels: voice averages about -23 dB; these peak far below it).
const sfxFor = (c: CueFrames): SfxCue[] => {
  const { focusAt, keys, submitAt } = demoMoments(c);
  const { basisAt, factAt } = resultsMoments(c);
  const w = c.whereLine.start;
  return [
    { at: c.kunPrakaranle.start - 1, sfx: "pop", volume: 0.22 },
    { at: c.caseName.start - 4, sfx: "whoosh", volume: 0.35 },
    { at: w + 4, sfx: "tick", volume: 0.16 },
    { at: w + 21, sfx: "tick", volume: 0.16 },
    { at: c.myArgument.start - 2, sfx: "pop", volume: 0.14 },
    { at: c.oneSentence.start + 2, sfx: "scribble", volume: 0.2 },
    { at: c.example.start - 1, sfx: "pop", volume: 0.18 },
    { at: c.demo.start - 2, sfx: "whoosh", volume: 0.4 },
    { at: c.search.start - 3, sfx: "swoosh", volume: 0.3 },
    { at: focusAt, sfx: "click", volume: 0.22 },
    ...keys.map((k) => ({ at: k, sfx: "tick" as const, volume: 0.14 })),
    { at: submitAt, sfx: "click", volume: 0.25 },
    { at: submitAt + 4, sfx: "chime", volume: 0.15 },
    { at: submitAt + 6, sfx: "swoosh", volume: 0.2 },
    { at: submitAt + 12, sfx: "swoosh", volume: 0.18 },
    { at: submitAt + 18, sfx: "swoosh", volume: 0.16 },
    { at: basisAt, sfx: "pop", volume: 0.2 },
    { at: factAt, sfx: "pop", volume: 0.2 },
    { at: c.twoThings.start - 4, sfx: "whoosh", volume: 0.32 },
    { at: c.fieldNumber.start - 2, sfx: "pop", volume: 0.16 },
    { at: c.fieldOwnWords.start - 2, sfx: "pop", volume: 0.16 },
    { at: c.finalQuestion.start - 2, sfx: "whoosh", volume: 0.3 },
    { at: c.lookAtNote.start + 2, sfx: "swoosh", volume: 0.25 },
    ...typingTicks(c),
    ...[0, 1, 2, 3].map((i) => ({ at: flowAt(c) + i * 7, sfx: (i === 3 ? "pop" : "tick") as SfxName, volume: i === 3 ? 0.18 : 0.14 })),
    { at: endCardAt(c), sfx: "chime", volume: 0.14 },
  ];
};

export const MootCourtReel: React.FC<MootCourtProps> = ({ timing, muteVoice }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const c = timing.cues;
  const { submitAt } = demoMoments(c);

  const inStory = (f >= c.caseName.start - 2 && f < c.demo.start) || (f >= c.twoThings.start - 4 && f < c.finalQuestion.start + 8);
  const inDemo = f >= c.demo.start && f < c.twoThings.start;
  const inResults = f >= submitAt && f < c.twoThings.start + 4;

  return (
    <AbsoluteFill style={{ background: heroGradient }}>
      {timing.audio && !muteVoice ? <Audio name="Narration" src={timing.audio} /> : null}
      <SfxTrack cues={sfxFor(c)} />
      {f < c.caseName.start + 12 ? <OpeningQuestion cues={c} /> : null}
      {inStory ? <StoryNote cues={c} /> : null}
      {f >= c.example.start - 2 && f < c.demo.start ? <ExampleChip at={c.example.start} until={c.demo.start} /> : null}
      {inDemo ? <HomepageDemo cues={c} /> : null}
      {inResults ? <ResultsScene cues={c} /> : null}
      {f >= c.finalQuestion.start - 2 ? <EndingQuestion cues={c} /> : null}
      {f >= c.lookAtNote.start ? <FieldsNote cues={c} /> : null}
      {f >= flowAt(c) - 6 ? <FlowStrip at={flowAt(c)} top={FLOW_TOP} /> : null}
      {f >= endCardAt(c) ? <EndCard at={endCardAt(c)} top={END_CARD_TOP} /> : null}
      <GlowRing at={c.demo.start} />
      <GlowRing at={c.finalQuestion.start - 2} />
      <KaraokeCaptions captions={timing.captions} />
      <LogoBadge />
    </AbsoluteFill>
  );
};
