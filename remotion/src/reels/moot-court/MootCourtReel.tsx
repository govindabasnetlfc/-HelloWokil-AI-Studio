import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, type CalculateMetadataFunction } from "remotion";
import { colors, easeOut, heroGradient, useBrandFonts } from "../../brand";
import { PhraseCaptions } from "../../components/PhraseCaptions";
import { loadNarrationTiming, type NarrationSpec, type ResolvedTiming } from "../narration-timing";
import { HomepageDemo } from "./HomepageDemo";
import narrationJson from "./narration.json";
import { FieldsNote, StoryNote } from "./PracticeNote";
import { EndingQuestion, OpeningQuestion } from "./QuestionTypography";

// Moot court reel (1080x1920, 30 fps). All scene timing comes from the narration:
// ElevenLabs timestamps when public/narration/moot-court/ has matching audio,
// otherwise an estimate (silent motion preview). Length = speech + 2 s ending hold.
const narration = narrationJson as NarrationSpec;
const END_HOLD_SEC = 2;

export type MootCourtProps = { timing: ResolvedTiming };

export const calculateMootCourtMetadata: CalculateMetadataFunction<MootCourtProps> = async () => {
  const fps = 30;
  const t = await loadNarrationTiming(narration, fps, staticFile);
  console.log(`[MootCourtReel] ${t.note}`);
  const end = Math.max(t.speechEndSec, t.audioDurationSec) + END_HOLD_SEC;
  return { fps, durationInFrames: Math.ceil(end * fps), props: { timing: t } };
};

const EndLogo: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [start, start + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut });
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 1060,
          padding: "22px 36px",
          borderRadius: 24,
          backgroundColor: colors.cardWarm,
          boxShadow: "0 28px 60px -24px rgba(4,10,24,.6)",
          opacity: p,
          translate: `0px ${(1 - p) * 30}px`,
        }}
      >
        <Img name="HelloWokil logo" src={staticFile("brand/hello-wokil.png")} style={{ display: "block", width: 330 }} />
      </div>
    </AbsoluteFill>
  );
};

export const MootCourtReel: React.FC<MootCourtProps> = ({ timing }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const c = timing.cues;

  const inStory = (f >= c.caseName.start - 2 && f < c.demo.start) || (f >= c.readJudgment.start && f < c.finalQuestion.start + 8);
  const inDemo = f >= c.demo.start && f < c.readJudgment.start;

  return (
    <AbsoluteFill style={{ background: heroGradient }}>
      {timing.audio ? <Audio name="Narration" src={timing.audio} /> : null}
      {f < c.caseName.start + 12 ? <OpeningQuestion cues={c} /> : null}
      {inStory ? <StoryNote cues={c} /> : null}
      {inDemo ? <HomepageDemo cues={c} /> : null}
      {f >= c.finalQuestion.start - 2 ? <EndingQuestion cues={c} /> : null}
      {f >= c.lookAtNote.start ? <FieldsNote cues={c} /> : null}
      {f >= c.answer.end + 4 ? <EndLogo start={c.answer.end + 4} /> : null}
      <PhraseCaptions captions={timing.captions} />
    </AbsoluteFill>
  );
};
