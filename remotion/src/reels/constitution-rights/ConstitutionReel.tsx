import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame, type CalculateMetadataFunction } from "remotion";
import { easeInOut, heroGradient, useBrandFonts } from "../../brand";
import { KaraokeCaptions } from "../../components/KaraokeCaptions";
import { LogoBadge } from "../../components/LogoBadge";
import { SfxTrack, type SfxCue } from "../../components/SfxTrack";
import { loadNarrationTiming, type CueFrames, type NarrationSpec, type ResolvedTiming, type TimedWord } from "../narration-timing";
import { HookWords } from "./HookWords";
import { CARD, DEVICE, FIELD_RECT, FPS, OUTRO_FRAMES, PDF_SCALE, clamp, moments, pop, ramp, rampIO, source, type Moments } from "./layout";
import narrationJson from "./narration.json";
import { AskMark, Connector, PersonCard, TopCard } from "./People";
import { Recap } from "./Recap";
import { SourceDevice } from "./SourceDevice";
import { SplitHalves, SplitOutro } from "./SplitOutro";
import { ArrestLine, QuestionBubble, TopChip, WardScene } from "./WardScene";

// "प्रत्येक व्यक्ति" vs "प्रत्येक नागरिक" (Constitution of Nepal, Articles 29(1), 20(1) and 27).
// 1080x1920, 30 fps. Every cut, highlight and sound sits on an ElevenLabs word timestamp
// (public/narration/constitution-rights/). The last 180 frames are the split-motion CTA
// (no spoken CTA in the v2 script, so its words follow a fixed rhythm).
const narration = narrationJson as unknown as NarrationSpec;

// muteVoice: sound effects alone (QA). cover: no captions, for the cover still.
export type ConstitutionProps = { timing: ResolvedTiming; muteVoice?: boolean; cover?: boolean };

export const calculateConstitutionMetadata: CalculateMetadataFunction<ConstitutionProps> = async ({ props }) => {
  const t = await loadNarrationTiming(narration, FPS, staticFile);
  console.log(`[ConstitutionReel] ${t.note}`);
  const outroAt = t.cues.citizenMeans.end + 8;
  return { fps: FPS, durationInFrames: outroAt + OUTRO_FRAMES, props: { ...props, timing: t } };
};

// Page positions (300 dpi page px). Article 20(1) and Article 27 sit in the upper half of
// the screen with the sentence (and Article 27's proviso) in view; the examples view shows
// Article 27 and Article 29(1) together on page 14.
const P10 = source.pages.p10;
const P14 = source.pages.p14;
const EX29 = P14.example29;
const P10_TARGET = P10.articleLines.top - 520 / PDF_SCALE;
const P14_TARGET = P14.articleLines.top - 420 / PDF_SCALE;
const EX_H = 860; // shorter device in the examples scene, people below it
const EX_TARGET = P14.highlight.top - 30 - ((EX_H - DEVICE.header - (EX29.highlight.bottom + 14 - (P14.highlight.top - 30)) * PDF_SCALE) / 2) / PDF_SCALE;
const EX_PEOPLE_TOP = 1150;
const EX_SCALE = 0.74;

// The highlight reaches each word on its spoken word: [first word start, second word start, settled].
const sweep = (f: number, at: readonly [number, number, number], words: number[][]) => {
  if (f < at[0]) return null;
  return interpolate(f, [at[0], at[1] - 1, at[1], at[2]], [words[0][0], words[0][1], words[1][0], words[1][1]], {
    ...clamp,
    easing: easeInOut,
  });
};

// No spoken CTA: the outro words follow a fixed, quick rhythm.
const ctaWords = (at: number): TimedWord[] =>
  [
    ["यस्तै", 14],
    ["कानुनी", 19],
    ["कुरा", 24],
    ["बुझ्न", 29],
    ["HelloWokil", 40],
    ["फलो", 62],
  ].map(([text, d]) => ({ text: text as string, start: at + (d as number), end: at + (d as number) + 5 }));

const sfxFor = (m: Moments): SfxCue[] => [
  { at: m.neqAt, sfx: "pop", volume: 0.2 }, // = becomes ≠
  { at: m.exBothAt, sfx: "pop", volume: 0.22 }, // both people under Article 29(1)
  { at: m.exCitizenAt, sfx: "pop", volume: 0.22 }, // citizen under Article 27
  { at: m.bothAt + 8, sfx: "pop", volume: 0.3 }, // both people lit
  { at: m.tapAt, sfx: "click", volume: 0.25 }, // tap on the real search field
  { at: m.touristLitAt + 2, sfx: "pop", volume: 0.28 }, // tourist lit (Article 20 applies)
  { at: m.citizenAnswerAt + 8, sfx: "pop", volume: 0.3 }, // citizen lit
  { at: m.outroAt, sfx: "whoosh", volume: 0.4 }, // outro split
  { at: m.outroAt + 62, sfx: "click", volume: 0.22 }, // like tap
];

