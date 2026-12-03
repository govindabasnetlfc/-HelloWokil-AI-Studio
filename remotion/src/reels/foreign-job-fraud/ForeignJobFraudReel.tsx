import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, type CalculateMetadataFunction } from "remotion";
import { colors, fonts, glass, heroGradient, useBrandFonts } from "../../brand";
import { KaraokeCaptions } from "../../components/KaraokeCaptions";
import { LogoBadge } from "../../components/LogoBadge";
import { SfxTrack, type SfxCue } from "../../components/SfxTrack";
import { loadNarrationTiming, type NarrationSpec, type ResolvedTiming } from "../narration-timing";
import { ChatCall } from "./ChatCall";
import { Headlines, ManyScene } from "./Headlines";
import { CAPTION_BOTTOM, FPS, OPEN, moments, pop, ramp, rampIO, shiftCues, type Moments } from "./layout";
import narrationJson from "./narration.json";
import { Outro } from "./Outro";
import { AdIcon, ChatIcon, Device, EvidenceCard, KineticLine, ReceiptIcon } from "./parts";
import { AppScreen, DofeScreen } from "./Screens";

// "विदेशमा जागिर पक्का छ भनेर पैसा पठाउनुभयो, अहिले एजेन्टको फोन बन्द छ" (Foreign Employment Act,
// 2064, Section 43; complaint at the Department of Foreign Employment). 1080x1920, 30 fps.
// v2: the voice reads three real Nepali headlines, then the owner's approved script.
// Every cut, highlight and sound sits on an ElevenLabs word timestamp
// (public/narration/foreign-job-fraud/). Real captures: public/reels/foreign-job-fraud/.
const narration = narrationJson as unknown as NarrationSpec;

// cover: no captions (for the cover still).
export type ForeignJobFraudProps = { timing: ResolvedTiming; cover?: boolean };

export const calculateForeignJobFraudMetadata: CalculateMetadataFunction<ForeignJobFraudProps> = async ({ props }) => {
  const t = await loadNarrationTiming(narration, FPS, staticFile);
  console.log(`[ForeignJobFraudReel] ${t.note}`);
  const m = moments(shiftCues(t.cues));
  return { fps: FPS, durationInFrames: m.end, props: { ...props, timing: t } };
};

const sfxFor = (m: Moments): SfxCue[] => {
  const typeTicks = [0, 3, 6, 9, 12].map((k) => ({ at: Math.round(m.typeStart + ((m.typeEnd - m.typeStart) * k) / 12), sfx: "tick" as const, volume: 0.1 }));
  return [
    { at: 0, sfx: "hit", volume: 0.5 }, // headline cuts
    { at: m.cut2, sfx: "hit", volume: 0.5 },
    { at: m.cut3, sfx: "hit", volume: 0.5 },
    { at: m.manyAt - 1, sfx: "swoosh", volume: 0.22 }, // cards fan out
    { at: m.many[3].start - 2, sfx: "pop", volume: 0.2 }, // caseload
    { at: m.chatAt - 2, sfx: "whoosh", volume: 0.24 },
    { at: m.sentAt, sfx: "pop", volume: 0.24 }, // money sent
    { at: m.callAt, sfx: "ring", volume: 0.26 }, // call, restrained
    { at: m.offAt, sfx: "callend", volume: 0.26 },
    { at: m.whereAt - 2, sfx: "swoosh", volume: 0.24 },
    { at: m.proofAt, sfx: "pop", volume: 0.2 }, // shield
    { at: m.receiptAt, sfx: "pop", volume: 0.22 }, // evidence cards
    { at: m.chatEvAt, sfx: "pop", volume: 0.22 },
    { at: m.adAt, sfx: "pop", volume: 0.22 },
    { at: m.safeAt, sfx: "chime", volume: 0.18 },
    { at: m.dofeAt - 2, sfx: "whoosh", volume: 0.26 },
    { at: m.registerAt, sfx: "click", volume: 0.24 },
    { at: m.appAt - 2, sfx: "swoosh", volume: 0.26 },
    ...typeTicks,
    { at: m.sendAt, sfx: "click", volume: 0.24 },
    { at: m.foundAt, sfx: "pop", volume: 0.16 },
    { at: m.tapAt, sfx: "click", volume: 0.24 },
    { at: m.lawTopAt, sfx: "swoosh", volume: 0.2 },
    { at: m.amount[5].start, sfx: "pop", volume: 0.18 }, // ५०%
    { at: m.amount[9].start, sfx: "tick", volume: 0.14 }, // example
    { at: m.half[6].start, sfx: "pop", volume: 0.22 }, // ½ stamp
    { at: m.outroAt - 2, sfx: "whoosh", volume: 0.28 },
    { at: m.outroAt + 4, sfx: "pop", volume: 0.22 }, // flow step 1
    { at: m.outroAt + 20, sfx: "pop", volume: 0.22 }, // flow step 2
    { at: m.share[7].start, sfx: "pop", volume: 0.2 }, // share
  ];
};

