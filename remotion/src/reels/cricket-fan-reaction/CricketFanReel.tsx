import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, type CalculateMetadataFunction } from "remotion";
import { useBrandFonts } from "../../brand";
import { LogoBadge } from "../../components/LogoBadge";
import { loadNarrationTiming, type NarrationSpec, type ResolvedTiming } from "../narration-timing";
import { Captions, timedPages, type CaptionPage } from "./Captions";
import { DressingRoom } from "./Dressing";
import { Evidence } from "./Evidence";
import { OpeningCard, QuoteCard, quotes } from "./Press";
import { FanBody, Hands, Phone, SCREEN, type FanPose } from "./Fan";
import { FPS, OPEN, clamp, colors, lerp, moments, ramp, rampIO, shiftCues, type Moments } from "./layout";
import narrationJson from "./narration.json";
import { CHAT, ChatScreen, MINI_K, ScoreScreen } from "./PhoneScreens";
import { PITCH_CENTER, Pitch } from "./Pitch";

// A Nepali cricket fan's reaction to Nepal v Italy (ICC CWC Qualifier Play-off, Match 1,
// Kirtipur, 4 December 2026). The owner's script, word for word; one illustrated fan.
// 1080x1920, 30 fps. Every move sits on an ElevenLabs word timestamp
// (public/narration/cricket-fan-reaction/). Proof: real captures in public/reels/cricket-fan-reaction/.
const narration = narrationJson as unknown as NarrationSpec & { captionPages: CaptionPage[] };

export type CricketFanProps = { timing: ResolvedTiming; cover?: boolean };

export const calculateCricketFanMetadata: CalculateMetadataFunction<CricketFanProps> = async ({ props }) => {
  const t = await loadNarrationTiming(narration, FPS, staticFile);
  const m = moments(shiftCues(t.cues));
  return { fps: FPS, durationInFrames: m.end, props: { ...props, timing: t } };
};

// centre of the phone's mini ground in fan coordinates (screen top 520, size 220)
const GROUND = { x: SCREEN.x + SCREEN.w / 2, y: SCREEN.y + 520 + 110 };

const AUDIO = (n: string) => staticFile(`reels/cricket-fan-reaction/audio/${n}.wav`);

// ---- thumb path: keyframes [frame, x, y, press] in fan coordinates ----
type K = [number, number, number, number];
const along = (f: number, keys: K[]) => {
  if (f <= keys[0][0]) return { x: keys[0][1], y: keys[0][2], press: keys[0][3] };
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, ax, ay, ap] = keys[i];
    const [b, bx, by, bp] = keys[i + 1];
    if (f <= b) {
      const t = rampIO(f, a, b);
      return { x: lerp(ax, bx, t), y: lerp(ay, by, t), press: lerp(ap, bp, t) };
    }
  }
  const l = keys[keys.length - 1];
  return { x: l[1], y: l[2], press: l[3] };
};

const KEY = (i: number, row: number) => ({ x: SCREEN.x + 8.5 + 15 + 35 * i, y: SCREEN.y + 640 + 20 + row * 48 });
const TYPE_KEYS = [
  [KEY(2, 0), KEY(6, 1)],
  [KEY(4, 0), KEY(1, 1)],
  [KEY(7, 0), KEY(3, 0)],
  [KEY(5, 1), KEY(8, 0)],
];
const SEND = { x: SCREEN.x + CHAT.send.x, y: SCREEN.y + CHAT.send.y };
const BACK = { x: SCREEN.x + CHAT.backspace.x, y: SCREEN.y + CHAT.backspace.y };

const typingTaps = (m: Moments) => m.typeWords.flatMap((t, i) => [t - 5, t - 1].map((at, k) => ({ at, ...TYPE_KEYS[i][k] })));

const thumbKeys = (m: Moments): { s1: K[]; s4: K[] } => {
  const rest: K = [0, 712, 1286, 0];
  const s1: K[] = [rest, [m.tapAt - 6, 660, 1130, 0], [m.tapAt, 652, 1118, 1], [m.tapAt + 4, 656, 1124, 0], [m.tapAt + 16, 712, 1286, 0]];
  const s4: K[] = [[m.chatAt, 620, 1470, 0]];
  for (const tap of typingTaps(m)) {
    s4.push([tap.at - 2, tap.x, tap.y - 12, 0], [tap.at, tap.x, tap.y, 1], [tap.at + 2, tap.x, tap.y - 10, 0]);
  }
  const lastTap = typingTaps(m).at(-1)!.at;
  s4.push([lastTap + 10, 600, 1450, 0], [m.toSendAt, 610, 1440, 0], [m.holdAt, SEND.x, SEND.y - 22, 0], [m.deleteAt[0] - 10, SEND.x + 2, SEND.y - 20, 0], [m.deleteAt[0] - 2, BACK.x, BACK.y - 10, 0]);
  for (const d of m.deleteAt) s4.push([d - 2, BACK.x, BACK.y - 10, 0], [d, BACK.x, BACK.y, 1], [d + 3, BACK.x, BACK.y - 10, 0]);
  s4.push([m.deleteAt[3] + 14, 720, 1590, 0]);
  return { s1, s4 };
};