const pulseAt = (f: number, at: number) => interpolate(f - at, [0, 4, 10], [0, 0.05, 0], clamp);

// Everything before the CTA. Also drawn (split in two) under the outro.
const Story: React.FC<{ f: number; c: CueFrames; m: Moments }> = ({ f, c, m }) => {
  const inExamples = f >= m.examplesIn && f < m.examplesOut + 12;
  const scene2 = f >= m.examplesOut && f < m.morphEnd + 6;
  const scene4 = f >= m.peopleBackAt && f < m.zoom27[1] + 2;
  const inDevice20 = f >= m.d20 && f < m.deviceOutAt + 14;
  const inDevice27 = f >= m.zoom27[0] && f < m.recapAt + 14;

  // Examples: who is lit follows the words "नेपाली", "विदेशी", "दुवै", then "नेपाली नागरिक".
  const exOut = rampIO(f, m.examplesOut, m.examplesOut + 10);
  const exAppear = ramp(f, m.examplesIn + 4, m.examplesIn + 14) * (1 - exOut);
  const toCitizenDef = ramp(f, m.switch27At, m.switch27At + 6);
  const exCitizenLit = Math.max(ramp(f, m.exNepaliAt, m.exNepaliAt + 6) * (1 - toCitizenDef), ramp(f, m.exCitizenAt, m.exCitizenAt + 6));
  const exTouristLit = ramp(f, m.exForeignAt, m.exForeignAt + 6) * (1 - toCitizenDef);

  // Scene 2 card: "पक्राउको कारण", then it travels into the real search field.
  const morph = rampIO(f, m.d20, m.morphEnd);
  const cardRect = {
    x: CARD.cx - CARD.w / 2 + (FIELD_RECT.x - (CARD.cx - CARD.w / 2)) * morph,
    y: CARD.cy - CARD.h / 2 + (FIELD_RECT.y - (CARD.cy - CARD.h / 2)) * morph,
    w: CARD.w + (FIELD_RECT.w - CARD.w) * morph,
    h: CARD.h + (FIELD_RECT.h - CARD.h) * morph,
  };
  const card27Rect = { x: CARD.cx - CARD.w / 2, y: CARD.cy - CARD.h / 2, w: CARD.w, h: CARD.h };

  // "यो हक विदेशी पर्यटकलाई पनि छ": both lit, the tourist pops; reset when the ward scene starts.
  const back20 = 1 - ramp(f, m.wardIn - 4, m.wardIn + 4);
  const fold = ramp(f, m.underlineAt, m.underlineAt + 8);
  // "नेपालमा पक्राउ परे।" builds just before "पक्राउ" so the line forms as one unit.
  const arrestWords: TimedWord[] = c.arrested.words
    ? [{ text: "नेपालमा", start: m.cuffAt - 5, end: m.cuffAt }, ...c.arrested.words.slice(1)]
    : [];

  return (
    <AbsoluteFill>
      {f < m.hookOutAt + 14 ? <HookWords c={c} m={m} /> : null}

      {inExamples ? (
        <>
          <SourceDevice
            reveal={rampIO(f, m.examplesIn, m.examplesIn + 10)}
            from={{ x: 240, y: 950, w: 600, h: 120 }}
            exit={exOut}
            mode={1}
            focused={false}
            tap={0}
            page="p14"
            h={EX_H}
            scrollTop={interpolate(f, [m.examplesIn, m.examplesIn + 14], [EX_TARGET - 260, EX_TARGET], { ...clamp, easing: easeInOut })}
            article={f < m.switch27At ? EX29.article : P14.article}
            marks={[
              { box: EX29.highlight, to: sweep(f, m.hl29, EX29.highlight.words), dim: toCitizenDef },
              { box: P14.highlight, to: sweep(f, m.hl27a, P14.highlight.words) },
            ]}
          />
          <PersonCard who="citizen" appear={exAppear} lit={exCitizenLit} pulse={pulseAt(f, m.exBothAt) + pulseAt(f, m.exCitizenAt)} top={EX_PEOPLE_TOP} scale={EX_SCALE} />
          <PersonCard
            who="tourist"
            appear={exAppear}
            lit={exTouristLit}
            pulse={pulseAt(f, m.exBothAt)}
            top={EX_PEOPLE_TOP}
            scale={EX_SCALE}
            dim={ramp(f, m.exCitizenAt, m.exCitizenAt + 6)}
          />
        </>
      ) : null}

      {f >= m.exampleAt - 2 && f < m.d20 + 8 ? (
        <TopChip text="एउटा उदाहरण" appear={ramp(f, m.exampleAt - 2, m.exampleAt + 8) * (1 - ramp(f, m.d20 - 2, m.d20 + 6))} />
      ) : null}

      {scene2 ? (
        <>
          {arrestWords.length ? <ArrestLine f={f} words={arrestWords} dimAt={m.reasonCardAt} /> : null}
          <PersonCard who="citizen" appear={pop(f, m.citizenAt)} cuffs={ramp(f, m.cuffAt, m.cuffAt + 8)} lit={ramp(f, m.bothAt + 7, m.bothAt + 11)} pulse={pulseAt(f, m.bothAt + 8)} />
          <PersonCard who="tourist" appear={pop(f, m.touristAt)} cuffs={ramp(f, m.cuffAt + 2, m.cuffAt + 10)} lit={ramp(f, m.bothAt + 7, m.bothAt + 11)} pulse={pulseAt(f, m.bothAt + 8)} />
          <AskMark who="citizen" appear={ramp(f, m.askAt - 2, m.askAt + 6)} answered={f >= m.bothAt + 8 ? 1 : 0} bob={f} />
          <AskMark who="tourist" appear={ramp(f, m.askAt, m.askAt + 8)} answered={f >= m.bothAt + 8 ? 1 : 0} bob={f + 3} />
          <Connector to="citizen" progress={ramp(f, m.bothAt, m.bothAt + 9) * (1 - ramp(f, m.d20, m.d20 + 4))} />
          <Connector to="tourist" progress={ramp(f, m.bothAt, m.bothAt + 9) * (1 - ramp(f, m.d20, m.d20 + 4))} />
        </>
      ) : null}

      {scene4 ? (
        <>
          <WardScene f={f} appear={ramp(f, m.wardIn, m.wardIn + 12)} wardLit={ramp(f, m.wardAt, m.wardAt + 14)} />
          {f < m.wardIn + 6 ? (
            <>
              <TopCard appear={ramp(f, m.peopleBackAt, m.peopleBackAt + 8)} opacity={back20}>
                पक्राउको कारण
              </TopCard>
              <Connector to="citizen" progress={ramp(f, m.peopleBackAt + 2, m.peopleBackAt + 10) * back20} />
              <Connector to="tourist" progress={ramp(f, m.touristLitAt - 2, m.touristLitAt + 5) * back20} />
            </>
          ) : null}
          <PersonCard
            who="citizen"
            appear={ramp(f, m.peopleBackAt, m.peopleBackAt + 10)}
            lit={Math.max(back20, ramp(f, m.citizenAnswerAt + 7, m.citizenAnswerAt + 11))}
            pulse={pulseAt(f, m.citizenAnswerAt + 8)}
          />
          <PersonCard
            who="tourist"
            appear={ramp(f, m.peopleBackAt + 2, m.peopleBackAt + 12)}
            lit={ramp(f, m.touristLitAt, m.touristLitAt + 5) * back20}
            pulse={pulseAt(f, m.touristLitAt + 2)}
          />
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
          scrollTop={interpolate(f, m.scroll20, [P10_TARGET - 360, P10_TARGET], { ...clamp, easing: easeInOut })}
          marks={[{ box: P10.highlight, to: sweep(f, m.hl20, P10.highlight.words) }]}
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
          marks={[{ box: P14.highlight, to: sweep(f, m.hl27, P14.highlight.words), underline: ramp(f, m.scroll27[1] - 4, m.scroll27[1] + 4) }]}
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
  if (!c.citizenMeans) return <AbsoluteFill style={{ background: heroGradient }} />;
  const m = moments(c);
  const outro = f >= m.outroAt;

  return (
    <AbsoluteFill style={{ background: heroGradient }}>
      {/* +3.2 dB: louder on phones; peaks stay near -1.3 dBFS */}
      {timing.audio && !muteVoice ? <Audio name="Narration" src={timing.audio} volume={1.45} /> : null}
      <SfxTrack cues={sfxFor(m)} />
      {outro ? (
        <>
          <SplitOutro f={f} at={m.outroAt} words={ctaWords(m.outroAt)} />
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
