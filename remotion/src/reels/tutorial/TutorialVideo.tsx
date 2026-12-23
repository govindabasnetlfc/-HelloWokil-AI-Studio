import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Composition, staticFile } from "remotion";
import { heroGradient, useBrandFonts } from "../../brand";
import { LogoBadge } from "../../components/LogoBadge";
import { SfxTrack, type SfxCue } from "../../components/SfxTrack";
import { casesBeats, companyBeats, draftBeats, homeBeats, lawsBeats, loginBeats, najirBeats, nitiBeats, notesBeats } from "./chapters";
import { Intro } from "./Intro";
import { Browser, Captions, ChapterCard, Rail, Recap, clickTimes, type Beat } from "./kit";
import { CHAPTERS, FPS, H, VOICE_END, W, chapterStarts, totalFrames } from "./timing";

// HelloWokil full tutorial, 16:9 (owner's request, 23 Dec 2026). Draft 1 covers parts 1–10 of the
// owner's Ameya take; parts 11–12 follow in a second take.
const SUB: Record<number, string> = {
  2: "app.hellowokil.com मा भित्र जाने", 3: "दिनभरिको डेस्क", 4: "आफ्नै शब्दमा फैसला खोज्ने", 5: "कानूनी प्रश्न र कागजात",
  6: "प्रचलित कानून, सिधै दफासम्म", 7: "तीन तरिकाले मस्यौदा", 8: "पेशी, तारेख र म्याद", 9: "बहसको तयारी एकै ठाउँमा",
  10: "दुई-तीन वाक्यबाट प्रबन्धपत्र",
};
const RECAP: Record<number, string> = {
  2: "Email, password, अनि लगइन", 3: "बिहान पहिले \"आज\" हेर्ने", 4: "आफ्नै शब्दमा खोज्नुहोस्, रोमनमा पनि हुन्छ",
  5: "स्रोत आफैँ जाँच्ने", 6: "ऐनको नाम र दफा नम्बर, बस", 7: "को, के भयो, के माग्ने",
  8: "मुद्दा एकपटक थप्ने, बाँकी HelloWokil मा", 9: "लामो नोटको एक अनुच्छेद सार", 10: "दुई-तीन वाक्य, बाँकी AI ले",
};

const plan = () => {
  const starts = chapterStarts();
  const end = (i: number) => (Number.isFinite(starts[i + 1]) ? starts[i + 1] : VOICE_END + 20);
  const beats: Record<number, Beat[]> = {
    2: loginBeats(), 3: homeBeats(), 4: najirBeats(), 5: nitiBeats(), 6: lawsBeats(), 7: draftBeats(), 8: casesBeats(), 9: notesBeats(), 10: companyBeats(),
  };
  return { starts, end, beats };
};

export const TutorialVideo: React.FC = () => {
  useBrandFonts();
  const { starts, end, beats } = plan();
  const sfx: SfxCue[] = [];
  for (let n = 2; n <= 10; n++) {
    sfx.push({ at: starts[n - 1], sfx: "whoosh", volume: 0.22 });
    clickTimes(beats[n]).forEach((t) => sfx.push({ at: t, sfx: "click", volume: 0.3 }));
    sfx.push({ at: end(n - 1) - 96, sfx: "chime", volume: 0.16 });
  }
  return (
    <AbsoluteFill style={{ background: heroGradient }}>
      <Rail starts={starts.map((s) => (Number.isFinite(s) ? s : 1e9))} />
      <Intro end={starts[1]} />
      {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
        <Browser key={n} beats={beats[n]} from={starts[n - 1]} to={end(n - 1)} />
      ))}
      {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
        <ChapterCard key={n} at={starts[n - 1]} n={n} title={CHAPTERS[n - 1].title} sub={SUB[n]} />
      ))}
      {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
        <Recap key={n} from={end(n - 1) - 96} to={end(n - 1) - 12} text={RECAP[n]} />
      ))}
      <Captions />
      <LogoBadge />
      <Audio src={staticFile("narration/tutorial/take-user/audio.mp3")} volume={(fr) => (fr < VOICE_END + 3 ? 1 : 0)} />
      <SfxTrack cues={sfx} />
    </AbsoluteFill>
  );
};

export const TutorialCompositions: React.FC = () => (
  <Composition id="HelloWokilTutorial" component={TutorialVideo} durationInFrames={totalFrames()} fps={FPS} width={W} height={H} />
);
