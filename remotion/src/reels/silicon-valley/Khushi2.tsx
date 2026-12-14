import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Flash } from "../traffic-jam/Chrome";
import { F, ease, ramp } from "../traffic-jam/theme";
import { AnalogClock } from "../traffic-jam/CityUI";
import { A, CAP } from "./assets";
import { Card, Crop, MediaAt, Tag, V, has, useShake } from "./kit";
import { at, scenes } from "./timing";

// S08–S11 of the "हामी खुसी" run: hospital pharmacy, the online-form paradox, the tap and the
// calendar, the empty chair. Illustrations are labelled; the Bir Hospital headline is the real page.

const DEVN = (n: number | string) => String(n).replace(/[0-9]/g, (d) => "०१२३४५६७८९"[Number(d)]);
const ivoryBg = "radial-gradient(90% 60% at 50% 35%, #fffdf8 0%, #f4ead6 60%, #e6d6b6 100%)";

const Tick: React.FC<{ ok: boolean; p: number; size?: number }> = ({ ok, p, size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 46 46" style={{ transform: `scale(${interpolate(p, [0, 1], [1.6, 1])})`, opacity: Math.min(1, p * 1.5) }}>
    <circle cx={23} cy={23} r={21} fill={ok ? V.green : V.red} />
    {ok ? (
      <path d="M 13 24 L 20 31 L 33 16" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <path d="M 15 15 L 31 31 M 31 15 L 15 31" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
    )}
  </svg>
);

// ---------------------------------------------------------------- S08
// "डाक्टरले लेखेको औषधि अस्पतालकै pharmacy मा पाए हामी खुसी।"
export const pharmacyCues = () => {
  const s = scenes();
  return {
    from: s.pharmacy,
    to: s.form,
    doctor: at("डाक्टरले"),
    lekheko: at("लेखेको"),
    ausadhi: at("औषधि"),
    aspatal: at("अस्पतालकै"),
    pharm: at("pharmacy"),
    pae: at("पाए"),
    k: at("हामी खुसी", 3),
  };
};

const RX = ["औषधि क", "औषधि ख", "औषधि ग", "औषधि घ"];
const STOCK = [true, false, true, false]; // illustrative only

export const Pharmacy: React.FC = () => {
  const f = useCurrentFrame();
  const c = pharmacyCues();
  const news = ramp(f, c.from + 2, c.from + 14, ease.out);
  const allOk = ramp(f, c.pae, c.pae + 8, ease.snap);
  const route = ramp(f, c.pharm, c.pharm + 14, ease.inOut);
  return (
    <AbsoluteFill style={{ background: ivoryBg }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(14,26,51,.05) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(14,26,51,.05) 1.5px, transparent 1.5px)", backgroundSize: "60px 60px", backgroundPosition: `0 ${(f - c.from) * 0.6}px` }} />
      {/* the real headline */}
      <div style={{ position: "absolute", left: 80, top: 400, opacity: news, transform: `translateY(${(1 - news) * -40}px) rotate(-1deg)` }}>
        <Card light style={{ padding: "12px 22px 10px", width: 920 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.dev, fontWeight: 700, fontSize: 22, color: "#4b5875" }}>
            <span>समाचार · वीर अस्पताल</span>
            <span>मंसिर २१, २०८३</span>
          </div>
          <Crop src={CAP.bir} srcW={1170} crop={[0, 340, 1170, 255]} w={876} />
        </Card>
      </div>

      {/* prescription (illustrative) */}
      <div style={{ position: "absolute", left: 70, top: 690, width: 520, opacity: ramp(f, c.doctor, c.doctor + 8), transform: `rotate(-2deg) translateY(${(1 - ramp(f, c.doctor, c.doctor + 10, ease.out)) * 60}px)` }}>
        <div style={{ background: "#fff", borderRadius: 14, padding: "22px 26px 24px", boxShadow: "0 24px 50px -20px rgba(14,26,51,.45)", border: "1px solid rgba(14,26,51,.1)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: "2px solid #c9d3e6", paddingBottom: 8 }}>
            <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 30, color: V.ink }}>प्रिस्क्रिप्सन</span>
            <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 44, color: "#2a64d6", fontStyle: "italic" }}>Rx</span>
          </div>
          {RX.map((r, i) => {
            const a = c.lekheko + i * 4;
            const p = ramp(f, a, a + 6);
            const st = c.aspatal + 3 + i * 5;
            const ok = STOCK[i] || f >= c.pae;
            const sp = f >= c.pae ? allOk : ramp(f, st, st + 6, ease.snap);
            return (
              <div key={r} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 14, opacity: p }}>
                <span style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 36, color: "#243a6b" }}>
                  {DEVN(i + 1)}. {r}
                  <span style={{ display: "inline-block", width: 120 * p, height: 3, background: "#243a6b", marginLeft: 12, verticalAlign: "middle", opacity: 0.6 }} />
                </span>
                {f >= st ? <Tick ok={ok} p={sp} /> : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* hospital pharmacy window */}
      <div style={{ position: "absolute", left: 640, top: 720, width: 380, opacity: ramp(f, c.aspatal, c.aspatal + 8), transform: `translateX(${(1 - ramp(f, c.aspatal, c.aspatal + 10, ease.out)) * 80}px)` }}>
        <svg width={380} height={330} viewBox="0 0 380 330">
          <rect x={10} y={20} width={360} height={300} rx={18} fill="#e8eef6" stroke="#9fb0cc" strokeWidth={3} />
          <rect x={10} y={20} width={360} height={60} rx={18} fill={V.green} />
          <text x={190} y={62} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={30} fill="#fff">अस्पताल फार्मेसी</text>
          <rect x={50} y={110} width={280} height={150} rx={10} fill="#cfe0f2" stroke="#9fb0cc" strokeWidth={3} />
          {[0, 1, 2].map((r) => (
            <g key={r}>
              <rect x={64} y={128 + r * 44} width={252} height={6} fill="#9fb0cc" />
              {Array.from({ length: 7 }, (_, k) => {
                const empty = (r * 7 + k) % 3 !== 0 && f < c.pae;
                return empty ? null : <rect key={k} x={72 + k * 34} y={104 + r * 44} width={22} height={24} rx={3} fill={["#e5383b", "#2a64d6", "#ffb45e", "#22b573"][(r + k) % 4]} opacity={0.85} />;
              })}
            </g>
          ))}
          <rect x={10} y={270} width={360} height={50} rx={10} fill="#b8862f" />
        </svg>
      </div>

      {/* to the outside pharmacies (for the missing ones) */}
      {route > 0 && f < c.pae + 4 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 1 - ramp(f, c.pae - 2, c.pae + 4) }}>
          {[0, 1].map((i) => {
            const y0 = 905 + i * 140;
            const d = `M 590 ${y0} C 760 ${y0 + 60}, 820 ${1140 + i * 50}, ${900 - i * 260} ${1190 + i * 70}`;
            return (
              <g key={i}>
                <path d={d} fill="none" stroke={V.red} strokeWidth={6} strokeDasharray="14 12" pathLength={1} strokeDashoffset={0} opacity={route} />
                <g transform={`translate(${900 - i * 260} ${1190 + i * 70})`} opacity={route}>
                  <rect x={-120} y={-36} width={240} height={64} rx={16} fill="#fff" stroke={V.red} strokeWidth={3} />
                  <text y={8} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={28} fill={V.red}>बाहिरको pharmacy</text>
                </g>
              </g>
            );
          })}
        </svg>
      ) : null}
      {allOk > 0 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", justifyContent: "center", opacity: allOk, transform: `scale(${interpolate(allOk, [0, 1], [1.3, 1])})` }}>
          <div style={{ padding: "10px 30px 16px", borderRadius: 20, background: V.green, color: "#fff", fontFamily: F.dev, fontWeight: 800, fontSize: 52 }}>एउटै अस्पताल · एउटै pharmacy ✓</div>
        </div>
      ) : null}
      <Tag light at={c.aspatal + 6} top={1290} left={70}>प्रिस्क्रिप्सन र स्टक: उदाहरण मात्र</Tag>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- S09
