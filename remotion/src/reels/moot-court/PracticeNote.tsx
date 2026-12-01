import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { colors, easeInOut, easeOut, fonts } from "../../brand";
import { TypeOn } from "../../components/TypeOn";
import type { CueFrames } from "../narration-timing";
import narrationJson from "./narration.json";

const progress = (frame: number, start: number, duration: number, easing = easeOut) =>
  interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

// One practice note that evolves through the reel. No case names, citations or
// paragraph numbers are filled in: only labels and empty fields.
const CARD_LEFT = 90;
const CARD_WIDTH = 900;
const PAD_LEFT = 112; // text starts right of the red margin line
const LABEL: React.CSSProperties = {
  fontFamily: fonts.sans,
  fontWeight: 600,
  fontSize: 50,
  lineHeight: 1.3,
  color: colors.heading,
  whiteSpace: "nowrap",
};

// A pen line that "writes" under "एक वाक्यमा" (a scribble, not words).
const Scribble: React.FC<{ progress: number }> = ({ progress: p }) => {
  const W = 520;
  const H = 46;
  const y = (t: number) => H / 2 + 10 * Math.sin(2 * Math.PI * 7.5 * t) + 4 * Math.sin(2 * Math.PI * 19 * t + 1);
  const steps = Math.max(2, Math.round(240 * p));
  const pts = Array.from({ length: steps }, (_, i) => {
    const t = (i / (steps - 1)) * p;
    return `${(t * W).toFixed(1)},${y(t).toFixed(1)}`;
  });
  const tipX = p * W;
  const tipY = y(p);
  return (
    <svg width={W + 40} height={H + 40} style={{ overflow: "visible", display: "block" }}>
      {p > 0 ? (
        <polyline points={pts.join(" ")} fill="none" stroke={colors.ink800} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      ) : null}
      {p > 0 && p < 1 ? (
        <g transform={`translate(${tipX} ${tipY}) rotate(35)`}>
          <rect x={-5} y={-58} width={10} height={52} rx={3} fill={colors.seal} />
          <polygon points="-5,-6 5,-6 0,4" fill={colors.ink800} />
        </g>
      ) : null}
    </svg>
  );
};

// Demo values for the two fields, from the official judgment (see narration.json demoNote):
// ने.का.प. २०७०, नि.नं. ८९६४, headnote "(प्रकरण नं.६)" on nkp.gov.np/full_detail/409.
const DEMO = narrationJson.demoNote;

type FieldProps = {
  label: string;
  highlight: number;
  cursor?: boolean;
  inline?: React.ReactNode; // written on the line after the label
  below?: React.ReactNode; // written under the label, full width
};

const Field: React.FC<FieldProps> = ({ label, highlight, cursor, inline, below }) => (
  <div style={{ position: "relative", height: "100%", padding: "0 20px", boxSizing: "border-box" }}>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 14,
        bottom: 10,
        width: `${highlight * 100}%`,
        borderRadius: 14,
        backgroundColor: colors.highlight,
      }}
    />
    <div
      style={{
        position: "relative",
        display: "flex",
        alignItems: "flex-end",
        height: below ? 96 : "100%",
        paddingBottom: below ? 12 : 26,
        boxSizing: "border-box",
      }}
    >
      <span style={{ ...LABEL, position: "relative" }}>{label}</span>
      <div
        style={{
          position: "relative",
          flex: 1,
          marginLeft: 22,
          marginBottom: 12,
          minWidth: 160,
          height: 0,
          borderBottom: `${interpolate(highlight, [0, 1], [3, 5])}px solid ${interpolateColors(highlight, [0, 1], [colors.ink700, colors.brassInk])}`,
        }}
      >
        {cursor ? (
          <div style={{ position: "absolute", left: 6, bottom: 8, width: 5, height: 58, borderRadius: 2, backgroundColor: colors.heading }} />
        ) : null}
        {inline ? <div style={{ position: "absolute", left: 10, bottom: 6, whiteSpace: "nowrap" }}>{inline}</div> : null}
      </div>
    </div>
    {below ? <div style={{ position: "relative", padding: "4px 6px 0" }}>{below}</div> : null}
  </div>
);

