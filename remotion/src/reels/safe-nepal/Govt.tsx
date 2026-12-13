import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { FOOT } from "./assets";
import { Glass, Hit, K, Label, PaperBg, dev, usePop } from "./kit";
import { ShotAt } from "./media";
import { at } from "./timing";

// S11 ("अब सरकार, …" – "निगरानी।"): five proposals for Nepal, every one labelled as proposed.
export const govtCues = () => ({
  ab: at("अब सरकार"),
  edu: at("education"),
  puryau: at("पुर्‍याऊ।"),
  rape: at("बलात्कार र हत्याका"),
  ft: at("fast-track"),
  banau: at("बनाऊ।"),
  pramanit: at("प्रमाणित"),
  surakshit: at("सुरक्षित database"),
  db: at("database"),
  school: at("school र hostel"),
  bg: at("background"),
  anivarya: at("अनिवार्य"),
  jel: at("जेलमा"),
  psych: at("psychological"),
  sajay: at("सजायपछि"),
  uchcha: at("उच्च"),
  adalat: at("अदालतको आदेशमा"),
  nigrani: at("निगरानी।"),
  end: at("अनि जतिसुकै"),
});

const Panel: React.FC<{ n: number; from: number; to: number; title: React.ReactNode; children: React.ReactNode }> = ({ n, from, to, title, children }) => {
  const f = useCurrentFrame();
  if (f < from - 2 || f > to + 10) return null;
  const inP = ramp(f, from - 2, from + 10, ease.out);
  const outP = ramp(f, to, to + 10, ease.inOut);
  return (
    <AbsoluteFill style={{ transform: `translateY(${(1 - inP) * 220 - outP * 260}px)`, opacity: Math.min(inP, 1 - outP) }}>
      <div style={{ position: "absolute", left: 50, right: 50, top: 360, display: "flex", alignItems: "center", gap: 22 }}>
        <div style={{ flex: "0 0 auto", width: 96, height: 96, borderRadius: 26, background: K.ink, color: K.goldHi, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 56 }}>{dev(n)}</div>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 54, lineHeight: 1.18, color: K.ink }}>{title}</div>
      </div>
      {children}
    </AbsoluteFill>
  );
};

const Frame: React.FC<{ children: React.ReactNode; top?: number; height?: number }> = ({ children, top = 540, height = 640 }) => (
  <div style={{ position: "absolute", left: 50, right: 50, top, height, borderRadius: 34, overflow: "hidden", boxShadow: "0 30px 70px -30px rgba(14,26,51,.6)", border: "4px solid #fff" }}>{children}</div>
);

const Lane: React.FC<{ label: string; at: number; to: number; done: number; color: string; result: string }> = ({ label, at: a, to, done, color, result }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [a, a + 40], [0, to], { ...clamp, easing: ease.out });
  return (
    <div style={{ marginBottom: 34 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.dev, fontWeight: 700, fontSize: 34, color: K.ink }}>
        <span>{label}</span>
        <span style={{ color, opacity: f >= done ? 1 : 0.35 }}>{f >= done ? result : "…"}</span>
      </div>
      <div style={{ position: "relative", height: 44, borderRadius: 22, background: "rgba(14,26,51,.08)", marginTop: 10 }}>
        <div style={{ width: `${p * 100}%`, height: "100%", borderRadius: 22, background: color }} />
      </div>
    </div>
  );
};