// "Online form भरिसकेपछि फेरि त्यही form print गरेर लाइन बस्न नपरे हामी खुसी।"
export const formCues = () => {
  const s = scenes();
  return {
    from: s.form,
    to: s.water,
    online: at("Online form"),
    bhari: at("भरिसकेपछि"),
    pheri: at("फेरि"),
    tyahi: at("त्यही form"),
    print: at("print"),
    line: at("लाइन"),
    napare: at("नपरे", 3),
    k: at("हामी खुसी", 4),
  };
};

const FIELDS: [string, string][] = [
  ["नाम", "राम बहादुर"],
  ["ठेगाना", "काठमाडौं"],
  ["सेवा", "सवारी चालक अनुमतिपत्र"],
];

const typed = (s: string, p: number) => {
  const g = Array.from(new Intl.Segmenter("ne", { granularity: "grapheme" }).segment(s), (x) => x.segment);
  return g.slice(0, Math.round(g.length * p)).join("");
};

export const Form: React.FC = () => {
  const f = useCurrentFrame();
  const c = formCues();
  const click = c.bhari + 2;
  const done = ramp(f, click + 2, click + 10, ease.snap);
  const away = ramp(f, c.print - 6, c.print + 8, ease.inOut);
  const paper = ramp(f, c.print, c.line - 2, ease.out);
  const queue = ramp(f, c.line - 4, c.line + 10, ease.out);
  const where = ramp(f, c.napare - 10, c.napare, ease.snap);
  const shake = useShake([c.pheri], 10, 10);
  // cursor: from the last field to the submit button
  const cur = ramp(f, c.online + 10, click, ease.inOut);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #e8eef6 0%, #d6e0ee 100%)" }}>
      {/* the (fictional) portal in a browser window */}
      <div style={{ position: "absolute", left: 70, top: 380, width: 940, transform: `translate(${shake.x}px, ${shake.y - away * 120}px) scale(${1 - away * 0.35})`, transformOrigin: "50% 0%", opacity: (1 - away * 0.2) * (1 - where) }}>
        <div style={{ borderRadius: 24, overflow: "hidden", background: "#fff", boxShadow: "0 30px 70px -30px rgba(14,26,51,.6)", border: "1px solid rgba(14,26,51,.12)" }}>
          <div style={{ height: 54, background: "#eef1f6", display: "flex", alignItems: "center", gap: 10, padding: "0 20px" }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((col) => <span key={col} style={{ width: 16, height: 16, borderRadius: 9, background: col }} />)}
            <span style={{ marginLeft: 16, flex: 1, height: 32, borderRadius: 10, background: "#fff", border: "1px solid #d6dbe4", fontFamily: F.en, fontSize: 20, color: "#6b7590", display: "flex", alignItems: "center", paddingLeft: 14 }}>sewa-portal (काल्पनिक)</span>
          </div>
          <div style={{ background: "#1d3f8a", padding: "16px 28px", fontFamily: F.dev, fontWeight: 800, fontSize: 34, color: "#fff" }}>सरकारी सेवा पोर्टल · अनलाइन फारम</div>
          <div style={{ padding: "18px 28px 26px" }}>
            {FIELDS.map(([k, v], i) => {
              const a = c.online + i * 5;
              const p = ramp(f, a, a + 8);
              return (
                <div key={k} style={{ marginTop: 12 }}>
                  <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 24, color: "#4b5875" }}>{k}</div>
                  <div style={{ height: 58, borderRadius: 12, border: `2px solid ${p > 0 && p < 1 ? "#2a64d6" : "#c9d3e6"}`, display: "flex", alignItems: "center", padding: "0 16px", fontFamily: F.dev, fontWeight: 700, fontSize: 30, color: V.ink }}>{typed(v, p)}</div>
                </div>
              );
            })}
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 20 }}>
              <div style={{ padding: "12px 40px", borderRadius: 14, background: f >= click ? "#14306b" : "#2a64d6", color: "#fff", fontFamily: F.en, fontWeight: 800, fontSize: 30, transform: `scale(${f >= click && f < click + 5 ? 0.94 : 1})` }}>Submit</div>
            </div>
          </div>
          {done > 0 ? (
            <div style={{ position: "absolute", left: 40, right: 40, top: 200, display: "flex", justifyContent: "center", opacity: Math.min(1, done * 1.4), transform: `scale(${interpolate(done, [0, 1], [0.7, 1])})` }}>
              <div style={{ padding: "22px 36px", borderRadius: 22, background: "#e8f8ef", border: `3px solid ${V.green}`, boxShadow: "0 20px 50px -16px rgba(34,181,115,.6)", textAlign: "center" }}>
                <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 44, color: V.green }}>✓ SUBMITTED SUCCESSFULLY</div>
                {f >= c.pheri ? <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 34, color: V.red, marginTop: 8, opacity: ramp(f, c.pheri, c.pheri + 6) }}>तर… यसको print लिएर आउनुहोला।</div> : null}
              </div>
            </div>
          ) : null}
        </div>
        {/* cursor */}
        {f < click + 12 ? (
          <svg width={44} height={56} viewBox="0 0 44 56" style={{ position: "absolute", left: interpolate(cur, [0, 1], [520, 830]), top: interpolate(cur, [0, 1], [380, 470]) }}>
            <path d="M 4 4 L 4 44 L 14 34 L 22 52 L 30 48 L 22 31 L 36 31 Z" fill="#fff" stroke="#0e1a33" strokeWidth={3} strokeLinejoin="round" />
            {f >= click && f < click + 10 ? <circle cx={6} cy={6} r={6 + (f - click) * 3} fill="none" stroke="#2a64d6" strokeWidth={3} opacity={1 - (f - click) / 10} /> : null}
          </svg>
        ) : null}
      </div>

      {/* printer → the same form on paper */}
      {away > 0 && has(A.printer) ? (
        <div style={{ position: "absolute", left: 90, width: 900, top: 760, height: 506, borderRadius: 28, overflow: "hidden", opacity: away * (1 - queue), transform: `scale(${interpolate(away, [0, 1], [0.9, 1])})`, boxShadow: "0 30px 70px -24px rgba(14,26,51,.6)", border: "4px solid #fff" }}>
          <MediaAt a={c.print - 6} b={c.line + 10} src={A.printer} grade="day" zoom={[1.05, 1.15]} from={3} rate={2.2} />
        </div>
      ) : null}
      {away > 0 && !has(A.printer) ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 860, display: "flex", justifyContent: "center", opacity: away * (1 - queue * 0.0) }}>
          <svg width={560} height={420} viewBox="0 0 560 420">
            <rect x={150 + 20} y={40 + 160 * paper - 160} width={220} height={260} fill="#fff" stroke="#c9d3e6" strokeWidth={3} />
            {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={190} y={80 + 160 * paper - 160 + i * 34} width={180 - (i % 2) * 50} height={10} rx={4} fill="#c9d3e6" />)}
            <rect x={60} y={120} width={440} height={170} rx={26} fill="#3b4252" />
            <rect x={60} y={120} width={440} height={40} rx={20} fill="#4c5566" />
            <rect x={150} y={190} width={260} height={14} rx={7} fill="#1d222b" />
            <circle cx={450} cy={150} r={8} fill={V.greenHi} opacity={0.6 + 0.4 * Math.sin(f / 3)} />
            <rect x={90} y={290} width={380} height={40} rx={12} fill="#2b313d" />
          </svg>
        </div>
      ) : null}

      {/* the queue: the same form, printed, in a line */}
      {queue > 0 ? (
        <svg width={1080} height={460} viewBox="0 0 1080 460" style={{ position: "absolute", left: 0, top: 1060, opacity: queue }}>
          {Array.from({ length: 7 }, (_, i) => {
            const x = 1000 - i * 140 + (1 - queue) * 200;
            const b = Math.sin(f / 15 + i) * 2;
            const col = i === 0 ? "#7d9dc4" : ["#3c3a48", "#5a4636", "#2f4a5c", "#6a3b3b", "#4a4e3a", "#3a3d55"][i % 6];
            return (
              <g key={i} transform={`translate(${x} ${300 + b}) scale(${1 - i * 0.04})`}>
                <path d="M -58 150 C -58 40 -34 10 0 10 C 34 10 58 40 58 150 Z" fill={col} />
                <circle cx={0} cy={-24} r={34} fill={i === 0 ? "#c58c62" : "#a47452"} />
                <path d="M -34 -34 C -30 -64 30 -64 34 -34 C 20 -46 -20 -46 -34 -34 Z" fill="#1d1a18" />
                <rect x={-66} y={40} width={44} height={56} fill="#fff" stroke="#c9d3e6" strokeWidth={2} transform="rotate(-8 -44 68)" />
              </g>
            );
          })}
        </svg>
      ) : null}
      {where > 0 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", opacity: where }}>
          <div style={{ display: "inline-block", padding: "10px 34px 18px", borderRadius: 22, background: V.ink, boxShadow: "0 20px 60px -20px rgba(14,26,51,.7)", transform: `scale(${interpolate(where, [0, 1], [1.3, 1])}) rotate(-2deg)` }}>
            <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 70, color: V.cyan }}>ONLINE</span>
            <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 66, color: "#fff" }}> चाहिँ कहाँ भयो?</span>
          </div>
        </div>
      ) : null}
      <Tag light at={c.from + 4} top={1520} left={60}>काल्पनिक पोर्टल · प्रतिनिधिमूलक दृश्य</Tag>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- S10
