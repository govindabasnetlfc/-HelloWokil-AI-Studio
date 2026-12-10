import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { C, F, clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { Shot } from "./Footage";
import nepal from "./nepal-outline.json";
import dotsData from "./nepal-dots.json";
import { at } from "./timing";
import { PhotoCard } from "./Photo";

// "चार महिनामा महिलामाथि digital हिंसाका करिब २,८०० उजुरी परे। सरकार, उजुरी त गन्यौँ।
//  कतिले समयमै सुरक्षा पाए, त्यो पनि सुनौँ न।"
// Night city (real footage, dark) behind; the first four months of the fiscal year flip by; a flood
// of threatening messages (illustrative) piles up, then every complaint becomes one dot, and the
// 2,800 dots fill the official map of Nepal. At "कतिले" the number gives way to the question and the
// dots go grey: we do not know how many were protected in time. Not every complaint was blackmail,
// and the dots do not show where a complaint was filed.
const DEV = "०१२३४५६७८९";
const dev = (n: number) => {
  const s = Math.round(n).toString();
  const withComma = s.length > 3 ? `${s.slice(0, -3)},${s.slice(-3)}` : s;
  return withComma.replace(/\d/g, (d) => DEV[+d]);
};
const MONTHS = ["साउन", "भदौ", "असोज", "कात्तिक"];
const MSGS = [
  "तेरो भिडियो सबैलाई पठाइदिन्छु",
  "पैसा पठा, नत्र फोटो viral हुन्छ",
  "तेरो घर कहाँ हो, थाहा छ मलाई",
  "Reply गर्, नत्र…",
  "Block गरिस् भने नयाँ account बनाउँछु",
  "तेरो परिवारलाई पठाउँछु",
  "अहिले नै भेट्न आइज",
  "फोटो edit गरेर राख्छु",
  "म तँलाई हेरिरहेको छु",
  "पुलिसमा गइस् भने…",
];
const DOTS = (dotsData as unknown as { dots: [number, number][] }).dots;

const MAP_W = 980;
const MAP_K = MAP_W / nepal.w;
const MAP_X = (1080 - MAP_W) / 2;
const MAP_Y = 690;

export const Stats: React.FC<{ from: number; end: number }> = ({ from, end }) => {
  const f = useCurrentFrame();
  const months = at("चार महिनामा");
  const women = at("महिलामाथि");
  const digital = at("digital");
  const karib = at("करिब");
  const num = at("२,८००");
  const sarkar = at("सरकार");
  const ganyau = at("गन्यौँ।");
  const kati = at("कतिले");
  const suraksha = at("सुरक्षा");
  const sunau = at("सुनौँ न।");

  const count = interpolate(f, [karib, num + 36], [0, 2800], { ...clamp, easing: ease.out });
  const unknown = ramp(f, kati - 4, kati + 18, ease.inOut);
  const numOut = interpolate(f, [kati - 6, kati + 2], [1, 0], clamp);
  const qIn = ramp(f, kati, kati + 10);
  const out = interpolate(f, [end - 6, end], [1, 0], clamp);
  const stamp = ramp(f, ganyau - 2, ganyau + 6, ease.snap);
  const shake = f >= ganyau && f < ganyau + 8 ? Math.sin((f - ganyau) * 3) * 6 * (1 - (f - ganyau) / 8) : 0;
  const push = interpolate(f, [from, end], [1, 1.06], clamp);
  // the flood of messages
  const flood0 = women - 4;
  const floodEnd = karib + 10;
  const collapse = ramp(f, karib - 2, karib + 12, ease.in);
  // scanning line at "कतिले समयमै सुरक्षा पाए"
  const scan = interpolate(f, [kati + 6, suraksha + 26], [0, 1], { ...clamp, easing: ease.inOut });
  const qMark = ramp(f, suraksha + 20, suraksha + 32, ease.snap);
  const listen = ramp(f, sunau - 4, sunau + 6);
  // "सरकार, …": the header gives way to the Home Minister (Nepal Police is under the Home Ministry)
  const headOut = 1 - ramp(f, sarkar - 8, sarkar);
  const minIn = ramp(f, sarkar - 4, sarkar + 10, ease.out);

  return (
    <AbsoluteFill style={{ opacity: ramp(f, from - 2, from + 8) * out, background: C.ink950 }}>
      {/* real night footage, dark and soft */}
      <Sequence from={from} layout="none">
        <AbsoluteFill style={{ filter: "blur(2px)", opacity: 0.75 }}>
          <Shot name="kathmandu-jamal-road-rain-overhead-vertical" dur={end - from} zoom={[1.1, 1.22]} grade="contrast(1.12) saturate(.7) brightness(.5)" />
        </AbsoluteFill>
      </Sequence>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,11,24,.92) 0%, rgba(6,11,24,.55) 30%, rgba(6,11,24,.5) 62%, rgba(6,11,24,.94) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(60% 34% at 50% 50%, rgba(232,185,84,.10), rgba(0,0,0,0) 70%)" }} />
      <div style={{ position: "absolute", right: 40, top: 1500, fontFamily: F.dev, fontWeight: 600, fontSize: 20, color: "rgba(201,211,230,.55)", opacity: ramp(f, from + 4, from + 14) }}>
        पृष्ठभूमि: काठमाडौं · फाइल फुटेज (Pexels)
      </div>

      <AbsoluteFill style={{ transform: `translateX(${shake}px) scale(${push})`, transformOrigin: "540px 960px" }}>
        {/* ४ महिना: the first four months of the fiscal year flip by */}
        <div style={{ position: "absolute", left: 70, right: 70, top: 196, display: "flex", alignItems: "center", gap: 22, fontFamily: F.dev, opacity: ramp(f, months - 4, months + 6) * headOut }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
            <span style={{ fontWeight: 800, fontSize: 120, color: C.goldHi, lineHeight: 1 }}>४</span>
            <span style={{ fontWeight: 800, fontSize: 60, color: "#fff" }}>महिना</span>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {MONTHS.map((m, i) => {
              const p = ramp(f, months + i * 5, months + i * 5 + 8, ease.snap);
              return (
                <div
                  key={m}
                  style={{
                    padding: "6px 16px 10px",
                    borderRadius: 14,
                    background: p > 0.5 ? "rgba(232,185,84,.2)" : "rgba(255,255,255,.06)",
                    border: `2px solid ${p > 0.5 ? C.goldHi : "rgba(255,255,255,.16)"}`,
                    fontWeight: 800,
                    fontSize: 32,
                    color: "#fff",
                    transform: `perspective(400px) rotateX(${(1 - p) * 80}deg)`,
                    opacity: 0.3 + 0.7 * p,
                  }}
                >
                  {m}
                </div>
              );
            })}
          </div>
        </div>
        <div style={{ position: "absolute", left: 76, top: 330, fontFamily: F.dev, fontWeight: 600, fontSize: 26, color: C.text, opacity: ramp(f, months + 18, months + 28) * headOut }}>
          चालु आर्थिक वर्ष २०८३/८४ का पहिला चार महिना
        </div>
        {/* सरकार → गृहमन्त्री सुधन गुरुङ (Onlinekhabar photo, 23 Mangsir 2083, Singha Durbar) */}
        <div style={{ position: "absolute", left: 60, top: 150, display: "flex", alignItems: "center", gap: 30, fontFamily: F.dev }}>
          <PhotoCard src="reels/women-safety/photos/home-minister.jpg" at={sarkar - 4} width={430} height={240} pos="35% 40%" zoom={[1.0, 1.1]} pan={[0, -8]} credit="फोटो: अनलाइनखबर" tilt={-1.5} />
          <div style={{ opacity: minIn, transform: `translateX(${(1 - minIn) * 30}px)` }}>
            <div style={{ fontWeight: 800, fontSize: 76, color: C.goldHi, lineHeight: 1 }}>सरकार,</div>
            <div style={{ marginTop: 14, fontWeight: 700, fontSize: 30, color: C.text, opacity: ramp(f, sarkar + 6, sarkar + 14) }}>गृहमन्त्री</div>
            <div style={{ fontWeight: 800, fontSize: 46, color: "#fff", lineHeight: 1.15, opacity: ramp(f, sarkar + 6, sarkar + 14) }}>सुधन गुरुङ</div>
            <div style={{ marginTop: 6, fontWeight: 600, fontSize: 22, color: C.textDim, opacity: ramp(f, sarkar + 12, sarkar + 20) }}>नेपाल प्रहरी गृह मन्त्रालयअन्तर्गत</div>
          </div>
        </div>
        {/* label */}
        <div style={{ position: "absolute", left: 70, right: 70, top: 380, fontFamily: F.dev, fontWeight: 800, fontSize: 50, color: "#fff", opacity: ramp(f, women - 2, women + 8) * headOut, transform: `translateY(${(1 - ramp(f, women - 2, women + 10)) * 16}px)` }}>
          महिलासँग सम्बन्धित <span style={{ color: C.goldHi, opacity: ramp(f, digital - 2, digital + 6) }}>डिजिटल हिंसा</span>
        </div>

        {/* number → question, same place */}
        <div style={{ position: "absolute", left: 70, right: 70, top: 480, height: 170, fontFamily: F.dev }}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "baseline", gap: 20, opacity: ramp(f, karib - 2, karib + 8) * numOut }}>
            <span style={{ fontWeight: 700, fontSize: 50, color: C.text }}>करिब</span>
            <span style={{ fontWeight: 800, fontSize: 156, color: "#fff", lineHeight: 1, fontVariantNumeric: "tabular-nums", textShadow: "0 0 40px rgba(232,185,84,.25)" }}>{dev(count)}</span>
            <span style={{ fontWeight: 800, fontSize: 64, color: C.goldHi }}>उजुरी</span>
          </div>
          {/* "सरकार, उजुरी त गन्यौँ" */}
          <div
            style={{
              position: "absolute",
              right: -6,
              top: -30,
              padding: "6px 20px 10px",
              border: `5px solid ${C.goldHi}`,
              borderRadius: 14,
              color: C.goldHi,
              background: "rgba(6,11,24,.6)",
              fontWeight: 800,
              fontSize: 44,
              transform: `rotate(-8deg) scale(${1.6 - 0.6 * stamp})`,
              opacity: ramp(f, ganyau - 2, ganyau + 3) * numOut,
            }}
          >
            गनियो ✓
          </div>
          <div style={{ position: "absolute", left: 0, top: 168, fontWeight: 700, fontSize: 28, color: C.textDim, opacity: ramp(f, sarkar - 2, sarkar + 8) * numOut }}>
            सरकारी तथ्यांक · उजुरी गनिएको छ
          </div>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", opacity: qIn, transform: `translateY(${(1 - qIn) * 20}px)` }}>
            <span style={{ fontWeight: 800, fontSize: 84, lineHeight: 1.12, color: "#fff" }}>
              कतिले <span style={{ color: C.goldHi }}>समयमै सुरक्षा</span> पाए?
            </span>
          </div>
        </div>

        {/* the official map of Nepal, filled by 2,800 dots */}
        <svg width={1080} height={MAP_W * (nepal.h / nepal.w) + 40} style={{ position: "absolute", left: 0, top: MAP_Y - 20, overflow: "visible" }}>
          <g transform={`translate(${MAP_X} 20) scale(${MAP_K})`}>
            <path d={nepal.path} fill="rgba(255,255,255,.035)" stroke="rgba(255,226,160,.45)" strokeWidth={2.4 / MAP_K} opacity={ramp(f, from + 2, from + 20)} />
            <path d={nepal.claim} fill="rgba(255,255,255,.035)" stroke="rgba(255,226,160,.45)" strokeWidth={2.4 / MAP_K} opacity={ramp(f, from + 2, from + 20)} />
            {DOTS.map(([x, y], i) => {
              // complaints land all over, with a slow sweep west → east
              const order = rand(i * 3 + 1) * 0.72 + (x / nepal.w) * 0.28;
              const tt = (count - order * 2620) / 180;
              if (tt <= 0) return null;
              const t = Math.min(1, tt);
              const flash = Math.max(0, 1 - tt * 1.6);
              const fill =
                unknown > 0
                  ? `rgba(${Math.round(232 - 110 * unknown)},${Math.round(185 - 50 * unknown)},${Math.round(84 + 90 * unknown)},${0.95 - 0.5 * unknown})`
                  : flash > 0
                    ? "#fff6dc"
                    : C.gold;
              // the scan line passes over the grey dots, looking for the ones protected in time
              const lit = unknown > 0 && scan > 0 && scan < 1 && Math.abs(x / nepal.w - scan) < 0.012 ? 1 : 0;
              return <circle key={i} cx={x} cy={y} r={(3.4 + flash * 2.4 + lit * 0.8) * t} fill={lit ? "#bcd2ff" : fill} />;
            })}
            {scan > 0 && scan < 1 && <rect x={scan * nepal.w - 3} y={-10} width={6} height={nepal.h + 20} fill="#bcd2ff" opacity={0.35} />}
          </g>
          {/* the question mark over the map */}
          {qMark > 0 && (
            <g transform={`translate(${540} ${20 + (nepal.h * MAP_K) / 2}) scale(${0.6 + 0.4 * qMark})`} opacity={qMark}>
              {[0, 1].map((i) => {
                const q = (((f - suraksha) / 30 + i / 2) % 1 + 1) % 1;
                return <circle key={i} r={90 + q * 90} fill="none" stroke={C.goldHi} strokeWidth={3} opacity={(1 - q) * (0.25 + 0.5 * listen)} />;
              })}
              <circle r={90} fill="rgba(6,11,24,.86)" stroke={C.goldHi} strokeWidth={4} />
              <text y={46} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={140} fill={C.goldHi}>
                ?
              </text>
            </g>
          )}
        </svg>

        {/* the flood: threatening messages pile up (illustrative), then each becomes a dot */}
        {f >= flood0 &&
          f < floodEnd + 4 &&
          MSGS.map((m, i) => {
            const a = flood0 + i * 5;
            const p = ramp(f, a, a + 7, ease.snap);
            if (p <= 0) return null;
            const x = 50 + rand(i * 7 + 2) * 440;
            const y = MAP_Y + rand(i * 5 + 9) * 440;
            const rot = (rand(i * 11) - 0.5) * 8;
            const c = collapse;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: x,
                  top: y,
                  width: 540,
                  padding: "14px 18px",
                  borderRadius: 22,
                  background: "rgba(18,24,42,.92)",
                  border: "1.5px solid rgba(255,255,255,.18)",
                  boxShadow: "0 18px 40px -16px rgba(0,0,0,.8)",
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  fontFamily: F.dev,
                  transform: `rotate(${rot * (1 - c)}deg) scale(${(0.7 + 0.3 * p) * (1 - c)})`,
                  opacity: p * (1 - c),
                }}
              >
                <div style={{ width: 52, height: 52, borderRadius: 26, background: "#3a1d24", border: `2px solid ${C.redSoft}`, display: "flex", alignItems: "center", justifyContent: "center", color: C.redSoft, fontWeight: 800, fontSize: 30, flex: "none" }}>!</div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 20, color: C.textDim }}>अज्ञात · अहिले</div>
                  <div style={{ fontWeight: 800, fontSize: 30, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{m}</div>
                </div>
              </div>
            );
          })}
        {f >= flood0 && f < karib + 12 && (
          <div style={{ position: "absolute", right: 70, top: MAP_Y - 40, opacity: ramp(f, flood0, flood0 + 8) * (1 - collapse), fontFamily: F.dev, fontWeight: 700, fontSize: 22, color: C.textDim, padding: "4px 12px 6px", borderRadius: 10, background: "rgba(6,11,24,.7)", border: "1px solid rgba(255,255,255,.16)" }}>
            उदाहरणका सन्देश · वास्तविक होइनन्
          </div>
        )}

        {/* below the map: the count we have vs the count we don't */}
        <div style={{ position: "absolute", left: 70, right: 70, top: MAP_Y + nepal.h * MAP_K + 40, fontFamily: F.dev }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: ramp(f, num + 10, num + 22) }}>
            <span style={{ width: 22, height: 22, borderRadius: 11, background: C.gold, display: "inline-block", flex: "none" }} />
            <span style={{ fontWeight: 700, fontSize: 30, color: "#fff", whiteSpace: "nowrap" }}>एउटा थोप्ला = एउटा उजुरी</span>
            <span style={{ fontWeight: 600, fontSize: 21, color: C.textDim }}>(थोप्लाको ठाउँ उजुरीको स्थान होइन)</span>
          </div>
          <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 18, opacity: ramp(f, kati + 10, kati + 22) }}>
            <span style={{ fontWeight: 800, fontSize: 34, color: "#fff", whiteSpace: "nowrap" }}>समयमै सुरक्षा पाएका</span>
            <div style={{ flex: 1, height: 22, borderRadius: 11, background: "rgba(255,255,255,.08)", border: "1.5px dashed rgba(255,226,160,.55)" }} />
            <span style={{ fontWeight: 800, fontSize: 40, color: C.goldHi, whiteSpace: "nowrap" }}>? / २,८००</span>
          </div>
        </div>
      </AbsoluteFill>

      <div style={{ position: "absolute", left: 70, right: 70, top: 1460, fontFamily: F.dev, fontWeight: 500, fontSize: 22, color: C.textDim, opacity: ramp(f, num + 16, num + 28) }}>
        स्रोत: ABC News Nepal (डिसेम्बर २०२६), आधिकारिक तथ्यांक उद्धृत · सबै उजुरी blackmail का होइनन्
      </div>
    </AbsoluteFill>
  );
};
