import { interpolate } from "remotion";
import { fonts } from "../../brand";
import { SCREEN } from "./Fan";
import { clamp, colors, ramp, rampOut, type Moments } from "./layout";
import { BOWLER, FIELD, NON, PITCH_CENTER, STRIKER } from "./Pitch";

// Screens on the fan's phone. Original, generic designs (not any real app).

export const NepalFlag: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h * 0.82} height={h} viewBox="0 0 82 100">
    <path d="M 4 4 L 76 46 L 30 46 L 76 96 L 4 96 Z" fill="#dc143c" stroke="#003893" strokeWidth={7} strokeLinejoin="miter" />
    <path d="M 14 36 a 12 12 0 0 0 24 0 a 12 9 0 0 1 -24 0 Z" fill="#fff" />
    <circle cx={26} cy={74} r={9} fill="#fff" />
  </svg>
);

export const ItalyFlag: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h * 1.5} height={h} viewBox="0 0 150 100" style={{ borderRadius: 4 }}>
    <rect width={50} height={100} fill="#009246" />
    <rect x={50} width={50} height={100} fill="#fff" />
    <rect x={100} width={50} height={100} fill="#ce2b37" />
  </svg>
);

const StatusBar: React.FC = () => (
  <div style={{ position: "absolute", top: 14, right: 26, display: "flex", gap: 6, alignItems: "flex-end" }}>
    {[8, 12, 16, 20].map((h) => (
      <div key={h} style={{ width: 5, height: h, borderRadius: 2, backgroundColor: "#dfe6f5" }} />
    ))}
    <div style={{ width: 34, height: 17, marginLeft: 8, borderRadius: 5, border: "2px solid #dfe6f5", padding: 2 }}>
      <div style={{ width: "62%", height: "100%", borderRadius: 2, backgroundColor: "#dfe6f5" }} />
    </div>
  </div>
);

// A tiny top-down ground: the camera dives into it and it becomes the full pitch.
// The ground on the phone is an exact miniature of the pitch scene (same field, same strip), so the
// push-in from the phone lands on the pitch without a jump. One unit = 1 / MINI_K pitch px.
export const MINI_K = 0.05107; // units per pitch px; the boundary (r 48 units) is 940 pitch px
const mu = (p: { x: number; y: number }) => ({ x: 50 + (p.x - PITCH_CENTER.x) * MINI_K, y: 50 + (p.y - PITCH_CENTER.y) * MINI_K });
export const MiniGround: React.FC<{ size: number }> = ({ size }) => {
  const k = MINI_K;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <defs>
        <radialGradient id="mg" gradientUnits="userSpaceOnUse" cx={50} cy={49.5} r={1150 * k}>
          <stop offset="0" stopColor="#2a8049" />
          <stop offset="0.7" stopColor={colors.turf} />
          <stop offset="1" stopColor={colors.turfDark} />
        </radialGradient>
      </defs>
      <circle cx={50} cy={50} r={48} fill="url(#mg)" stroke="#fff" strokeWidth={1.2} opacity={0.95} />
      <ellipse cx={50} cy={50} rx={470 * k} ry={600 * k} fill="none" stroke="#fff" strokeWidth={0.4} strokeDasharray="1 1.4" opacity={0.5} />
      <rect x={50 - 70 * k} y={50 - 390 * k} width={140 * k} height={780 * k} rx={0.3} fill={colors.pitch} />
      {FIELD.map((p) => {
        const q = mu(p);
        return <ellipse key={p.id} cx={q.x} cy={q.y} rx={1.7} ry={1.1} fill="#e9edf3" />;
      })}
      {[BOWLER].map((p, i) => {
        const q = mu(p);
        return <ellipse key={i} cx={q.x} cy={q.y} rx={1.7} ry={1.1} fill="#e9edf3" />;
      })}
      {[STRIKER, NON].map((p, i) => {
        const q = mu(p);
        return <ellipse key={i} cx={q.x} cy={q.y} rx={1.7} ry={1.1} fill="#1d4fa8" />;
      })}
    </svg>
  );
};