const Glow: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(48% 30% at ${50 + Math.sin(f / 70) * 12}% ${46 + Math.cos(f / 90) * 6}%, rgba(217,183,121,.13) 0%, rgba(217,183,121,0) 70%)`,
    }}
  />
);

// Small chip that keeps the outcome lines tied to "Section 43 applies".
const Basis: React.FC<{ f: number; from: number; to: number }> = ({ f, from, to }) => {
  const a = ramp(f, from, from + 6) * (1 - ramp(f, to - 2, to + 4));
  if (a <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 212, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: a }}>
      <div style={{ ...glass, borderRadius: 999, padding: "4px 28px 10px", fontFamily: fonts.sans, fontWeight: 700, fontSize: 36, color: colors.brass, whiteSpace: "nowrap" }}>
        वैदेशिक रोजगार ऐन, २०६४ · दफा ४३ लागू भए
      </div>
    </div>
  );
};

// "पहिले प्रमाण जोगाउनुहोस्": a shield that locks in the evidence.
const Shield: React.FC<{ f: number; at: number; check: number; exit: number }> = ({ f, at, check, exit }) => {
  const a = pop(f, at);
  if (f < at - 1 || exit >= 1) return null;
  const c = ramp(f, check, check + 10);
  return (
    <div
      style={{
        ...glass,
        position: "absolute",
        left: 360,
        top: 640,
        width: 360,
        height: 360,
        borderRadius: 180,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: Math.min(1, a * 1.5) * (1 - exit),
        scale: String(interpolate(a, [0, 1], [0.5, 1]) * (1 - exit * 0.4)),
        translate: `0px ${exit * 80}px`,
      }}
    >
      <svg width={220} height={240} viewBox="0 0 110 120">
        <path d="M55 6 L98 22 V58 C98 86 79 104 55 114 C31 104 12 86 12 58 V22 Z" fill="rgba(217,183,121,.18)" stroke={colors.brass} strokeWidth={6} strokeLinejoin="round" />
        <rect x={36} y={34} width={38} height={48} rx={4} fill={colors.paper} />
        {[44, 54, 64].map((y) => (
          <rect key={y} x={42} y={y} width={26} height={4} rx={2} fill={colors.ink700} opacity={0.6} />
        ))}
        <circle cx={76} cy={82} r={16} fill="#2f9e62" opacity={c > 0 ? 1 : 0} />
        <path d="M68 82 l6 6 l10 -12" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={30} strokeDashoffset={30 * (1 - c)} />
      </svg>
    </div>
  );
};

export const ForeignJobFraudReel: React.FC<ForeignJobFraudProps> = ({ timing, cover }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const C = shiftCues(timing.cues);
  if (!C.share?.words) return <AbsoluteFill style={{ background: heroGradient }} />;
  const m = moments(C);
  const { sent, phoneOff, where, ifYou, ev, complain: cp, online: on, lawQ, fp, dafa, amount: a, prison: p, half: h } = m;

  // device: DoFE portal, then a swipe across to the HelloWokil app
  const swap = rampIO(f, m.appAt - 2, m.appAt + 10);
  const devAppear = ramp(f, m.dofeAt - 2, m.dofeAt + 9);
  const devExit = ramp(f, m.outroAt - 2, m.outroAt + 8);
  const inLaw = f >= m.lawTopAt;
  const evExit = ramp(f, m.dofeAt - 4, m.dofeAt + 6);
  const stamp = pop(f, h[6].start);

  return (
    <AbsoluteFill style={{ background: heroGradient }}>
      <Glow f={f} />

      {/* three Nepali headlines, then "many people are being cheated" */}
      <Headlines f={f} m={m} />
      <ManyScene f={f} m={m} />

      {/* fictional sample chat and the switched-off phone */}
      <ChatCall
        f={f}
        chatAt={m.chatAt}
        msg={[
          { text: "विदेशमा", at: sent[0].start },
          { text: "जागिर", at: sent[1].start },
          { text: "पक्का", at: sent[2].start },
          { text: "छ।", at: sent[3].start },
          { text: "पैसा", at: sent[5].start },
          { text: "पठाउनुस्।", at: sent[5].start + 5 },
        ]}
        sentAt={m.sentAt}
        callAt={m.callAt}
        noAnswerAt={m.offAt}
        exitAt={m.whereAt}
        dayLabel="अहिले"
        missedLabel="फोन बन्द छ"
      />
      {f >= sent[5].start - 2 && f < m.whereAt + 8 ? (
        <>
          <KineticLine
            f={f}
            top={240}
            size={96}
            exitAt={m.whereAt - 2}
            words={[
              { text: "पैसा", at: sent[5].start },
              { text: "पठाउनुभयो।", at: sent[6].start },
            ]}
          />
          <KineticLine
            f={f}
            top={372}
            size={96}
            exitAt={m.whereAt - 2}
            words={[
              { text: "अहिले", at: phoneOff[0].start },
              { text: "फोन", at: phoneOff[2].start },
              { text: "बन्द", at: phoneOff[3].start, accent: "red" },
              { text: "छ।", at: phoneOff[4].start },
            ]}
          />
        </>
      ) : null}

      {/* where to complain */}
      {f >= m.whereAt - 2 && f < m.ifAt + 8 ? (
        <KineticLine
          f={f}
          top={760}
          size={140}
          exitAt={m.ifAt - 3}
          words={[
            { text: "अब", at: where[0].start },
            { text: "कहाँ", at: where[1].start, accent: "gold" },
            { text: "उजुरी", at: where[2].start },
            { text: "गर्ने?", at: where[3].start },
          ]}
        />
      ) : null}

      {/* if this happened to you: protect the evidence first */}
      {f >= m.ifAt - 2 && f < m.dofeAt + 8 ? (
        <>
          <KineticLine f={f} top={236} size={76} exitAt={m.evidenceAt - 2} words={ifYou.slice(0, 5).map((w) => ({ text: w.text, at: w.start }))} />
          <KineticLine
            f={f}
            top={350}
            size={100}
            exitAt={m.safeAt - 3}
            words={[
              { text: "पहिले", at: ifYou[5].start },
              { text: "प्रमाण", at: ifYou[6].start, accent: "gold" },
              { text: "जोगाउनुहोस्।", at: ifYou[7].start },
            ]}
          />
          <Shield f={f} at={m.proofAt - 2} check={m.guardAt} exit={ramp(f, m.evidenceAt - 3, m.evidenceAt + 5)} />
          <KineticLine
            f={f}
            inAt={m.safeAt - 3}
            top={300}
            size={96}
            exitAt={m.dofeAt - 4}
            words={[
              { text: "प्रमाण", at: m.safeAt - 3, accent: "gold" },
              { text: "सुरक्षित", at: ev[6].start },
              { text: "राख्नुहोस्।", at: ev[7].start },
            ]}
          />
          <EvidenceCard f={f} at={m.receiptAt} safeAt={m.safeAt} x={70} label="बैंकको रसिद" icon={<ReceiptIcon size={160} />} exit={evExit} />
          <EvidenceCard f={f} at={m.chatEvAt} safeAt={m.safeAt + 3} x={390} label="च्याट" icon={<ChatIcon size={160} />} exit={evExit} />
          <EvidenceCard f={f} at={m.adAt} safeAt={m.safeAt + 6} x={710} label="जागिरको विज्ञापन" icon={<AdIcon size={160} />} exit={evExit} />
        </>
      ) : null}

      {/* complaint portal, then HelloWokil */}
      <Device
        appear={devAppear}
        exit={devExit}
        url={swap < 0.5 ? "ujuri.dofe.gov.np" : "app.hellowokil.com"}
        label={swap < 0.5 ? "आधिकारिक साइट" : inLaw ? "ऐन · दफा ४३" : "HelloWokil · नीति AI"}
      >
        {swap < 1 ? (
          <div style={{ position: "absolute", inset: 0, translate: `${-swap * 900}px 0px` }}>
            <DofeScreen f={f} m={m} />
          </div>
        ) : null}
        {swap > 0 ? (
          <div style={{ position: "absolute", inset: 0, translate: `${(1 - swap) * 900}px 0px` }}>
            <AppScreen f={f} m={m} />
          </div>
        ) : null}
      </Device>

      {f >= m.dofeAt && f < m.appAt + 8 ? (
        <>
          <KineticLine
            f={f}
            top={240}
            size={84}
            exitAt={m.onlineAt - 2}
            words={[
              { text: "प्रमाणसहित", at: cp[2].start },
              { text: "वैदेशिक", at: cp[3].start },
              { text: "रोजगार", at: cp[4].start },
              { text: "विभागमा", at: cp[5].start, accent: "gold" },
              { text: "उजुरी", at: cp[6].start, accent: "gold" },
            ]}
          />
          <KineticLine
            f={f}
            inAt={m.onlineAt - 2}
            top={290}
            size={96}
            exitAt={m.appAt - 2}
            words={[
              { text: "अनलाइनबाट", at: on[0].start, accent: "gold" },
              { text: "पनि", at: on[1].start },
              { text: "दर्ता", at: on[2].start },
            ]}
          />
        </>
      ) : null}

      {/* what the law says: the offence, Section 43 and its outcomes */}
      {f >= m.appAt - 2 && f < m.outroAt + 8 ? (
        <>
          <KineticLine
            f={f}
            top={276}
            size={116}
            exitAt={fp[0].start - 2}
            words={[
              { text: "अब", at: lawQ[0].start },
              { text: "कानुन", at: lawQ[1].start, accent: "gold" },
              { text: "के", at: lawQ[2].start },
              { text: "भन्छ?", at: lawQ[3].start },
            ]}
          />
          <KineticLine
            f={f}
            inAt={fp[0].start - 2}
            top={250}
            size={84}
            exitAt={m.answerAt}
            words={fp.map((w, k) => ({ text: k === 5 ? "कसूर" : w.text, at: w.start, accent: k < 2 ? ("red" as const) : undefined }))}
          />
          <KineticLine
            f={f}
            inAt={m.answerAt}
            top={300}
            size={128}
            exitAt={m.amountAt - 2}
            words={[
              { text: "दफा", at: dafa[0].start, accent: "gold" },
              { text: "४३", at: dafa[1].start, accent: "gold" },
              { text: "लागू", at: dafa[2].start },
              { text: "भए,", at: dafa[3].start },
            ]}
          />
          <Basis f={f} from={m.amountAt} to={m.outroAt} />

          {/* not only the amount, 50% on top */}
          <KineticLine
            f={f}
            inAt={m.amountAt - 2}
            top={292}
            size={80}
            exitAt={m.prisonAt - 2}
            words={[
              { text: "लिएको", at: a[0].start },
              { text: "रकम", at: a[1].start },
              { text: "मात्र", at: a[2].start },
              { text: "होइन,", at: a[3].start },
            ]}
          />
          <KineticLine
            f={f}
            inAt={a[4].start - 2}
            top={396}
            size={96}
            exitAt={m.prisonAt - 2}
            words={[
              { text: "+", at: a[4].start },
              { text: "५०%", at: a[5].start, accent: "gold" },
              { text: "हर्जाना", at: a[7].start, accent: "gold" },
              { text: "पनि", at: a[8].start },
            ]}
          />
          {f >= a[9].start && f < m.prisonAt + 4 ? (
            <div
              style={{
                position: "absolute",
                top: 530,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                opacity: ramp(f, a[9].start, a[9].start + 6) * (1 - ramp(f, m.prisonAt - 2, m.prisonAt + 4)),
                translate: `0px ${(1 - ramp(f, a[9].start, a[9].start + 8)) * 14}px`,
              }}
            >
              <div style={{ ...glass, borderRadius: 999, padding: "2px 26px 8px", fontFamily: fonts.sans, fontWeight: 600, fontSize: 32, color: colors.onInk, whiteSpace: "nowrap" }}>
                उदाहरण: रु. ४ लाख लिएको भए → ४ लाख + <span style={{ color: colors.brass, fontWeight: 700 }}>२ लाख हर्जाना</span>
              </div>
            </div>
          ) : null}

          {/* and on top of that, prison and fine */}
          <KineticLine
            f={f}
            inAt={m.prisonAt - 2}
            top={300}
            size={88}
            exitAt={m.halfAt - 2}
            words={[
              { text: "त्यसमाथि", at: p[0].start },
              { text: "कैद", at: p[1].start, accent: "red" },
              { text: "र", at: p[2].start },
              { text: "जरिवाना", at: p[3].start, accent: "red" },
            ]}
          />
          {f >= m.prisonAt && f < m.halfAt + 6 ? (
            <div
              style={{
                position: "absolute",
                top: 452,
                left: 0,
                right: 0,
                textAlign: "center",
                fontFamily: fonts.sans,
                fontWeight: 600,
                fontSize: 40,
                color: colors.onInk2,
                opacity: ramp(f, p[3].start + 2, p[3].start + 8) * (1 - ramp(f, m.halfAt - 2, m.halfAt + 4)),
              }}
            >
              ३–७ वर्ष कैद · रु. ३–५ लाख जरिवाना
            </div>
          ) : null}

          {/* but if no one was sent abroad, half */}
          <KineticLine
            f={f}
            inAt={m.halfAt - 2}
            top={300}
            size={84}
            exitAt={m.outroAt - 2}
            words={[
              { text: "तर", at: h[0].start },
              { text: "विदेश", at: h[1].start },
              { text: "पठाउनै", at: h[2].start },
              { text: "नसकेमा", at: h[3].start },
              { text: "→", at: h[5].start - 3 },
              { text: "सजाय", at: h[5].start },
              { text: "आधा", at: h[6].start, accent: "gold" },
            ]}
          />
          {f >= h[6].start - 1 && f < m.outroAt + 4 ? (
            <div
              style={{
                position: "absolute",
                left: 858,
                top: 290,
                width: 136,
                height: 136,
                borderRadius: 68,
                border: `7px solid ${colors.seal}`,
                backgroundColor: "rgba(179,38,62,.16)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: fonts.sans,
                fontWeight: 800,
                fontSize: 70,
                color: "#ff8a98",
                rotate: `${interpolate(stamp, [0, 1], [-40, -12])}deg`,
                scale: String(interpolate(stamp, [0, 1], [1.8, 1])),
                opacity: Math.min(1, stamp * 1.5) * (1 - ramp(f, m.outroAt - 2, m.outroAt + 4)),
                zIndex: 5,
              }}
            >
              ½
            </div>
          ) : null}
        </>
      ) : null}

      <Outro f={f} at={m.outroAt} share={m.share} />

      <Sequence from={OPEN} name="Captions" layout="none">
        <KaraokeCaptions captions={timing.captions} bottom={CAPTION_BOTTOM} hidden={f < m.manyAt || f >= m.outroAt - 1 || cover} />
      </Sequence>

      <LogoBadge top={150} right={64} />

      <Audio name="Music bed" src={staticFile("reels/foreign-job-fraud/audio/bed.wav")} volume={0.9} />
      {timing.audio ? (
        <Sequence from={OPEN} name="Narration" layout="none">
          <Audio src={timing.audio} volume={1.45} />
        </Sequence>
      ) : null}
      <SfxTrack cues={sfxFor(m)} />
    </AbsoluteFill>
  );
};