const VALUE: React.CSSProperties = { fontFamily: fonts.sans, fontWeight: 700, fontSize: 52, color: colors.seal, lineHeight: 1 };
const CITE: React.CSSProperties = { fontFamily: fonts.sans, fontWeight: 600, fontSize: 30, color: colors.muted, marginLeft: 16 };
const RELATION: React.CSSProperties = { fontFamily: fonts.sans, fontWeight: 600, fontSize: 38, lineHeight: 1.45, color: colors.ink800 };

const DemoTag: React.FC<{ show: number }> = ({ show }) => (
  <div
    style={{
      position: "absolute",
      top: 18,
      right: 22,
      padding: "4px 18px 8px",
      borderRadius: 999,
      backgroundColor: colors.brass,
      color: colors.ink950,
      fontFamily: fonts.sans,
      fontWeight: 700,
      fontSize: 28,
      opacity: show,
      scale: interpolate(show, [0, 1], [0.8, 1]),
    }}
  >
    उदाहरण
  </div>
);

const Row: React.FC<{ height: number; open: number; children: React.ReactNode; dim?: number; rule?: boolean }> = ({
  height,
  open,
  children,
  dim = 0,
  rule = true,
}) => (
  <div
    style={{
      height: height * open,
      opacity: open * (1 - 0.5 * dim),
      overflow: "hidden",
      borderBottom: rule && open > 0 ? `2px solid ${colors.line}` : undefined,
    }}
  >
    <div style={{ height }}>{children}</div>
  </div>
);

const Card: React.FC<{ top: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ top, style, children }) => (
  <div
    style={{
      position: "absolute",
      left: CARD_LEFT,
      top,
      width: CARD_WIDTH,
      padding: `40px 56px 44px ${PAD_LEFT}px`,
      boxSizing: "border-box",
      borderRadius: 24,
      backgroundColor: colors.cardWarm,
      boxShadow: "0 28px 60px -24px rgba(4,10,24,.6), 0 2px 8px rgba(4,10,24,.25)",
      ...style,
    }}
  >
    <div style={{ position: "absolute", left: 80, top: 0, bottom: 0, width: 3, backgroundColor: colors.seal, opacity: 0.45 }} />
    {children}
  </div>
);

const FIELD2_HEIGHT = 236;

// When each demo value is typed, from the narration.
export const demoTyping = (c: CueFrames) => {
  const numberAt = Math.round((c.fieldNumber.start + c.fieldNumber.end) / 2); // on "नम्बर"
  return {
    numberAt,
    citeStart: numberAt + 4,
    citeEnd: c.fieldOwnWords.start - 4,
    relStart: c.ownWordsSentence.start + 6,
    relEnd: c.ownWordsSentence.end,
  };
};

