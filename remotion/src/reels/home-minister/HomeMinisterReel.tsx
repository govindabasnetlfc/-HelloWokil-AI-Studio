import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Grain, LOGO_SRC } from "../traffic-jam/Chrome";
import { clamp, useTrafficFonts } from "../traffic-jam/theme";
import { Captions } from "./Captions";
import { Climax, LogoEnd, climaxCues } from "./Climax";
import { Citizens, Together, citizensCues, togetherCues } from "./Ending";
import { Flood, PrimeMinister, floodCues, pmCues } from "./Flood";
import { Happened, happenedCues } from "./Happened";
import { Hook, hookCues } from "./Hook";
import { F, P } from "./kit";
import { Law, lawCues } from "./Law";
import { Process, processCues } from "./Process";
import { Hope, SystemScene, hopeCues, systemCues } from "./System";
import { LOGO_FRAMES, VOICE_END, reelDuration, scenes } from "./timing";
import { Women, womenCues } from "./Women";

// HelloWokil "गृहमन्त्रीको ACTION कि पदको दुरुपयोग?" (1080x1920, 30 fps). The owner's approved short
// script, one Viraj take (75.7 s); every beat sits on a word time from words.json. Real headline,
// photos (static for politicians), the MoF dashboard, INSEC's numbers as reported, the real HelloWokil
// app for Article 17 and Section 200; general scenes are original illustrations of fictional people.
export const NARRATION_DIR = "narration/home-minister/take-final";
export { reelDuration };

const SFX = (n: string) => staticFile(n.includes("/") ? n : `sfx/safe-nepal/${n}`);
const Sfx: React.FC<{ at: number; src: string; volume?: number; len?: number }> = ({ at: a, src, volume = 0.2, len = 40 }) => (
  <Sequence from={Math.max(0, Math.round(a))} durationInFrames={len} layout="none" name={`sfx ${src}`}>
    <Audio src={SFX(src)} volume={volume} />
  </Sequence>
);
const Range: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  return f >= a && f < b ? <>{children}</> : null;
};

// The official logo, small (95 px) at the top right on every frame until the end card.
const Logo: React.FC<{ hideFrom: number }> = ({ hideFrom }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [hideFrom, hideFrom + 8], [1, 0], clamp);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 110, right: 44, width: 95, opacity: o }}>
      <div style={{ position: "absolute", inset: "-8px -10px", borderRadius: 20, background: "radial-gradient(closest-side, rgba(6,11,24,.42), rgba(6,11,24,0))" }} />
      <Img src={LOGO_SRC} style={{ position: "relative", width: "100%", height: "auto", filter: "drop-shadow(0 3px 8px rgba(0,0,0,.45))" }} />
    </div>
  );
};

