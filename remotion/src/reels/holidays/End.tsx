import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { Glow, GridFloor, Sparks, T, sp } from "../internet-4g/EvParts";
import { L, font } from "./kit";
import { at, endOf, scenes } from "./timing";

// ---------- S14: should the website take a holiday too? ----------
export const siteCues = () => ({ in: scenes().website, emp: at("कर्मचारीलाई बिदा"), give: at("दिऔँ"), srv: at("सरकारी सेवाको"), web: at("Website"), click: at("Website") - 9, lai: at("सँगै बिदा दिनैपर्छ"), must: at("दिनैपर्छ"), end: scenes().poll });
const Cursor: React.FC<{ x: number; y: number; press: number }> = ({ x, y, press }) => (
  <svg width={120} height={130} viewBox="0 0 60 65" style={{ position: "absolute", left: x, top: y, transform: `scale(${1 - 0.16 * press})`, transformOrigin: "20% 10%", filter: "drop-shadow(0 10px 14px rgba(0,0,0,.45))" }}>
    <path d="M8 4 L8 46 L19 37 L27 55 L35 51 L27 34 L41 33 Z" fill="#fff" stroke="#0b1a35" strokeWidth={3.4} strokeLinejoin="round" />
  </svg>
);
export const Website: React.FC = () => {
  const f = useCurrentFrame();
  const c = siteCues();
  const click = c.click;
  const pop = click + 16; // loading, then the notice
  const sleep = ramp(f, c.lai - 2, c.lai + 14, ease.inOut);
  const night = sleep;
  const w = 980, x0 = 50, y0 = 398;
  const cx = interpolate(f, [c.srv - 8, click - 2], [980, 560], { ...clamp, easing: ease.inOut }), cy = interpolate(f, [c.srv - 8, click - 2], [1500, 1006], { ...clamp, easing: ease.inOut });
  const press = f >= click - 1 && f < click + 5 ? 1 : 0;
  const breathe = Math.sin(f / 9) * 0.012 * night;
  const emp = ramp(f, c.srv - 9, c.srv + 2, ease.inOut);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${night > 0.5 ? "#0a1130" : "#143a78"} 0%, #09172F 60%, #050b18 100%)`, overflow: "hidden" }}>
      <GridFloor top={1300} o={0.35} />
      <Glow x={540} y={760} r={760} c="rgba(49,133,255,.35)" o={1 - night * 0.7} />
      {night > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: night }}>
          {Array.from({ length: 34 }).map((_, i) => <circle key={i} cx={(i * 397) % 1080} cy={90 + ((i * 263) % 1100)} r={2 + (i % 3)} fill="#dbe7ff" opacity={0.35 + 0.5 * Math.abs(Math.sin(f / 14 + i))} />)}
          <path d="M972 262 a56 56 0 1 0 62 72 a46 46 0 0 1 -62 -72 z" fill="#ffe6a8" />
        </svg>
      ) : null}
      {/* the site: generic, no real office */}
      <div style={{ position: "absolute", left: x0, top: y0, width: w, height: 940, borderRadius: 36, overflow: "hidden", background: "#f4f7fc", boxShadow: "0 70px 140px -40px rgba(0,0,0,.95)", transform: `translateY(${(1 - sp(f, c.in - 4, { damping: 16 })) * 700 + night * 16}px) rotate(${night * -2.2}deg) scale(${1 + breathe}, ${1 - breathe})`, transformOrigin: "50% 100%" }}>
        <div style={{ height: 76, background: "#dfe6f3", display: "flex", alignItems: "center", gap: 14, padding: "0 28px" }}>
          {["#ff6b62", "#ffc34d", "#3ccf8e"].map((b) => <i key={b} style={{ width: 24, height: 24, borderRadius: 12, background: b }} />)}
          <div style={{ marginLeft: 16, flex: 1, height: 44, borderRadius: 22, background: "#fff", padding: "0 22px", fontFamily: F.en, fontWeight: 700, fontSize: 25, lineHeight: "44px", color: "#6d7a95" }}>online-sewa.example</div>
        </div>
        <div style={{ height: 134, background: "linear-gradient(90deg,#1c4fa8,#3185FF)", display: "flex", alignItems: "center", gap: 24, padding: "0 40px", color: "#fff", fontFamily: F.dev }}>
          <svg width={78} height={78} viewBox="0 0 60 60"><path d="M30 6 L56 20 H4 Z M10 24 h7 v22 h-7 z M26 24 h8 v22 h-8 z M43 24 h7 v22 h-7 z M4 49 h52 v7 H4 z" fill="#fff" /></svg>
          <div style={{ fontWeight: 800, fontSize: 54, lineHeight: 1.15 }}>अनलाइन सेवा पोर्टल</div>
        </div>
        <div style={{ padding: "44px 46px 0", fontFamily: F.dev }}>
          <div style={{ fontWeight: 800, fontSize: 52, color: "#1c2740" }}>निवेदन दर्ता</div>
          {[0.9, 0.68].map((u) => <div key={u} style={{ width: `${u * 100}%`, height: 26, borderRadius: 13, background: "#dbe3f0", marginTop: 20 }} />)}
          <div style={{ marginTop: 100, marginLeft: 180, width: 530, height: 134, borderRadius: 34, background: press ? "#1f6ce0" : L.cyan, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: F.en, fontWeight: 800, fontSize: 56, transform: `scale(${press ? 0.95 : 1})`, boxShadow: "0 24px 50px -16px rgba(49,133,255,.9)" }}>
            {f >= click + 4 && f < pop + 4 ? <svg width={64} height={64} viewBox="0 0 100 100"><circle cx={50} cy={50} r={36} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth={14} /><circle cx={50} cy={50} r={36} fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeDasharray="70 400" transform={`rotate(${f * 16} 50 50)`} /></svg> : "Apply Online"}
          </div>
          <div style={{ display: "flex", gap: 22, marginTop: 96 }}>{[0, 1, 2].map((i) => <div key={i} style={{ flex: 1, height: 130, borderRadius: 26, background: "#e4eaf5" }} />)}</div>
        </div>
        {f >= pop ? (
          <div style={{ position: "absolute", inset: "76px 0 0 0", background: "rgba(13,24,50,.55)" }}>
            <div style={{ position: "absolute", left: 66, right: 66, top: 180, padding: "44px 34px 50px", borderRadius: 44, background: "#fff", textAlign: "center", fontFamily: F.dev, transform: `scale(${sp(f, pop, { damping: 11, stiffness: 240 })})`, boxShadow: "0 50px 100px -20px rgba(0,0,0,.7)" }}>
              <div style={{ fontWeight: 800, fontSize: 76, lineHeight: 1.2, color: L.redDeep }}>आज सार्वजनिक बिदा हो।</div>
              <div style={{ fontWeight: 700, fontSize: 50, lineHeight: 1.35, color: "#3a4560", marginTop: 12 }}>सोमबार पुनः प्रयास गर्नुहोस्।</div>
              <div style={{ display: "inline-block", marginTop: 26, padding: "10px 60px 16px", borderRadius: 26, background: "#e4eaf5", fontWeight: 800, fontSize: 46, color: "#53607c" }}>ठीक छ</div>
            </div>
          </div>
        ) : null}
        <div style={{ position: "absolute", inset: 0, background: "rgba(6,12,38,.62)", opacity: night }} />
        {/* the page dozes off */}
        {night > 0 ? (
          <svg width={980} height={940} style={{ position: "absolute", inset: 0, opacity: night }}>
            {[320, 660].map((x) => <path key={x} d={`M${x - 92} 700 q92 ${66 + 8 * Math.sin(f / 9)} 184 0`} stroke="#fff" strokeWidth={20} fill="none" strokeLinecap="round" />)}
            <ellipse cx={490} cy={826} rx={34 + 9 * Math.sin(f / 9)} ry={26 + 9 * Math.sin(f / 9)} fill="#fff" />
          </svg>
        ) : null}
      </div>
      {night > 0
        ? [0, 1, 2].map((i) => { const p = ((f - c.lai) / 46 + i / 3) % 1; return f > c.lai + 6 ? <div key={i} style={{ position: "absolute", left: 800 + Math.sin(p * 7 + i) * 36, top: 640 - p * 420, fontFamily: F.en, fontWeight: 800, fontSize: 70 + p * 90, color: "#dbe7ff", opacity: Math.sin(p * Math.PI), transform: `rotate(${-14 + p * 26}deg)` }}>Z</div> : null; })
        : null}
      {f >= c.srv - 10 && f < pop + 8 ? <Cursor x={cx} y={cy} press={press} /> : null}
      {/* the lines */}
      <div style={{ opacity: 1 - emp }}>
        <T t="कर्मचारीलाई बिदा" at={c.emp - 1} y={150} x={40} w={870} size={104} color="#fff" mode="rise" />
        <T t="ठीक छ!" at={c.give - 1} y={262} x={40} w={870} size={112} color={L.green} />
      </div>
      <T t="WEBSITE लाई पनि?" at={c.web} y={196} x={40} w={870} size={112} color={L.yellow} style={{ fontFamily: '"Mukta", sans-serif' }} />
      <T t="सँगै बिदा दिनैपर्छ र?" at={c.must - 10} y={1372} size={98} color="#fff" />
      <div style={{ position: "absolute", left: 60, top: 1500, opacity: ramp(f, c.in + 6, c.in + 14), padding: "4px 18px 8px", borderRadius: 12, background: "rgba(6,11,24,.75)", border: "1px solid rgba(255,255,255,.25)", fontFamily: F.dev, fontWeight: 700, fontSize: 30, color: L.text }}>व्यंग्यात्मक दृश्य</div>
    </AbsoluteFill>
  );
};