// Scenes 2, 3 and 5: the student's note.
export const StoryNote: React.FC<{ cues: CueFrames }> = ({ cues }) => {
  const f = useCurrentFrame();
  const enter = progress(f, cues.caseName.start - 2, 14);
  const argOpen = progress(f, cues.myArgument.start - 2, 14);
  const bold = progress(f, cues.oneSentence.start - 1, 8);
  const pen = progress(f, cues.oneSentence.start + 2, 26, easeInOut);
  const field1 = progress(f, cues.fieldNumber.start - 2, 12);
  const field2 = progress(f, cues.fieldOwnWords.start - 2, 14);
  const exit = progress(f, cues.finalQuestion.start - 2, 8, easeInOut);
  const back = f >= cues.twoThings.start ? progress(f, cues.twoThings.start, 10) : 1;
  const t = demoTyping(cues);
  const tag = progress(f, t.numberAt - 6, 10);

  // Camera drifts toward the empty paragraph field on "तर त्यो लाइन कहाँ छ?".
  const cam = progress(f, cues.whereLine.start - 2, 16, easeInOut) * (1 - progress(f, cues.prep.start - 2, 14, easeInOut));
  const w = cues.whereLine.start;
  const cursorOn = (f >= w + 4 && f < w + 13) || (f >= w + 21 && f < w + 33); // one blink

  return (
    <AbsoluteFill
      style={{
        opacity: enter * (1 - exit),
        translate: `0px ${(1 - enter) * 140 + exit * 40 + cam * 70}px`,
        scale: (1 + 0.12 * cam) * interpolate(back, [0, 1], [1.03, 1]),
        // Centre of the empty "प्रकरण नं." line while the "मेरो तर्क" row is still closed.
        transformOrigin: "700px 634px",
      }}
    >
      <Card top={400}>
        <DemoTag show={tag} />
        <Row height={112} open={1} dim={field1}>
          <div style={{ display: "flex", alignItems: "flex-end", height: "100%", padding: "0 20px 24px" }}>
            <span style={LABEL}>फैसलाको नाम</span>
          </div>
        </Row>
        <Row height={196} open={argOpen} dim={field1}>
          <div style={{ padding: "22px 20px 0" }}>
            <div style={{ ...LABEL, fontWeight: 700, fontSize: 46, color: colors.seal }}>मेरो तर्क</div>
            <div
              style={{
                ...LABEL,
                fontSize: 46,
                fontWeight: interpolate(bold, [0, 1], [500, 700]),
                color: interpolateColors(bold, [0, 1], [colors.muted, colors.heading]),
              }}
            >
              एक वाक्यमा
            </div>
            <div style={{ marginTop: -2 }}>
              <Scribble progress={pen} />
            </div>
          </div>
        </Row>
        <Row height={120} open={1}>
          <Field
            label="प्रकरण नं."
            highlight={field1}
            cursor={cursorOn}
            inline={
              <>
                <TypeOn text={DEMO.paragraph} frame={f} start={t.numberAt} end={t.numberAt} caretColor={colors.seal} style={VALUE} />
                <TypeOn text={`(${DEMO.citation})`} frame={f} start={t.citeStart} end={t.citeEnd} caretColor={colors.muted} style={CITE} />
              </>
            }
          />
        </Row>
        <Row height={FIELD2_HEIGHT} open={field2} rule={false}>
          <Field
            label="मेरो तर्कसँग सम्बन्ध"
            highlight={field2}
            below={<TypeOn text={DEMO.relation} frame={f} start={t.relStart} end={t.relEnd} caretColor={colors.ink800} style={RELATION} />}
          />
        </Row>
      </Card>
    </AbsoluteFill>
  );
};

// Ending: the same note with the two filled demo fields (the student answers from it).
export const FIELDS_NOTE_TOP = 510;
export const FieldsNote: React.FC<{ cues: CueFrames }> = ({ cues }) => {
  const f = useCurrentFrame();
  const enter = progress(f, cues.lookAtNote.start + 2, 16);
  return (
    <AbsoluteFill
      style={{
        opacity: enter,
        translate: `0px ${(1 - enter) * 120}px`,
        scale: interpolate(enter, [0, 1], [0.96, 1]),
      }}
    >
      <Card top={FIELDS_NOTE_TOP}>
        <DemoTag show={1} />
        <Row height={120} open={1}>
          <Field
            label="प्रकरण नं."
            highlight={1}
            inline={
              <>
                <span style={VALUE}>{DEMO.paragraph}</span>
                <span style={CITE}>({DEMO.citation})</span>
              </>
            }
          />
        </Row>
        <Row height={FIELD2_HEIGHT} open={1} rule={false}>
          <Field label="मेरो तर्कसँग सम्बन्ध" highlight={1} below={<span style={RELATION}>{DEMO.relation}</span>} />
        </Row>
      </Card>
    </AbsoluteFill>
  );
};