export const HomeMinisterReel: React.FC = () => {
  useTrafficFonts();
  const s = scenes();
  const h = hookCues();
  const hp = happenedCues();
  const fl = floodCues();
  const pm = pmCues();
  const w = womenCues();
  const l = lawCues();
  const pr = processCues();
  const ho = hopeCues();
  const sy = systemCues();
  const cl = climaxCues();
  const tg = togetherCues();
  const cz = citizensCues();
  const end = s.end;

  // captions hide where kinetic type already says the same words
  const hidden: [number, number][] = [
    [h.jasle - 2, s.happened],
    [fl.ab - 2, fl.bhote - 4],
    [fl.katipay - 4, s.women],
    [w.apradh - 8, s.law],
    [sy.sasto - 2, sy.yasto - 6],
    [sy.jaha - 4, end + LOGO_FRAMES],
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: P.night, fontFamily: F.dev }}>
      <Range a={0} b={s.happened + 2}>
        <Hook />
      </Range>
      <Range a={s.happened} b={s.flood + 2}>
        <Happened />
      </Range>
      <Range a={s.flood} b={s.pm + 2}>
        <Flood />
      </Range>
      <Range a={s.pm} b={s.women + 2}>
        <PrimeMinister />
      </Range>
      <Range a={s.women} b={s.law + 2}>
        <Women />
      </Range>
      <Range a={s.law} b={s.process + 2}>
        <Law />
      </Range>
      <Range a={s.process} b={s.hope + 2}>
        <Process />
      </Range>
      <Range a={s.hope} b={s.system + 2}>
        <Hope />
      </Range>
      <Range a={s.system} b={s.climax + 2}>
        <SystemScene />
      </Range>
      <Range a={s.climax} b={s.together + 2}>
        <Climax />
      </Range>
      <Range a={s.together} b={s.citizens + 2}>
        <Together />
      </Range>
      <Range a={s.citizens} b={end + 2}>
        <Citizens />
      </Range>
      <Sequence from={end} durationInFrames={LOGO_FRAMES} name="logo end">
        <LogoEnd />
      </Sequence>

      <Captions hidden={hidden} />
      <Logo hideFrom={end} />
      <Grain opacity={0.045} />

      {/* ---------- audio ---------- */}
      <Audio src={staticFile(`${NARRATION_DIR}/audio.wav`)} />
      <Audio src={staticFile("reels/home-minister/audio/bed.wav")} volume={0.22} />
      {/* S01 */}
      <Sfx at={0} src="impact-soft-deep.wav" volume={0.22} len={40} />
      <Sfx at={2} src="paper-page-turn-big.wav" volume={0.16} len={30} />
      <Sfx at={10} src="sfx/swoosh.wav" volume={0.06} len={16} />
      <Sfx at={26} src="sfx/swoosh.wav" volume={0.06} len={16} />
      <Sfx at={h.gajab} src="sfx/hit.wav" volume={0.14} len={16} />
      {[h.jasle, h.jaha, h.kaam, h.uslai, h.tyahi].map((x) => (
        <Sfx key={x} at={x} src="sfx/tick.wav" volume={0.05} len={6} />
      ))}
      <Sfx at={h.thunne - 1} src="impact-deep-whoosh.wav" volume={0.26} len={40} />
      <Sfx at={h.yo - 4} src="whoosh-cinematic.wav" volume={0.12} len={36} />
      <Sfx at={h.ki} src="impact-soft-deep.wav" volume={0.14} len={36} />
      {/* S02 */}
      <Sfx at={hp.bir - 4} src="whoosh-air-soft.wav" volume={0.1} len={24} />
      {[hp.fohor, hp.sarsafai, hp.nirdeshan].map((x) => (
        <Sfx key={x} at={x} src="sfx/pop.wav" volume={0.07} len={15} />
      ))}
      {Array.from({ length: 10 }).map((_, i) => (
        <Sfx key={i} at={hp.aadha + i * 4} src="sfx/tick.wav" volume={0.05} len={5} />
      ))}
      <Sfx at={hp.sachiwalay - 8} src="paper-page-turn.wav" volume={0.16} len={30} />
      {/* S03 */}
      <Sfx at={fl.logic} src="sfx/hit.wav" volume={0.1} len={16} />
      <Sfx at={fl.bhote - 8} src="whoosh-cinematic.wav" volume={0.1} len={36} />
      <Sfx at={fl.rupaiya - 6} src="whoosh-air-soft.wav" volume={0.08} len={24} />
      {Array.from({ length: 8 }).map((_, i) => (
        <Sfx key={i} at={fl.n12 - 4 + i * 3} src="sfx/tick.wav" volume={0.04} len={5} />
      ))}
      <Sfx at={fl.hastantaran - 8} src="whoosh-air-soft.wav" volume={0.08} len={24} />
      <Sfx at={fl.pct} src="sfx/pop.wav" volume={0.08} len={15} />
      <Sfx at={fl.katipay - 6} src="whoosh-air-soft.wav" volume={0.08} len={24} />
      {/* S04: near silence; a soft impact for the question mark */}
      <Sfx at={pm.chiso} src="impact-soft-deep.wav" volume={0.12} len={36} />
      {/* S05: respectful, no hits */}
      <Sfx at={w.insec - 8} src="paper-page-turn.wav" volume={0.12} len={30} />
      <Sfx at={w.jimmewari} src="sfx/chime.wav" volume={0.05} len={30} />
      <Sfx at={w.rokiyeko} src="stamp-thud-substitute-wood-hit.wav" volume={0.16} len={20} />
      <Sfx at={w.ramroKaam} src="whoosh-air-soft.wav" volume={0.08} len={24} />
      {/* S06 the app */}
      <Sfx at={l.samvidhan - 14} src="whoosh-cinematic.wav" volume={0.1} len={36} />
      <Sfx at={l.samvidhan - 5} src="sfx/click.wav" volume={0.12} len={12} />
      <Sfx at={l.samvidhan - 1} src="phone-typing.wav" volume={0.14} len={24} />
      <Sfx at={l.dhara + 5} src="sfx/click.wav" volume={0.12} len={12} />
      <Sfx at={l.swatantrata - 6} src="sfx/scribble.wav" volume={0.05} len={16} />
      <Sfx at={l.apradh + 1} src="sfx/click.wav" volume={0.12} len={12} />
      <Sfx at={l.apradh + 5} src="phone-typing.wav" volume={0.14} len={22} />
      <Sfx at={l.dafa + 2} src="sfx/click.wav" volume={0.12} len={12} />
      {[l.badniyat, l.thunama, l.lagaun].map((x) => (
        <Sfx key={x} at={x} src="sfx/scribble.wav" volume={0.05} len={16} />
      ))}
      <Sfx at={l.nishedh} src="sfx/pop.wav" volume={0.07} len={15} />
      {/* S07 */}
      <Sfx at={pr.kaam} src="sfx/hit.wav" volume={0.1} len={16} />
      {[pr.garena + 10, pr.spasht + 8, pr.samjhauta + 8, pr.karbahi + 8].map((x) => (
        <Sfx key={x} at={x} src="sfx/pop.wav" volume={0.07} len={15} />
      ))}
      {/* S08–S09 */}
      <Sfx at={ho.hamile - 6} src="whoosh-air-soft.wav" volume={0.08} len={24} />
      <Sfx at={sy.publicity} src="sfx/click.wav" volume={0.16} len={12} />
      <Sfx at={sy.stunt} src="sfx/click.wav" volume={0.16} len={12} />
      <Sfx at={sy.hoina} src="sfx/hit.wav" volume={0.1} len={16} />
      <Sfx at={sy.yasto - 6} src="whoosh-cinematic.wav" volume={0.1} len={36} />
      <Sfx at={sy.system} src="sfx/chime.wav" volume={0.06} len={30} />
      <Sfx at={sy.naparos + 4} src="sfx/chime.wav" volume={0.07} len={30} />
      {/* S10: no effects, the voice and the piano */}
      <Sfx at={cl.tarika - 2} src="whoosh-air-soft.wav" volume={0.05} len={24} />
      {/* S11–S12 */}
      <Sfx at={tg.janata - 6} src="whoosh-air-soft.wav" volume={0.06} len={24} />
      <Sfx at={tg.ab - 8} src="whoosh-air-soft.wav" volume={0.07} len={24} />
      <Sfx at={tg.aam} src="sfx/chime.wav" volume={0.06} len={30} />
      <Sfx at={cz.ani - 6} src="whoosh-air-soft.wav" volume={0.06} len={24} />
      <Sfx at={cz.imandari} src="sfx/pop.wav" volume={0.07} len={15} />
      <Sfx at={cz.hami} src="sfx/chime.wav" volume={0.06} len={30} />
      <Sfx at={cz.nadiau} src="sfx/swoosh.wav" volume={0.08} len={16} />
      <Sfx at={cz.pct + 10} src="sfx/chime.wav" volume={0.08} len={30} />
      <Sfx at={end + 4} src="sfx/chime.wav" volume={0.06} len={30} />
    </AbsoluteFill>
  );
};

export const HM_DURATION = reelDuration();
export { VOICE_END };
