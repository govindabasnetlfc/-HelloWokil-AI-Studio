import { interpolate } from "remotion";
import { colors, fonts } from "../../brand";
import { DEV, pop, ramp } from "./layout";

// Fictional sample chat and call (clearly labelled): the agent's message, the money sent,
// then a call nobody answers. Nothing here is a real person, number or account.
const LABEL = "नमुना च्याट · काल्पनिक";

const Avatar: React.FC<{ size: number; dim?: number }> = ({ size, dim = 0 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: colors.brass,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: fonts.sans,
      fontWeight: 700,
      fontSize: size * 0.46,
      color: colors.ink950,
      filter: `grayscale(${dim})`,
      opacity: 1 - dim * 0.35,
      flexShrink: 0,
    }}
  >
    <span style={{ translate: `0px ${-size * 0.04}px` }}>ए</span>
  </div>
);

const Label: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <span
    style={{
      marginLeft: "auto",
      borderRadius: 999,
      padding: "2px 20px 7px",
      backgroundColor: dark ? "rgba(217,183,121,.18)" : colors.brass,
      border: dark ? `1.5px solid ${colors.brass}` : "none",
      color: dark ? colors.brass : colors.ink950,
      fontFamily: fonts.sans,
      fontWeight: 700,
      fontSize: 28,
      whiteSpace: "nowrap",
    }}
  >
    {LABEL}
  </span>
);

const PhoneIcon: React.FC<{ size: number; down?: boolean }> = ({ size, down }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={{ rotate: down ? "135deg" : "0deg" }}>
    <path
      d="M18 6 l9 12 -6 6 c3 7 9 13 16 16 l6 -6 12 9 -5 9 c-21 1 -42 -20 -41 -41 z"
      fill="#fff"
    />
  </svg>
);

