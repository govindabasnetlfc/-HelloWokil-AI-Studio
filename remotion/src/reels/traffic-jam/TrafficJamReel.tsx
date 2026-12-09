import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { AlarmScene } from "./AlarmScene";
import { AppScene } from "./AppScene";
import { Captions } from "./Captions";
import { Flash, Grain, Logo } from "./Chrome";
import { CityScene, SolutionScene } from "./CityMap";
import { alarmCues, appCues, cityCues, officeCues, solutionCues } from "./cues";
import { Cta } from "./Cta";
import { Final } from "./Final";
import { FOOT } from "./foot";
import { FullBleed } from "./Footage";
import { Hook } from "./Hook";
import { CTA_FRAMES } from "./layout";
import { OfficeScene } from "./OfficeScene";
import { Problems } from "./Problems";
import { Reality } from "./Reality";
import { Chip, MaskWords, Slam, Stamp } from "./Type";
import { C, F, clamp, useTrafficFonts } from "./theme";
import { VOICE_END, at, beats } from "./timing";

// HelloWokil social-commentary reel: Kathmandu traffic (1080x1920, 30 fps).
// The owner's script word for word, voice "Aswin - Nepali Young Male" (ElevenLabs eleven_v4).
// Every beat is placed on a word timestamp from words.json.
export const NARRATION = staticFile("narration/traffic-jam/take-final2/audio.wav");
const TAIL = -14; // the end card starts on the last syllable of "हेर्ने?" so the reel stays under 59 s
export const reelDuration = () => VOICE_END + TAIL + CTA_FRAMES;

const SFX = (n: string) => staticFile(`reels/traffic-jam/sfx/${n}.mp3`);
const Sfx: React.FC<{ at: number; src: string; volume?: number; len?: number; trim?: number }> = ({ at, src, volume = 0.3, len = 45, trim = 0 }) =>
  at < 0 ? null : (
    <Sequence from={at} durationInFrames={len} layout="none" name={`sfx ${src}`}>
      <Audio src={SFX(src)} volume={volume} trimBefore={trim} />
    </Sequence>
  );

