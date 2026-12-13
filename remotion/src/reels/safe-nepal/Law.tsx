import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { PhoneBody, Reader, Shots, SourceTag, Tap, keyed } from "./AppPhone";
import { Glass, K, NightBg, usePop } from "./kit";
import { at } from "./timing";

// S04 + the first half of S05 ("अब कानुन हेरौँ" – "रोकेको छ"): the real HelloWokil app. Search
// "अपराध २१९" → दफा २१९ (स्पष्टीकरण (क), then the age table), "अपराध ४१" → दफा ४१(च), a sentencing
// comparison, then "संविधान १६" → धारा १६(२). Screens are the recorded captures; marks sit on the
// measured line boxes of the real words.
export const lawCues = () => {
  const rise = at("हेरौँ") - 2;
  return {
    rise,
    // दफा २१९
    a219: rise + 41,
    sat: at("सात"),
    janma: at("जन्मकैदसम्म"),
    // दफा ४१
    swap41: at("बलात्कार गरेर") - 2,
    hatya: at("हत्या गरे"),
    jiwan: at("जीवनभर"),
    jel: at("जेल।"),
    // comparison
    cmp: at("जेल।") + 4,
    ani: at("अनि फाँसी"),
    fansi: at("फाँसी किन"),
    kina: at("किन नमिल्ने"),
    // धारा १६
    swap16: at("संविधानको") - 8,
    dhara: at("धारा"),
    mrityu: at("मृत्युदण्डको"),
    banaunai: at("बनाउनै"),
    rokeko: at("रोकेको"),
    end: at("र नेपालले"),
  };
};

const K_PHONE = 1.5;
const PHONE_TOP = 214;

const seq = (start: number, files: string[], step: number): [number, string][] => files.map((fl, i) => [Math.round(start + i * step), fl]);
const nums = (a: number, b: number, suffix: string) => Array.from({ length: b - a + 1 }, (_, i) => `${String(a + i).padStart(3, "0")}-${suffix}.png`);

