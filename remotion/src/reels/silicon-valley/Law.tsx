import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, ease, ramp } from "../traffic-jam/theme";
import { CAP } from "./assets";
import { Crop, Mark, Tag, V } from "./kit";
import { at, scenes } from "./timing";

// S12 "संविधानको धारा ५१ मा समेत सरकारी सेवा सुविधामा जनताको सहज पहुँच सुनिश्चित गर्ने राज्यको नीति छ।"
// The official text (Constitution of Nepal, Law Commission PDF): Article 51(ख)(४), marked word by
// word as it is spoken. Then the honest limit: a state policy, not a right a court can enforce
// (Article 55). HelloWokil navy + gold.
export const lawCues = () => {
  const s = scenes();
  return {
    from: s.law,
    to: s.future,
    samb: at("संविधानको"),
    dhara: at("धारा ५१"),
    sarkari: at("सरकारी सेवा"),
    suvidha: at("सुविधामा"),
    nagarik: at("जनताको सहज"), // v2 matched the hook's "जनताको" by mistake
    sahaj: at("सहज पहुँच"),
    sunis: at("सुनिश्चित"),
    rajya: at("राज्यको नीति"),
    niti: at("नीति"),
  };
};

const GOLD = "#E8B954";
const GOLD_HI = "#FFE2A0";
const A1: [number, number, number, number] = [380, 590, 1530, 190]; // p22: (४) … सेवा
const B1: [number, number, number, number] = [380, 155, 1530, 175]; // p23: सुविधामा … गर्ने,
const W = 940;
const K = W / 1530;

export const Law: React.FC = () => {
  const f = useCurrentFrame();
  const c = lawCues();
  const doc = ramp(f, c.sarkari - 14, c.sarkari, ease.out);
  const zoom = ramp(f, c.nagarik - 6, c.sunis + 10, ease.inOut);
  const policy = ramp(f, c.rajya, c.rajya + 10, ease.snap);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(90% 55% at 50% 35%, #13284f 0%, #0b1730 55%, #050b18 100%)" }}>
      <AbsoluteFill style={{ background: `linear-gradient(115deg, rgba(232,185,84,0) 30%, rgba(255,226,160,.08) 45%, rgba(232,185,84,0) 60%)`, transform: `translateX(${(f - c.from) * 3 - 200}px)` }} />
      {/* title */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", transform: `translateY(${-doc * 30}px) scale(${1 - doc * 0.25})`, transformOrigin: "50% 0%" }}>
        <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 52, color: "#C9D3E6", opacity: ramp(f, c.samb, c.samb + 8) }}>नेपालको संविधान</div>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 150, lineHeight: 1.05, background: `linear-gradient(180deg, ${GOLD_HI}, ${GOLD})`, WebkitBackgroundClip: "text", color: "transparent", opacity: ramp(f, c.dhara, c.dhara + 8), transform: `scale(${interpolate(ramp(f, c.dhara, c.dhara + 10, ease.snap), [0, 1], [1.4, 1])})`, filter: "drop-shadow(0 0 30px rgba(232,185,84,.45))" }}>
          धारा ५१(ख)(४)
        </div>
      </div>

      {/* the official text */}
      {doc > 0 ? (
        <div style={{ position: "absolute", left: (1080 - W - 40) / 2, top: 600, opacity: doc, transform: `translateY(${(1 - doc) * 80}px) scale(${1 + zoom * 0.04})` }}>
          <div style={{ width: W + 40, borderRadius: 26, background: "#fffdf8", padding: "18px 20px 16px", boxShadow: "0 40px 90px -30px rgba(0,0,0,.8), 0 0 0 2px rgba(232,185,84,.5)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.dev, fontWeight: 700, fontSize: 22, color: "#7a5a1e", marginBottom: 6 }}>
              <span>भाग ४ · राज्यका नीतिहरू · (ख) शासन व्यवस्था</span>
              <span>नेपाल कानून आयोग</span>
            </div>
            <Crop src={CAP.c51a} srcW={1930} crop={A1} w={W}>
              <Mark at={c.sarkari} dur={16} k={K} x={1325} y={700} w={560} h={76} crop={A1} />
            </Crop>
            <Crop src={CAP.c51b} srcW={1930} crop={B1} w={W}>
              <Mark at={c.suvidha} dur={10} k={K} x={402} y={160} w={185} h={82} crop={B1} />
              <Mark at={c.nagarik} dur={22} k={K} x={618} y={160} w={690} h={82} crop={B1} color="rgba(255,180,94,.6)" />
              <Mark at={c.sunis} dur={12} k={K} x={1332} y={160} w={305} h={82} crop={B1} />
            </Crop>
          </div>
        </div>
      ) : null}

      {/* the spoken gist under it */}
      {f >= c.sahaj ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center", opacity: ramp(f, c.sahaj, c.sahaj + 8) }}>
          <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 64, color: "#fff" }}>सेवामा <span style={{ color: GOLD_HI }}>सहज पहुँच</span></span>
        </div>
      ) : null}

      {/* honest limit: a policy, not an enforceable right */}
      {policy > 0 ? (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1120, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, opacity: Math.min(1, policy * 1.4) }}>
          <div style={{ padding: "10px 34px 16px", borderRadius: 999, background: `linear-gradient(135deg, ${GOLD_HI}, ${GOLD})`, color: V.ink, fontFamily: F.dev, fontWeight: 800, fontSize: 54, transform: `scale(${interpolate(policy, [0, 1], [1.4, 1])})` }}>राज्यको नीति</div>
          <div style={{ padding: "10px 24px 14px", borderRadius: 18, background: "rgba(255,255,255,.08)", border: "1.5px solid rgba(255,226,160,.45)", color: "#e9eefa", fontFamily: F.dev, fontWeight: 700, fontSize: 30, textAlign: "center", opacity: ramp(f, c.niti + 6, c.niti + 16) }}>
            धारा ५५: यसको कार्यान्वयनबारे अदालतमा प्रश्न उठाउन सकिँदैन
          </div>
        </div>
      ) : null}
      <Tag at={c.from + 8} top={1500} left={60}>स्रोत: नेपालको संविधान, नेपाल कानून आयोग (lawcommission.gov.np)</Tag>
    </AbsoluteFill>
  );
};