export const TrafficJamReel: React.FC<{ cover?: boolean }> = () => {
  useTrafficFonts();
  const f = useCurrentFrame();
  const b = beats();
  const office = officeCues();
  const city = cityCues();
  const app = appCues();
  const sol = solutionCues();
  const alarm = alarmCues();
  const ctaAt = VOICE_END + TAIL;
  const eveStart = b.sameStory - 20; // cut from the animated dusk to real evening footage
  const L = (x: number, from: number) => x - from;

  // ambience bed: present on real footage, low under animation, out for the end card
  const onFootage = (fr: number) =>
    fr < office.from || (fr >= b.dashain && fr < b.think + 8) || (fr >= eveStart && fr < app.from);
  const ambVol = (fr: number) => (fr >= ctaAt ? 0 : onFootage(fr) ? 0.16 : 0.05);

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink950, fontFamily: F.dev }}>
      {/* S1 hook — real traffic */}
      <Sequence durationInFrames={office.from} name="S1 hook">
        <Hook trafficJam={b.trafficJam} option={b.option} dur={office.from} />
      </Sequence>
      {/* S1b office match cut */}
      <Sequence from={office.from} durationInFrames={office.dur} name="S1 office">
        <OfficeScene wake={office.wake} work={office.work} />
      </Sequence>
      <Flash at={office.from} dur={6} />
      {/* S3–S5 city (under S2's freeze crossfade) */}
      <Sequence from={city.from} durationInFrames={eveStart - city.from + 8} name="S3-S5 city">
        <CityScene cues={city.cues} />
        <CityOverlays cues={city.cues} />
      </Sequence>
      {/* S2 reality — real footage cuts, ends on a freeze that dissolves into the map */}
      <Sequence from={b.dashain} durationInFrames={b.think - b.dashain + 16} name="S2 reality">
        <Reality last={b.last - b.dashain} what={b.what - b.dashain} think={b.think - b.dashain} dur={b.think - b.dashain + 16} />
      </Sequence>
      {/* S5b real evening footage: SAME STORY */}
      <Sequence from={eveStart} durationInFrames={b.problems - eveStart} name="S5 evening footage">
        <EveningStamp stamp={b.sameStory - eveStart} dur={b.problems - eveStart} />
      </Sequence>
      {/* S6 problems */}
      <Sequence from={b.problems} durationInFrames={app.from - b.problems} name="S6 problems">
        <Problems
          cues={{
            construction: L(b.construction, b.problems),
            parking: L(b.parking, b.problems),
            bus: L(b.busStop, b.problems),
            passenger: L(b.passenger, b.problems),
            end: app.from - b.problems,
          }}
        />
      </Sequence>
      <Flash at={b.problems} dur={5} color={C.goldHi} max={0.4} />
      {/* S7 the law, in the real app */}
      <Sequence from={app.from} durationInFrames={app.dur} name="S7 app">
        <AppScene cues={app.cues} />
      </Sequence>
      {/* S8 solution */}
      <Sequence from={sol.from} durationInFrames={sol.dur} name="S8 solution">
        <SolutionScene cues={sol.cues} />
        <SolutionOverlays flex={sol.cues.flex} />
      </Sequence>
      {/* S9 alarm */}
      <Sequence from={alarm.from} durationInFrames={alarm.dur} name="S9 alarm">
        <AlarmScene steps={alarm.steps} look={alarm.look} />
      </Sequence>
      {/* S9b final question */}
      <Sequence from={b.final} durationInFrames={ctaAt - b.final + 4} name="S9 final question">
        <Final
          hamile={at("हामीले मात्रै") - b.final}
          alarm={b.alarm - b.final}
          change1={at("change गर्ने कि") - b.final}
          ki={b.ki - b.final}
          sarkar={b.sarkar - b.final}
          timing={b.timing2 - b.final}
          change2={at("change गरेर हेर्ने") - b.final}
          end={ctaAt - b.final + 4}
        />
      </Sequence>
      {/* S10 CTA */}
      <Sequence from={ctaAt} durationInFrames={CTA_FRAMES} name="S10 CTA">
        <Cta />
      </Sequence>

      <Captions hideFrom={ctaAt} hidden={[[b.final, ctaAt]]} />
      <Logo hideFrom={ctaAt} />
      <Grain />

      {/* audio */}
      <Audio src={NARRATION} />
      <Audio src={SFX("mixkit-2930-city-traffic-ambience")} volume={(fr) => ambVol(fr)} />
      <Sfx at={14} src="mixkit-717-small-car-horn" volume={0.1} />
      <Sfx at={b.trafficJam} src="mixkit-772-quick-zoom-impact" volume={0.28} />
      <Sfx at={b.option} src="mixkit-2936-glass-clink" volume={0.22} />
      <Sfx at={b.option + 8} src="mixkit-3005-pops-whoosh-light-pop" volume={0.3} />
      <Sfx at={office.from - 2} src="mixkit-1492-cinematic-whoosh-fast" volume={0.3} />
      <Sfx at={b.wake - 2} src="mixkit-989-alarm-digital-beep" volume={0.2} len={26} />
      <Sfx at={b.work} src="mixkit-2531-laptop-typing" volume={0.22} len={40} trim={30} />
      <Sfx at={b.dashain - 2} src="mixkit-1490-fast-whoosh" volume={0.28} />
      <Sfx at={b.last - 3} src="mixkit-772-quick-zoom-impact" volume={0.22} />
      <Sfx at={b.last + 8} src="mixkit-718-car-horn" volume={0.08} />
      <Sfx at={b.what - 3} src="mixkit-1489-air-woosh" volume={0.22} />
      <Sfx at={b.think} src="mixkit-1063-fast-wall-clock-ticking" volume={0.18} len={60} />
      <Sfx at={b.sat} src="mixkit-2356-dry-pop" volume={0.3} />
      <Sfx at={b.sun} src="mixkit-2356-dry-pop" volume={0.3} />
      <Sfx at={city.from + city.cues.nine - 14} src="mixkit-1064-watch-knob-spin" volume={0.22} len={18} />
      <Sfx at={city.from + city.cues.nine + 2} src="mixkit-1061-clock-ticker-single" volume={0.35} len={20} />
      <Sfx at={b.govt} src="mixkit-2577-interface-device-click" volume={0.22} />
      <Sfx at={b.same1} src="mixkit-1061-clock-ticker-single" volume={0.3} />
      <Sfx at={b.school} src="mixkit-2577-interface-device-click" volume={0.22} />
      <Sfx at={b.same2} src="mixkit-1061-clock-ticker-single" volume={0.3} />
      <Sfx at={b.parents} src="mixkit-2577-interface-device-click" volume={0.22} />
      <Sfx at={b.priv} src="mixkit-2577-interface-device-click" volume={0.22} />
      <Sfx at={b.it} src="mixkit-2577-interface-device-click" volume={0.22} />
      <Sfx at={b.uhi} src="mixkit-717-small-car-horn" volume={0.1} />
      <Sfx at={b.uhi + 10} src="mixkit-718-car-horn" volume={0.08} />
      <Sfx at={b.evening} src="mixkit-1064-watch-knob-spin" volume={0.25} len={40} />
      <Sfx at={eveStart - 2} src="mixkit-1492-cinematic-whoosh-fast" volume={0.25} />
      <Sfx at={b.sameStory} src="mixkit-772-quick-zoom-impact" volume={0.3} />
      <Sfx at={b.problems - 2} src="mixkit-1490-fast-whoosh" volume={0.25} />
      <Sfx at={b.construction + 10} src="mixkit-1117-classic-click" volume={0.3} />
      <Sfx at={b.parking - 4} src="mixkit-1490-fast-whoosh" volume={0.22} />
      <Sfx at={b.parking + 2} src="mixkit-2356-dry-pop" volume={0.22} />
      <Sfx at={b.passenger + 12} src="mixkit-717-small-car-horn" volume={0.08} />
      <Sfx at={b.passenger + 30} src="mixkit-718-car-horn" volume={0.06} />
      <Sfx at={b.busStop - 4} src="mixkit-1489-air-woosh" volume={0.2} />
      <Sfx at={b.busStop + 4} src="mixkit-3031-city-bus-pass-by" volume={0.12} len={70} trim={60} />
      <Sfx at={app.from - 2} src="mixkit-1492-cinematic-whoosh-fast" volume={0.22} />
      <Sfx at={app.from + app.cues.typeStart} src="mixkit-2531-laptop-typing" volume={0.12} len={app.cues.typeEnd - app.cues.typeStart} trim={90} />
      <Sfx at={app.from + app.cues.dafa + Math.round(3 * (app.cues.flow ?? 1))} src="mixkit-2577-interface-device-click" volume={0.22} />
      <Sfx at={app.from + app.cues.dafa + Math.round(27 * (app.cues.flow ?? 1))} src="mixkit-1120-click-box-check" volume={0.25} />
      <Sfx at={app.from + app.cues.mark1} src="mixkit-2998-pen-marker-line" volume={0.35} />
      <Sfx at={app.from + app.cues.mark2} src="mixkit-2998-pen-marker-line" volume={0.35} />
      <Sfx at={sol.from - 2} src="mixkit-1490-fast-whoosh" volume={0.22} />
      {sol.cues.schedule.map((s, i) => (
        <Sfx key={i} at={sol.from + s} src="mixkit-2573-interface-option-select" volume={0.16} />
      ))}
      <Sfx at={sol.from + sol.cues.split - 2} src="mixkit-1489-air-woosh" volume={0.2} />
      <Sfx at={sol.from + sol.cues.flex} src="mixkit-2867-confirmation-tone" volume={0.18} />
      <Sfx at={alarm.from - 2} src="mixkit-1489-air-woosh" volume={0.2} />
      {alarm.steps.slice(1).map((s, i) => (
        <Sfx key={i} at={alarm.from + s} src="mixkit-1064-watch-knob-spin" volume={0.2} len={16} />
      ))}
      <Sfx at={b.final - 2} src="mixkit-1492-cinematic-whoosh-fast" volume={0.2} />
      <Sfx at={b.alarm} src="mixkit-989-alarm-digital-beep" volume={0.14} len={20} />
      <Sfx at={b.alarm} src="mixkit-772-quick-zoom-impact" volume={0.22} />
      <Sfx at={at("change गर्ने कि")} src="mixkit-2356-dry-pop" volume={0.26} />
      <Sfx at={b.timing2} src="mixkit-2902-movie-impact-intro" volume={0.22} len={60} />
      <Sfx at={at("change गरेर हेर्ने")} src="mixkit-2356-dry-pop" volume={0.26} />
      <Sfx at={ctaAt} src="mixkit-3005-pops-whoosh-light-pop" volume={0.3} />
      <Sfx at={ctaAt + 44} src="mixkit-2867-confirmation-tone" volume={0.16} />
      {f < 0 ? <span /> : null}
    </AbsoluteFill>
  );
};