// fact chip under the phone
const Fact: React.FC<{ at: number; out?: number; children: React.ReactNode; sub: string; tone?: "gold" | "red" }> = ({ at: a, out = Infinity, children, sub, tone = "gold" }) => {
  const f = useCurrentFrame();
  const p = usePop(a);
  if (f < a || f > out + 8) return null;
  const o = Math.min(1, p * 1.6) * interpolate(f, [out, out + 8], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 1290, display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${(1 - p) * 40}px) scale(${0.9 + 0.1 * p})` }}>
      <Glass style={{ padding: "18px 34px 22px", background: "rgba(8,14,30,.86)", border: `2px solid ${tone === "red" ? "rgba(255,90,82,.75)" : "rgba(255,226,160,.6)"}`, textAlign: "center" }}>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 50, lineHeight: 1.22, color: "#fff", whiteSpace: "nowrap" }}>{children}</div>
        <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 26, color: tone === "red" ? "#ffb3ad" : K.goldHi, marginTop: 4 }}>{sub}</div>
      </Glass>
    </div>
  );
};

// the sentencing comparison card
const Row: React.FC<{ at: number; label: string; value: string; w: number; color: string; endless?: boolean; cross?: boolean }> = ({ at: a, label, value, w, color, endless, cross }) => {
  const f = useCurrentFrame();
  const p = usePop(a, true);
  const bar = ramp(f, a + 2, a + 16, ease.out);
  return (
    <div style={{ opacity: Math.min(1, p * 1.5), transform: `translateX(${(1 - p) * 40}px)`, marginBottom: 22 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: F.dev }}>
        <span style={{ fontWeight: 700, fontSize: 33, color: "rgba(255,255,255,.88)" }}>{label}</span>
        <span style={{ fontWeight: 800, fontSize: 38, color }}>{value}</span>
      </div>
      <div style={{ position: "relative", height: 26, marginTop: 8, borderRadius: 13, background: "rgba(255,255,255,.08)", overflow: "hidden" }}>
        {cross ? (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: `${bar * 100}%`, height: 6, background: K.crimson, borderRadius: 3 }} />
          </div>
        ) : (
          <div
            style={{
              width: `${w * bar * 100}%`,
              height: "100%",
              borderRadius: 13,
              background: endless ? `linear-gradient(90deg, ${color} 70%, rgba(255,255,255,0))` : color,
            }}
          />
        )}
      </div>
    </div>
  );
};

export const Law: React.FC = () => {
  const f = useCurrentFrame();
  const c = lawCues();
  const r = c.rise;
  // phone position: rises, then steps back for the comparison, returns for धारा १६
  const y = keyed(f, [[r, 1300], [r + 14, 0]], ease.out);
  const rot = keyed(f, [[r, -10], [r + 14, 0]], ease.out);
  const back = keyed(f, [[c.cmp - 2, 0], [c.cmp + 10, 1], [c.swap16, 1], [c.swap16 + 12, 0]]);
  const zoom = keyed(f, [
    [c.a219, 1],
    [c.sat + 6, 1.14],
    [c.swap41 - 6, 1.14],
    [c.swap41 + 4, 1],
    [c.hatya, 1],
    [c.hatya + 12, 1.12],
    [c.cmp - 2, 1.12],
    [c.cmp + 8, 1],
    [c.mrityu - 6, 1],
    [c.mrityu + 10, 1.16],
  ]);
  const focusY = f < c.swap41 ? 560 : f < c.swap16 ? 470 : 360;

  // which screen
  const a41 = c.swap41 + 13;
  const a16 = c.swap16 + 15;
  const screen219 =
    f < c.a219 ? (
      <Shots
        cap="dafa-219"
        seq={[[r, "001-laws.png"], [r + 8, "002-focus.png"], ...seq(r + 12, nums(3, 10, "type"), 2), [r + 28, "011-suggest.png"], ...seq(r + 33, nums(12, 19, "enter"), 1)]}
      />
    ) : (
      <Reader
        cap="dafa-219"
        doc={keyed(f, [[c.a219 + 6, 163], [c.sat + 2, 1040]])}
        marks={[
          ["करकाप, अनुचित प्रभाव, डर, त्रास,", c.a219 + 1, "rgba(255,110,100,.45)"],
          ["मञ्जुरीलाई मञ्जुरी मानिने छैन", c.a219 + 5, "rgba(255,110,100,.45)"],
          ["सात वर्षदेखि दश वर्षसम्म", c.sat + 2],
          ["भए जन्म कैद", c.janma],
        ]}
      />
    );
  const screen41 =
    f < a41 ? (
      <Shots cap="dafa-41" seq={[[c.swap41, "010-suggest.png"], ...seq(c.swap41 + 5, nums(11, 18, "enter"), 1)]} />
    ) : (
      <Reader
        cap="dafa-41"
        doc={keyed(f, [[a41 + 2, 163], [c.hatya, 300]])}
        marks={[
          ["जबर्जस्ती करणी गरी", c.hatya + 2],
          ["जीवित रहेसम्म कैद", c.jiwan],
        ]}
        ring={[["जीवित रहेसम्म कैद", c.jel - 2]]}
      />
    );
  const screen16 =
    f < a16 ? (
      <Shots cap="dhara-16" seq={[[c.swap16, "010-suggest.png"], ...seq(c.swap16 + 7, nums(11, 18, "enter"), 1)]} />
    ) : (
      <Reader cap="dhara-16" doc={163} marks={[["मृत्युदण्डको सजाय दिने गरी कानून बनाइने छैन", c.mrityu]]} ring={[["मृत्युदण्डको सजाय दिने गरी कानून बनाइने छैन", c.banaunai]]} />
    );
  // inner swipe between captures
  const swipe = (a: number) => ramp(f, a, a + 6, ease.inOut);
  let content: React.ReactNode;
  if (f < c.swap41) content = screen219;
  else if (f < c.swap41 + 6)
    content = (
      <>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${-swipe(c.swap41) * 390}px)` }}>{screen219}</div>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - swipe(c.swap41)) * 390}px)` }}>{screen41}</div>
      </>
    );
  else if (f < c.swap16) content = screen41;
  else if (f < c.swap16 + 6)
    content = (
      <>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${-swipe(c.swap16) * 390}px)` }}>{screen41}</div>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - swipe(c.swap16)) * 390}px)` }}>{screen16}</div>
      </>
    );
  else content = screen16;

  const tapAt = f < c.swap41 ? r + 31 : f < c.swap16 ? c.swap41 + 4 : c.swap16 + 6;
  const src = f < c.swap41 ? "मुलुकी अपराध संहिता, २०७४ · दफा २१९" : f < c.swap16 ? "मुलुकी अपराध संहिता, २०७४ · दफा ४१" : "नेपालको संविधान · धारा १६";
  const srcAt = f < c.swap41 ? c.a219 : f < c.swap16 ? a41 : a16;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: ramp(f, r, r + 12) }}>
        <NightBg pulse={0.15} y={36} />
        <AbsoluteFill style={{ background: "radial-gradient(50% 32% at 50% 40%, rgba(232,185,84,.12), rgba(0,0,0,0) 70%)" }} />
      </AbsoluteFill>
      {/* phone */}
      <div
        style={{
          position: "absolute",
          left: 540 - (390 * K_PHONE) / 2,
          top: PHONE_TOP,
          transform: `translateY(${y - back * 60}px) rotate(${rot}deg) scale(${1 - back * 0.12})`,
          transformOrigin: "50% 40%",
          opacity: 1 - back * 0.65,
          filter: back > 0.01 ? `blur(${back * 6}px)` : undefined,
        }}
      >
        <div style={{ transform: `scale(${zoom})`, transformOrigin: `${195 * K_PHONE}px ${focusY * K_PHONE}px` }}>
          <PhoneBody k={K_PHONE}>
            {content}
            <Tap x={195} y={355} at={tapAt} />
          </PhoneBody>
        </div>
      </div>
      {/* source line under the phone */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1500, display: "flex", justifyContent: "center", opacity: 1 - back }}>
        <SourceTag at={srcAt} key={src}>
          <span style={{ fontFamily: F.en }}>HelloWokil</span> · {src}
        </SourceTag>
      </div>

      {/* facts on the spoken words */}
      <Fact at={c.sat + 4} out={c.janma - 2} sub="दफा २१९(३)(ङ)">
        १८ वर्षमाथिकी महिला: ७–१० वर्ष कैद
      </Fact>
      <Fact at={c.janma + 2} out={c.swap41 - 2} sub="दफा २१९(३)(क)">
        १० वर्षमुनि, अपाङ्गता वा ७० माथि: जन्म कैद
      </Fact>
      <Fact at={c.jiwan + 2} out={c.cmp} sub="दफा ४१(च) · जबर्जस्ती करणी गरी ज्यान मारेको" tone="red">
        जीवित रहेसम्म कैद
      </Fact>

      {/* the comparison */}
      {f >= c.cmp && f < c.swap16 + 10 ? (
        <AbsoluteFill style={{ opacity: interpolate(f, [c.swap16, c.swap16 + 10], [1, 0], clamp) }}>
          <div style={{ position: "absolute", left: 50, right: 50, top: 330, transform: `translateY(${(1 - popAt(f, c.cmp)) * 60}px)` }}>
            <Glass style={{ padding: "34px 40px 26px", background: "rgba(8,14,30,.84)", border: "1.5px solid rgba(255,226,160,.35)" }}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 46, color: K.goldHi, marginBottom: 24 }}>सजायको तुलना</div>
              <Row at={c.cmp + 2} label="१८ वर्षमाथिकी महिलामाथि बलात्कार" value="७–१० वर्ष" w={0.33} color="#ffd36b" />
              <Row at={c.cmp + 8} label="बालिका (१० वर्षमुनि), अपाङ्गता, ७०+" value="जन्म कैद (२५ वर्ष)" w={0.83} color="#ff9f43" />
              <Row at={c.cmp + 14} label="बलात्कार गरी हत्या" value="जीवित रहेसम्म" w={1} color="#ff5a52" endless />
              <Row at={c.fansi} label="फाँसी (मृत्युदण्ड)" value="✕ छैन" w={0} color="#ff3b30" cross />
              <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 24, lineHeight: 1.4, color: "rgba(201,211,230,.85)", marginTop: 6 }}>
                जन्म कैद = २५ वर्ष (दफा ४२)। सजाय पीडितको उमेर र अवस्थाअनुसार फरक पर्छ। स्रोत: मुलुकी अपराध संहिता, २०७४
              </div>
            </Glass>
          </div>
          {f >= c.kina ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 1240, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 130, color: K.goldHi, transform: `scale(${0.6 + 0.4 * popAt(f, c.kina)})`, textShadow: "0 16px 50px rgba(0,0,0,.6)" }}>
              किन नमिल्ने?
            </div>
          ) : null}
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// spring-like 0..1 without hooks (safe inside conditionals)
const popAt = (f: number, a: number) => {
  if (f < a) return 0;
  const t = (f - a) / 12;
  return t >= 1 ? 1 : 1 - Math.pow(1 - t, 3) * Math.cos(t * 2.2);
};
