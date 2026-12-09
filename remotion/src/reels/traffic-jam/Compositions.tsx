import React from "react";
import { AbsoluteFill, Composition, Freeze, useCurrentFrame } from "remotion";
import { Logo } from "./Chrome";
import { Slam, Stamp, Underline } from "./Type";
import { C } from "./theme";
import { AlarmScene } from "./AlarmScene";
import { AppScene } from "./AppScene";
import { Cta } from "./Cta";
import { Vignette, type CastKind } from "./Cast";
import { CityScene, SolutionScene } from "./CityMap";
import { RoadProblems } from "./CityProblems";
import { OfficeScene } from "./OfficeScene";
import { FPS, H, W, useTrafficFonts } from "./theme";
import { alarmCues, appCues, cityCues, officeCues, solutionCues } from "./cues";
import { TrafficJamReel, reelDuration } from "./TrafficJamReel";

const Fonts: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useTrafficFonts();
  return <AbsoluteFill style={{ backgroundColor: "#0b1428" }}>{children}</AbsoluteFill>;
};

const OfficePreview: React.FC = () => {
  const c = officeCues();
  return <Fonts><OfficeScene wake={c.wake} work={c.work} /></Fonts>;
};
const AlarmPreview: React.FC = () => {
  const c = alarmCues();
  return <Fonts><AlarmScene steps={c.steps} look={c.look} /></Fonts>;
};
const CastPreview: React.FC = () => {
  const kinds: CastKind[] = ["govt", "school", "parents", "private", "it"];
  const f = useCurrentFrame();
  return (
    <Fonts>
      {kinds.map((k, i) => (
        <div key={k} style={{ position: "absolute", left: 60 + (i % 2) * 500, top: 60 + Math.floor(i / 2) * 340, width: 460, height: 328 }}>
          <Vignette kind={k} t={f} />
        </div>
      ))}
    </Fonts>
  );
};
const AppPreview: React.FC = () => <Fonts><AppScene cues={appCues().cues} /></Fonts>;
const CtaPreview: React.FC = () => <Fonts><Cta /></Fonts>;
const CityPreview: React.FC = () => <Fonts><CityScene cues={cityCues().cues} /></Fonts>;
const SolutionPreview: React.FC = () => <Fonts><SolutionScene cues={solutionCues().cues} /></Fonts>;
const ProblemsPreview: React.FC = () => <Fonts><RoadProblems cues={{ parking: 4, bus: 32, passenger: 81, end: 124 }} /></Fonts>;

// Thumbnail: the hook's joke on the office scene (he sleeps under the desk), title type landed.
const CoverStill: React.FC = () => {
  const c = officeCues();
  return (
    <Fonts>
      <Freeze frame={24}>
        <OfficeScene wake={c.wake} work={c.work} />
      </Freeze>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,11,24,.86) 0%, rgba(6,11,24,.55) 34%, rgba(6,11,24,0) 55%, rgba(6,11,24,.2) 80%, rgba(6,11,24,.75) 100%)" }} />
      <div style={{ position: "absolute", left: 60, top: 250, right: 60 }}>
        <Slam text="काठमाडौंको" at={-40} size={96} color={C.goldHi} />
        <Slam text="TRAFFIC JAM" at={-40} size={158} style={{ letterSpacing: -5 }} />
        <div style={{ marginTop: 8 }}>
          <Underline at={-40} width={660} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 60, top: 1430 }}>
        <Stamp text="OFFICE मै सुत्ने?" at={-40} size={104} color={C.redSoft} rotate={-4} />
      </div>
      <Logo />
    </Fonts>
  );
};

export const TrafficJamCompositions: React.FC = () => {
  const base = { fps: FPS, width: W, height: H };
  return (
    <>
      <Composition id="TrafficJamReel" component={TrafficJamReel} durationInFrames={reelDuration()} {...base} defaultProps={{ cover: false }} />
      <Composition id="TJOffice" component={OfficePreview} durationInFrames={officeCues().dur} {...base} />
      <Composition id="TJAlarm" component={AlarmPreview} durationInFrames={alarmCues().dur} {...base} />
      <Composition id="TJCast" component={CastPreview} durationInFrames={150} {...base} />
      <Composition id="TJApp" component={AppPreview} durationInFrames={appCues().dur} {...base} />
      <Composition id="TJCta" component={CtaPreview} durationInFrames={105} {...base} />
      <Composition id="TJCity" component={CityPreview} durationInFrames={cityCues().dur} {...base} />
      <Composition id="TJSolution" component={SolutionPreview} durationInFrames={solutionCues().dur} {...base} />
      <Composition id="TJCover" component={CoverStill} durationInFrames={1} {...base} />
      <Composition id="TJProblems" component={ProblemsPreview} durationInFrames={124} {...base} />
    </>
  );
};
