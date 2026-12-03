import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, type CalculateMetadataFunction } from "remotion";
import { colors, fonts, glass, heroGradient, useBrandFonts } from "../../brand";
import { KaraokeCaptions } from "../../components/KaraokeCaptions";
import { LogoBadge } from "../../components/LogoBadge";
import { SfxTrack, type SfxCue } from "../../components/SfxTrack";
import { loadNarrationTiming, type NarrationSpec, type ResolvedTiming } from "../narration-timing";
import { ChatCall } from "./ChatCall";
import { Headlines } from "./Headlines";
import { CAPTION_BOTTOM, FPS, OPEN, moments, ramp, rampIO, shiftCues, type Moments } from "./layout";
import narrationJson from "./narration.json";
import { Outro } from "./Outro";
import { AdIcon, ChatIcon, Device, EvidenceCard, KineticLine, ReceiptIcon } from "./parts";
import { AppScreen, DofeScreen } from "./Screens";

// "विदेशमा जागिर मिलाइदिन्छु भनेर पैसा लिएपछि एजेन्ट सम्पर्कविहीन भयो" (Foreign Employment Act,
// 2064, Section 43; complaint at the Department of Foreign Employment). 1080x1920, 30 fps.
// Three real news headlines (frames 0-71), then the owner's locked script in the approved voice.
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
    { at: 0, sfx: "hit", volume: 0.55 }, // headline cuts
    { at: 24, sfx: "hit", volume: 0.55 },
    { at: 48, sfx: "hit", volume: 0.55 },
    { at: m.sentAt, sfx: "pop", volume: 0.24 }, // money sent
    { at: m.callAt, sfx: "ring", volume: 0.26 }, // call, restrained
    { at: m.noAnswerAt, sfx: "callend", volume: 0.26 },
    { at: m.whereAt - 2, sfx: "swoosh", volume: 0.26 },
    { at: m.receiptAt, sfx: "pop", volume: 0.22 }, // evidence cards
    { at: m.chatEvAt, sfx: "pop", volume: 0.22 },
    { at: m.adAt, sfx: "pop", volume: 0.22 },
    { at: m.safeAt, sfx: "chime", volume: 0.18 },
    { at: m.dofeAt - 2, sfx: "whoosh", volume: 0.28 },
    { at: m.registerAt, sfx: "click", volume: 0.24 },
    { at: m.appAt - 2, sfx: "swoosh", volume: 0.26 },
    ...typeTicks,
    { at: m.sendAt, sfx: "click", volume: 0.24 },
    { at: m.foundAt, sfx: "pop", volume: 0.16 },
    { at: m.tapAt, sfx: "click", volume: 0.24 },
    { at: m.lawTopAt, sfx: "swoosh", volume: 0.2 },
    { at: m.outroAt - 2, sfx: "whoosh", volume: 0.3 },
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
      <div
        style={{
          ...glass,
          borderRadius: 999,
          padding: "4px 28px 10px",
          fontFamily: fonts.sans,
          fontWeight: 700,
          fontSize: 36,
          color: colors.brass,
          whiteSpace: "nowrap",
        }}
      >
        वैदेशिक रोजगार ऐन, २०६४ · दफा ४३ लागू भए
      </div>
    </div>
  );
};

