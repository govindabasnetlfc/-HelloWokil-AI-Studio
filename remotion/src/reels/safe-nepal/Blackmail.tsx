import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Flash } from "../traffic-jam/Chrome";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { FOOT } from "./assets";
import { Glass, Hit, K, Label, SpokenLine, usePop, useShake } from "./kit";
import { Shade, ShotAt } from "./media";
import { Desk, PageCam, SIGN_LINES, Signature, type CamKey } from "./NoticeDoc";
import { at } from "./timing";

// S03 ("तर सरकार" – "अब कानुन हेरौँ"): a fictional adult woman is blackmailed into a hotel; the same
// form gets her signature. Signature ≠ free consent (दफा २१९ स्पष्टीकरण (क)). All stock, labelled.
export const blackmailCues = () => ({
  tara: at("तर सरकार"),
  sarkar: at("सरकार,"),
  blackmail: at("blackmail"),
  garera: at("गरेर होटलसम्म"),
  hotel: at("होटलसम्म"),
  lyaune: at("ल्याउने"),
  manchhe: at("मान्छेले"),
  kagaj: at("कागजमा"),
  sign: at("signature"),
  garaun: at("गराउन"),
  sakdaina: at("सक्दैन"),
  ra: at("र?"),
  ab: at("अब कानुन"),
  herau: at("हेरौँ"),
});

const seg = (s: string) => Array.from(new Intl.Segmenter("ne", { granularity: "grapheme" }).segment(s), (x) => x.segment);
const MSG = "भेट्न आइनस् भने भिडियो हालिदिन्छु।";

// lock-screen style message (fictional)
const Message: React.FC<{ at: number }> = ({ at: a }) => {
  const f = useCurrentFrame();
  const p = usePop(a);
  const g = seg(MSG);
  const n = Math.floor(interpolate(f, [a + 8, a + 26], [0, g.length], clamp));
  const typing = f < a + 8;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 300, transform: `translateY(${(1 - p) * -260}px)`, opacity: Math.min(1, p * 1.5) }}>
      <Glass style={{ padding: "26px 32px 30px", background: "rgba(28,30,40,.72)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 12 }}>
          <div style={{ width: 54, height: 54, borderRadius: 14, background: "linear-gradient(160deg,#3ddc84,#1a9e55)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={30} height={30} viewBox="0 0 24 24">
              <path d="M4 5h16v10H8l-4 4z" fill="#fff" />
            </svg>
          </div>
          <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 30, color: "#fff" }}>अज्ञात नम्बर</div>
          <div style={{ marginLeft: "auto", fontFamily: F.dev, fontWeight: 600, fontSize: 24, color: "rgba(255,255,255,.6)" }}>अहिले</div>
        </div>
        <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 50, lineHeight: 1.3, color: "#fff", minHeight: 66 }}>
          {typing ? (
            <span style={{ letterSpacing: 8, color: "rgba(255,255,255,.7)" }}>{".".repeat(1 + (Math.floor(f / 5) % 3))}</span>
          ) : (
            <>
              {g.slice(0, n).join("")}
              {n < g.length ? <span style={{ opacity: f % 10 < 5 ? 1 : 0.2, color: "#ff5a52" }}>|</span> : null}
            </>
          )}
        </div>
      </Glass>
    </div>
  );
};