export const ChatCall: React.FC<{
  f: number;
  chatAt: number;
  msg: { text: string; at: number }[]; // the agent's message, word by word
  sentAt: number;
  callAt: number;
  noAnswerAt: number;
  exitAt: number;
  dayLabel: string;
  missedLabel: string;
}> = ({ f, chatAt, msg, sentAt, callAt, noAnswerAt, exitAt, dayLabel, missedLabel }) => {
  const appear = ramp(f, chatAt, chatAt + 6);
  const exit = ramp(f, exitAt - 2, exitAt + 9);
  if (f < chatAt || exit >= 1) return null;
  const sent = pop(f, sentAt);
  const call = ramp(f, callAt - 1, callAt + 6);
  const missed = ramp(f, noAnswerAt, noAnswerAt + 5);
  const endBtn = pop(f, noAnswerAt);
  const dots = ".".repeat(1 + (Math.floor(Math.max(0, f - callAt) / 7) % 3));

  return (
    <div
      style={{
        position: "absolute",
        left: DEV.x,
        top: DEV.y,
        width: DEV.w,
        height: DEV.h,
        borderRadius: 44,
        overflow: "hidden",
        border: "2px solid rgba(255,255,255,.16)",
        boxShadow: "0 50px 100px -40px rgba(0,0,0,.85)",
        backgroundColor: "#ece5d6",
        opacity: appear * (1 - exit),
        scale: String(interpolate(appear, [0, 1], [0.94, 1]) * (1 - exit * 0.14)),
        translate: `0px ${-exit * 40}px`,
      }}
    >
      {/* chat */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          height: 112,
          display: "flex",
          alignItems: "center",
          gap: 20,
          padding: "0 28px",
          backgroundColor: colors.ink900,
        }}
      >
        <Avatar size={72} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 40, color: "#fff", lineHeight: 1.25 }}>एजेन्ट</span>
          <span style={{ fontFamily: fonts.sans, fontWeight: 500, fontSize: 26, color: "#8fd6a8", lineHeight: 1.2 }}>अनलाइन</span>
        </div>
        <Label />
      </div>
      <div
        style={{
          position: "absolute",
          left: 36,
          top: 180,
          maxWidth: 680,
          backgroundColor: "#fff",
          borderRadius: "8px 34px 34px 34px",
          padding: "20px 34px 16px",
          boxShadow: "0 6px 14px -8px rgba(0,0,0,.25)",
          fontFamily: fonts.sans,
          fontWeight: 600,
          fontSize: 54,
          lineHeight: 1.35,
          color: colors.ink900,
        }}
      >
        {msg.map((w, i) => {
          const s = ramp(f, w.at - 1, w.at + 3);
          return (
            <span key={i} style={{ opacity: s, marginRight: "0.26em", display: "inline-block", translate: `0px ${(1 - s) * 10}px` }}>
              {w.text}
            </span>
          );
        })}
        <div style={{ textAlign: "right", fontSize: 24, fontWeight: 500, color: colors.muted, marginTop: 2 }}>१०:४२</div>
      </div>
      {f >= sentAt - 1 ? (
        <div
          style={{
            position: "absolute",
            right: 36,
            top: 420,
            width: 560,
            backgroundColor: "#f6e3b4",
            borderRadius: "34px 8px 34px 34px",
            padding: "20px 34px 16px",
            boxShadow: "0 6px 14px -8px rgba(0,0,0,.25)",
            fontFamily: fonts.sans,
            color: colors.ink900,
            transformOrigin: "right top",
            scale: String(interpolate(sent, [0, 1], [0.6, 1])),
            opacity: Math.min(1, sent * 1.6),
          }}
        >
          <div style={{ fontWeight: 700, fontSize: 48, lineHeight: 1.3 }}>
            <span style={{ color: "#2f9e62" }}>✓</span> रकम पठाइयो
          </div>
          <div style={{ fontWeight: 500, fontSize: 32, color: colors.text, lineHeight: 1.4 }}>बैंक ट्रान्सफर · रु. ••••••</div>
          <div style={{ textAlign: "right", fontSize: 24, fontWeight: 500, color: colors.muted }}>१०:४५ ✓✓</div>
        </div>
      ) : null}

      <div
        style={{
          position: "absolute",
          left: 24,
          right: 24,
          bottom: 24,
          height: 96,
          display: "flex",
          alignItems: "center",
          gap: 18,
        }}
      >
        <div
          style={{
            flex: 1,
            height: 96,
            borderRadius: 48,
            backgroundColor: "#fff",
            display: "flex",
            alignItems: "center",
            padding: "0 36px",
            fontFamily: fonts.sans,
            fontWeight: 500,
            fontSize: 34,
            color: colors.muted,
          }}
        >
          सन्देश लेख्नुहोस्…
        </div>
        <div style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: colors.ink900, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={44} height={44} viewBox="0 0 100 100">
            <path d="M8 46 L92 10 L66 90 L48 60 Z" fill={colors.brass} />
          </svg>
        </div>
      </div>

      {/* call nobody answers */}
      {call > 0 ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(170deg, #1b2c55 0%, #0e1a33 60%, #0b1428 100%)",
            opacity: call,
            scale: String(interpolate(call, [0, 1], [1.04, 1])),
          }}
        >
          <div style={{ position: "absolute", left: 28, right: 28, top: 28, display: "flex", alignItems: "center" }}>
            <span
              style={{
                borderRadius: 999,
                padding: "2px 20px 7px",
                backgroundColor: "rgba(255,255,255,.12)",
                color: colors.onInk,
                fontFamily: fonts.sans,
                fontWeight: 700,
                fontSize: 30,
              }}
            >
              {dayLabel}
            </span>
            <Label dark />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center" }}>
            <div style={{ position: "relative", width: 220, height: 220 }}>
              {[0, 1].map((k) => {
                const t = (((f - callAt) / 26 + k * 0.5) % 1 + 1) % 1;
                return (
                  <div
                    key={k}
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: 110,
                      border: `4px solid ${colors.brass}`,
                      opacity: (1 - t) * 0.7 * (1 - missed),
                      scale: String(1 + t * 0.7),
                    }}
                  />
                );
              })}
              <Avatar size={220} dim={missed} />
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 410, textAlign: "center", fontFamily: fonts.sans, fontWeight: 700, fontSize: 60, color: "#fff" }}>
            एजेन्ट
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 500,
              textAlign: "center",
              fontFamily: fonts.sans,
              fontWeight: 700,
              fontSize: 46,
              color: missed > 0.5 ? "#ff6b7d" : colors.onInk2,
            }}
          >
            {missed > 0.5 ? missedLabel : `कल गर्दै${dots}`}
          </div>
          <div
            style={{
              position: "absolute",
              left: (DEV.w - 120) / 2,
              top: 590,
              width: 120,
              height: 120,
              borderRadius: 60,
              backgroundColor: colors.seal,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 12px 30px -10px rgba(179,38,62,.8)",
              scale: String(f >= noAnswerAt ? 0.85 + endBtn * 0.15 : 1),
            }}
          >
            <PhoneIcon size={62} down />
          </div>
        </div>
      ) : null}
    </div>
  );
};
