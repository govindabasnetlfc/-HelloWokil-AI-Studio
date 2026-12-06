import { fonts } from "../../brand";
import { InviteCard } from "./Stage";
import { colors, lerp, pop, ramp, rampIO, rampOut, type Moments } from "./layout";

// Part 5: "बिहेको लिस्ट बन्दै छ भने परिवारको ग्रुपमा पठाइदिनुस्।"
// A generic phone share sheet (no real app's design): this reel's card, three groups, the
// family group lights up on "परिवारको ग्रुपमा" and is sent on "पठाइदिनुस्".

const ShareIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <circle cx={36} cy={10} r={6} fill={color} />
    <circle cx={12} cy={24} r={6} fill={color} />
    <circle cx={36} cy={38} r={6} fill={color} />
    <path d="M 31 13 L 17 21 M 17 27 L 31 35" stroke={color} strokeWidth={4} />
  </svg>
);

const GROUPS = [
  { name: "परिवार ग्रुप", color: colors.red, people: 4 },
  { name: "मावली", color: colors.marigoldDeep, people: 3 },
  { name: "साथीहरू", color: colors.ink700, people: 3 },
];

const Avatar: React.FC<{ color: string; people: number; size: number }> = ({ color, people, size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={50} fill={color} />
    {Array.from({ length: people }).map((_, i) => {
      const x = 50 + (i - (people - 1) / 2) * 20;
      return (
        <g key={i}>
          <circle cx={x} cy={42} r={9} fill="#fff" opacity={0.92} />
          <path d={`M ${x - 13} 72 C ${x - 13} 56 ${x + 13} 56 ${x + 13} 72 Z`} fill="#fff" opacity={0.92} />
        </g>
      );
    })}
  </svg>
);

export const Share: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  if (f < m.shareAt - 2 || f > m.ctaAt + 8) return null;
  const a = rampOut(f, m.shareAt, m.shareAt + 14);
  const out = rampIO(f, m.ctaAt - 6, m.ctaAt + 6);
  const pick = pop(f, m.groupAt, 10);
  const send = ramp(f, m.sendAt + 6, m.sendAt + 12);
  const toast = pop(f, m.sendAt + 10, 12);
  const icon = pop(f, m.shareAt + 4, 10);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: a * (1 - out) }}>
      {/* the share icon */}
      <div style={{ position: "absolute", left: 540 - 70, top: 250, width: 140, height: 140, borderRadius: 70, backgroundColor: colors.red, display: "flex", alignItems: "center", justifyContent: "center", scale: String(icon), boxShadow: "0 20px 50px -16px rgba(200,33,58,.8)" }}>
        <ShareIcon size={80} color="#fff" />
      </div>
      {/* the sheet */}
      <div
        style={{
          position: "absolute",
          left: 90,
          width: 900,
          top: 450,
          height: 880,
          borderRadius: 44,
          backgroundColor: "rgba(250,248,243,.97)",
          boxShadow: "0 50px 110px -30px rgba(0,0,0,.85)",
          translate: `0px ${(1 - a) * 400}px`,
          fontFamily: fonts.sans,
          overflow: "hidden",
        }}
      >
        <div style={{ width: 90, height: 10, borderRadius: 5, backgroundColor: "#cfd3dc", margin: "18px auto 0" }} />
        <div style={{ display: "flex", gap: 26, alignItems: "center", padding: "28px 40px" }}>
          <div style={{ width: 240, height: 155, borderRadius: 16, overflow: "hidden", backgroundColor: colors.ink900, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <InviteCard w={220} h={130} q={1} big={1} label={0} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 40, fontWeight: 700, color: colors.ink }}>बिहेमा ५१ जना?</div>
            <div style={{ fontSize: 28, fontWeight: 600, color: colors.text, marginTop: 6 }}>HelloWokil · reel</div>
          </div>
        </div>
        <div style={{ height: 2, backgroundColor: "#e5e2da", margin: "0 40px" }} />
        <div style={{ fontSize: 30, fontWeight: 700, color: colors.text, padding: "26px 40px 6px" }}>यहाँ पठाउनुहोस्</div>
        <div style={{ display: "flex", justifyContent: "space-around", padding: "20px 30px" }}>
          {GROUPS.map((g, i) => {
            const on = i === 0 ? pick : 0;
            return (
              <div key={g.name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: i === 0 ? 1 : lerp(1, 0.45, Math.min(1, pick)) }}>
                <div style={{ position: "relative", scale: String(1 + 0.12 * Math.min(1, on)), borderRadius: 80, boxShadow: on > 0 ? `0 0 0 ${8 * Math.min(1, on)}px rgba(200,33,58,.3)` : undefined }}>
                  <Avatar color={g.color} people={g.people} size={150} />
                  {i === 0 && send > 0 ? (
                    <div style={{ position: "absolute", right: -6, bottom: -6, width: 58, height: 58, borderRadius: 29, backgroundColor: "#1f9d55", border: "5px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", scale: String(send) }}>
                      <svg width={30} height={30} viewBox="0 0 30 30">
                        <path d="M 6 16 L 12 22 L 24 8" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  ) : null}
                </div>
                <div style={{ fontSize: 32, fontWeight: 700, color: colors.ink }}>{g.name}</div>
              </div>
            );
          })}
        </div>
        <div
          style={{
            margin: "40px 40px 0",
            height: 100,
            borderRadius: 50,
            backgroundColor: send > 0 ? "#1f9d55" : colors.red,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
            fontSize: 42,
            fontWeight: 700,
            scale: String(1 - 0.05 * Math.sin(Math.PI * ramp(f, m.sendAt, m.sendAt + 8))),
          }}
        >
          {send > 0 ? "पठाइयो" : "पठाउनुहोस्"}
        </div>
      </div>
      {toast > 0 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1196, display: "flex", justifyContent: "center", opacity: Math.min(1, toast) }}>
          <div style={{ padding: "12px 30px 16px", borderRadius: 30, backgroundColor: "rgba(14,26,51,.9)", color: "#fff", fontFamily: fonts.sans, fontSize: 32, fontWeight: 600, scale: String(toast) }}>
            परिवार ग्रुपमा पठाइयो
          </div>
        </div>
      ) : null}
    </div>
  );
};
