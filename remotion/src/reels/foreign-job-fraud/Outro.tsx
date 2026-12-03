import { interpolate } from "remotion";
import { colors, fonts, glass } from "../../brand";
import type { TimedWord } from "../narration-timing";
import { KineticLine } from "./parts";
import { ChatIcon, ComplaintIcon, PlaneIcon, ReceiptIcon } from "./parts";
import { pop, ramp } from "./layout";

// Final beat: the two-step flow (left to right) and the share CTA, held long enough to read.
const Step: React.FC<{ f: number; at: number; x: number; n: string; label: string; icon: React.ReactNode }> = ({ f, at, x, n, label, icon }) => {
  const a = pop(f, at);
  if (f < at - 1) return null;
  return (
    <div
      style={{
        ...glass,
        position: "absolute",
        left: x,
        top: 1040,
        width: 380,
        height: 400,
        borderRadius: 34,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
        opacity: Math.min(1, a * 1.5),
        scale: String(interpolate(a, [0, 1], [0.7, 1])),
        translate: `${(1 - Math.min(1, a)) * -40}px 0px`,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -30,
          left: 30,
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: colors.brass,
          color: colors.ink950,
          fontFamily: fonts.sans,
          fontWeight: 700,
          fontSize: 38,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span style={{ translate: "0px -3px" }}>{n}</span>
      </div>
      {icon}
      <div style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 44, lineHeight: 1.3, color: colors.onInk, textAlign: "center", padding: "0 20px" }}>{label}</div>
    </div>
  );
};

export const Outro: React.FC<{ f: number; at: number; share: TimedWord[] }> = ({ f, at, share }) => {
  if (f < at) return null;
  const arrow = ramp(f, at + 10, at + 20);
  const plane = pop(f, share[7].start);
  const flyT = ramp(f, share[7].start + 4, share[7].start + 40);
  const srcIn = ramp(f, at + 26, at + 34);
  return (
    <>
      <KineticLine
        f={f}
        top={250}
        size={80}
        words={[
          { text: "विदेश", at: share[0].start },
          { text: "जाने", at: share[1].start },
          { text: "तयारीमा", at: share[2].start },
          { text: "भएको", at: share[3].start },
          { text: "कसैलाई", at: share[4].start },
          { text: "यो", at: share[5].start },
          { text: "भिडियो", at: share[6].start },
          { text: "पठाइदिनुहोस्।", at: share[7].start, accent: "gold" },
        ]}
      />
      {/* centre: share */}
      <div
        style={{
          position: "absolute",
          ...glass,
          left: 370,
          top: 590,
          width: 340,
          height: 340,
          borderRadius: 170,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: ramp(f, at + 2, at + 10),
          scale: String(0.8 + 0.2 * ramp(f, at + 2, at + 12)),
        }}
      >
        <div
          style={{
            scale: String(interpolate(plane, [0, 1], [0.4, 1])),
            translate: `${Math.sin(flyT * Math.PI) * 18}px ${-Math.sin(flyT * Math.PI) * 14}px`,
            opacity: f >= share[7].start - 1 ? 1 : 0.35,
          }}
        >
          <PlaneIcon size={170} />
        </div>
      </div>
      {/* bottom: the flow */}
      <Step
        f={f}
        at={at + 4}
        x={80}
        n="१"
        label="प्रमाण राख्नुहोस्"
        icon={
          <div style={{ display: "flex", gap: 6 }}>
            <ReceiptIcon size={120} />
            <ChatIcon size={120} />
          </div>
        }
      />
      <svg width={120} height={60} viewBox="0 0 120 60" style={{ position: "absolute", left: 470, top: 1210 }}>
        <path d="M6 30 H100" stroke={colors.brass} strokeWidth={8} strokeLinecap="round" strokeDasharray="100" strokeDashoffset={100 * (1 - arrow)} />
        <path d="M84 14 L104 30 L84 46" fill="none" stroke={colors.brass} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={arrow > 0.9 ? 1 : 0} />
      </svg>
      <Step f={f} at={at + 20} x={600} n="२" label="विभागमा उजुरी दिनुहोस्" icon={<ComplaintIcon size={130} />} />
      <div
        style={{
          position: "absolute",
          top: 1470,
          left: 80,
          right: 80,
          textAlign: "center",
          fontFamily: fonts.sans,
          fontWeight: 600,
          fontSize: 30,
          lineHeight: 1.4,
          color: colors.onInk2,
          opacity: srcIn,
        }}
      >
        स्रोत: वैदेशिक रोजगार ऐन, २०६४ (दफा ४३) · ujuri.dofe.gov.np
      </div>
    </>
  );
};