export const Govt: React.FC = () => {
  const f = useCurrentFrame();
  const c = govtCues();
  const head = ramp(f, c.ab, c.ab + 10);
  const big = interpolate(f, [c.edu - 10, c.edu], [1, 0], clamp);
  const lock = ramp(f, c.surakshit, c.surakshit + 8, ease.snap);
  const scan = ramp(f, c.bg - 10, c.bg + 10, ease.inOut);
  const stamp = usePop(c.anivarya);
  const steps = ["उजुरी", "अनुसन्धान", "सुनुवाइ", "फैसला"];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <PaperBg drift={f * 0.25} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", justifyContent: "center", opacity: head }}>
        <Label at={c.ab} tone="gold" size={34}>
          नेपालका लागि प्रस्तावित उपाय
        </Label>
      </div>
      {big > 0 ? (
        <div style={{ position: "absolute", top: 640, left: 0, right: 0, textAlign: "center", opacity: big }}>
          <Hit text="अब सरकार," at={c.ab} size={170} color={K.ink} />
        </div>
      ) : null}

      {/* 1. consent education in every school */}
      <Panel n={1} from={c.edu - 6} to={c.rape - 6} title={<>Consent education: हरेक school सम्म</>}>
        <Frame>{FOOT.schoolNepal ? <ShotAt a={c.edu - 8} b={c.rape + 6} src={FOOT.schoolNepal} grade="day" zoom={[1.05, 1.15]} from={1} /> : null}</Frame>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1210, display: "flex", justifyContent: "center", gap: 14 }}>
          {["REJECTION", "CONSENT", "RESPECT"].map((w, i) => (
            <span key={w} style={{ padding: "10px 24px 12px", borderRadius: 999, background: K.ink, color: K.goldHi, fontFamily: F.en, fontWeight: 800, fontSize: 30, opacity: ramp(f, c.edu + 8 + i * 5, c.edu + 16 + i * 5) }}>
              {w}
            </span>
          ))}
        </div>
        <div style={{ position: "absolute", left: 60, top: 1080 }}>
          <Label at={c.edu}>नेपालको एक विद्यालय · प्रतीकात्मक</Label>
        </div>
      </Panel>

      {/* 2. fast-track courts */}
      <Panel n={2} from={c.rape - 4} to={c.pramanit - 6} title={<>बलात्कार र हत्याका मुद्दा: fast-track court</>}>
        <div style={{ position: "absolute", left: 50, right: 50, top: 560 }}>
          <Glass light style={{ padding: "34px 36px 10px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 30, fontFamily: F.dev, fontWeight: 700, fontSize: 30, color: K.sub }}>
              {steps.map((s, i) => (
                <span key={s} style={{ opacity: ramp(f, c.rape + i * 5, c.rape + 8 + i * 5) }}>
                  {s}
                  {i < steps.length - 1 ? <span style={{ margin: "0 8px", color: K.gold }}>→</span> : null}
                </span>
              ))}
            </div>
            <Lane label="सामान्य प्रक्रिया" at={c.rape} to={0.32} done={9999} color="#9aa3b5" result="" />
            <Lane label="Fast-track court" at={c.ft} to={1} done={c.banau} color={K.green} result="फैसला ✓" />
          </Glass>
        </div>
      </Panel>

      {/* 3. a secure register + background checks */}
      <Panel n={3} from={c.pramanit - 4} to={c.jel - 6} title={<>प्रमाणित यौन अपराधीको सुरक्षित database</>}>
        <div style={{ position: "absolute", left: 50, right: 50, top: 560 }}>
          <Glass light style={{ padding: "28px 32px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 18 }}>
              <svg width={58} height={58} viewBox="0 0 58 58">
                <rect x={9} y={26} width={40} height={28} rx={6} fill={lock > 0.5 ? K.green : K.ink} />
                <path d={`M17 26 V18 a12 12 0 0 1 24 0 V${26 - (1 - lock) * 8}`} fill="none" stroke={lock > 0.5 ? K.green : K.ink} strokeWidth={6} />
              </svg>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 36, color: K.ink }}>अभिलेख: अदालतबाट प्रमाणित मात्र</div>
            </div>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ display: "flex", gap: 14, alignItems: "center", padding: "12px 0", borderTop: "1.5px solid rgba(14,26,51,.08)", opacity: ramp(f, c.pramanit + 4 + i * 4, c.pramanit + 12 + i * 4) }}>
                <div style={{ width: 52, height: 52, borderRadius: 26, background: "#d9d3c4", filter: "blur(3px)" }} />
                <div style={{ flex: 1 }}>
                  <div style={{ width: `${60 - i * 8}%`, height: 18, borderRadius: 9, background: "#cfc7b4", filter: "blur(2px)" }} />
                  <div style={{ width: `${40 + i * 6}%`, height: 14, borderRadius: 7, background: "#e1dacb", marginTop: 8, filter: "blur(2px)" }} />
                </div>
              </div>
            ))}
            <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 24, color: K.sub, marginTop: 8 }}>काल्पनिक नमुना · विवरण लुकाइएको</div>
          </Glass>
        </div>
        {f >= c.school - 4 ? (
          <div style={{ position: "absolute", left: 80, right: 80, top: 1060, opacity: ramp(f, c.school - 4, c.school + 6) }}>
            <Glass style={{ padding: "24px 30px", background: K.ink, position: "relative", overflow: "hidden" }}>
              <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 30, color: K.goldHi }}>School / hostel नियुक्ति</div>
              <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 46, color: "#fff", marginTop: 4 }}>Background check</div>
              <div style={{ position: "absolute", left: 0, right: 0, top: `${scan * 100}%`, height: 4, background: "#7df0b0", boxShadow: "0 0 24px #7df0b0", opacity: scan > 0 && scan < 1 ? 1 : 0 }} />
              {f >= c.bg + 10 ? <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 36, color: "#7df0b0", marginTop: 8 }}>✓ जाँच भयो</div> : null}
            </Glass>
            {f >= c.anivarya ? (
              <div style={{ position: "absolute", right: -10, top: -40, padding: "10px 26px 14px", border: `6px solid ${K.crimson}`, borderRadius: 18, color: K.crimson, fontFamily: F.dev, fontWeight: 800, fontSize: 58, background: "rgba(255,253,248,.9)", transform: `scale(${1.8 - 0.8 * stamp}) rotate(-8deg)`, opacity: Math.min(1, stamp * 2) }}>अनिवार्य</div>
            ) : null}
          </div>
        ) : null}
      </Panel>

      {/* 4. treatment in prison */}
      <Panel n={4} from={c.jel - 4} to={c.sajay - 6} title={<>जेलमा psychological treatment</>}>
        <Frame>{FOOT.counselling ? <ShotAt a={c.jel - 6} b={c.sajay + 6} src={FOOT.counselling} grade="warm" zoom={[1.08, 1.16]} /> : null}</Frame>
        <div style={{ position: "absolute", left: 60, top: 1080 }}>
          <Label at={c.jel}>परामर्श सत्र · प्रतीकात्मक</Label>
        </div>
      </Panel>

      {/* 5. supervision after release */}
      <Panel n={5} from={c.sajay - 4} to={c.end - 2} title={<>सजायपछि पनि उच्च जोखिमका अपराधीलाई निगरानी</>}>
        <div style={{ position: "absolute", left: 50, right: 50, top: 600 }}>
          <Glass light style={{ padding: "40px 34px 34px" }}>
            <div style={{ position: "relative", height: 120 }}>
              <div style={{ position: "absolute", left: 0, top: 40, height: 40, width: `${ramp(f, c.sajay, c.sajay + 14) * 46}%`, borderRadius: 20, background: K.ink }} />
              <div style={{ position: "absolute", left: "47%", top: 20, width: 8, height: 80, borderRadius: 4, background: K.gold, opacity: ramp(f, c.sajay + 12, c.sajay + 16) }} />
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: 40,
                  height: 40,
                  width: `${ramp(f, c.adalat - 4, c.nigrani + 4) * 50}%`,
                  borderRadius: 20,
                  background: `repeating-linear-gradient(90deg, ${K.green} 0 26px, rgba(31,157,97,.35) 26px 40px)`,
                }}
              />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.dev, fontWeight: 800, fontSize: 32, color: K.ink }}>
              <span>सजाय (जेल)</span>
              <span style={{ color: K.gold, opacity: ramp(f, c.sajay + 12, c.sajay + 18) }}>रिहाइ</span>
              <span style={{ color: K.green, opacity: ramp(f, c.adalat, c.adalat + 8) }}>अदालतको आदेशमा निगरानी</span>
            </div>
          </Glass>
          {f >= c.uchcha ? (
            <div style={{ marginTop: 26, display: "flex", justifyContent: "center" }}>
              <Label at={c.uchcha} tone="red" size={36}>
                उच्च जोखिमका अपराधीमा मात्र
              </Label>
            </div>
          ) : null}
        </div>
      </Panel>
    </AbsoluteFill>
  );
};
