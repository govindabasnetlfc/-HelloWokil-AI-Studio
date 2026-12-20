import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { F, clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { Doc, L, Motes, Note, Pop, Src, Zap, useShake } from "./kit";
import { at, scenes } from "./timing";

const NEA = "reels/loadshedding/captures/nea-notice-ratnapark-2083-09-04-to-12-original.png";
const BIZ_HEAD = "reels/loadshedding/captures/bizmandu-unannounced-headline.png";
const KTP_HEAD = "reels/loadshedding/captures/kantipur-pmo-eval-headline.png";
const KTP_PARA = "reels/loadshedding/captures/kantipur-pmo-eval-energy-zero-para.png";
const KTP_TABLE = "reels/loadshedding/captures/kantipur-pmo-eval-table-graphic.jpg";
const KTP_MIN = "reels/loadshedding/captures/kantipur-minister-review-photo-original.jpg";

const NightBg: React.FC<{ tint?: string; o?: number }> = ({ tint = "rgba(57,216,255,.10)", o = 1 }) => (
  <AbsoluteFill style={{ opacity: o, background: `radial-gradient(80% 50% at 50% 40%, ${tint}, rgba(0,0,0,0) 70%), linear-gradient(180deg, #050b1a 0%, #0a1530 55%, #040914 100%)` }}>
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(166,241,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(166,241,255,.045) 1px, transparent 1px)", backgroundSize: "72px 72px" }} />
  </AbsoluteFill>
);

const paper: React.CSSProperties = { borderRadius: 22, overflow: "hidden", boxShadow: "0 40px 90px -30px rgba(0,0,0,.8), 0 0 0 1px rgba(255,255,255,.08)" };

// ---------------------------------------------------------------- S06 notice
// "हुन त दिउँसो बत्ती काट्ने Notice आउँछ। तर बेलुका अचानक बत्ती जान्छ, न कुनै Update आउँछ, न फोन उठ्छ।"
// Day: the real NEA Ratnapark notice (पुस ४–१२, २०८३), camera into row 1's time "बिहान १०:०० – बेलुका ४:००".
// Dusk cut: the real Bizmandu headline (पुस ५) on unannounced evening cuts. Then a phone in the dark:
// no update, a call that rings out. The phone is illustrative and labelled so.
export const noticeCues = () => ({
  from: scenes().notice,
  diuso: at("दिउँसो"),
  notice: at("Notice"),
  tara: at("तर बेलुका"),
  achanak: at("अचानक"),
  na1: at("न कुनै"),
  update: at("Update"),
  na2: at("न फोन"),
  phone: at("फोन"),
  to: scenes().bill,
});

const Sun: React.FC<{ f: number; o: number }> = ({ f, o }) => (
  <div style={{ position: "absolute", right: 120, top: 330, width: 220, height: 220, borderRadius: "50%", opacity: o, background: "radial-gradient(circle, #fff8d8 0%, #ffe08a 40%, rgba(255,214,110,0) 70%)", transform: `scale(${1 + Math.sin(f / 18) * 0.03})` }} />
);

const PhoneUI: React.FC<{ f: number; ring: number; dead: number; x: number; y: number }> = ({ f, ring, dead, x, y }) => {
  const calling = f >= ring;
  const k = f - ring;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 400, height: 800, borderRadius: 58, background: "#0b0f18", border: "6px solid #2a3248", boxShadow: "0 40px 100px -20px rgba(0,0,0,.9), 0 0 120px -30px rgba(57,216,255,.45)" }}>
      <div style={{ position: "absolute", inset: 14, borderRadius: 46, overflow: "hidden", background: calling ? "linear-gradient(180deg, #12233f, #070d1a)" : "linear-gradient(180deg, #1b2c4c, #0a1428)" }}>
        <div style={{ position: "absolute", left: "50%", top: 14, width: 110, height: 30, marginLeft: -55, borderRadius: 20, background: "#000" }} />
        {!calling ? (
          <>
            <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", fontFamily: F.en, fontWeight: 300, fontSize: 112, color: "#eaf2ff", letterSpacing: -2 }}>7:12</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 245, textAlign: "center", fontFamily: F.dev, fontWeight: 600, fontSize: 28, color: "#b9c6de" }}>बेलुका · बत्ती छैन</div>
            <div style={{ position: "absolute", left: 22, right: 22, top: 360, padding: "20px 22px", borderRadius: 26, background: "rgba(255,255,255,.08)", border: "1px dashed rgba(255,255,255,.22)" }}>
              <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 28, color: "#dfe8f8" }}>सूचना</div>
              <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 25, color: "#8f9bb8", marginTop: 6 }}>कुनै नयाँ अपडेट छैन</div>
            </div>
            {[0, 1].map((i) => (
              <div key={i} style={{ position: "absolute", left: 22, right: 22, top: 520 + i * 92, height: 72, borderRadius: 22, background: `rgba(255,255,255,${0.05 + 0.03 * Math.sin(f / 6 + i)})` }} />
            ))}
          </>
        ) : (
          <>
            <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: F.dev, fontWeight: 600, fontSize: 30, color: "#9fb0cf" }}>{f >= dead ? "जवाफ आएन" : "कल गर्दै…"}</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 170, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 44, color: "#fff" }}>वितरण केन्द्र</div>
            <div style={{ position: "absolute", left: "50%", top: 330, width: 0, height: 0 }}>
              {[0, 1, 2].map((i) => {
                const t = ((k + i * 9) % 27) / 27;
                return f < dead ? <div key={i} style={{ position: "absolute", left: -60 - 90 * t, top: -60 - 90 * t, width: 120 + 180 * t, height: 120 + 180 * t, borderRadius: "50%", border: `3px solid rgba(57,216,255,${0.7 * (1 - t)})` }} /> : null;
              })}
              <div style={{ position: "absolute", left: -60, top: -60, width: 120, height: 120, borderRadius: "50%", background: f >= dead ? "#3a1218" : "#16365c", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 58 }}>
                <svg width={60} height={60} viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" fill={f >= dead ? L.red : "#cfe9ff"} /></svg>
              </div>
            </div>
            <div style={{ position: "absolute", left: "50%", bottom: 70, width: 110, height: 110, marginLeft: -55, borderRadius: "50%", background: L.red, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width={56} height={56} viewBox="0 0 24 24" style={{ transform: "rotate(135deg)" }}><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" fill="#fff" /></svg>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export const Notice: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = noticeCues();
  const night = ramp(f, c.tara - 2, c.tara + 12, ease.inOut);
  const cardIn = spring({ frame: f - c.from, fps, config: { damping: 16, stiffness: 150 } });
  const cardOut = ramp(f, c.tara, c.tara + 12, ease.inOut);
  const bizIn = spring({ frame: f - (c.achanak - 2), fps, config: { damping: 15, stiffness: 170 } });
  const bizOut = ramp(f, c.na1 - 2, c.na1 + 10, ease.inOut);
  const phoneIn = spring({ frame: f - (c.na1 - 2), fps, config: { damping: 15, stiffness: 160 } });
  const sh = useShake([c.achanak], 16, 12);
  const dead = c.phone + 16;
  return (
    <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
      {/* day sky → dusk → night */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #a9d8ff 0%, #dff1ff 45%, #fff3d6 100%)" }} />
      <Sun f={f} o={1 - ramp(f, c.tara - 4, c.tara + 8)} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #ff9a5a 0%, #6a3a6e 60%, #1a1838 100%)", opacity: Math.sin(Math.PI * Math.min(1, night)) * 0.7 }} />
      <NightBg o={night} />
      {night > 0.5 ? <Motes n={16} color="rgba(166,241,255,.45)" seed={21} amount={night} /> : null}

      {/* heading */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 240, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {f < c.tara ? (
          <>
            <Pop text="दिउँसो बत्ती काट्ने" at={c.from + 2} size={76} color={L.ink} style={{ textShadow: "none" }} />
            <div style={{ display: "flex", gap: 18, alignItems: "center", marginTop: 4 }}>
              <Pop text="Notice आउँछ" at={c.notice} size={76} color="#0b7a4b" style={{ textShadow: "none" }} />
              {f >= c.notice + 6 ? (
                <div style={{ width: 66, height: 66, borderRadius: "50%", background: L.green, color: "#fff", fontSize: 46, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${spring({ frame: f - c.notice - 6, fps, config: { damping: 10, stiffness: 240 } })})` }}>✓</div>
              ) : null}
            </div>
          </>
        ) : f < c.na1 ? (
          <>
            <Pop text="तर बेलुका" at={c.tara} size={86} color="#fff" />
            <Pop text="अचानक!" at={c.achanak} size={120} color={L.red} glow="rgba(255,59,59,.5)" />
          </>
        ) : null}
      </div>

      {/* the real NEA notice */}
      {cardOut < 1 ? (
        <div style={{ position: "absolute", left: 40, top: 470, opacity: Math.min(1, cardIn * 1.4) * (1 - cardOut), transform: `translateY(${(1 - cardIn) * 90 + cardOut * 160}px) rotate(${cardOut * -3}deg)` }}>
          <Doc
            src={NEA}
            srcW={1998}
            srcH={2048}
            w={1000}
            h={560}
            style={paper}
            keys={[
              { at: c.from, r: [0, 0, 1998, 1120] },
              { at: c.diuso - 4, r: [0, 120, 1998, 560], dur: 20 },
              { at: c.notice - 2, r: [1120, 380, 878, 492], dur: 16 },
            ]}
            marks={[
              { at: c.notice + 4, r: [1642, 456, 336, 88] },
              { at: c.notice + 10, r: [1642, 456, 336, 88], ring: true, color: "#d81d2a" },
            ]}
          />
          <div style={{ marginTop: 18, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <Pop text="बिहान १०:०० – बेलुका ४:००" at={c.notice + 8} size={64} color={L.ink} style={{ textShadow: "none" }} />
            <Src at={c.from + 10} light style={{ marginTop: 12, textAlign: "center", color: "#3c4a68" }}>
              स्रोत: ने.वि.प्रा. रत्नपार्क वितरण केन्द्रको सूचना (पुस ४–१२, २०८३) · रातोपाटी
            </Src>
          </div>
        </div>
      ) : null}

      {/* evening: the real Bizmandu headline */}
      {f >= c.achanak - 2 && bizOut < 1 ? (
        <div style={{ position: "absolute", left: 60, top: 520, opacity: Math.min(1, bizIn * 1.5) * (1 - bizOut), transform: `translateY(${(1 - bizIn) * 70 - bizOut * 120}px) scale(${1 - bizOut * 0.1})` }}>
          <Doc
            src={BIZ_HEAD}
            srcW={1290}
            srcH={1101}
            w={960}
            h={640}
            style={paper}
            keys={[{ at: c.achanak - 2, r: [0, 0, 1290, 1060] }, { at: c.achanak + 8, r: [0, 150, 1290, 870], dur: 20 }]}
            marks={[
              { at: c.achanak + 6, r: [30, 690, 1000, 105] },
              { at: c.achanak + 16, r: [585, 552, 395, 105] },
            ]}
          />
          <Src at={c.achanak + 4} style={{ marginTop: 14, textAlign: "center" }}>
            स्रोत: बिजमाण्डू, पुस ५, २०८३
          </Src>
        </div>
      ) : null}
      <Zap at={c.achanak} max={0.35} />

      {/* phone: no update, no answer (illustrative) */}
      {f >= c.na1 - 2 ? (
        <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, phoneIn * 1.4), transform: `translateY(${(1 - phoneIn) * 120}px)` }}>
          <PhoneUI f={f} ring={c.phone - 2} dead={dead} x={70} y={430} />
          <Note style={{ left: 120, top: 1250 }}>प्रतीकात्मक दृश्य</Note>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 520, right: 40, top: 560, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 34 }}>
        <Pop text="न Notice।" at={c.na1} size={84} color="#fff" style={{ textAlign: "left" }} />
        <Pop text="न Update।" at={c.update} size={84} color="#fff" style={{ textAlign: "left" }} />
        <Pop text="न फोन उठ्छ।" at={c.na2} size={84} color={L.red} glow="rgba(255,59,59,.35)" style={{ textAlign: "left" }} />
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- S07 two systems
// "बिजुलीको बिल समयमा नतिर्दा जरिवाना तिराउने System छ। तर बिजुली नदिँदा जनतालाई एउटा जानकारीसम्म
// दिनुपर्ने जिम्मेवारी चाहिँ कसैको छैन?" Top: a slick, fully working billing machine (no amounts, an
// illustrative bill). Bottom: an empty, dashed "information system" that only spins.
export const billCues = () => ({
  from: scenes().bill,
  bill: at("बिल"),
  samaya: at("समयमा"),
  natirda: at("नतिर्दा"),
  jariwana: at("जरिवाना"),
  sys1: at("System छ"),
  tara: at("तर बिजुली"),
  nadida: at("नदिँदा"),
  janta: at("जनतालाई"),
  jankari: at("जानकारीसम्म"),
  jimme: at("जिम्मेवारी"),
  kasai: at("कसैको"),
  chaina: at("छैन?"),
  to: scenes().zero,
});

const Gear: React.FC<{ r: number; teeth: number; rot: number; color: string }> = ({ r, teeth, rot, color }) => {
  const pts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 ? r * 0.82 : r;
    const a2 = a + Math.PI / (teeth * 2);
    pts.push(`${Math.cos(a) * rr},${Math.sin(a) * rr}`, `${Math.cos(a2) * rr},${Math.sin(a2) * rr}`);
  }
  return (
    <g transform={`rotate(${rot})`}>
      <polygon points={pts.join(" ")} fill={color} />
      <circle r={r * 0.36} fill="#0a1428" />
    </g>
  );
};

const BillCard: React.FC<{ f: number; c: ReturnType<typeof billCues> }> = ({ f, c }) => {
  const { fps } = useVideoConfig();
  const due = 1 - ramp(f, c.samaya, c.natirda + 6, ease.inOut);
  const st = spring({ frame: f - c.jariwana, fps, config: { damping: 11, stiffness: 260, mass: 0.8 } });
  return (
    <div style={{ position: "absolute", left: 34, top: 96, width: 430, height: 450, borderRadius: 20, background: "#fffdf8", boxShadow: "0 24px 60px -20px rgba(0,0,0,.7)", padding: "26px 28px", transform: `rotate(-2deg)` }}>
      <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 36, color: L.ink }}>बिजुलीको बिल</div>
      <div style={{ height: 2, background: "rgba(14,26,51,.12)", margin: "12px 0 16px" }} />
      {[
        ["ग्राहक नं.", "•••••••"],
        ["महसुल", "•••••"],
      ].map(([a, b]) => (
        <div key={a} style={{ display: "flex", justifyContent: "space-between", fontFamily: F.dev, fontWeight: 600, fontSize: 28, color: "#4b5875", marginBottom: 12 }}>
          <span>{a}</span>
          <span style={{ letterSpacing: 2 }}>{b}</span>
        </div>
      ))}
      <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 28, color: L.ink, marginTop: 18 }}>भुक्तानी म्याद</div>
      <div style={{ height: 22, borderRadius: 11, background: "rgba(14,26,51,.1)", marginTop: 10, overflow: "hidden" }}>
        <div style={{ width: `${due * 100}%`, height: "100%", background: due > 0.3 ? "#2fb37a" : L.red, borderRadius: 11 }} />
      </div>
      <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 26, color: due > 0 ? "#4b5875" : L.red, marginTop: 8 }}>{due > 0 ? "बाँकी" : "म्याद नाघ्यो"}</div>
      {f >= c.jariwana ? (
        <div style={{ position: "absolute", left: 70, top: 250, padding: "8px 26px 12px", border: `7px solid ${L.redDeep}`, borderRadius: 16, color: L.redDeep, fontFamily: F.dev, fontWeight: 800, fontSize: 70, transform: `rotate(-14deg) scale(${interpolate(st, [0, 1], [2.2, 1])})`, opacity: Math.min(1, st * 2), mixBlendMode: "multiply" }}>जरिवाना</div>
      ) : null}
      <div style={{ position: "absolute", right: 16, bottom: 12, fontFamily: F.dev, fontWeight: 600, fontSize: 19, color: "#8a93a8" }}>प्रतीकात्मक बिल</div>
    </div>
  );
};

export const Bill: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = billCues();
  const topIn = spring({ frame: f - c.from, fps, config: { damping: 16, stiffness: 150 } });
  const botIn = spring({ frame: f - (c.tara - 2), fps, config: { damping: 16, stiffness: 150 } });
  const spin = f * 3;
  const chips: [string, number][] = [
    ["बिल ✓", c.bill],
    ["म्याद ✓", c.natirda],
    ["जरिवाना ✓", c.jariwana],
  ];
  const cursor = Math.floor(f / 8) % 2 === 0;
  const q = spring({ frame: f - c.kasai, fps, config: { damping: 10, stiffness: 200 } });
  const sh = useShake([c.jariwana], 10, 10);
  return (
    <AbsoluteFill>
      <NightBg />
      {/* ---------- top: the billing system (centred until the second system arrives) ---------- */}
      <AbsoluteFill style={{ transform: `translateY(${(1 - ramp(f, c.tara - 8, c.tara + 4)) * 300}px)` }}>
      <div style={{ position: "absolute", left: 40, right: 40, top: 240, height: 610, opacity: topIn, transform: `translate(${sh.x}px, ${(1 - topIn) * -60 + sh.y}px)` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 32, overflow: "hidden", background: "linear-gradient(160deg, rgba(47,211,138,.18), rgba(10,30,44,.75))", border: "1.5px solid rgba(47,211,138,.5)", boxShadow: "0 0 60px -20px rgba(47,211,138,.6)" }}>
          <div style={{ position: "absolute", left: 24, top: 22, fontFamily: F.dev, fontWeight: 800, fontSize: 32, color: "#fff", padding: "4px 16px 7px", borderRadius: 999, background: "rgba(6,11,24,.55)" }}>बिल उठाउने System</div>
          <BillCard f={f} c={c} />
          <svg width={460} height={300} viewBox="-230 -150 460 300" style={{ position: "absolute", right: 20, top: 70, opacity: 0.9 }}>
            <g transform="translate(-60 -10)">
              <Gear r={86} teeth={12} rot={spin} color="rgba(47,211,138,.75)" />
            </g>
            <g transform="translate(78 62)">
              <Gear r={58} teeth={9} rot={-spin * 1.45 + 10} color="rgba(166,241,255,.65)" />
            </g>
            <g transform="translate(110 -70)">
              <Gear r={40} teeth={7} rot={spin * 2 + 5} color="rgba(255,207,74,.7)" />
            </g>
          </svg>
          <div style={{ position: "absolute", left: 520, top: 330, display: "flex", flexDirection: "column", gap: 12 }}>
            {chips.map(([t, a]) => {
              const p = spring({ frame: f - a, fps, config: { damping: 12, stiffness: 220 } });
              return f >= a ? (
                <div key={t} style={{ alignSelf: "flex-start", padding: "8px 22px 11px", borderRadius: 999, background: "rgba(47,211,138,.18)", border: "1.5px solid rgba(47,211,138,.7)", color: "#d9ffe9", fontFamily: F.dev, fontWeight: 800, fontSize: 36, transform: `scale(${p})`, transformOrigin: "left center" }}>{t}</div>
              ) : null;
            })}
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 864, display: "flex", justifyContent: "center" }}>
        {f < c.tara + 4 ? <Pop text="बिल उठाउने System छ।" at={c.sys1 - 2} size={64} color={L.green} glow="rgba(47,211,138,.3)" out={c.tara + 2} /> : null}
      </div>
      </AbsoluteFill>

      {/* ---------- bottom: the information system ---------- */}
      {f >= c.tara - 2 ? (
        <div style={{ position: "absolute", left: 40, right: 40, top: 950, height: 600, opacity: Math.min(1, botIn * 1.4), transform: `translateY(${(1 - botIn) * 80}px)` }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 32, overflow: "hidden", background: "linear-gradient(180deg, rgba(20,26,40,.85), rgba(6,10,20,.92))", border: "2.5px dashed rgba(255,255,255,.28)" }}>
            <div style={{ position: "absolute", left: 24, top: 22, fontFamily: F.dev, fontWeight: 800, fontSize: 32, color: "#fff", padding: "4px 16px 7px", borderRadius: 999, background: "rgba(6,11,24,.55)" }}>जानकारी दिने System</div>
            {/* empty inbox rows that only shimmer */}
            <div style={{ position: "absolute", left: 30, top: 100, width: 470 }}>
              <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 28, color: L.dim, marginBottom: 14 }}>जनतालाई सूचना</div>
              {[0, 1].map((i) => (
                <div key={i} style={{ height: 70, borderRadius: 18, marginBottom: 14, background: `linear-gradient(90deg, rgba(255,255,255,.04), rgba(255,255,255,${0.1 + 0.06 * Math.sin(f / 5 - i)}), rgba(255,255,255,.04))`, border: "1px solid rgba(255,255,255,.08)" }} />
              ))}
              {/* SMS bubble that never arrives */}
              {f >= c.jankari - 4 ? (
                <div style={{ marginTop: 6, alignSelf: "flex-start", display: "inline-flex", gap: 10, padding: "16px 24px", borderRadius: 26, border: "2px dashed rgba(166,241,255,.5)", opacity: ramp(f, c.jankari - 4, c.jankari + 4) }}>
                  {[0, 1, 2].map((i) => (
                    <div key={i} style={{ width: 16, height: 16, borderRadius: 8, background: L.cyanHi, opacity: 0.3 + 0.6 * Math.max(0, Math.sin(f / 4 - i * 0.9)) }} />
                  ))}
                </div>
              ) : null}
            </div>
            {/* spinner that never finishes */}
            <svg width={160} height={160} viewBox="0 0 160 160" style={{ position: "absolute", right: 120, top: 110 }}>
              <circle cx={80} cy={80} r={58} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth={12} />
              <circle cx={80} cy={80} r={58} fill="none" stroke={L.cyan} strokeWidth={12} strokeLinecap="round" strokeDasharray="90 300" transform={`rotate(${f * 9} 80 80)`} />
            </svg>
            <div style={{ position: "absolute", right: 70, top: 280, width: 260, textAlign: "center", fontFamily: F.dev, fontWeight: 700, fontSize: 28, color: L.dim }}>लोड हुँदै छ…</div>
            {/* the nameplate */}
            {f >= c.jimme - 4 ? (
              <div style={{ position: "absolute", left: 30, right: 30, bottom: 34, height: 130, borderRadius: 22, background: "linear-gradient(180deg, #3a2a18, #22180e)", border: "2px solid #8a6a3a", display: "flex", alignItems: "center", padding: "0 34px", gap: 18, opacity: ramp(f, c.jimme - 4, c.jimme + 4), transform: `translateY(${(1 - ramp(f, c.jimme - 4, c.jimme + 6)) * 40}px)` }}>
                <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 52, color: "#ffe2a0" }}>जिम्मेवार:</div>
                <div style={{ flex: 1, height: 6, background: "rgba(255,226,160,.35)", marginTop: 30, position: "relative" }}>
                  {f < c.kasai ? <div style={{ position: "absolute", left: 6, top: -58, width: 5, height: 56, background: cursor ? "#ffe2a0" : "transparent" }} /> : null}
                </div>
                {f >= c.kasai ? <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 110, color: L.red, transform: `scale(${q})`, textShadow: "0 0 30px rgba(255,59,59,.5)" }}>?</div> : null}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 864, display: "flex", justifyContent: "center" }}>
        {f >= c.tara ? <Pop text="जानकारी दिने System खै?" at={c.nadida} size={64} color={L.yellow} glow="rgba(255,207,74,.35)" /> : null}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- S08 the zero
// "हुन त ऊर्जामन्त्रीज्यूको मन्त्रालयले कार्यसम्पादन मूल्यांकनमा किन Zero पाएको रहेछ, बल्ल बुझिँदै छ।
//  धन्न Zero भन्दा तल नम्बर दिने System रहेनछ!"
// Real: Kantipur 15 Dec (PMO report to Kartik): the energy ministry's achievement "शून्य", the
// table graphic's "शून्य", and the minister's photo at his ministry's review meeting (Kantipur).
// Then a score gauge: the red ० falls and hits the floor; there is nothing below zero.
export const zeroCues = () => ({
  from: scenes().zero,
  urja: at("ऊर्जामन्त्रीज्यूको"),
  mantra: at("मन्त्रालयले"),
  karya: at("कार्यसम्पादन"),
  mulya: at("मूल्यांकनमा"),
  kina: at("किन Zero"),
  zero1: at("Zero पाएको"),
  payeko: at("पाएको"),
  balla: at("बल्ल बुझिँदै"),
  dhanna: at("धन्न"),
  zero2: at("Zero भन्दा"),
  tala: at("तल"),
  number: at("नम्बर"),
  system: at("System रहेनछ"),
  rahena: at("रहेनछ"),
  to: scenes().dc,
});

const Gauge: React.FC<{ f: number; c: ReturnType<typeof zeroCues> }> = ({ f, c }) => {
  const top = 430;
  const bottom = 1330;
  // free fall from the top, landing exactly on "तल"
  const t = interpolate(f, [c.dhanna, c.tala], [0, 1], clamp);
  let y = top + (bottom - top) * t * t;
  let squash = 1;
  if (f >= c.tala) {
    const k = f - c.tala;
    y = bottom - Math.abs(Math.sin(k / 3.2)) * 60 * Math.exp(-k / 6);
    squash = 1 - 0.28 * Math.exp(-k / 3) * Math.abs(Math.cos(k / 3.2));
  }
  const ballR = 92;
  const labels = ["१००", "७५", "५०", "२५", "०"];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="lsGauge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2fd38a" />
          <stop offset="0.5" stopColor="#ffcf4a" />
          <stop offset="1" stopColor="#ff3b3b" />
        </linearGradient>
      </defs>
      <rect x={250} y={top - 20} width={36} height={bottom - top + 40} rx={18} fill="url(#lsGauge)" opacity={0.85} />
      {labels.map((l, i) => {
        const yy = top + ((bottom - top) * i) / 4;
        return (
          <g key={l}>
            <line x1={232} x2={304} y1={yy} y2={yy} stroke="rgba(255,255,255,.65)" strokeWidth={4} />
            <text x={215} y={yy + 16} textAnchor="end" fontFamily={F.dev} fontWeight={800} fontSize={46} fill="#fff">{l}</text>
          </g>
        );
      })}
      {/* the floor: nothing below zero */}
      <rect x={70} y={bottom + ballR} width={520} height={26} fill="#c9d3e6" />
      <rect x={70} y={bottom + ballR + 26} width={520} height={150} fill="url(#lsHatch)" opacity={0.7} />
      <pattern id="lsHatch" width={26} height={26} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width={26} height={26} fill="#0b1326" />
        <rect width={10} height={26} fill="#1b2a48" />
      </pattern>
      <text x={330} y={bottom + ballR + 120} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={40} fill="rgba(255,255,255,.55)">० भन्दा तल ✕</text>
      {/* dust on impact */}
      {f >= c.tala && f < c.tala + 18
        ? Array.from({ length: 10 }).map((_, i) => {
            const k = f - c.tala;
            const dir = i % 2 ? 1 : -1;
            return <circle key={i} cx={430 + dir * (20 + k * (4 + rand(i) * 6))} cy={bottom + ballR - k * (1 + rand(i + 3) * 2) + k * k * 0.12} r={6 + rand(i * 2) * 6} fill="rgba(201,211,230,.6)" opacity={1 - k / 18} />;
          })
        : null}
      {f >= c.dhanna - 6 ? (
        <g transform={`translate(430 ${y}) scale(${1 / Math.sqrt(squash)} ${squash})`} style={{ transformOrigin: "0 0" }}>
          <circle r={ballR} fill={L.red} style={{ filter: "drop-shadow(0 0 30px rgba(255,59,59,.7))" }} />
          <text y={44} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={150} fill="#fff">०</text>
        </g>
      ) : null}
    </svg>
  );
};

export const Zero: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = zeroCues();
  const photoIn = spring({ frame: f - c.from, fps, config: { damping: 16, stiffness: 150 } });
  const photoOut = ramp(f, c.karya - 4, c.karya + 8, ease.inOut);
  const evIn = spring({ frame: f - (c.karya - 2), fps, config: { damping: 16, stiffness: 160 } });
  const evOut = ramp(f, c.dhanna - 4, c.dhanna + 6, ease.inOut);
  const big = spring({ frame: f - c.zero1, fps, config: { damping: 9, stiffness: 240, mass: 0.9 } });
  const bigOut = ramp(f, c.zero1 + 14, c.zero1 + 24, ease.inOut);
  const sh = useShake([c.zero1, c.tala], 20, 12);
  const showPara = f >= c.payeko - 2;
  return (
    <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
      <NightBg tint={f >= c.zero1 ? "rgba(255,59,59,.12)" : "rgba(57,216,255,.10)"} />

      {/* the minister at his ministry's review meeting (Kantipur photo) */}
      {photoOut < 1 ? (
        <div style={{ position: "absolute", left: 40, top: 250, opacity: Math.min(1, photoIn * 1.4) * (1 - photoOut), transform: `translateY(${(1 - photoIn) * 80 - photoOut * 100}px)` }}>
          <Doc
            src={KTP_MIN}
            srcW={999}
            srcH={666}
            w={1000}
            h={620}
            style={paper}
            bg="#111"
            keys={[
              { at: c.from, r: [0, 0, 999, 620] },
              { at: c.urja - 2, r: [230, 40, 540, 335], dur: 24 },
            ]}
          />
          <div style={{ marginTop: 16, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <Pop text="ऊर्जामन्त्रीज्यूको मन्त्रालय" at={c.urja} size={72} color="#fff" />
            <Src at={c.urja + 6} style={{ textAlign: "center" }}>ऊर्जा, जलस्रोत तथा सिँचाइ मन्त्री विराजभक्त श्रेष्ठ (बीचमा) · तस्बिर: कान्तिपुर, मंसिर २९, २०८३</Src>
          </div>
        </div>
      ) : null}

      {/* the evidence: Kantipur headline/paragraph + the PMO table */}
      {f >= c.karya - 2 && evOut < 1 ? (
        <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, evIn * 1.4) * (1 - evOut), transform: `translateY(${(1 - evIn) * 70}px)` }}>
          <div style={{ position: "absolute", left: 40, top: 250 }}>
            {!showPara ? (
              <Doc src={KTP_HEAD} srcW={1290} srcH={1076} w={1000} h={400} style={paper} keys={[{ at: c.karya, r: [0, 170, 1290, 440] }]} marks={[{ at: c.karya + 6, r: [40, 380, 920, 118] }]} />
            ) : (
              <Doc
                src={KTP_PARA}
                srcW={1254}
                srcH={1235}
                w={1000}
                h={310}
                style={paper}
                keys={[{ at: c.payeko - 2, r: [0, 319, 1254, 388] }]}
                marks={[
                  { at: c.payeko, r: [490, 330, 700, 70] },
                  { at: c.payeko + 6, r: [20, 430, 1180, 70] },
                  { at: c.payeko + 12, r: [20, 532, 230, 68] },
                  { at: c.balla, r: [262, 532, 920, 68], color: "rgba(255,120,120,.5)" },
                  { at: c.balla + 8, r: [20, 622, 625, 70], color: "rgba(255,120,120,.5)" },
                ]}
              />
            )}
            <Src at={c.karya} style={{ marginTop: 12 }}>स्रोत: कान्तिपुर, मंसिर २९, २०८३ · प्रधानमन्त्री कार्यालयको प्रतिवेदन (कात्तिकसम्म)</Src>
          </div>
          <div style={{ position: "absolute", left: 40, top: 740 }}>
            <Doc
              src={KTP_TABLE}
              srcW={999}
              srcH={938}
              w={1000}
              h={640}
              style={paper}
              keys={[
                { at: c.mulya - 4, r: [0, 0, 999, 938] },
                { at: c.kina - 4, r: [140, 610, 720, 330], dur: 16 },
              ]}
              marks={[
                { at: c.kina + 2, r: [205, 832, 610, 32] },
                { at: c.zero1 + 2, r: [692, 832, 60, 32], ring: true },
              ]}
            />
          </div>
        </div>
      ) : null}

      {/* the big red zero */}
      {f >= c.zero1 && bigOut < 1 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 1100, lineHeight: 1, color: L.red, opacity: Math.min(1, big * 2) * (1 - bigOut), transform: `scale(${interpolate(big, [0, 1], [2.4, 1]) * (1 - bigOut * 0.5)})`, textShadow: "0 0 60px rgba(255,59,59,.6), 0 20px 60px rgba(0,0,0,.6)" }}>०</div>
      ) : null}
      <Zap at={c.zero1} color="#ff5a5a" max={0.3} />
      {f >= c.balla && f < c.dhanna ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1420, display: "flex", justifyContent: "center" }}>
          <Pop text="बल्ल बुझिँदै छ…" at={c.balla} size={62} color={L.yellow} />
        </div>
      ) : null}

      {/* the gauge: nothing below zero */}
      {f >= c.dhanna - 6 ? (
        <AbsoluteFill style={{ opacity: ramp(f, c.dhanna - 6, c.dhanna + 2) }}>
          <Gauge f={f} c={c} />
          <div style={{ position: "absolute", left: 600, right: 40, top: 520, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 20 }}>
            <Pop text="धन्न!" at={c.dhanna} size={120} color={L.yellow} glow="rgba(255,207,74,.4)" style={{ textAlign: "left" }} />
            <Pop text={"Zero भन्दा\nतल?"} at={c.zero2} size={84} color="#fff" style={{ textAlign: "left" }} />
            <Pop text={"नम्बर दिने\nSystem\nरहेनछ!"} at={c.system - 4} size={76} color={L.cyanHi} style={{ textAlign: "left" }} />
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