// ---------- S15: the poll (three equal choices, none preselected) ----------
export const pollCues = () => ({ in: scenes().poll, q: at("तपाईंलाई चाहिँ"), lag: at("लाग्छ"), a: at("अहिलेकै"), b: at("Saturday मात्रै"), c: at("दुई दिन Weekend राखेर"), last: endOf("घटाउने"), end: scenes().outro });
export const Poll: React.FC = () => {
  const f = useCurrentFrame();
  const c = pollCues();
  const opt = [
    { k: "A", t: "अहिलेकै व्यवस्था ठीक छ", at: c.a, bg: "linear-gradient(120deg,#2a72ea,#4b9bff)" },
    { k: "B", t: "Saturday मात्रै बिदा", at: c.b, bg: "linear-gradient(120deg,#7a4be0,#a57bff)" },
    { k: "C", t: "दुई दिन Weekend,\nकम Public Holiday", at: c.c, bg: "linear-gradient(120deg,#0f9d78,#2fd6a2)" },
  ];
  const done = c.last - 16;
  const live = f >= done ? Math.floor((f - done) / 8) % 3 : -1;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(110% 70% at 50% 24%, #1c4a96 0%, #0c2350 48%, #060e20 100%)", overflow: "hidden" }}>
      <Glow x={150} y={1200} r={560} c="rgba(122,75,224,.35)" />
      <Glow x={960} y={820} r={560} c="rgba(55,233,176,.22)" />
      <T t="तपाईंलाई चाहिँ" at={c.q - 2} x={40} w={870} y={150} size={104} color="#fff" mode="rise" />
      <T t="के लाग्छ?" at={c.lag - 6} x={40} w={870} y={262} size={168} color={L.yellow} />
      {opt.map((o, i) => {
        const s = sp(f, o.at - 3, { damping: 14, stiffness: 170 });
        const said = f >= o.at && f < (i < 2 ? opt[i + 1].at : done);
        const on = live === i ? 1 : 0;
        const y = 500 + i * 282;
        return (
          <div key={o.k} style={{ position: "absolute", left: 50, top: y, width: 980, height: 256, borderRadius: 60, background: "rgba(255,255,255,.08)", border: `4px solid ${said || on ? "#fff" : "rgba(255,255,255,.28)"}`, opacity: f < o.at - 3 ? 0 : 1, transform: `translateX(${(1 - s) * (i % 2 ? 1150 : -1150)}px) scale(${said ? 1.02 : 1})`, boxShadow: said || on ? "0 30px 80px -20px rgba(120,180,255,.6)" : "0 24px 60px -30px rgba(0,0,0,.9)" }}>
            <div style={{ position: "absolute", left: 24, top: 24, width: 200, height: 200, borderRadius: 48, background: o.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.en, fontWeight: 800, fontSize: 150, color: "#fff", boxShadow: "inset 0 4px 0 rgba(255,255,255,.35)", transform: `scale(${0.6 + 0.4 * sp(f, o.at + 1, { damping: 9, stiffness: 230 }) + on * 0.05})` }}>{o.k}</div>
            <div style={{ position: "absolute", left: 262, right: 24, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: F.dev, fontWeight: 800, fontSize: i === 2 ? 76 : 72, lineHeight: 1.2, color: "#fff", whiteSpace: "pre" }}>{o.t}</div>
          </div>
        );
      })}
      {f >= done ? (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1366, display: "flex", justifyContent: "center", transform: `scale(${sp(f, done, { damping: 11 })})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 30, padding: "18px 44px 24px", borderRadius: 50, background: L.yellow, color: L.ink, boxShadow: "0 26px 70px -10px rgba(255,212,71,.55)" }}>
            <svg width={92} height={84} viewBox="0 0 60 54"><path d="M8 3 h44 a7 7 0 0 1 7 7 v22 a7 7 0 0 1 -7 7 H28 L14 51 V39 H8 a7 7 0 0 1 -7 -7 V10 a7 7 0 0 1 7 -7 z" fill={L.ink} /><text x={30} y={31} textAnchor="middle" fontFamily="Manrope" fontWeight={800} fontSize={25} fill="#fff">{"ABC"[Math.max(0, live)]}</text></svg>
            <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 70, lineHeight: 1.15, whiteSpace: "nowrap" }}>Comment गर्नुहोस्</div>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- S16: brand ----------
const FEATURES = ["नजिर खोज", "नीति AI", "Legal Research", "AI Drafting", "Case Management"];
const LOGO = "brand/hello-wokil-logo-clear.png";
export const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const a = scenes().outro;
  const logo = spring({ frame: f - a + 3, fps: 30, config: { damping: 13, stiffness: 180 } });
  const sh = interpolate(f, [a + 8, a + 32], [-60, 160], clamp);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(760px 620px at 50% 30%, rgba(49,133,255,.42), rgba(0,0,0,0)), linear-gradient(180deg,#0b1f42,#050b18)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform="translate(540 540)">{[0, 1, 2, 3].map((i) => { const p = ((f - a + 40) / 40 + i / 4) % 1; return <circle key={i} r={210 + p * 520} fill="none" stroke={i % 2 ? L.red : L.cyan} strokeWidth={5 * (1 - p)} opacity={0.5 * (1 - p)} />; })}</g>
      </svg>
      <div style={{ position: "absolute", left: 270, top: 320, width: 540, transform: `scale(${0.7 + 0.3 * logo})`, opacity: Math.min(1, logo * 1.6) }}>
        <Img src={staticFile(LOGO)} style={{ width: "100%", filter: "drop-shadow(0 0 2px #fff) drop-shadow(0 0 2px #fff) drop-shadow(0 0 30px rgba(169,205,255,.5))" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${sh - 14}%, rgba(255,255,255,.75) ${sh}%, transparent ${sh + 14}%)`, WebkitMaskImage: `url(${staticFile(LOGO)})`, WebkitMaskSize: "100% 100%", maskImage: `url(${staticFile(LOGO)})`, maskSize: "100% 100%" }} />
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 770, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 22 }}>
        {FEATURES.map((t, i) => {
          const p = spring({ frame: f - (a + 2 + i * 2), fps: 30, config: { damping: 13, stiffness: 220 } });
          return <div key={t} style={{ height: 108, padding: "0 40px", borderRadius: 32, display: "flex", alignItems: "center", background: "rgba(255,255,255,.08)", border: "2px solid rgba(169,205,255,.4)", color: "#fff", fontFamily: font(t), fontWeight: 800, fontSize: 46, whiteSpace: "nowrap", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 60}px)` }}>{t}</div>;
        })}
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1200, display: "flex", flexDirection: "column", gap: 24 }}>
        {[["7 DAYS FREE TRIAL", L.red, "#fff"], ["Book a Free Demo", "transparent", "#fff"]].map(([t, bg, fg], i) => {
          const at0 = a + 11 + i * 4;
          return <div key={t} style={{ height: 130, borderRadius: 40, display: "flex", alignItems: "center", justifyContent: "center", background: bg, border: i ? "3px solid rgba(255,255,255,.7)" : "none", color: fg, fontFamily: F.en, fontWeight: 800, fontSize: i ? 58 : 72, transform: `scale(${sp(f, at0, { damping: 11, stiffness: 230 })})`, boxShadow: i ? "none" : "0 0 70px rgba(255,65,77,.55)" }}>{t}</div>;
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1530, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 84, color: "#fff", opacity: ramp(f, a + 16, a + 22), textShadow: "0 0 36px rgba(49,133,255,.8)" }}>hellowokil.com</div>
      <Sparks at={a + 1} x={540} y={520} n={26} v={26} />
    </AbsoluteFill>
  );
};
