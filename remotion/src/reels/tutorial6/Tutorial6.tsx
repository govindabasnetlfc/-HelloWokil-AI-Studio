import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Composition, Sequence, staticFile, type CalculateMetadataFunction } from "remotion";
import { useBrandFonts } from "../../brand";
import { BrandEnding, brandEndingFrames, loadBrandEnding } from "../../components/BrandEnding";
import { LogoBadge } from "../../components/LogoBadge";
import { SfxTrack, type SfxCue } from "../../components/SfxTrack";
import type { ResolvedTiming } from "../narration-timing";
import { EndFull, EndOne, Greet, OpenCard, Overview, TitleCard } from "./cards";
import { FPS, H, VIDEOS, W, absWords, phrases, seg, timeline, type VideoId } from "./data";
import { SCENES, THUMBS, TIPS } from "./scenes";
import { Background, Captions, CompareCard, GlassBrowser, Rail, buildLines, clickTimes, railParts } from "./stage";

// HelloWokil tutorial v6, 16:9: the full video and nine feature videos from the same pieces.
type Props = { video: VideoId; ending?: ResolvedTiming };

const build = (video: VideoId) => {
  const { items, end } = timeline(video);
  const scenes = items.map((it) => (it.kind === "body" ? SCENES[it.body!](phrases(it)) : null));
  return { items, end, scenes, lines: buildLines(absWords(items)) };
};

export const calcTutorial6: CalculateMetadataFunction<Props> = async ({ props }) => {
  const ending = await loadBrandEnding(FPS);
  const { end } = timeline(props.video);
  return { durationInFrames: end + brandEndingFrames(ending), props: { ...props, ending } };
};

export const Tutorial6: React.FC<Props> = ({ video, ending }) => {
  useBrandFonts();
  const { items, end, scenes, lines } = build(video);
  const parts = railParts(items);
  const bodies = items.filter((it) => it.kind === "body");
  const firstBody = bodies[0];
  const lastBody = bodies[bodies.length - 1];
  const intro = items.find((it) => it.kind === "intro");
  const railFrom = intro ? phrases(intro).at("तपाईं कुन भागमा") : firstBody.from - 20;
  const sfx: SfxCue[] = [];
  items.forEach((it, k) => {
    if (it.kind !== "body") sfx.push({ at: it.from, sfx: it.kind === "bridge" ? "swoosh" : "whoosh", volume: 0.2 });
    const sc = scenes[k];
    if (sc) {
      clickTimes(sc.beats).forEach((t) => sfx.push({ at: t, sfx: "click", volume: 0.28 }));
      sc.cards.forEach((c) => { sfx.push({ at: c.leftAt, sfx: "pop", volume: 0.14 }); sfx.push({ at: c.rightAt, sfx: "pop", volume: 0.16 }); });
    }
  });
  const hideCaption = (fr: number) => fr >= end;
  return (
    <AbsoluteFill>
      <Background />
      <Rail parts={parts} label={video === "full" ? "TUTORIAL" : "TUTORIAL"} showFrom={railFrom} showTo={lastBody.from + lastBody.len} />
      {items.map((it, k) => {
        const P = phrases(it);
        switch (it.kind) {
          case "greet":
            return <Greet key={k} it={it} P={P} video={video} />;
          case "intro":
            return <Overview key={k} it={it} P={P} thumbs={THUMBS} />;
          case "open":
            return <OpenCard key={k} it={it} video={video} thumb={THUMBS[VIDEOS[video].bodies[0]]} />;
          case "bridge":
            return <TitleCard key={k} it={it} n={bodies.findIndex((x) => x.body === it.body) + 1} total={bodies.length} next={THUMBS[it.body!]} />;
          case "body": {
            const sc = scenes[k]!;
            // keep the browser on screen across back-to-back bodies (login → आज in video 01)
            const nextIt = items[k + 1];
            const to = nextIt && nextIt.kind === "body" ? nextIt.from : it.from + it.len;
            return (
              <React.Fragment key={k}>
                <GlassBrowser beats={sc.beats} from={it.from} to={to} />
                {sc.cards.map((c, j) => <CompareCard key={j} {...c} />)}
              </React.Fragment>
            );
          }
          case "endOne":
            return <EndOne key={k} it={it} P={P} video={video} />;
          case "endFull":
            return <EndFull key={k} it={it} P={P} tips={TIPS} parts={VIDEOS.full.bodies} />;
        }
        return null;
      })}
      <Captions lines={lines} hide={hideCaption} />
      <LogoBadge top={30} right={30} />
      {items.map((it, k) => {
        // the full video stays without narration for now (owner, 28 Dec): only 01–09 are voiced
        const a = video === "full" ? undefined : seg(it.id).audio;
        return a ? (
          <Sequence key={`a${k}`} from={it.from} durationInFrames={Math.round((a.to - a.from) * FPS) + 4} layout="none">
            <Audio src={staticFile(a.file)} trimBefore={Math.round(a.from * FPS)} />
          </Sequence>
        ) : null;
      })}
      {ending ? (
        <Sequence from={end} layout="none">
          <AbsoluteFill style={{ background: "#0b1428" }}>
            <div style={{ position: "absolute", left: (W - 1080 * (H / 1920)) / 2, top: 0, width: 1080, height: 1920, transform: `scale(${H / 1920})`, transformOrigin: "0 0" }}>
              <BrandEnding timing={ending} />
            </div>
          </AbsoluteFill>
        </Sequence>
      ) : null}
      <SfxTrack cues={sfx} />
    </AbsoluteFill>
  );
};

const IDS: VideoId[] = ["full", "01", "02", "03", "04", "05", "06", "07", "08", "09"];
export const Tutorial6Compositions: React.FC = () => (
  <>
    {IDS.map((id) => (
      <Composition key={id} id={`Tut6-${id === "full" ? "Full" : id}`} component={Tutorial6} durationInFrames={timeline(id).end + 300} fps={FPS} width={W} height={H} calculateMetadata={calcTutorial6} defaultProps={{ video: id }} />
    ))}
  </>
);
