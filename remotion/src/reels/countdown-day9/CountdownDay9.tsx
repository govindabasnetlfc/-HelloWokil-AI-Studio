import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, random, staticFile, useCurrentFrame, type CalculateMetadataFunction } from "remotion";
import { colors, easeInOut, fonts, heroGradient, useBrandFonts } from "../../brand";
import { KaraokeCaptions } from "../../components/KaraokeCaptions";
import { LogoBadge } from "../../components/LogoBadge";
import { SfxTrack, type SfxCue } from "../../components/SfxTrack";
import { LogoMark } from "../../logo/LogoSting";
import { loadNarrationTiming, type Cue, type NarrationSpec, type ResolvedTiming } from "../narration-timing";
import narrationJson from "./narration.json";
import { Chip, FPS, GlassFrame, Kinetic, LightBg, Mark, Shot, Tap, glassDark, glassLight, pop, ramp, type Box } from "./ui";

// HelloWokil launch countdown, Day 9 (9 days to launch, 16 December 2026). 30 s, 1080x1920.
// Story: "निर्णय नम्बर याद छैन?" -> HelloWokil नजिर search "अंशबण्डा" -> top result नि.नं. ८२९ ->
// full judgment with फैसलाको क्रम and प्रकरण links -> compared with the same judgment on nkp.gov.np
// (one long page) -> उद्धरण कपी -> countdown -> logo + CTA.
// Real UI only: phone typing frames from scripts/capture-najir-search.cjs, the owner's desktop
// screenshots of the same search (public/countdown/day9/desktop/), NKP captures (…/nkp/).
// Every cut, highlight, tap and sound sits on an ElevenLabs word timestamp.
const narration = narrationJson as unknown as NarrationSpec;
export const DAY9_FRAMES = 900;

export type CountdownDay9Props = { timing: ResolvedTiming };

export const calculateCountdownDay9Metadata: CalculateMetadataFunction<CountdownDay9Props> = async ({ props }) => {
  const t = await loadNarrationTiming(narration, FPS, staticFile);
  console.log(`[CountdownDay9] ${t.note}`);
  return { fps: FPS, durationInFrames: DAY9_FRAMES, props: { ...props, timing: t } };
};

const D = "countdown/day9/";
const SEARCH = { src: D + "desktop/search-preview.png", w: 2000 };
const JUDG = { src: D + "desktop/judgment.png", w: 2000 };
const PHONE_W = 1170;
const TYPE_BOX: Box = [30, 354, 1140, 534];
const TYPE_FRAMES = ["najir-00.png", "type-01.png", "type-02.png", "type-03.png", "type-04.png"];

// Source rectangles (px) in the owner's screenshots.
const S = {
  tabs: [28, 20, 500, 100] as Box,
  count: [28, 298, 212, 345] as Box,
  card: [30, 395, 975, 858] as Box,
  citeNN: [345, 434, 450, 466] as Box,
  title: [62, 488, 118, 528] as Box,
  preview: [1040, 410, 1995, 878] as Box,
  chip829: [1060, 590, 1190, 638] as Box,
  citeChip: [1198, 590, 1604, 638] as Box,
  buttons: [1052, 802, 1872, 874] as Box,
  open: [1192, 839],
  copy: [1428, 839],
};
const J = {
  outline: [15, 95, 458, 1056] as Box,
  tab: [22, 102, 236, 156] as Box,
  p: [
    [366, 328, 442, 352],
    [328, 466, 444, 492],
    [366, 588, 442, 614],
    [356, 656, 442, 684],
    [358, 790, 446, 816],
    [358, 866, 446, 894],
    [358, 1002, 446, 1030],
  ] as Box[],
  row12: [24, 848, 452, 914] as Box,
  sar: [565, 40, 1462, 300] as Box,
  p12: [866, 102, 950, 130] as Box,
};

export type T = { s: number; e: number; w: number[] };
export const cueT = (c: Cue | undefined): T => ({ s: c?.start ?? 0, e: c?.end ?? 0, w: (c?.words ?? []).map((x) => x.start) });