// Score card. Frame 0 already shows NEP 157/10; the thumb's tap opens the rest.
export const ScoreScreen: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  const open = rampOut(f, m.tapAt + 2, m.tapAt + 14);
  return (
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${colors.navy900}, ${colors.navy950})`, fontFamily: fonts.sans }}>
      <StatusBar />
      <div style={{ position: "absolute", top: 58, left: 22, right: 22, display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 600, color: colors.muted }}>
        <span>ODI · म्याच १</span>
        <span>कीर्तिपुर</span>
      </div>
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 14,
          width: SCREEN.w - 28,
          borderRadius: 26,
          overflow: "hidden",
          backgroundColor: colors.navy800,
          boxShadow: "inset 0 0 0 2px rgba(255,255,255,.08)",
          height: interpolate(open, [0, 1], [262, 400]),
        }}
      >
        <div
          style={{
            height: 48,
            background: `repeating-linear-gradient(90deg, #237544 0 22px, #1d6a3c 22px 44px)`,
            display: "flex",
            alignItems: "center",
            paddingLeft: 18,
            fontSize: 18,
            fontWeight: 700,
            color: "#fff",
          }}
        >
          विश्वकप क्वालिफायर प्लेअफ
        </div>
        <div style={{ padding: "14px 18px 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <NepalFlag h={34} />
            <span style={{ fontSize: 34, fontWeight: 800, color: "#fff", letterSpacing: 1 }}>NEP</span>
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: -6 }}>
            <span style={{ fontSize: 96, fontWeight: 800, color: "#fff", lineHeight: 1.15, letterSpacing: -1 }}>157/10</span>
            <span style={{ fontSize: 26, fontWeight: 600, color: colors.muted }}>(46.3)</span>
          </div>
        </div>
        <div style={{ opacity: open, padding: "6px 18px 0" }}>
          <div style={{ height: 2, backgroundColor: "rgba(255,255,255,.1)", marginBottom: 14 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <ItalyFlag h={24} />
            <span style={{ fontSize: 28, fontWeight: 800, color: "#dfe6f5" }}>ITA</span>
            <span style={{ marginLeft: "auto", fontSize: 40, fontWeight: 800, color: "#dfe6f5" }}>158/3</span>
            <span style={{ fontSize: 20, fontWeight: 600, color: colors.muted }}>(34.2)</span>
          </div>
          <div style={{ marginTop: 10, fontSize: 24, fontWeight: 700, color: colors.gold }}>इटाली ७ विकेटले विजयी</div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <MiniGround size={220} />
      </div>
    </div>
  );
};

// ---- Group chat ----
// Screen layout (screen px): Send button and backspace key, used for the thumb.
export const CHAT = { send: { x: 320, y: 578 }, backspace: { x: 330, y: 744 }, keys: { x: 181, y: 700 } };
export const TYPED = ["आज", "म्याच", "छ", "है!"];

const Bubble: React.FC<{ mine?: boolean; who?: string; text: string; top: number; fade: number }> = ({ mine, who, text, top, fade }) => (
  <div style={{ position: "absolute", top, left: mine ? undefined : 12, right: mine ? 12 : undefined, display: "flex", gap: 8, alignItems: "flex-end", opacity: 1 - fade * 0.82, filter: fade > 0 ? `grayscale(${fade})` : undefined }}>
    {who ? (
      <div style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: who === "सु" ? "#2f6fd6" : "#e0892e", color: "#fff", fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {who}
      </div>
    ) : null}
    <div
      style={{
        maxWidth: 250,
        padding: "8px 14px 10px",
        borderRadius: 18,
        borderBottomRightRadius: mine ? 6 : 18,
        borderBottomLeftRadius: mine ? 18 : 6,
        backgroundColor: mine ? "#c81e2c" : "#f3eee3",
        color: mine ? "#fff" : colors.ink,
        fontSize: 22,
        fontWeight: 600,
        lineHeight: 1.35,
      }}
    >
      {text}
      {mine ? <span style={{ fontSize: 14, marginLeft: 8, opacity: 0.8 }}>✓✓</span> : null}
    </div>
  </div>
);

const KEYS = ["क ख ग घ ङ च छ ज झ ञ", "ट ठ ड ढ ण त थ द ध न", "प फ ब भ म य र ल व"];