// Headline type over the city animation (local frames of the city scene).
const CityOverlays: React.FC<{ cues: ReturnType<typeof cityCues>["cues"] }> = ({ cues }) => {
  const f = useCurrentFrame();
  const c = cues;
  const vis = (a: number, b: number) => interpolate(f, [a - 1, a, b - 6, b], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* S3 */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center", opacity: vis(12, c.sat) }}>
        <MaskWords words={[{ t: "PROBLEM", at: 12, color: "#fff" }, { t: "कहाँ छ?", at: 18, color: C.goldHi }]} size={120} />
      </div>
      {/* bridge: weekend over → Monday 9 AM, so "त्यही time मा" has its time */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", flexDirection: "column", alignItems: "center", opacity: vis(c.mon, c.govt + 23) }}>
        <Slam text="सोमबारदेखि सबै काम" at={c.mon} size={78} color={C.goldHi} />
        <div style={{ marginTop: -4 }}>
          <Slam text="९ बजे" at={c.nine} size={160} color="#fff" />
        </div>
        <div style={{ marginTop: 6, opacity: interpolate(f, [c.nine + 8, c.nine + 16], [0, 1], clamp), fontFamily: F.dev, fontWeight: 700, fontSize: 28, color: C.cream, background: "rgba(6,11,24,0.55)", padding: "4px 18px 6px", borderRadius: 999 }}>
          २ नोभेम्बरदेखि सरकारी कार्यालय बिहान ९ बजेबाट
        </div>
      </div>
      {/* S4 rhythm: त्यही TIME मा (×2) → सबैको हतार → उही TIME मा! */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", opacity: vis(c.govt + 22, c.school + 31) }}>
        <Slam text="त्यही TIME मा" at={c.govt + 22} size={104} color="#fff" />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", opacity: vis(c.school + 30, c.parents - 6) }}>
        <Slam text="त्यही TIME मा" at={c.school + 30} size={104} color={C.goldHi} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", opacity: vis(c.it + 4, c.uhi) }}>
        <Slam text="सबैको हतार" at={c.it + 4} size={120} color="#fff" />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", opacity: vis(c.uhi, c.evening) }}>
        <Stamp text="उही TIME मा!" at={c.uhi} size={110} color={C.redSoft} />
      </div>
      {/* S5 */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 320, display: "flex", justifyContent: "center", opacity: vis(c.evening + 6, c.end) }}>
        <Slam text="EVENING?" at={c.evening + 6} size={140} color={C.goldHi} style={{ letterSpacing: -4 }} />
      </div>
    </AbsoluteFill>
  );
};

const EveningStamp: React.FC<{ stamp: number; dur: number }> = ({ stamp, dur }) => (
  <AbsoluteFill>
    <FullBleed {...FOOT.evening} dur={dur} grade="evening" zoom={[1.12, 1.22]} darken={0.3} whip />
    <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center" }}>
      <Slam text="EVENING?" at={0} size={110} color={C.goldHi} style={{ letterSpacing: -3 }} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center" }}>
      <Stamp text="SAME STORY!" at={stamp} size={130} color={C.redSoft} />
    </div>
  </AbsoluteFill>
);

const SolutionOverlays: React.FC<{ flex: number }> = ({ flex }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
      <Slam text="FLEXIBLE" at={flex} size={130} color="#fff" style={{ letterSpacing: -4 }} />
      <Slam text="WORKING HOURS" at={flex + 6} size={96} color={C.goldHi} style={{ letterSpacing: -3 }} />
    </div>
    <div style={{ position: "absolute", left: 44, top: 258 }}>
      <Chip at={4} tone="dark" size={28}>
        हाम्रो सुझाव · कानुनी व्यवस्था होइन
      </Chip>
    </div>
  </AbsoluteFill>
);