const blinkAt = (f: number, list: number[], len = 6) =>
  Math.max(0, ...list.map((b) => interpolate(f, [b, b + len / 2, b + len], [0, 1, 0], clamp)));

const Sfx: React.FC<{ at: number; name: string; volume: number }> = ({ at, name, volume }) =>
  at < 0 ? null : (
    <Sequence from={at} durationInFrames={30} layout="none" name={`SFX ${name}`}>
      <Audio src={name === "click" ? staticFile("sfx/click.wav") : AUDIO(name)} volume={volume} />
    </Sequence>
  );

export const CricketFanReel: React.FC<CricketFanProps> = ({ timing, cover }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const C = shiftCues(timing.cues);
  if (!C.c18?.words) return <AbsoluteFill style={{ backgroundColor: colors.navy950 }} />;
  const m = moments(C);
  const pages = timedPages(narration.captionPages, C);
  const tk = thumbKeys(m);

  // ---- which part of the story ----
  const s1 = f < m.diveAt + 32;
  const s4 = f >= m.chatAt - 4;
  const d = ramp(f, m.diveAt, m.diveAt + 30); // the push: phone -> scorecard -> pitch
  const dz = Math.pow(d, 1.7);

  // ---- the fan's pose ----
  const pose: FanPose = s4
    ? {
        look: lerp(0, 0.4, rampIO(f, m.faceAt - 16, m.fearAt + 4)),
        brow: lerp(lerp(0.2, -0.35, ramp(f, m.holdAt, m.holdAt + 12)), -0.85, ramp(f, m.fadeChatAt - 6, m.fadeChatAt + 18)),
        blink: blinkAt(f, [m.chatAt + 26, m.sayTyped + 18, m.deleteAt[3] + 20]) + blinkAt(f, [m.fearAt + 16], 14),
        breathe: Math.sin(f / 26),
        phoneY: 380 * rampIO(f, m.faceAt - 20, m.fearAt + 8),
        thumb: { ...along(f, tk.s4), y: along(f, tk.s4).y + 380 * rampIO(f, m.faceAt - 20, m.fearAt + 8) },
        sad: lerp(lerp(0, 0.3, ramp(f, m.holdAt, m.holdAt + 12)), 0.8, ramp(f, m.fadeChatAt - 6, m.fadeChatAt + 18)),
        grip: 1,
      }
    : {
        look: rampIO(f, m.lookAt, m.lookAt + 7),
        brow: 0.55 + 0.4 * ramp(f, m.c04[2].start, m.c04[2].start + 8),
        blink: blinkAt(f, [52, 98, m.backAt + 6, m.lookAt + 20]),
        breathe: Math.sin(f / 26),
        phoneY: 0,
        thumb: along(f, tk.s1),
        grip: 0,
      };

  // ---- camera on the fan ----
  // The push-in ends when the phone's ground (an exact miniature, MINI_K) is pitch-sized: Z.
  const Z = 1 / (MINI_K * (220 / 100));
  let cam: { s: number; tx: number; ty: number };
  if (!s4) {
    const z1 = 1 + 0.035 * ramp(f, 0, m.diveAt);
    const P = { x: 540, y: lerp(1000, GROUND.y, rampIO(d, 0.2, 1)) };
    const A = { x: 540, y: lerp(1000, PITCH_CENTER.y, d) };
    const z = z1 * Math.pow(Z / z1, dz);
    cam = { s: z, tx: A.x - P.x * z, ty: A.y - P.y * z };
  } else {
    const settle = rampIO(f, m.chatAt - 4, m.chatAt + 8);
    const drift = ramp(f, m.deleteAt[3], m.faceAt - 24);
    const face = rampIO(f, m.faceAt - 24, m.fearAt + 4);
    const s0 = lerp(1.14, 1.08, settle) + 0.04 * drift;
    const s = lerp(s0, 1.5, face);
    const ty = lerp(-300 - 30 * drift, 840 - 1.5 * 470, face);
    cam = { s, tx: 540 - 540 * s, ty };
  }
  const openDim = 1 - ramp(f, m.openOut, m.openOut + 10); // behind the opening photo card
  const evDim = Math.max(openDim, ramp(f, m.headAt - 2, m.headAt + 8) * (1 - ramp(f, m.backAt - 2, m.backAt + 8)), 0);
  const fanOpacity = s4 ? ramp(f, m.chatAt - 4, m.chatAt + 2) : 1 - ramp(d, 0.86, 0.99);

  // ---- pitch layer: during the push-in it sits exactly on the phone's ground ----
  const pitchOn = f >= m.diveAt && f < m.roomAt + 16;
  const groundAt = { x: cam.tx + GROUND.x * cam.s, y: cam.ty + GROUND.y * cam.s };
  const ps = d < 1 ? cam.s / Z : 1 + 0.03 * ramp(f, m.pitchAt, m.orderAt);
  const pitchT = d < 1 ? { x: groundAt.x - PITCH_CENTER.x * ps, y: groundAt.y - PITCH_CENTER.y * ps } : { x: PITCH_CENTER.x * (1 - ps), y: PITCH_CENTER.y * (1 - ps) };
  const clipR = d < 1 ? 104.6 * cam.s * (1 + 2.5 * rampIO(d, 0.84, 1)) : 0;
  const pitchOpacity = (d < 1 ? ramp(d, 0.3, 0.55) : 1) * (1 - ramp(f, m.roomAt, m.roomAt + 14));
  const pitchBack = ramp(f, m.orderAt, m.orderAt + 10);

  // ---- sound ----
  const crowd = (fr: number) => {
    const a = 0.05 * (1 - ramp(fr, m.diveAt, m.diveAt + 24));
    const b = 0.13 * ramp(fr, m.chatAt, m.chatAt + 24) * (1 - ramp(fr, m.crowdOut[0], m.crowdOut[1]));
    return a + b;
  };

  return (
    <AbsoluteFill style={{ background: `radial-gradient(60% 40% at 50% 34%, ${colors.navy700} 0%, ${colors.navy900} 55%, ${colors.navy950} 100%)`, overflow: "hidden" }}>
      {/* the fan with his phone */}
      {(s1 || s4) && fanOpacity > 0 ? (
        <AbsoluteFill style={{ opacity: fanOpacity }}>
          <AbsoluteFill
            style={{
              transformOrigin: "0 0",
              transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.s})`,
              filter: evDim > 0 ? `blur(${evDim * 7}px) brightness(${1 - evDim * 0.55})` : undefined,
            }}
          >
            <FanBody pose={pose} />
            <Phone y={pose.phoneY}>{s4 ? <ChatScreen f={f} m={m} /> : <ScoreScreen f={f} m={m} />}</Phone>
            <Hands pose={pose} />
          </AbsoluteFill>
        </AbsoluteFill>
      ) : null}

      {/* proof cards over the fan */}
      <OpeningCard f={f} m={m} />
      <Evidence f={f} m={m} />

      {/* the pitch, reached through the phone */}
      {pitchOn && pitchOpacity > 0 ? (
        <AbsoluteFill
          style={{
            opacity: pitchOpacity,
            clipPath: clipR > 0 ? `circle(${clipR}px at ${groundAt.x}px ${groundAt.y}px)` : undefined,
            filter: pitchBack > 0 ? `blur(${pitchBack * 6}px) brightness(${1 - pitchBack * 0.5})` : undefined,
          }}
        >
          <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${pitchT.x}px, ${pitchT.y}px) scale(${ps})` }}>
            <AbsoluteFill style={{ transformOrigin: `${PITCH_CENTER.x}px ${PITCH_CENTER.y}px`, transform: `scale(${1 - pitchBack * 0.05})` }}>
              <Pitch f={f} m={m} />
            </AbsoluteFill>
          </AbsoluteFill>
        </AbsoluteFill>
      ) : null}

      {/* batting order, then the dressing room and the bench */}
      <DressingRoom f={f} m={m} endAt={m.chatAt} />
      {quotes(m).map((q, i) => (
        <QuoteCard key={i} f={f} q={q} />
      ))}

      {cover ? null : <Captions f={f} pages={pages} hide={(cue, fr) => cue === "c11" && fr >= m.chanceAt - 2} />}
      <LogoBadge top={150} right={64} />

      {/* sound: voice in front, crowd bed under it, three kinds of effects */}
      <Audio name="Crowd" src={AUDIO("crowd")} volume={crowd} />
      {timing.audio ? (
        <Sequence from={OPEN} name="Voice" layout="none">
          <Audio src={timing.audio} volume={1} />
        </Sequence>
      ) : null}
      <Sfx at={m.tapAt} name="click" volume={0.32} />
      <Sfx at={m.singleAt - 2} name="bat-soft" volume={0.5} />
      <Sfx at={m.shotAt - 1} name="bat-hard" volume={0.62} />
      {typingTaps(m).map((t, i) => (
        <Sfx key={`k${i}`} at={t.at} name="key" volume={0.32} />
      ))}
      {m.deleteAt.map((t, i) => (
        <Sfx key={`d${i}`} at={t} name="key" volume={0.28} />
      ))}
    </AbsoluteFill>
  );
};