// "आफ्नै घरको धारामा पानी कहिले आउँछ भनेर calendar हेर्न नपरे हामी खुसी।"
export const waterCues = () => {
  const s = scenes();
  return {
    from: s.water,
    to: s.office,
    ghar: at("घरको"),
    dhara: at("धारामा"),
    pani: at("पानी कहिले"),
    kahile: at("कहिले आउँछ"),
    cal: at("calendar"),
    napare: at("नपरे", 4),
    k: at("हामी खुसी", 5),
  };
};

export const Water: React.FC = () => {
  const f = useCurrentFrame();
  const c = waterCues();
  const open = ramp(f, c.napare - 2, c.napare + 8, ease.inOut);
  const fill = ramp(f, c.napare + 2, c.to, ease.out);
  const cal = ramp(f, c.cal - 4, c.cal + 8, ease.snap);
  const drop = ((f - c.from) % 22) / 22;
  const t = f - c.from;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #e9e1d0 0%, #d9ccb2 100%)" }}>
      {/* tiles */}
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(120,100,70,.18) 2px, transparent 2px), linear-gradient(90deg, rgba(120,100,70,.18) 2px, transparent 2px)", backgroundSize: "90px 90px", top: 300, height: 1000 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, bottom: 0, background: "linear-gradient(#8f7b5c, #6e5d44)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* pipe + tap */}
        <rect x={640} y={300} width={34} height={300} fill="#9aa3ad" />
        <g transform="translate(657 600)">
          <rect x={-40} y={-20} width={80} height={52} rx={14} fill="#c7cdd4" stroke="#7d868f" strokeWidth={3} />
          <path d="M 30 0 L 120 0 Q 150 0 150 30 L 150 60 L 120 60 L 120 34 Q 120 28 112 28 L 30 28 Z" fill="#c7cdd4" stroke="#7d868f" strokeWidth={3} />
          <g transform={`rotate(${-80 * open})`}>
            <rect x={-12} y={-70} width={24} height={56} rx={8} fill="#2a64d6" />
            <rect x={-46} y={-80} width={92} height={22} rx={11} fill="#3b7bf0" />
          </g>
          {/* drip, then a stream */}
          {open < 0.1 ? (
            <ellipse cx={135} cy={64 + drop * drop * 360} rx={9} ry={13} fill="#7fc4ff" opacity={drop < 0.95 ? 0.9 : 0} />
          ) : (
            <g>
              <rect x={124} y={60} width={24} height={420 * open} fill="url(#sv-water)" />
              {[0, 1, 2, 3].map((i) => <rect key={i} x={128 + (i % 2) * 8} y={60 + ((t * 18 + i * 60) % 400)} width={5} height={36} rx={2} fill="#e8f6ff" opacity={0.7 * open} />)}
            </g>
          )}
        </g>
        <defs>
          <linearGradient id="sv-water" x1="0" x2="1">
            <stop offset="0" stopColor="#5fb2ff" />
            <stop offset="0.5" stopColor="#bfe5ff" />
            <stop offset="1" stopColor="#5fb2ff" />
          </linearGradient>
          <linearGradient id="sv-bucket" x1="0" x2="1">
            <stop offset="0" stopColor="#8d96a0" />
            <stop offset="0.5" stopColor="#e2e7ec" />
            <stop offset="1" stopColor="#8d96a0" />
          </linearGradient>
        </defs>
        {/* steel bucket */}
        <g transform="translate(792 1090)">
          <path d="M -120 0 L 120 0 L 96 230 L -96 230 Z" fill="url(#sv-bucket)" stroke="#6e7780" strokeWidth={3} />
          <ellipse cx={0} cy={0} rx={120} ry={26} fill="#5b636c" />
          <ellipse cx={0} cy={0} rx={112} ry={22} fill={fill > 0 ? "#5fb2ff" : "#3a4048"} opacity={0.3 + 0.7 * fill} />
          <path d="M -120 0 Q 0 -150 120 0" fill="none" stroke="#6e7780" strokeWidth={6} />
        </g>
      </svg>

      {/* "कहिले आउँछ?" */}
      {f >= c.kahile && f < c.napare ? (
        <div style={{ position: "absolute", left: 600, top: 400, opacity: ramp(f, c.kahile, c.kahile + 6), transform: `scale(${interpolate(ramp(f, c.kahile, c.kahile + 8, ease.snap), [0, 1], [0.6, 1])})` }}>
          <div style={{ padding: "10px 26px 16px", borderRadius: 26, background: "#fff", boxShadow: "0 14px 40px -14px rgba(0,0,0,.4)", fontFamily: F.dev, fontWeight: 800, fontSize: 50, color: V.ink }}>कहिले आउँछ?</div>
        </div>
      ) : null}

      {/* wall calendar (illustrative) */}
      {cal > 0 ? (
        <div style={{ position: "absolute", left: 60, top: 420, width: 480, opacity: Math.min(1, cal * 1.5) * (1 - open), transform: `rotate(-3deg) scale(${interpolate(cal, [0, 1], [0.7, 1])})`, transformOrigin: "50% 0%" }}>
          <div style={{ background: "#fff", borderRadius: 14, overflow: "hidden", boxShadow: "0 24px 50px -20px rgba(0,0,0,.45)" }}>
            <div style={{ background: V.red, color: "#fff", fontFamily: F.dev, fontWeight: 800, fontSize: 34, padding: "10px 20px" }}>पानी आउने दिन?</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6, padding: 14 }}>
              {Array.from({ length: 28 }, (_, i) => {
                const water = i % 4 === 2;
                const mark = water && f >= c.cal + 4 + i;
                return (
                  <div key={i} style={{ height: 50, borderRadius: 8, background: mark ? "rgba(95,178,255,.25)" : "#f3f0ea", border: mark ? "2px solid #2a64d6" : "2px solid transparent", fontFamily: F.dev, fontWeight: 700, fontSize: 24, color: "#4b5875", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {mark ? "💧" : DEVN(i + 1)}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
      {/* the real KUKL schedule, when captured */}
      {has(CAP.kukl) && cal > 0 ? (
        <div style={{ position: "absolute", left: 60, top: 880, opacity: ramp(f, c.cal + 4, c.cal + 12) * (1 - open), transform: "rotate(2deg)" }}>
          <Card light style={{ padding: 10, width: 560 }}>
            <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 22, color: "#4b5875", marginBottom: 6 }}>साँचो तालिका · KUKL कीर्तिपुर, २०८३ मङ्सिर</div>
            <Crop src={CAP.kukl} srcW={2067} crop={[0, 0, 2067, 900]} w={540} />
          </Card>
        </div>
      ) : null}
      {open > 0 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", opacity: open }}>
          <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 76, color: "#14306b" }}>धारा खोल्यो। <span style={{ color: "#2a64d6" }}>पानी आयो।</span></span>
        </div>
      ) : null}
      <Tag light at={c.from + 4} top={1520} left={60}>प्रतिनिधिमूलक दृश्य</Tag>
      {has(A.tap) ? (
        <>
          <MediaAt a={c.from} b={c.pani} src={A.tap} grade="warm" zoom={[1.12, 1.22]} pan={[40, -20]} from={0.5} />
          <Flash at={c.pani} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- S11
// "अनि सरकारी कार्यालयमा “आज सर आउनुभएको छैन, भोलि आउनुस्” सुन्न नपरे त हामी झन् खुसी!"
export const officeCues = () => {
  const s = scenes();
  return {
    from: s.office,
    to: s.law,
    sarkari: at("अनि सरकारी"),
    aaja: at("“आज"),
    sar: at("सर"),
    bholi: at("भोलि आउनुस्”"),
    sunna: at("सुन्न"),
    napare: at("नपरे त"),
    jhan: at("झन् खुसी!"),
  };
};

export const Office: React.FC = () => {
  const f = useCurrentFrame();
  const c = officeCues();
  const ideal = ramp(f, c.sunna, c.sunna + 14, ease.inOut);
  const b1 = ramp(f, c.aaja, c.aaja + 8, ease.snap);
  const b2 = ramp(f, c.bholi, c.bholi + 8, ease.snap);
  const shake = useShake([c.bholi], 12, 10);
  const mins = 11 * 60 + (f - c.from) * 0.8;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #cdbf9f 0%, #b9a983 60%, #8b7652 100%)", transform: `translate(${shake.x}px, ${shake.y}px)` }}>
      {/* wall, clock, sign */}
      <div style={{ position: "absolute", right: 60, top: 296, display: "flex", justifyContent: "flex-end" }}>
        <div style={{ padding: "8px 30px 12px", background: "#14306b", borderRadius: 10, color: "#fff", fontFamily: F.dev, fontWeight: 800, fontSize: 36, boxShadow: "0 10px 24px rgba(0,0,0,.3)" }}>शाखा अधिकृत कक्ष</div>
      </div>
      <div style={{ position: "absolute", right: 70, top: 400 }}>
        <AnalogClock minutes={mins} sec={(f * 2) % 60} size={190} />
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* window light */}
        <rect x={70} y={420} width={300} height={320} rx={10} fill="#e9f2fb" stroke="#8b7652" strokeWidth={8} />
        <path d="M 220 420 L 220 740 M 70 580 L 370 580" stroke="#8b7652" strokeWidth={6} />
        {/* the chair */}
        <g transform="translate(540 1000)">
          <rect x={-120} y={-260} width={240} height={250} rx={36} fill="#3a2a22" />
          <rect x={-104} y={-244} width={208} height={220} rx={28} fill="#4d3a2f" />
          {/* the jacket on the chair (the famous sign) */}
          {ideal < 0.5 ? (
            <g opacity={1 - ideal * 2}>
              <path d="M -110 -250 L -30 -262 L 0 -200 L 30 -262 L 110 -250 L 126 -40 L 70 -40 L 60 -160 L 20 -60 L -20 -60 L -60 -160 L -70 -40 L -126 -40 Z" fill="#2b3550" />
              <path d="M -30 -262 L 0 -200 L 30 -262" fill="none" stroke="#1b2236" strokeWidth={4} />
            </g>
          ) : null}
          <rect x={-150} y={-20} width={300} height={40} rx={18} fill="#2c201a" />
          <rect x={-12} y={20} width={24} height={110} fill="#1c1d22" />
          <path d="M -110 160 L 0 120 L 110 160" fill="none" stroke="#1c1d22" strokeWidth={12} strokeLinecap="round" />
        </g>
        {/* desk */}
        <rect x={60} y={1080} width={960} height={60} rx={8} fill="#7a5232" />
        <rect x={60} y={1140} width={960} height={180} fill="#5c3c25" />
        <g transform="translate(540 1072)">
          <rect x={-140} y={-46} width={280} height={52} rx={6} fill="#14306b" />
          <text y={-11} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={30} fill="#fff">शाखा अधिकृत</text>
        </g>
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={130 + (i % 2) * 6} y={1056 - i * 24} width={170} height={22} rx={3} fill={["#d9c9a0", "#e8dcbc", "#c9b27e", "#e1d2ae", "#efe3c4"][i]} stroke="#8d7a55" strokeWidth={1.5} />
        ))}
      </svg>

      {/* bubbles from the next desk */}
      {b1 > 0 && ideal < 1 ? (
        <div style={{ position: "absolute", left: 60, top: 760, opacity: Math.min(1, b1 * 1.5) * (1 - ideal), transform: `scale(${interpolate(b1, [0, 1], [0.6, 1])})`, transformOrigin: "0% 100%" }}>
          <div style={{ padding: "16px 30px 22px", borderRadius: "34px 34px 34px 6px", background: "#fff", boxShadow: "0 18px 40px -14px rgba(0,0,0,.5)", fontFamily: F.dev, fontWeight: 800, fontSize: 52, color: V.ink }}>आज सर आउनुभएको छैन।</div>
        </div>
      ) : null}
      {b2 > 0 && ideal < 1 ? (
        <div style={{ position: "absolute", right: 70, top: 640, opacity: Math.min(1, b2 * 1.5) * (1 - ideal), transform: `scale(${interpolate(b2, [0, 1], [1.5, 1])}) rotate(${3 * (1 - b2)}deg)`, transformOrigin: "100% 100%" }}>
          <div style={{ padding: "14px 34px 22px", borderRadius: "34px 34px 6px 34px", background: V.red, boxShadow: "0 18px 40px -14px rgba(0,0,0,.5)", fontFamily: F.dev, fontWeight: 800, fontSize: 64, color: "#fff" }}>भोलि आउनुस्!</div>
        </div>
      ) : null}

      {/* the counter that works (imagined) */}
      {ideal > 0 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: ideal }}>
          <div style={{ padding: "16px 34px 20px", borderRadius: 24, background: "#0b2a1c", border: `3px solid ${V.greenHi}`, boxShadow: `0 0 40px rgba(34,181,115,${0.4 + 0.2 * Math.sin(f / 4)})`, textAlign: "center" }}>
            <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 30, color: "#b9f5d6" }}>टोकन नं.</div>
            <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 92, color: V.greenHi, lineHeight: 1 }}>०२४ → काउन्टर ३</div>
          </div>
          <div style={{ padding: "8px 28px 12px", borderRadius: 999, background: V.green, color: "#fff", fontFamily: F.dev, fontWeight: 800, fontSize: 40 }}>अधिकृत उपस्थित · सेवा सुरु ✓</div>
        </div>
      ) : null}
      <Tag light at={c.from + 4} top={1520} left={60}>{ideal > 0.5 ? "कल्पना: यस्तो भए" : "व्यंग्य · प्रतिनिधिमूलक दृश्य"}</Tag>
    </AbsoluteFill>
  );
};