export const ChatScreen: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  const typed = m.typeWords.filter((t) => f >= t).length;
  const deleted = m.deleteAt.filter((t) => f >= t).length;
  const words = TYPED.slice(0, Math.max(0, typed - deleted));
  const caret = Math.floor(f / 15) % 2 === 0 && f < m.deleteAt[3] + 30;
  const said = ramp(f, m.sayTyped, m.sayTyped + 6) * (1 - ramp(f, m.toSendAt, m.toSendAt + 8));
  const hover = f >= m.holdAt && f < m.deleteAt[0] - 8;
  const fade = ramp(f, m.fadeChatAt - 4, m.fadeChatAt + 26);
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: "#0f1a33", fontFamily: fonts.sans }}>
      <StatusBar />
      <div style={{ position: "absolute", top: 44, left: 0, right: 0, height: 84, display: "flex", alignItems: "center", gap: 12, padding: "0 16px", backgroundColor: colors.navy800 }}>
        <span style={{ fontSize: 28, color: "#dfe6f5" }}>‹</span>
        <div style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: colors.red, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={30} height={30} viewBox="0 0 30 30">
            <circle cx={15} cy={15} r={12} fill="#f3eee3" />
            <path d="M 7 8 C 12 13 12 17 7 22 M 23 8 C 18 13 18 17 23 22" stroke={colors.red} strokeWidth={2} fill="none" strokeDasharray="2 2" />
          </svg>
        </div>
        <div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "#fff", lineHeight: 1.2 }}>क्रिकेट गफ</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: colors.muted, opacity: 1 - fade * 0.7 }}>साथीहरू · ८ जना</div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 146, left: 0, right: 0, textAlign: "center", opacity: 1 - fade * 0.8 }}>
        <span style={{ fontSize: 15, fontWeight: 700, color: colors.muted, backgroundColor: "rgba(255,255,255,.07)", padding: "3px 12px", borderRadius: 10 }}>पहिलेको म्याच</span>
      </div>
      <Bubble mine text="आज म्याच छ है!" top={184} fade={fade} />
      <Bubble who="सु" text="म त कीर्तिपुर पुगिसकेँ!" top={254} fade={fade} />
      <Bubble who="बि" text="झन्डा लिएर आउँदै छु" top={330} fade={fade} />
      <div style={{ position: "absolute", top: 436, left: 0, right: 0, textAlign: "center" }}>
        <span style={{ fontSize: 15, fontWeight: 700, color: colors.muted, backgroundColor: "rgba(255,255,255,.07)", padding: "3px 12px", borderRadius: 10 }}>आज</span>
      </div>

      {/* input and Send */}
      <div style={{ position: "absolute", top: 548, left: 12, width: 270, height: 60, borderRadius: 30, backgroundColor: "#1d2a4a", boxShadow: said > 0 ? `0 0 0 ${3 * said}px ${colors.gold}` : undefined, display: "flex", alignItems: "center", padding: "0 18px", fontSize: 26, fontWeight: 600 }}>
        {words.length ? (
          <span style={{ color: "#fff", whiteSpace: "nowrap" }}>
            {words.map((w, i) => (
              <span key={i} style={{ marginRight: 7 }}>{w}</span>
            ))}
          </span>
        ) : (
          <span style={{ color: "#6f7da0", whiteSpace: "nowrap" }}>सन्देश लेख्नुहोस्…</span>
        )}
        {caret ? <span style={{ width: 3, height: 30, backgroundColor: colors.gold, marginLeft: words.length ? -3 : 0 }} /> : null}
      </div>
      <div
        style={{
          position: "absolute",
          left: CHAT.send.x - 28,
          top: CHAT.send.y - 28,
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: words.length ? colors.red : "#3a4566",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: hover ? `0 0 0 ${6 + 3 * Math.sin(f / 4)}px rgba(216,32,47,.35)` : undefined,
        }}
      >
        <svg width={26} height={26} viewBox="0 0 26 26">
          <path d="M 3 13 L 23 4 L 17 23 L 13 15 Z" fill="#fff" />
        </svg>
      </div>

      {/* keyboard */}
      <div style={{ position: "absolute", top: 628, left: 0, right: 0, bottom: 0, backgroundColor: "#151d33", padding: "12px 6px 0" }}>
        {KEYS.map((row, r) => (
          <div key={r} style={{ display: "flex", justifyContent: "center", gap: 5, marginBottom: 8 }}>
            {row.split(" ").map((k, i) => (
              <div key={i} style={{ width: 30, height: 40, borderRadius: 6, backgroundColor: "#2a3554", color: "#c9d3e6", fontSize: 17, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {k}
              </div>
            ))}
            {r === 2 ? (
              <div style={{ width: 44, height: 40, borderRadius: 6, backgroundColor: "#3a4566", color: "#fff", fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>⌫</div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
};

export const chatState = (f: number, m: Moments) => ({
  typed: m.typeWords.filter((t) => f >= t).length,
  deleted: m.deleteAt.filter((t) => f >= t).length,
  pressAt: (at: number) => interpolate(f, [at - 3, at, at + 4], [0, 1, 0], clamp),
});