export const Blackmail: React.FC = () => {
  const f = useCurrentFrame();
  const c = blackmailCues();
  const shake = useShake([c.tara, c.blackmail], 12, 10);
  const docOn = f >= c.kagaj - 4;
  const k3: CamKey[] = [
    { f: c.kagaj - 4, cx: 2000, cy: 1470, s: 0.95, rot: -1 },
    { f: c.sakdaina, cx: 2040, cy: 1500, s: 1.05, rot: 0 },
    { f: c.ra + 4, cx: 1700, cy: 1330, s: 0.62, rot: 0 },
    { f: c.herau + 10, cx: 1600, cy: 1330, s: 0.58, rot: 0 },
  ];
  const q1 = usePop(c.sakdaina - 2);
  const q2 = usePop(c.ra - 2);
  const q3 = usePop(c.ra + 8, true);
  const q4 = usePop(c.ra + 16, true);
  const lift = ramp(f, c.herau - 2, c.herau + 12, ease.inOut); // the law phone rises over this
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: K.night }}>
      {/* "तर सरकार," */}
      {f < c.blackmail + 2 ? (
        <AbsoluteFill style={{ background: `radial-gradient(70% 50% at 50% 46%, rgba(125,10,18,.55), ${K.night} 75%)`, transform: `translate(${shake.x}px, ${shake.y}px)` }}>
          <div style={{ position: "absolute", top: 640, left: 0, right: 0, textAlign: "center" }}>
            <Hit text="तर" at={c.tara} size={220} color="#ff5a52" ring />
          </div>
          <div style={{ position: "absolute", top: 930, left: 0, right: 0, textAlign: "center" }}>
            <Hit text="सरकार," at={c.sarkar} size={150} />
          </div>
        </AbsoluteFill>
      ) : null}

      {/* the message on her phone */}
      <ShotAt a={c.blackmail - 2} b={c.hotel + 2} src={FOOT.phoneWoman} grade="night" zoom={[1.04, 1.12]} pos="50% 40%" />
      {f >= c.blackmail - 2 && f < c.hotel + 2 ? (
        <>
          <Shade top={0.5} bottom={0.6} />
          <Message at={c.blackmail + 1} />
          <div style={{ position: "absolute", top: 980, left: 0, right: 0, textAlign: "center", transform: `translate(${shake.x}px, ${shake.y}px)` }}>
            <Hit text="blackmail" at={c.blackmail} size={150} color="#ff3b30" font={F.en} />
          </div>
          <div style={{ position: "absolute", left: 44, top: 250 }}>
            <Label at={c.blackmail} tone="red">
              काल्पनिक उदाहरण
            </Label>
          </div>
        </>
      ) : null}

      {/* hotel corridor, then the front desk where the ID is checked anyway */}
      <ShotAt a={c.hotel} b={c.manchhe + 2} src={FOOT.corridor} grade="crimson" zoom={[1.0, 1.22]} fadeIn={3} />
      <ShotAt a={c.manchhe} b={c.kagaj} src={FOOT.reception} grade="night" zoom={[1.1, 1.18]} from={1.5} pos="60% 50%" />
      {f >= c.hotel && f < c.kagaj ? (
        <>
          <Shade top={0.5} bottom={0.65} />
          <div style={{ position: "absolute", top: 1080, left: 50, right: 50 }}>
            <SpokenLine
              words={[
                ["होटलसम्म", c.hotel],
                ["ल्याउने", c.lyaune],
                ["मान्छेले", c.manchhe],
              ]}
              size={96}
              hi={{ होटलसम्म: "#ff5a52" }}
            />
          </div>
          {f >= c.manchhe ? (
            <div style={{ position: "absolute", right: 60, top: 640, opacity: ramp(f, c.manchhe + 2, c.manchhe + 10) }}>
              <Label at={c.manchhe + 2} tone="dark" size={34}>
                ID ✓ जाँच भयो
              </Label>
            </div>
          ) : null}
          <div style={{ position: "absolute", left: 44, top: 250 }}>
            <Label at={c.hotel}>प्रतीकात्मक दृश्य · काल्पनिक उदाहरण</Label>
          </div>
        </>
      ) : null}

      {/* the same अनुसूची: a signature that hesitates */}
      {docOn ? (
        <AbsoluteFill style={{ opacity: ramp(f, c.kagaj - 4, c.kagaj + 2) }}>
          <Desk warm={0.7} />
          <PageCam page={3} keys={k3} marks={[{ key: "freeForm", at: c.ra, dur: 12, color: "rgba(255,80,70,.5)" }]}>
            <Signature x0={SIGN_LINES[0].x0} base={SIGN_LINES[0].base} width={SIGN_LINES[0].x1 - SIGN_LINES[0].x0} at={-100} dur={2} seed={1} />
            <Signature x0={SIGN_LINES[1].x0} base={SIGN_LINES[1].base} width={SIGN_LINES[1].x1 - SIGN_LINES[1].x0} at={c.kagaj + 6} dur={26} shake={1} ink="#22306e" seed={2} />
          </PageCam>
          <AbsoluteFill style={{ background: `radial-gradient(100% 70% at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,.55) 100%)` }} />
          <div style={{ position: "absolute", left: 44, top: 250 }}>
            <Label at={c.kagaj}>मूल सूचनाको अनुसूची · हस्ताक्षर काल्पनिक</Label>
          </div>
          {/* the question, then the legal answer */}
          <div style={{ position: "absolute", left: 50, right: 50, top: 380, display: "flex", flexDirection: "column", alignItems: "center", gap: 22, transform: `translateY(${-lift * 260}px)`, opacity: 1 - lift }}>
            <Glass style={{ padding: "22px 40px 26px", transform: `scale(${0.7 + 0.3 * q1})`, opacity: Math.min(1, q1 * 1.6) }}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 64, color: "#fff", whiteSpace: "nowrap" }}>
                <span style={{ fontFamily: F.en }}>Signature</span> छ <span style={{ color: "#7df0b0" }}>✓</span>
              </div>
            </Glass>
            <Glass style={{ padding: "22px 40px 26px", transform: `scale(${0.7 + 0.3 * q2})`, opacity: Math.min(1, q2 * 1.6), border: "2px solid rgba(255,90,82,.7)" }}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 64, color: "#fff", whiteSpace: "nowrap" }}>
                तर <span style={{ color: "#ff6b62" }}>स्वतन्त्र सहमति</span> छ?
              </div>
            </Glass>
          </div>
          <div style={{ position: "absolute", left: 50, right: 50, top: 1010, display: "flex", flexDirection: "column", alignItems: "center", gap: 20, transform: `translateY(${-lift * 200}px)`, opacity: 1 - lift }}>
            <div
              style={{
                padding: "18px 36px 22px",
                borderRadius: 26,
                background: K.ivory,
                boxShadow: "0 30px 70px -24px rgba(0,0,0,.7)",
                transform: `scale(${0.7 + 0.3 * q3})`,
                opacity: Math.min(1, q3 * 1.6),
                fontFamily: F.dev,
                fontWeight: 800,
                fontSize: 52,
                color: K.ink,
                whiteSpace: "nowrap",
              }}
            >
              कोठामा बस्ने सहमति <span style={{ color: K.crimson, fontFamily: F.en }}>≠</span> यौन सहमति
            </div>
            <div style={{ opacity: Math.min(1, q4 * 1.6), transform: `translateY(${(1 - q4) * 20}px)`, maxWidth: 940 }}>
              <Glass style={{ padding: "16px 28px 20px", border: "1.5px solid rgba(255,226,160,.45)" }}>
                <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 38, color: "#fff", lineHeight: 1.35 }}>डर, त्रास वा करकापमा लिएको मञ्जुरी, मञ्जुरी मानिँदैन।</div>
                <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 28, color: K.goldHi }}>मुलुकी अपराध संहिता, २०७४ · दफा २१९ स्पष्टीकरण (क)</div>
              </Glass>
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
      <Flash at={c.tara} color="#ff2a22" max={0.35} dur={6} />
      <Flash at={c.kagaj - 4} color="#fff" max={0.2} dur={5} />
    </AbsoluteFill>
  );
};