export const CountdownDay9: React.FC<CountdownDay9Props> = ({ timing }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const c = Object.fromEntries(Object.entries(timing.cues).map(([k, v]) => [k, cueT(v)])) as Record<string, T>;
  const hook = c.hook, how = c.how, bridge = c.bridge, type = c.type, count = c.count, top = c.top, open = c.open, outline = c.outline, nkp = c.nkp, jump = c.jump, cite = c.cite, launch = c.launch, cta = c.cta;

  const light = f >= bridge.s + 8;
  const sfx: SfxCue[] = [
    { at: 0, sfx: "hit", volume: 0.42 },
    ...[4, 10, 16, 22, 28, 34, 40].map((k) => ({ at: k, sfx: "tick" as const, volume: 0.1 })),
    { at: how.w[1] - 2, sfx: "pop", volume: 0.24 },
    { at: bridge.s - 4, sfx: "whoosh", volume: 0.42 },
    { at: bridge.s + 6, sfx: "swoosh", volume: 0.3 },
    { at: bridge.s + 14, sfx: "chime", volume: 0.3 },
    ...[1, 2, 3, 4].map((k) => ({ at: Math.round(type.w[1] + ((type.e - type.w[1]) * (k - 1)) / 4), sfx: "tick" as const, volume: 0.2 })),
    { at: type.e + 2, sfx: "click", volume: 0.34 },
    { at: count.s, sfx: "swoosh", volume: 0.26 },
    { at: count.w[3], sfx: "pop", volume: 0.24 },
    { at: top.s, sfx: "swoosh", volume: 0.24 },
    { at: top.w[4], sfx: "pop", volume: 0.3 },
    { at: open.s - 2, sfx: "swoosh", volume: 0.22 },
    { at: open.w[2], sfx: "click", volume: 0.34 },
    { at: outline.s - 3, sfx: "whoosh", volume: 0.32 },
    ...J.p.map((_, i) => ({ at: outline.w[3] + i * 4, sfx: "tick" as const, volume: 0.18 })),
    { at: nkp.s - 2, sfx: "whoosh", volume: 0.3 },
    { at: jump.s - 2, sfx: "swoosh", volume: 0.26 },
    { at: jump.w[2], sfx: "click", volume: 0.34 },
    { at: jump.w[4], sfx: "pop", volume: 0.26 },
    { at: cite.s - 2, sfx: "swoosh", volume: 0.24 },
    { at: cite.w[0] + 6, sfx: "click", volume: 0.34 },
    { at: cite.w[3], sfx: "chime", volume: 0.3 },
    { at: launch.s - 3, sfx: "whoosh", volume: 0.34 },
    { at: launch.w[4], sfx: "hit", volume: 0.4 },
    { at: launch.w[4] + 2, sfx: "pop", volume: 0.3 },
    { at: cta.s - 4, sfx: "whoosh", volume: 0.34 },
    { at: cta.s + 8, sfx: "swoosh", volume: 0.3 },
    { at: cta.s + 26, sfx: "chime", volume: 0.3 },
    { at: cta.w[1], sfx: "pop", volume: 0.24 },
    { at: cta.w[4], sfx: "pop", volume: 0.24 },
  ];

  return (
    <AbsoluteFill style={{ background: colors.ink950, fontFamily: fonts.sans }}>
      {timing.audio ? <Audio src={timing.audio} /> : null}
      <Audio src={staticFile(D + "bed.wav")} volume={0.55} />
      <SfxTrack cues={sfx} />

      {/* Template background: dark hook, then the light HelloWokil template opens from the logo. */}
      {f < bridge.s + 40 ? <DarkHook f={f} hook={hook} how={how} bridge={bridge} type={type} /> : null}
      {light ? (
        <AbsoluteFill style={{ clipPath: f < bridge.s + 44 ? `circle(${ramp(f, bridge.s + 8, bridge.s + 40, easeInOut) * 120}% at 50% 46%)` : undefined }}>
          <LightBg f={f} />
        </AbsoluteFill>
      ) : null}
      {f >= bridge.s - 10 && f < type.s + 20 ? <LogoBridge f={f} bridge={bridge} type={type} /> : null}

      {f >= type.s - 4 && f < count.s + 8 ? <SearchScene f={f} type={type} count={count} /> : null}
      {f >= count.s - 4 && f < open.s + 8 ? <ResultsScene f={f} count={count} top={top} open={open} /> : null}
      {f >= open.s - 4 && f < nkp.s + 8 ? <OpenScene f={f} open={open} outline={outline} nkp={nkp} /> : null}
      {f >= nkp.s - 4 && f < cite.s + 8 ? <CompareScene f={f} nkp={nkp} jump={jump} cite={cite} /> : null}
      {f >= cite.s - 4 && f < launch.s + 8 ? <CiteScene f={f} cite={cite} launch={launch} /> : null}
      {f >= launch.s - 4 && f < cta.s + 8 ? <CountScene f={f} launch={launch} cta={cta} /> : null}
      {f >= cta.s - 4 ? <EndScene f={f} cta={cta} /> : null}

      <KaraokeCaptions captions={timing.captions} bottom={250} hidden={f < bridge.s || f >= launch.s - 2} />
      <LogoBadge />
    </AbsoluteFill>
  );
};

