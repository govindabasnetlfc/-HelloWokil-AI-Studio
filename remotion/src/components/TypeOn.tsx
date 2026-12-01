import { interpolate } from "remotion";

// Types text on between two frames, one akshara (grapheme) at a time, with a caret.
// Intl.Segmenter keeps Devanagari conjuncts (ण्डा, प्र, र्व …) whole, so letters never break.
const segmenter = new Intl.Segmenter("ne", { granularity: "grapheme" });
export const graphemes = (text: string) => [...segmenter.segment(text)].map((s) => s.segment);

export const typedCount = (text: string, frame: number, start: number, end: number) => {
  const g = graphemes(text);
  const p = interpolate(frame, [start, Math.max(end, start + 1)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return Math.floor(p * g.length + 1e-6);
};

export const TypeOn: React.FC<{
  text: string;
  frame: number;
  start: number;
  end: number;
  caretColor: string;
  style?: React.CSSProperties;
}> = ({ text, frame, start, end, caretColor, style }) => {
  if (frame < start) return null;
  const g = graphemes(text);
  const n = typedCount(text, frame, start, end);
  const typing = frame <= end + 12;
  const caret = typing && Math.floor(frame / 8) % 2 === 0;
  return (
    <span style={style}>
      {g.slice(0, n).join("")}
      <span
        style={{
          display: "inline-block",
          width: 4,
          height: "0.95em",
          marginLeft: 3,
          verticalAlign: "-0.12em",
          borderRadius: 2,
          backgroundColor: caretColor,
          opacity: caret ? 1 : 0,
        }}
      />
    </span>
  );
};