export const ForeignJobFraudReel: React.FC<ForeignJobFraudProps> = ({ timing, cover }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const C = shiftCues(timing.cues);
  if (!C.share?.words) return <AbsoluteFill style={{ background: heroGradient }} />;
  const m = moments(C);
  const w = (k: string) => C[k].words!;
  const sent = w("sent");
  const no = w("noAnswer");
  const where = w("where");
  const ev = w("evidence");
  const cp = w("complain");
  const on = w("online");
  const fp = w("falsePromise");
  const dafa = w("dafa43");

  // device: DoFE portal, then a swipe across to the HelloWokil app
  const swap = rampIO(f, m.appAt - 2, m.appAt + 10);
  const devAppear = ramp(f, m.dofeAt - 2, m.dofeAt + 9);
  const devExit = ramp(f, m.outroAt - 2, m.outroAt + 8);
  const inLaw = f >= m.lawTopAt;
  const evExit = ramp(f, m.dofeAt - 4, m.dofeAt + 6);

  return (
    <AbsoluteFill style={{ background: heroGradient }}>
      <Glow f={f} />

      {f < OPEN ? <Headlines f={f} /> : null}

      {/* sample chat and the unanswered call */}
      <ChatCall f={f} chatAt={m.chatAt} msgWords={w("chatMsg")} sentAt={m.sentAt} callAt={m.callAt} noAnswerAt={m.noAnswerAt} exitAt={m.whereAt} />
      {f >= m.sentAt - 2 && f < m.whereAt + 8 ? (
        <>
          <KineticLine
            f={f}
            top={240}
            size={96}
            exitAt={m.whereAt - 2}
            words={[
              { text: "पैसा", at: sent[0].start },
              { text: "पठाउनुभयो।", at: sent[1].start },
            ]}
          />
          <KineticLine
            f={f}
            top={372}
            size={96}
            exitAt={m.whereAt - 2}
            words={[
              { text: "अब", at: no[0].start },
              { text: "फोन", at: no[1].start },
              { text: "उठ्दैन।", at: no[2].start, accent: "red" },
            ]}
          />
        </>
      ) : null}

      {/* where to go */}
      {f >= m.whereAt - 2 && f < m.evidenceAt + 8 ? (
        <KineticLine
          f={f}
          top={790}
          size={150}
          exitAt={m.evidenceAt - 3}
          words={[
            { text: "अब", at: where[0].start },
            { text: "कहाँ", at: where[1].start, accent: "gold" },
            { text: "जाने?", at: where[2].start },
          ]}
        />
      ) : null}

      {/* evidence */}
      {f >= m.evidenceAt - 2 && f < m.dofeAt + 8 ? (
        <>
          <KineticLine f={f} top={236} size={120} exitAt={m.dofeAt - 4} words={[{ text: "प्रमाण", at: m.evidenceAt, accent: "gold" }]} />
          <KineticLine
            f={f}
            top={410}
            size={88}
            exitAt={m.dofeAt - 4}
            words={[
              { text: "सुरक्षित", at: m.safeAt },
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
            top={250}
            size={88}
            exitAt={m.onlineAt - 2}
            words={[
              { text: "वैदेशिक", at: m.deptAt },
              { text: "रोजगार", at: cp[3].start },
              { text: "विभागमा", at: cp[4].start, accent: "gold" },
              { text: "उजुरी", at: m.ujuriAt, accent: "gold" },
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

      {/* the offence, Section 43 and its outcomes */}
      {f >= m.appAt && f < m.outroAt + 8 ? (
        <>
          <KineticLine
            f={f}
            top={250}
            size={84}
            exitAt={m.answerAt}
            words={[
              { text: "झूटो", at: fp[0].start, accent: "red" },
              { text: "आश्वासन", at: fp[1].start, accent: "red" },
              { text: "दिएर", at: fp[2].start },
              { text: "पैसा", at: fp[3].start },
              { text: "लिएको", at: fp[4].start },
              { text: "कसूर", at: fp[5].start },
            ]}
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
          <KineticLine
            f={f}
            inAt={m.amountAt - 2}
            top={318}
            size={96}
            exitAt={m.prisonAt - 2}
            words={[
              { text: "लिएको", at: m.amount[0].start },
              { text: "रकम", at: m.amount[1].start },
              { text: "+", at: m.amount[2].start },
              { text: "५०%", at: m.amount[4].start, accent: "gold" },
              { text: "हर्जाना", at: m.amount[6].start, accent: "gold" },
            ]}
          />
          <KineticLine
            f={f}
            inAt={m.prisonAt - 2}
            top={318}
            size={110}
            exitAt={m.halfAt - 2}
            words={[
              { text: "कैद", at: m.prison[0].start, accent: "red" },
              { text: "र", at: m.prison[1].start },
              { text: "जरिवाना", at: m.prison[2].start, accent: "red" },
            ]}
          />
          {f >= m.prisonAt && f < m.halfAt + 6 ? (
            <div
              style={{
                position: "absolute",
                top: 470,
                left: 0,
                right: 0,
                textAlign: "center",
                fontFamily: fonts.sans,
                fontWeight: 600,
                fontSize: 40,
                color: colors.onInk2,
                opacity: ramp(f, m.prison[2].start + 2, m.prison[2].start + 8) * (1 - ramp(f, m.halfAt - 2, m.halfAt + 4)),
              }}
            >
              ३–७ वर्ष कैद · रु. ३–५ लाख जरिवाना
            </div>
          ) : null}
          <KineticLine
            f={f}
            inAt={m.halfAt - 2}
            top={318}
            size={88}
            exitAt={m.outroAt - 2}
            words={[
              { text: "विदेश", at: m.half[0].start },
              { text: "पठाउन", at: m.half[1].start },
              { text: "नसकेमा", at: m.half[2].start },
              { text: "→", at: m.half[3].start },
              { text: "सजाय", at: m.half[4].start },
              { text: "आधा", at: m.half[5].start, accent: "gold" },
            ]}
          />
        </>
      ) : null}

      <Outro f={f} at={m.outroAt} share={m.share} />

      <Sequence from={OPEN} name="Captions" layout="none">
        <KaraokeCaptions captions={timing.captions} bottom={CAPTION_BOTTOM} hidden={f >= m.outroAt - 1 || cover} />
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