// 0 – bridge: dark navy, kinetic question, a case note with a decision number that won't resolve.
export const DarkHook: React.FC<{ f: number; hook: T; how: T; bridge: T; type: T }> = ({ f, hook, how, bridge, type }) => {
  const textOut = ramp(f, bridge.s - 6, bridge.s + 6);
  const digits = (k: number) => "०१२३४५६७८९"[Math.floor(random(`d${k}-${Math.floor(f / 3)}`) * 10)];
  const scramble = f < bridge.s - 4;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: heroGradient }} />
      <AbsoluteFill
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)",
          backgroundSize: "54px 54px",
        }}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 8, background: colors.seal }} />
      <AbsoluteFill style={{ opacity: 1 - textOut, translate: `0px ${-textOut * 40}px`, filter: `blur(${textOut * 10}px)` }}>
        {/* Case note (first frame): search box + unknown decision number */}
        <div style={{ position: "absolute", left: 110, right: 110, top: 300 }}>
          <div style={{ ...glassDark, padding: "34px 40px", rotate: `${-2 + Math.sin(f / 20) * 0.6}deg` }}>
            <div style={{ color: colors.onInk3, fontSize: 30, fontWeight: 600 }}>मुद्दाको तयारी · नजिर चाहियो</div>
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 22, fontSize: 62, fontWeight: 800, color: "#fff" }}>
              <span>नि.नं.</span>
              <span style={{ display: "flex", gap: 8 }}>
                {[0, 1, 2].map((k) => (
                  <span
                    key={k}
                    style={{
                      width: 70,
                      textAlign: "center",
                      borderRadius: 14,
                      background: "rgba(179,38,62,0.28)",
                      border: "2px dashed rgba(255,255,255,0.45)",
                      color: scramble ? "rgba(255,255,255,0.75)" : "#fff",
                    }}
                  >
                    {scramble ? digits(k) : "?"}
                  </span>
                ))}
              </span>
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 70, right: 70, top: 760 }}>
          <Kinetic
            f={f}
            size={104}
            color="#fff"
            words={[
              { text: "निर्णय", at: -8 },
              { text: "नम्बर", at: hook.w[1] },
              { text: "याद", at: hook.w[2] },
              { text: "छैन?", at: hook.w[3], pill: colors.seal },
            ]}
          />
          <div style={{ height: 40 }} />
          <Kinetic
            f={f}
            size={88}
            color={colors.onInk2}
            words={[
              { text: "अब", at: how.w[0] },
              { text: "नजिर", at: how.w[1], pill: colors.brassInk },
              { text: "कसरी", at: how.w[2] },
              { text: "खोज्ने?", at: how.w[3], color: "#fff" },
            ]}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Bridge: the split logo assembles (H swings in, swoosh, W, lawyer snaps in, "HelloWokil" types,
// shine) while the light template opens around it, then it zooms away into the app.
export const LogoBridge: React.FC<{ f: number; bridge: T; type: T }> = ({ f, bridge, type }) => {
  const logoF = interpolate(f, [bridge.s - 6, type.s + 14], [56, 172], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const logoIn = ramp(f, bridge.s - 8, bridge.s);
  const logoOut = ramp(f, type.s + 4, type.s + 18, easeInOut);
  return (
    <AbsoluteFill>
      {/* Bridge: the split logo assembles, glows, then the template opens around it. */}
      {logoIn > 0 && logoOut < 1 ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: logoIn * (1 - logoOut) }}>
          <div
            style={{
              position: "absolute",
              width: 980,
              height: 980,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(217,183,121,0.35) 0%, rgba(217,183,121,0) 60%)",
              scale: String(0.6 + ramp(f, bridge.s, bridge.s + 30) * 0.8),
            }}
          />
          <div style={{ scale: String(0.95 + logoOut * 0.5), filter: `blur(${logoOut * 8}px)` }}>
            <LogoMark frame={logoF} />
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const sceneFade = (f: number, s: number, e: number) => Math.min(ramp(f, s - 4, s + 6), 1 - ramp(f, e - 4, e + 6));

// "लेख्नुहोस्, अंशबण्डा": the real search box types the word (phone capture), then search.
const SearchScene: React.FC<{ f: number; type: T; count: T }> = ({ f, type, count }) => {
  const k = f < type.w[1] ? 0 : Math.min(4, 1 + Math.floor(((f - type.w[1]) / Math.max(1, type.e - type.w[1])) * 4));
  const o = sceneFade(f, type.s, count.s);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: "absolute", top: 440, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <GlassFrame f={f} at={type.s} pad={14} from="top">
          <Shot src={SEARCH.src} imgW={SEARCH.w} box={S.tabs} scale={1.55} radius={14} />
        </GlassFrame>
      </div>
      <div style={{ position: "absolute", top: 680, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <GlassFrame f={f} at={type.s + 3} pad={20} from="zoom">
          <Shot src={D + TYPE_FRAMES[k]} imgW={PHONE_W} box={TYPE_BOX} scale={0.85} radius={22}>
            <Tap x={1056} y={444} f={f} at={type.e + 2} size={60} />
          </Shot>
        </GlassFrame>
      </div>
      <div style={{ position: "absolute", top: 1010, left: 80, right: 80 }}>
        <Kinetic
          f={f}
          size={118}
          words={[
            { text: "अंशबण्डा", at: type.w[1] + 2, pill: colors.ink900 },
          ]}
        />
      </div>
    </AbsoluteFill>
  );
};

// "चौध सयभन्दा बढी फैसला… निर्णय नम्बर आठ सय उनन्तीस": count, top result card, the decision no. pops out.
const ResultsScene: React.FC<{ f: number; count: T; top: T; open: T }> = ({ f, count, top, open }) => {
  const o = sceneFade(f, count.s, open.s);
  const n = Math.round(interpolate(f, [count.w[0], count.w[2]], [0, 1400], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeInOut }));
  const nNe = n.toString().replace(/\d/g, (d) => "०१२३४५६७८९"[+d]);
  const numAt = top.w[4];
  const fly = pop(f, numAt + 4, 13, 0.8);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", opacity: ramp(f, count.s - 2, count.s + 6) }}>
        <span style={{ fontSize: 170, fontWeight: 800, color: colors.ink900, letterSpacing: -2 }}>{nNe}</span>
        <span style={{ fontSize: 120, fontWeight: 800, color: colors.seal, opacity: ramp(f, count.w[2], count.w[2] + 6) }}>+</span>
      </div>
      <div style={{ position: "absolute", top: 500, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <GlassFrame f={f} at={count.w[3] - 4} pad={12} from="zoom">
          <Shot src={SEARCH.src} imgW={SEARCH.w} box={S.count} scale={2.2} radius={12}>
            <Mark b={[30, 304, 210, 340]} f={f} at={count.w[3]} ring={false} />
          </Shot>
        </GlassFrame>
      </div>
      <div style={{ position: "absolute", top: 700, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <GlassFrame f={f} at={top.s - 2} pad={16} tilt={20}>
          <Shot src={SEARCH.src} imgW={SEARCH.w} box={S.card} scale={1.02} radius={18}>
            <Mark b={S.title} f={f} at={top.w[1]} ring={false} />
            <Mark b={S.citeNN} f={f} at={numAt} />
          </Shot>
        </GlassFrame>
      </div>
      {fly > 0.01 ? (
        <div
          style={{
            position: "absolute",
            top: 1250,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            opacity: Math.min(1, fly * 1.5),
            translate: `0px ${(1 - fly) * -280}px`,
            scale: String(0.4 + 0.6 * fly),
          }}
        >
          <div style={{ ...glassLight, padding: 18, boxShadow: `0 0 0 6px rgba(217,183,121,${0.5 * fly}), 0 40px 80px -30px rgba(14,26,51,0.5)` }}>
            <Shot src={SEARCH.src} imgW={SEARCH.w} box={S.chip829} scale={3.1} radius={16} />
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// "पूरा फैसला खोल्नुहोस्। बायाँ, फैसलाको क्रम प्रकरणसहित।": preview -> tap -> the outline, प्रकरण lit one by one.
const OpenScene: React.FC<{ f: number; open: T; outline: T; nkp: T }> = ({ f, open, outline, nkp }) => {
  const o = sceneFade(f, open.s, nkp.s);
  const tapAt = open.w[2];
  const zoomOut = ramp(f, outline.s - 6, outline.s + 4, easeInOut);
  const scroll = interpolate(f, [outline.w[2], nkp.s - 4], [0, 520], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeInOut });
  return (
    <AbsoluteFill style={{ opacity: o }}>
      {zoomOut < 1 ? (
        <div style={{ position: "absolute", top: 620, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: 1 - zoomOut, scale: String(1 + zoomOut * 0.4), filter: `blur(${zoomOut * 12}px)` }}>
          <GlassFrame f={f} at={open.s} pad={16} from="right">
            <Shot src={SEARCH.src} imgW={SEARCH.w} box={S.preview} scale={1.02} radius={18}>
              <Mark b={[1060, 810, 1326, 868]} f={f} at={open.w[0]} ring color="rgba(255,205,64,0.25)" />
              <Tap x={S.open[0]} y={S.open[1]} f={f} at={tapAt} size={38} />
            </Shot>
          </GlassFrame>
        </div>
      ) : null}
      {f >= outline.s - 6 ? (
        <>
          <div style={{ position: "absolute", top: 196, left: 70, right: 70 }}>
            <Kinetic
              f={f}
              size={64}
              align="flex-start"
              words={[
                { text: "फैसलाको", at: outline.w[1] },
                { text: "क्रम", at: outline.w[2], pill: colors.ink900 },
                { text: "+", at: outline.w[3], color: colors.seal },
                { text: "प्रकरण", at: outline.w[3], pill: colors.seal },
              ]}
            />
          </div>
          <div style={{ position: "absolute", top: 340, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <GlassFrame f={f} at={outline.s - 4} pad={16} from="zoom" tilt={22}>
              <Shot src={JUDG.src} imgW={JUDG.w} box={J.outline} scale={2.02} radius={20} offsetY={scroll} viewH={560}>
                <Mark b={J.tab} f={f} at={outline.w[1]} ring={false} />
                {J.p.map((b, i) => (
                  <Mark key={i} b={b} f={f} at={outline.w[3] + i * 4} />
                ))}
              </Shot>
            </GlassFrame>
          </div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// "नेकापमा पूरा पाठ एउटै लामो पानामा। यहाँ एक क्लिकमै चाहिएको प्रकरणमा।"
const CompareScene: React.FC<{ f: number; nkp: T; jump: T; cite: T }> = ({ f, nkp, jump, cite }) => {
  const o = sceneFade(f, nkp.s, cite.s);
  const nkpScroll = interpolate(f, [nkp.s + 4, jump.s + 4], [0, 4300], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeInOut });
  const dim = ramp(f, jump.s - 2, jump.s + 8);
  const hw = ramp(f, jump.s - 4, jump.s + 6);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      {/* NKP: the official source, one long page */}
      <div style={{ position: "absolute", top: 190, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: 1 - dim * 0.45, scale: String(1 - dim * 0.06) }}>
        <GlassFrame f={f} at={nkp.s - 2} pad={14} from="top">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "4px 8px 12px" }}>
            <Chip bg="#5f667b" size={28}>ने.का.प. · nkp.gov.np</Chip>
            <span style={{ fontSize: 26, fontWeight: 700, color: colors.muted }}>आधिकारिक स्रोत</span>
          </div>
          <div style={{ position: "relative" }}>
            <Shot src={D + "nkp/nkp-column.jpg"} imgW={900} box={[0, 0, 900, 6810]} scale={0.98} radius={14} offsetY={nkpScroll} viewH={500} filter="saturate(0.6)" />
            <div style={{ position: "absolute", right: 6, top: 8 + (nkpScroll / 4300) * 440, width: 10, height: 42, borderRadius: 5, background: "rgba(14,26,51,0.45)" }} />
          </div>
          <div style={{ padding: "14px 6px 2px" }}>
            <Kinetic
              f={f}
              size={46}
              color={colors.text}
              words={[
                { text: "पूरा", at: nkp.w[1] },
                { text: "पाठ", at: nkp.w[2] },
                { text: "·", at: nkp.w[3] },
                { text: "एउटै", at: nkp.w[3] },
                { text: "लामो", at: nkp.w[4], color: colors.seal },
                { text: "पाना", at: nkp.w[5] },
              ]}
            />
          </div>
        </GlassFrame>
      </div>
      {/* VS */}
      <div style={{ position: "absolute", top: 905, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: ramp(f, jump.s - 8, jump.s), scale: String(0.6 + 0.4 * pop(f, jump.s - 8)) }}>
        <div style={{ width: 96, height: 96, borderRadius: "50%", background: colors.seal, color: "#fff", fontSize: 40, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 16px 40px -12px rgba(179,38,62,0.7)" }}>VS</div>
      </div>
      {/* HelloWokil: outline row -> straight to the प्रकरण */}
      {hw > 0 ? (
        <div style={{ position: "absolute", top: 1010, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
          <GlassFrame f={f} at={jump.s - 2} pad={14} from="bottom">
            <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "2px 8px 12px" }}>
              <Chip bg={colors.ink900} size={28}>HelloWokil</Chip>
              <span style={{ fontSize: 28, fontWeight: 700, color: colors.ink800 }}>फैसलाको क्रम</span>
            </div>
            <Shot src={JUDG.src} imgW={JUDG.w} box={J.row12} scale={2.1} radius={14}>
              <Mark b={[358, 866, 446, 894]} f={f} at={jump.w[1]} />
              <Tap x={402} y={880} f={f} at={jump.w[2]} size={30} />
            </Shot>
          </GlassFrame>
          <div style={{ fontSize: 56, color: colors.seal, fontWeight: 800, opacity: ramp(f, jump.w[2] + 2, jump.w[2] + 8), lineHeight: 1 }}>↓</div>
          <GlassFrame f={f} at={jump.w[3] - 4} pad={14} from="zoom">
            <Shot src={JUDG.src} imgW={JUDG.w} box={[610, 92, 962, 140]} scale={2.6} radius={14}>
              <Mark b={J.p12} f={f} at={jump.w[4]} />
            </Shot>
          </GlassFrame>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// "उद्धरण कपी पनि छिनमै।": tap उद्धरण कपी, the citation lifts out.
const CiteScene: React.FC<{ f: number; cite: T; launch: T }> = ({ f, cite, launch }) => {
  const o = sceneFade(f, cite.s, launch.s);
  const lift = pop(f, cite.w[2], 13, 0.8);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: "absolute", top: 540, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <GlassFrame f={f} at={cite.s - 2} pad={14} from="zoom">
          <Shot src={SEARCH.src} imgW={SEARCH.w} box={[1052, 802, 1525, 874]} scale={1.95} radius={14}>
            <Mark b={[1340, 810, 1516, 868]} f={f} at={cite.w[0]} color="rgba(255,205,64,0.3)" />
            <Tap x={S.copy[0]} y={S.copy[1]} f={f} at={cite.w[0] + 6} size={30} />
          </Shot>
        </GlassFrame>
      </div>
      {lift > 0.01 ? (
        <div style={{ position: "absolute", top: 820, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, lift * 1.5), translate: `0px ${(1 - lift) * -160}px`, scale: String(0.6 + 0.4 * lift) }}>
          <div style={{ ...glassLight, padding: "26px 26px 30px", display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
            <Shot src={SEARCH.src} imgW={SEARCH.w} box={S.citeChip} scale={2.3} radius={16} />
            <Chip bg="#0f6e56" size={36}>✓ उद्धरण कपी</Chip>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// "हेलोवकिल लन्च हुन अब नौ दिन बाँकी।": big Nepali ९, 16 December.
const CountScene: React.FC<{ f: number; launch: T; cta: T }> = ({ f, launch, cta }) => {
  const o = sceneFade(f, launch.s, cta.s);
  const nine = pop(f, launch.w[4] - 1, 9, 0.9);
  const ring = ramp(f, launch.w[4], launch.w[4] + 24);
  return (
    <AbsoluteFill style={{ opacity: o, justifyContent: "center", alignItems: "center" }}>
      <div style={{ position: "absolute", top: 330, left: 60, right: 60 }}>
        <Kinetic
          f={f}
          size={78}
          words={[
            { text: "HelloWokil", at: launch.w[0], color: colors.ink900 },
            { text: "लन्च", at: launch.w[1], pill: colors.seal },
            { text: "हुन", at: launch.w[2] },
          ]}
        />
      </div>
      <div style={{ position: "absolute", top: 520, width: 640, height: 640, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `6px solid rgba(179,38,62,${0.7 * (1 - ring)})`, scale: String(0.6 + ring * 0.7) }} />
        <div style={{ ...glassLight, position: "absolute", inset: 70, borderRadius: "50%", opacity: Math.min(1, nine * 1.4) }} />
        <div style={{ fontSize: 400, fontWeight: 800, color: colors.seal, lineHeight: 1, scale: String(0.3 + 0.7 * nine), opacity: Math.min(1, nine * 1.5), translate: "0px 30px", textShadow: "0 20px 50px rgba(179,38,62,0.35)" }}>९</div>
      </div>
      <div style={{ position: "absolute", top: 1190, left: 60, right: 60 }}>
        <Kinetic f={f} size={96} words={[{ text: "दिन", at: launch.w[5] }, { text: "बाँकी", at: launch.w[6] }]} />
      </div>
      <div style={{ position: "absolute", top: 1370, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: ramp(f, launch.w[6] + 4, launch.w[6] + 12), scale: String(0.8 + 0.2 * pop(f, launch.w[6] + 4)) }}>
        <Chip bg={colors.brassInk} size={46}>१६ डिसेम्बर</Chip>
      </div>
    </AbsoluteFill>
  );
};

// Last seconds: the logo pops in from its split layers, then one still end card with both actions.
export const EndScene: React.FC<{ f: number; cta: T }> = ({ f, cta }) => {
  const o = ramp(f, cta.s - 4, cta.s + 6);
  const logoF = interpolate(f, [cta.s - 2, cta.s + 34], [60, 180], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p1 = pop(f, cta.w[1] - 2);
  const p2 = pop(f, cta.w[4] - 2);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: heroGradient }} />
      <AbsoluteFill
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)",
          backgroundSize: "54px 54px",
        }}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 8, background: colors.seal }} />
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center", scale: "0.82" }}>
        <LogoMark frame={logoF} />
      </div>
      <div style={{ position: "absolute", top: 1010, left: 70, right: 70, display: "flex", flexDirection: "column", gap: 30, alignItems: "stretch" }}>
        <div style={{ opacity: Math.min(1, p1 * 1.5), translate: `0px ${(1 - p1) * 60}px`, padding: "30px 30px", borderRadius: 30, background: colors.seal, color: "#fff", fontSize: 54, fontWeight: 800, textAlign: "center", boxShadow: "0 24px 50px -18px rgba(179,38,62,0.8)" }}>
          निःशुल्क डेमो बुक गर्नुहोस्
        </div>
        <div style={{ ...glassDark, opacity: Math.min(1, p2 * 1.5), translate: `0px ${(1 - p2) * 60}px`, padding: "28px 30px", color: "#fff", fontSize: 50, fontWeight: 800, textAlign: "center" }}>
          १४ दिनको निःशुल्क ट्रायल सुरु गर्नुहोस्
        </div>
      </div>
      <div style={{ position: "absolute", top: 1420, left: 0, right: 0, textAlign: "center", color: colors.brass, fontSize: 40, fontWeight: 700, opacity: ramp(f, cta.w[4], cta.w[4] + 8) }}>
        लन्च · १६ डिसेम्बर
      </div>
    </AbsoluteFill>
  );
};
