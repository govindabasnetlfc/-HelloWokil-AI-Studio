import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { F, clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { LOGO_SRC } from "../traffic-jam/Chrome";
import { DataLines } from "../silicon-valley/kit";
import { Doc, L, Media, Motes, Note, Pop, Src, Zap, has, useShake } from "./kit";
import { Entry, Kitchen, Study } from "./Homes";
import { Panel } from "./Households";
import { Valley, lightAt } from "./Valley";
import { at, scenes, VOICE_END } from "./timing";

const CAP = "reels/loadshedding/captures/";
const NightBg: React.FC<{ tint?: string }> = ({ tint = "rgba(57,216,255,.10)" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(80% 50% at 50% 40%, ${tint}, rgba(0,0,0,0) 70%), linear-gradient(180deg, #050b1a 0%, #0a1530 55%, #040914 100%)` }}>
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(166,241,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(166,241,255,.045) 1px, transparent 1px)", backgroundSize: "72px 72px" }} />
  </AbsoluteFill>
);
const paper: React.CSSProperties = { borderRadius: 22, overflow: "hidden", boxShadow: "0 40px 90px -30px rgba(0,0,0,.8), 0 0 0 1px rgba(255,255,255,.08)" };
const Chip: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", fontFamily: F.dev, fontWeight: 800, fontSize: 32, color: "#fff", padding: "4px 18px 8px", borderRadius: 999, background: "rgba(6,11,24,.62)", border: "1px solid rgba(255,255,255,.18)", backdropFilter: "blur(8px)", ...style }}>{children}</div>
);
const useIn = (a: number, damping = 15, stiffness = 160) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - a, fps, config: { damping, stiffness } });
};

// ---------------------------------------------------------------- S09 heater vs data centre
// "यता आफ्नै जनताले Heater बाल्दा बिजुलीको Management गर्न हम्मेहम्मे छ। उता दुनियाँको Data नेपालमा
// Store गर्ने रे!" Top: an ordinary room, the heater on, the wall meter shaking in the red. Bottom: stock
// server racks (labelled) and the real Bizmandu headline: only an LOA, no agreement yet (proposed).
export const dcCues = () => ({
  from: scenes().dc,
  heater: at("Heater बाल्दा"),
  mgmt: at("Management"),
  hamme: at("हम्मेहम्मे"),
  uta: at("उता"),
  data: at("Data नेपालमा"),
  store: at("Store"),
  re: at("रे!"),
  to: scenes().pm,
});

const Meter: React.FC<{ v: number; f: number }> = ({ v, f }) => {
  const a = -90 + 180 * Math.min(1, v) + (v > 0.85 ? Math.sin(f * 1.9) * 7 + Math.sin(f * 3.3) * 3 : 0);
  return (
    <svg width={260} height={170} viewBox="-130 -130 260 170">
      <path d="M -110 0 A 110 110 0 0 1 110 0" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth={22} />
      <path d="M -110 0 A 110 110 0 0 1 -55 -95" fill="none" stroke="#2fd38a" strokeWidth={22} />
      <path d="M -55 -95 A 110 110 0 0 1 55 -95" fill="none" stroke="#ffcf4a" strokeWidth={22} />
      <path d="M 55 -95 A 110 110 0 0 1 110 0" fill="none" stroke="#ff3b3b" strokeWidth={22} />
      <g transform={`rotate(${a})`}>
        <path d="M -5 0 L 0 -100 L 5 0 Z" fill="#fff" />
      </g>
      <circle r={12} fill="#fff" />
      <text y={34} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={22} fill="rgba(255,255,255,.7)">LOAD</text>
    </svg>
  );
};

export const DataCentre: React.FC = () => {
  const f = useCurrentFrame();
  const c = dcCues();
  const topIn = useIn(c.from);
  const botIn = useIn(c.uta - 2);
  const heat = ramp(f, c.heater - 4, c.heater + 10);
  const load = interpolate(f, [c.heater, c.mgmt, c.hamme], [0.35, 0.7, 0.98], clamp);
  const flick = f >= c.hamme ? [1, 0.3, 1, 0.6, 1, 0.2, 0.9, 1][(f - c.hamme) % 8] : 1;
  const sh = useShake([c.hamme], 12, 14);
  const vs = useIn(c.uta, 9, 240);
  const head = useIn(c.data, 15, 170);
  const plan = useIn(c.store, 10, 230);
  return (
    <AbsoluteFill>
      <NightBg />
      {/* top: the home (centred until the data centre arrives) */}
      <AbsoluteFill style={{ transform: `translateY(${(1 - ramp(f, c.uta - 8, c.uta + 4)) * 300}px)` }}>
      <div style={{ position: "absolute", left: 40, right: 40, top: 240, height: 620, opacity: Math.min(1, topIn * 1.4), transform: `translate(${sh.x}px, ${(1 - topIn) * -60 + sh.y}px)` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 32, overflow: "hidden", background: `linear-gradient(180deg, rgba(255,200,107,${0.22 * flick}), rgba(40,22,12,.85))`, border: "1.5px solid rgba(255,207,74,.35)" }}>
          {/* window with the street pole */}
          <div style={{ position: "absolute", left: 600, top: 90, width: 300, height: 230, borderRadius: 10, background: "linear-gradient(180deg, #0a1530, #13234a)", border: "10px solid #6b4a2a" }}>
            <svg width={280} height={210} viewBox="0 0 280 210">
              <rect x={130} y={20} width={10} height={190} fill="#3a3f4c" />
              <rect x={100} y={40} width={70} height={8} fill="#3a3f4c" />
              <rect x={112} y={60} width={46} height={44} rx={6} fill="#4b5368" transform={`rotate(${f >= c.hamme ? Math.sin(f * 1.6) * 4 : 0} 135 82)`} />
              {f >= c.hamme ? <text x={180} y={70} fontSize={30} fill="#a6f1ff">💦</text> : null}
              <path d="M 0 52 Q 70 80 140 46 T 280 54" stroke="#1d2233" strokeWidth={3} fill="none" />
            </svg>
          </div>
          {/* heater */}
          <svg width={330} height={330} viewBox="0 0 330 330" style={{ position: "absolute", left: 60, top: 230 }}>
            <ellipse cx={165} cy={300} rx={150} ry={18} fill="rgba(0,0,0,.35)" />
            <rect x={40} y={40} width={250} height={250} rx={28} fill="#2a2f3c" stroke="#8a93a8" strokeWidth={5} />
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M 64 ${90 + i * 50} q 12 -16 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0`} fill="none" stroke={`rgb(255,${Math.round(110 + 80 * (1 - heat))},${Math.round(60 * (1 - heat))})`} strokeWidth={8} style={{ filter: `drop-shadow(0 0 ${10 * heat + 3 * Math.sin(f / 3)}px #ff6a2a)` }} />
            ))}
            <circle cx={165} cy={165} r={170 * heat} fill="rgba(255,120,40,.12)" />
          </svg>
          {/* wall meter */}
          <div style={{ position: "absolute", left: 640, top: 360 }}>
            <Meter v={load} f={f} />
          </div>
          {/* the room bulb */}
          <svg width={80} height={120} viewBox="0 0 80 120" style={{ position: "absolute", left: 440, top: 0 }}>
            <line x1={40} y1={0} x2={40} y2={50} stroke="#555" strokeWidth={3} />
            <circle cx={40} cy={70} r={22} fill={`rgba(255,230,160,${flick})`} style={{ filter: `drop-shadow(0 0 ${24 * flick}px #ffcf4a)` }} />
          </svg>
          <Chip style={{ left: 24, top: 22 }}>यता · घरको Heater</Chip>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center" }}>
        <Pop text="Management: हम्मेहम्मे!" at={c.hamme} size={66} color={L.yellow} glow="rgba(255,207,74,.35)" />
      </div>
      </AbsoluteFill>

      {/* bottom: data centre (stock) + the real LOA headline */}
      {f >= c.uta - 2 ? (
        <div style={{ position: "absolute", left: 40, right: 40, top: 900, height: 640, opacity: Math.min(1, botIn * 1.4), transform: `translateY(${(1 - botIn) * 80}px)` }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 32, overflow: "hidden", border: "1.5px solid rgba(57,216,255,.5)", boxShadow: "0 0 60px -20px rgba(57,216,255,.6)" }}>
            <Media src="silicon-valley/data-centre-server-racks-blue-close-up.mp4" dur={c.to - c.uta} zoom={[1.1, 1.25]} pan={[0, -40]} grade="tech" fallback={<AbsoluteFill style={{ background: "#071630" }} />} />
            <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, top: -600, width: 1080, height: 1920, transform: "scale(.6)", transformOrigin: "0 600px" }}>
                <DataLines speed={1.6} opacity={0.8} seed={4} />
              </div>
            </div>
            <Chip style={{ left: 24, top: 22 }}>उता · विश्वको Data Centre</Chip>
            <Note style={{ right: 20, top: 26 }}>स्टक भिडियो · प्रतीकात्मक</Note>
            {f >= c.data - 2 ? (
              <div style={{ position: "absolute", left: 120, top: 120, opacity: Math.min(1, head * 1.4), transform: `translateY(${(1 - head) * 60}px) rotate(${(1 - head) * -2}deg)` }}>
                <Doc src={`${CAP}bizmandu-datacentre-loa-headline.png`} srcW={1170} srcH={1560} w={760} h={300} style={paper} keys={[{ at: c.data, r: [0, 20, 1170, 462] }]} marks={[{ at: c.data + 8, r: [320, 200, 385, 95] }]} />
                <div style={{ display: "flex", gap: 12, marginTop: 12, alignItems: "center" }}>
                  <div style={{ padding: "5px 14px 8px", borderRadius: 10, background: "rgba(255,207,74,.95)", color: L.ink, fontFamily: F.dev, fontWeight: 800, fontSize: 26 }}>प्रस्तावित</div>
                  <Src at={c.data + 4} style={{ color: "#fff", textShadow: "0 2px 8px #000" }}>LOA मात्र · स्रोत: बिजमाण्डू, मंसिर २५, २०८३</Src>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* VS + Planning खै? */}
      {f >= c.uta ? (
        <div style={{ position: "absolute", left: 470, top: 820, width: 140, height: 140, borderRadius: "50%", background: L.red, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.en, fontWeight: 800, fontSize: 64, color: "#fff", transform: `scale(${interpolate(vs, [0, 1], [2.2, 1])})`, opacity: Math.min(1, vs * 2) * (1 - ramp(f, c.store - 4, c.store + 2)), boxShadow: "0 0 40px rgba(255,59,59,.7)" }}>VS</div>
      ) : null}
      {f >= c.store ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 790, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "10px 40px 18px", borderRadius: 26, background: L.yellow, color: L.ink, fontFamily: F.dev, fontWeight: 800, fontSize: 96, transform: `scale(${interpolate(plan, [0, 1], [1.8, 1])}) rotate(-3deg)`, opacity: Math.min(1, plan * 2), boxShadow: "0 20px 60px rgba(0,0,0,.6)" }}>Planning खै?</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const SD = "loadshedding/stills/kathmandu-singha-durbar-pm-office-facade-2014.jpg";
// ---------------------------------------------------------------- S10 the suggestion
// "प्रधानमन्त्रीज्यू, एउटा Genuine Suggestion छ।" Calm: Singha Durbar at dusk (illustration), a slow
// push-in, and a glass letter that types the line.
const SinghaDurbar: React.FC<{ f: number }> = ({ f }) => {
  const cols = Array.from({ length: 18 });
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="sdSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1838" />
          <stop offset="0.55" stopColor="#3a3a6a" />
          <stop offset="0.8" stopColor="#c9785a" />
          <stop offset="1" stopColor="#f0b070" />
        </linearGradient>
        <linearGradient id="sdWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6f1e6" />
          <stop offset="1" stopColor="#cfc6b6" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1300} fill="url(#sdSky)" />
      {Array.from({ length: 40 }).map((_, i) => (
        <circle key={i} cx={rand(i * 3.3) * 1080} cy={rand(i * 7.1) * 600} r={1 + rand(i) * 1.5} fill="#fff" opacity={0.3 + 0.4 * Math.abs(Math.sin(f / 20 + i))} />
      ))}
      {/* flag pole + Nepal flag shape (two pennants) */}
      <line x1={540} y1={520} x2={540} y2={760} stroke="#ddd" strokeWidth={5} />
      <path d={`M 543 524 L 600 ${566 + Math.sin(f / 9) * 3} L 560 566 L 606 ${620 + Math.sin(f / 9 + 1) * 3} L 543 620 Z`} fill="#c4122f" stroke="#1d3a8a" strokeWidth={5} />
      {/* the long white palace */}
      <rect x={-20} y={880} width={1120} height={360} fill="url(#sdWall)" />
      <rect x={-20} y={860} width={1120} height={26} fill="#e9e2d4" />
      <rect x={-20} y={1050} width={1120} height={14} fill="#bdb3a2" />
      {cols.map((_, i) => {
        const x = -10 + i * 64;
        if (x > 380 && x < 680) return null;
        return (
          <g key={i}>
            <rect x={x + 12} y={905} width={30} height={120} rx={4} fill={i % 3 === 1 ? "#ffd98a" : "#3d4560"} opacity={i % 3 === 1 ? 0.9 : 0.85} />
            <rect x={x + 12} y={1085} width={30} height={120} rx={4} fill={i % 4 === 2 ? "#ffd98a" : "#3d4560"} opacity={0.85} />
            <rect x={x + 4} y={890} width={6} height={340} fill="#ffffff" opacity={0.7} />
          </g>
        );
      })}
      {/* central portico */}
      <rect x={380} y={760} width={320} height={480} fill="#fbf7ee" />
      <path d="M 360 770 L 540 690 L 720 770 Z" fill="#f2ecdf" stroke="#cfc6b6" strokeWidth={4} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={398 + i * 56} y={790} width={26} height={430} fill="#ffffff" stroke="#d8d0c0" strokeWidth={2} />
      ))}
      <rect x={500} y={1100} width={80} height={140} fill="#5b3a20" />
      {/* lawn + fountain */}
      <rect x={0} y={1240} width={1080} height={680} fill="#0f2a1c" />
      <ellipse cx={540} cy={1420} rx={260} ry={60} fill="#1b3f5e" stroke="#cfc6b6" strokeWidth={6} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${540 + (i - 1) * 30} 1410 Q ${540 + (i - 1) * 70} ${1300 - 20 * Math.sin(f / 8 + i)} ${540 + (i - 1) * 110} 1410`} stroke="rgba(200,235,255,.6)" strokeWidth={4} fill="none" />
      ))}
      <rect x={0} y={1240} width={1080} height={680} fill="url(#sdShade)" opacity={0.0} />
    </svg>
  );
};

export const PM: React.FC = () => {
  const f = useCurrentFrame();
  const c = { from: scenes().pm, pm: at("प्रधानमन्त्रीज्यू,"), euta: at("एउटा Genuine"), genuine: at("Genuine"), sugg: at("Suggestion"), to: scenes().dreams };
  const push = interpolate(f, [c.from, c.to], [1.0, 1.08], clamp);
  const card = useIn(c.euta - 4, 16, 140);
  return (
    <AbsoluteFill>
      {has(SD) ? (
        <>
          <Media src={SD} dur={c.to - c.from} zoom={[1.6, 1.7]} blur={26} grade="night" />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,9,20,.6), rgba(10,16,40,.35) 50%, rgba(4,9,20,.75))" }} />
          <div style={{ position: "absolute", left: 40, top: 700, width: 1000, height: 640, borderRadius: 26, overflow: "hidden", boxShadow: "0 40px 100px -30px rgba(0,0,0,.9)", border: "1.5px solid rgba(255,255,255,.2)" }}>
            <Media src={SD} dur={c.to - c.from} zoom={[1.02, 1.1]} pan={[0, -20]} grade="warm" style={{ filter: "brightness(.92) sepia(.12)" }} />
          </div>
          <Src style={{ position: "absolute", left: 40, top: 1356 }}>सिंहदरबार, काठमाडौं (२०१४) · तस्बिर: Krish Dulal, CC BY-SA 3.0 (Wikimedia Commons)</Src>
        </>
      ) : (
        <>
          <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 60%" }}>
            <SinghaDurbar f={f} />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,9,20,.55) 0%, rgba(4,9,20,0) 35%, rgba(4,9,20,0) 70%, rgba(4,9,20,.6) 100%)" }} />
          <Note style={{ left: 40, top: 1500 }}>सिंहदरबार · चित्रण</Note>
        </>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 270, display: "flex", justifyContent: "center" }}>
        <Pop text="प्रधानमन्त्रीज्यू," at={c.pm} size={104} color="#fff" glow="rgba(255,230,168,.35)" />
      </div>
      {f >= c.euta - 4 ? (
        <div style={{ position: "absolute", left: 110, right: 110, top: 430, padding: "28px 34px 34px", borderRadius: 30, background: "rgba(255,253,248,.16)", backdropFilter: "blur(18px) saturate(140%)", border: "1.5px solid rgba(255,255,255,.35)", opacity: Math.min(1, card * 1.4), transform: `translateY(${(1 - card) * 50}px)`, textAlign: "center" }}>
          <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 18px", alignItems: "baseline" }}>
            <Pop text="एउटा" at={c.euta} size={70} color="#fff" />
            <Pop text="Genuine" at={c.genuine} size={70} color={L.cyanHi} />
            <Pop text="Suggestion छ।" at={c.sugg} size={70} color={L.yellow} />
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- S11 big dreams vs basics
// "अहिले नै नेपाललाई दक्षिण एसियाकै सबैभन्दा विकसित देश बनाइहाल्नुपर्दैन। त्यो केही वर्षपछि बनाउँला।"
// Golden Kathmandu aerial (stock) with a #१ dream badge; on "बनाइहाल्नुपर्दैन" the badge is boxed away
// for "केही वर्षपछि", the city drains to grey: "ठूला सपना छन्। / तर Basic सुविधा खै?"
export const Dreams: React.FC = () => {
  const f = useCurrentFrame();
  const c = { from: scenes().dreams, dakshin: at("दक्षिण"), sabai: at("सबैभन्दा"), desh: at("देश बनाइहाल्नुपर्दैन।"), parda: at("बनाइहाल्नुपर्दैन।"), tyo: at("त्यो केही"), barsa: at("वर्षपछि"), to: scenes().sms };
  const grey = ramp(f, c.parda, c.tyo + 6, ease.inOut);
  const badge = useIn(c.sabai, 10, 200);
  const away = ramp(f, c.parda + 2, c.parda + 14, ease.inOut);
  return (
    <AbsoluteFill>
      <Media src="silicon-valley/kathmandu-aerial-sunset-haze.mp4" from={8} dur={c.to - c.from} zoom={[1.08, 1.22]} grade="warm" style={{ filter: `saturate(${1 - grey * 0.85}) brightness(${1 - grey * 0.45})` }} fallback={<AbsoluteFill style={{ background: "linear-gradient(180deg,#f0b070,#3a3a6a)" }} />} />
      <AbsoluteFill style={{ background: `radial-gradient(70% 45% at 50% 40%, rgba(255,207,74,${0.28 * (1 - grey)}), rgba(0,0,0,0) 70%), linear-gradient(180deg, rgba(4,9,20,.55), rgba(4,9,20,.05) 40%, rgba(4,9,20,.65))` }} />
      {f < c.parda + 16 ? <Motes n={30} color="rgba(255,226,160,.9)" seed={31} amount={1 - away} /> : null}
      <Note style={{ left: 40, top: 1500 }}>काठमाडौं · स्टक भिडियो (Pexels)</Note>
      <div style={{ position: "absolute", left: 40, right: 40, top: 260, display: "flex", flexDirection: "column", alignItems: "center", opacity: 1 - away, transform: `translateY(${-away * 80}px)` }}>
        <Pop text="दक्षिण एसियाकै" at={c.dakshin} size={78} color="#fff" />
        <Pop text={"सबैभन्दा विकसित\nदेश"} at={c.sabai} size={110} color={L.yellow} glow="rgba(255,207,74,.5)" />
      </div>
      {f >= c.sabai ? (
        <div style={{ position: "absolute", left: 390, top: 640, width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, #fff3c4 0%, #ffcf4a 45%, #b8862f 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 150, color: L.ink, boxShadow: "0 0 80px rgba(255,207,74,.7)", transform: `scale(${interpolate(badge, [0, 1], [0.2, 1]) * (1 - away * 0.7)}) translate(${away * 900}px, ${away * -200}px) rotate(${away * 40}deg)`, opacity: 1 - away }}>#१</div>
      ) : null}
      {f >= c.parda ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <Pop text="ठूला सपना छन्।" at={c.parda + 4} size={96} color="#fff" />
          <div style={{ padding: "6px 22px 10px", borderRadius: 999, background: "rgba(6,11,24,.6)", border: "1px solid rgba(255,255,255,.25)", fontFamily: F.dev, fontWeight: 700, fontSize: 40, color: L.text, opacity: ramp(f, c.barsa, c.barsa + 8) }}>⏳ केही वर्षपछि…</div>
          <div style={{ height: 40 }} />
          <Pop text={"तर Basic सुविधा\nखै?"} at={c.tyo} size={110} color={L.yellow} glow="rgba(255,207,74,.35)" />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- S12 lights back + proposed SMS
// "पहिला बेलुका घर फर्किँदा बत्ती होस्। बत्ती गए किन गयो, कतिबेला आउँछ भन्ने एउटा SMS आओस्।"
export const smsCues = () => ({
  from: scenes().sms,
  ghar: at("घर फर्किँदा"),
  hos: at("होस्।"),
  batti2: at("बत्ती गए"),
  kin: at("किन गयो,"),
  kati: at("कतिबेला"),
  bhanne: at("भन्ने एउटा SMS"),
  sms: at("SMS"),
  to: scenes().flood,
});

const FLOW = ["समस्या पत्ता लाग्यो", "प्रभावित क्षेत्र पहिचान", "Automatic SMS", "मर्मतको Update"];
const SMS_LINES = ["तपाईंको क्षेत्रमा प्राविधिक समस्या आएको छ।", "मर्मत कार्य भइरहेको छ।", "अनुमानित सेवा सञ्चालन समय", "बेलुका ७:३० बजे।"];

export const Sms: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = smsCues();
  const lit = (d: number) => lightAt(f, [[c.hos + d, 1]], 0);
  const homesOut = ramp(f, c.batti2 - 6, c.batti2 + 6, ease.inOut);
  const phoneIn = useIn(c.batti2 - 4);
  const flowAt = [c.batti2 + 2, c.kin, c.kati + 6, c.sms];
  const bubble = spring({ frame: f - (c.batti2 + 8), fps, config: { damping: 14, stiffness: 200 } });
  return (
    <AbsoluteFill>
      <NightBg tint="rgba(255,207,74,.10)" />
      {/* the three homes, lights back on */}
      {homesOut < 1 ? (
        <AbsoluteFill style={{ opacity: 1 - homesOut, transform: `scale(${1 - homesOut * 0.06})` }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", gap: 18, alignItems: "baseline", zIndex: 2 }}>
            <Pop text="पहिला बेलुका घर फर्किँदा" at={c.from + 2} size={56} color="#fff" />
            <Pop text="बत्ती होस्।" at={c.hos} size={64} color={L.yellow} glow="rgba(255,207,74,.5)" />
          </div>
          <Panel top={330} at={c.from} label="खाना पकाउने बेला" lit={lit(0)}>
            <Kitchen f={f} lit={lit(0)} react={0} id="kt2" />
          </Panel>
          <Panel top={750} at={c.from + 4} label="पढ्ने बेला" lit={lit(4)}>
            <Study f={f} lit={lit(4)} react={0} id="st2" />
          </Panel>
          <Panel top={1170} at={c.from + 8} label="अफिसबाट फर्किने बेला" lit={lit(8)}>
            <Entry f={f} t0={c.from - 10} lit={lit(8)} react={0} id="en2" shoes={false} smile={ramp(f, c.hos + 10, c.hos + 20)} />
          </Panel>
          <Zap at={c.hos} color="#fff1c8" max={0.22} />
        </AbsoluteFill>
      ) : null}

      {/* the proposed SMS and process */}
      {f >= c.batti2 - 4 ? (
        <AbsoluteFill style={{ opacity: Math.min(1, phoneIn * 1.4) }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <Pop text="किन गयो? कतिबेला आउँछ?" at={c.kin} size={66} color="#fff" />
          </div>
          <div style={{ position: "absolute", left: 50, top: 380, width: 470, height: 960, borderRadius: 60, background: "#0b0f18", border: "6px solid #2a3248", boxShadow: "0 40px 100px -20px rgba(0,0,0,.9), 0 0 120px -30px rgba(255,207,74,.4)", transform: `translateY(${(1 - phoneIn) * 120}px)` }}>
            <div style={{ position: "absolute", inset: 14, borderRadius: 48, overflow: "hidden", background: "linear-gradient(180deg, #1b2c4c, #0a1428)" }}>
              <div style={{ position: "absolute", left: "50%", top: 14, width: 110, height: 30, marginLeft: -55, borderRadius: 20, background: "#000" }} />
              <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: F.dev, fontWeight: 700, fontSize: 26, color: "#9fb0cf" }}>सन्देश</div>
              {f >= c.batti2 + 8 ? (
                <div style={{ position: "absolute", left: 22, right: 22, top: 130, padding: "22px 24px 26px", borderRadius: 30, background: "rgba(255,253,248,.96)", transform: `scale(${bubble})`, transformOrigin: "20% 0%" }}>
                  <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 38, color: L.ink, marginBottom: 10 }}>विद्युत् सेवा अपडेट</div>
                  {SMS_LINES.map((t, i) => {
                    const a = c.batti2 + 14 + i * 12;
                    return (
                      <div key={t} style={{ fontFamily: F.dev, fontWeight: i === 3 ? 800 : 600, fontSize: i === 3 ? 42 : 33, lineHeight: 1.28, color: i === 3 ? "#0b7a4b" : "#33405e", opacity: ramp(f, a, a + 6), transform: `translateY(${(1 - ramp(f, a, a + 8)) * 10}px)`, marginTop: i === 2 ? 10 : 2 }}>{t}</div>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </div>
          <Note tone="yellow" style={{ left: 90, top: 1360 }}>प्रस्तावित SMS नमुना</Note>
          {/* the process */}
          <div style={{ position: "absolute", left: 560, right: 40, top: 400 }}>
            <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 28, color: L.cyanHi, marginBottom: 18 }}>प्रस्तावित प्रक्रिया</div>
            {FLOW.map((t, i) => {
              const a = flowAt[i];
              const p = spring({ frame: f - a, fps, config: { damping: 14, stiffness: 200 } });
              return f >= a - 1 ? (
                <div key={t}>
                  {i > 0 ? <div style={{ marginLeft: 46, width: 4, height: 54 * ramp(f, a - 4, a + 2), background: `linear-gradient(180deg, ${L.cyan}, rgba(57,216,255,.3))`, boxShadow: `0 0 10px ${L.cyan}` }} /> : null}
                  <div style={{ padding: "18px 22px 22px", borderRadius: 24, background: i === 2 ? "rgba(255,207,74,.16)" : "rgba(10,20,44,.65)", border: `1.5px solid ${i === 2 ? "rgba(255,207,74,.7)" : "rgba(166,241,255,.4)"}`, fontFamily: /^[\x00-\x7F\s]+$/.test(t) ? F.en : F.dev, fontWeight: 800, fontSize: 40, color: i === 2 ? L.yellow : "#fff", transform: `translateX(${(1 - p) * 60}px)`, opacity: Math.min(1, p * 1.5) }}>{t}</div>
                </div>
              ) : null;
            })}
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- S13 Bhotekoshi
// "यो जाडोमा भोटेकोशीका बाढीपीडितले न्यानो छानामुनि सुत्न पाऊन्।"
// The In-Depth Story winter clip goes here when the user sends it (IDS_CLIP). Until then: the real
// Onlinekhabar shelter photo (credit NAN, cropped clear of the interview portraits) and Kantipur's
// NDRRMA figures, marked; snow falling; a warm roof drawn on "न्यानो छानामुनि".
export const IDS_CLIP = "loadshedding/ids-bhotekoshi-winter.mp4";
export const floodCues = () => ({
  from: scenes().flood,
  jado: at("जाडोमा भोटेकोशीका"),
  bhote: at("भोटेकोशीका"),
  badhi: at("बाढीपीडितले"),
  nyano: at("न्यानो"),
  chana: at("छानामुनि"),
  sutna: at("सुत्न"),
  to: scenes().people,
});

const Snow: React.FC<{ n?: number }> = ({ n = 70 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: n }).map((_, i) => {
        const sp = 1.5 + rand(i * 2.1) * 3;
        const y = (rand(i * 4.7) * 1920 + f * sp) % 1980 - 40;
        const x = (rand(i * 1.3) * 1080 + Math.sin(f / 30 + i) * 30) % 1080;
        return <circle key={i} cx={x} cy={y} r={2 + rand(i * 6.1) * 4} fill="#eaf4ff" opacity={0.35 + rand(i) * 0.5} />;
      })}
    </svg>
  );
};

export const Flood: React.FC = () => {
  const f = useCurrentFrame();
  const c = floodCues();
  const ids = has(IDS_CLIP);
  const photo = useIn(c.from + 2, 16, 140);
  const para = useIn(c.badhi - 4, 16, 150);
  const roof = ramp(f, c.nyano - 2, c.chana + 6, ease.inOut);
  return (
    <AbsoluteFill>
      {ids ? (
        <Media src={IDS_CLIP} dur={c.to - c.from} zoom={[1.0, 1.06]} grade="cool" volume={0} />
      ) : (
        <>
          <Media src={`${CAP}kantipur-bhotekoshi-holding-centre-photo-original.jpg`} dur={c.to - c.from} zoom={[1.15, 1.25]} grade="cool" blur={22} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,16,34,.7), rgba(6,16,34,.55) 50%, rgba(4,9,20,.85))" }} />
        </>
      )}
      <Snow />
      {!ids ? (
        <>
          <div style={{ position: "absolute", left: 40, top: 250, opacity: Math.min(1, photo * 1.4), transform: `translateY(${(1 - photo) * 60}px)` }}>
            <Doc src={`${CAP}onlinekhabar-bhotekoshi-shelters-photo.png`} srcW={1242} srcH={770} w={1000} h={520} style={paper} bg="#111" keys={[{ at: c.from, r: [310, 150, 620, 322] }, { at: c.from + 4, r: [340, 170, 560, 291], dur: Math.max(10, c.to - c.from - 4) }]} />
            <Src at={c.from + 6} style={{ marginTop: 10 }}>भोटेकोशी बाढी प्रभावितको अस्थायी बास · Photo Credit: NAN · अनलाइनखबर, पुस १, २०८३</Src>
          </div>
          {f >= c.badhi - 4 ? (
            <div style={{ position: "absolute", left: 40, top: 840, opacity: Math.min(1, para * 1.4), transform: `translateY(${(1 - para) * 50}px)` }}>
              <Doc src={`${CAP}kantipur-bhotekoshi-qa-16-centres-1828-para.png`} srcW={1254} srcH={653} w={1000} h={310} style={paper} keys={[{ at: c.badhi, r: [0, 120, 1254, 389] }]} marks={[{ at: c.badhi + 6, r: [430, 228, 740, 86] }, { at: c.badhi + 14, r: [20, 323, 600, 86] }]} />
              <Src at={c.badhi} style={{ marginTop: 10 }}>स्रोत: कान्तिपुर, मंसिर २९, २०८३ (राष्ट्रिय विपद् जोखिम न्यूनीकरण तथा व्यवस्थापन प्राधिकरणको तथ्यांक)</Src>
            </div>
          ) : null}
        </>
      ) : (
        <Note style={{ left: 40, top: 250 }}>स्रोत: In-Depth Story</Note>
      )}
      {/* the warm roof */}
      <svg width={1080} height={400} viewBox="0 0 1080 400" style={{ position: "absolute", left: 0, top: 1150 }}>
        <path d="M 300 210 L 540 70 L 780 210" fill="none" stroke={L.warm} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={600} strokeDashoffset={600 * (1 - roof)} style={{ filter: `drop-shadow(0 0 ${20 * roof}px ${L.warm})` }} />
        <ellipse cx={540} cy={230} rx={260 * roof} ry={70 * roof} fill={`rgba(255,200,107,${0.22 * roof})`} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1375, display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
        <Pop text="यो जाडोमा" at={c.jado} size={60} color="#eaf4ff" />
        <Pop text="एउटा न्यानो छानो।" at={c.nyano} size={92} color={L.warm} glow="rgba(255,200,107,.5)" />
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- S14 listen
// "कहिलेकाहीँ जनतामाझ आएर उनीहरूको Frustration पनि सुनिदिनुस्। देशमा अभिभावक छ भन्ने Feel गराइदिनुस्।"
export const People: React.FC = () => {
  const f = useCurrentFrame();
  const c = { from: scenes().people, janta: at("जनतामाझ"), frus: at("Frustration"), suni: at("सुनिदिनुस्।"), desh: at("देशमा अभिभावक"), abhi: at("अभिभावक"), feel: at("Feel"), to: scenes().stunt };
  const bubbles: [string, number, number, number][] = [
    ["बत्ती कहिले आउँछ?", 90, 560, c.frus],
    ["कसलाई भन्ने?", 560, 700, c.frus + 6],
    ["बिल त तिरेकै छौँ!", 140, 860, c.frus + 12],
  ];
  const warm = ramp(f, c.abhi - 4, c.feel + 10, ease.inOut);
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      {f < c.desh ? (
        <Media src="loadshedding/kathmandu-evening-market-lane-lights-high-angle-vertical.mp4" from={1} dur={c.desh - c.from} zoom={[1.04, 1.14]} grade="night" />
      ) : (
        <Media src="emergency-response/kathmandu-aerial-rooftops-hills-morning.mp4" from={1} dur={c.to - c.desh} zoom={[1.1, 1.22]} grade="warm" style={{ filter: `saturate(${0.6 + 0.5 * warm})` }} />
      )}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(4,9,20,.6), rgba(4,9,20,.1) 40%, rgba(4,9,20,.7)), radial-gradient(70% 50% at 50% 55%, rgba(255,200,107,${0.25 * warm}), rgba(0,0,0,0) 70%)` }} />
      <Note style={{ left: 40, top: 1500 }}>काठमाडौं · स्टक भिडियो (Pexels)</Note>
      {f < c.desh
        ? bubbles.map(([t, x, y, a], i) => {
            const p = spring({ frame: f - a, fps, config: { damping: 12, stiffness: 220 } });
            return f >= a ? (
              <div key={t} style={{ position: "absolute", left: x, top: y, padding: "16px 26px 20px", borderRadius: 30, borderBottomLeftRadius: i % 2 ? 30 : 6, borderBottomRightRadius: i % 2 ? 6 : 30, background: "rgba(255,253,248,.94)", color: L.ink, fontFamily: F.dev, fontWeight: 800, fontSize: 44, transform: `scale(${p}) translateY(${Math.sin(f / 12 + i) * 4}px)`, transformOrigin: i % 2 ? "100% 100%" : "0% 100%", boxShadow: "0 20px 50px -10px rgba(0,0,0,.6)" }}>{t}</div>
            ) : null;
          })
        : null}
      {f >= c.frus && f < c.desh ? <Note style={{ left: 90, top: 1010 }}>जनताको आवाज · प्रतीकात्मक</Note> : null}
      <div style={{ position: "absolute", left: 40, right: 40, top: 260, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {f < c.desh ? (
          <>
            <Pop text="जनताको कुरा" at={c.janta} size={92} color="#fff" />
            <Pop text="सुनिदिनुस्।" at={c.suni} size={110} color={L.yellow} glow="rgba(255,207,74,.4)" />
          </>
        ) : (
          <>
            <Pop text="देशमा अभिभावक छ भन्ने" at={c.desh} size={76} color="#fff" />
            <Pop text="महसुस गराइदिनुस्।" at={c.feel} size={96} color={L.warm} glow="rgba(255,200,107,.5)" />
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- S15 speech, dream, stunt
// "ठूला कुरा गर्ने, सपना देखाउने अनि Stunt गर्ने सरकार त हामीले धेरै देखिसक्यौँ।"
// An illustrated stage (no real person): podium and microphones, a dream bubble, camera flashes; then
// the same stage repeats on a wall of screens: "धेरै देखिसक्यौँ".
const Stage: React.FC<{ f: number; flash: number }> = ({ f, flash }) => (
  <svg width={1080} height={1200} viewBox="0 0 1080 1200">
    <defs>
      <radialGradient id="stSpot" cx="50%" cy="20%" r="70%">
        <stop offset="0" stopColor="rgba(255,240,200,.55)" />
        <stop offset="1" stopColor="rgba(255,240,200,0)" />
      </radialGradient>
    </defs>
    <rect width={1080} height={1200} fill="#0a1022" />
    <path d="M 340 0 L 740 0 L 900 1000 L 180 1000 Z" fill="url(#stSpot)" />
    {/* bunting */}
    {Array.from({ length: 14 }).map((_, i) => (
      <path key={i} d={`M ${i * 80} 90 L ${i * 80 + 80} 90 L ${i * 80 + 40} 150 Z`} fill={i % 2 ? "#c4122f" : "#1d3a8a"} opacity={0.8} />
    ))}
    {/* silhouette speaker */}
    <g transform={`translate(540 520) rotate(${Math.sin(f / 7) * 3})`}>
      <circle cx={0} cy={-150} r={60} fill="#05070e" />
      <path d="M -110 -80 Q 0 -120 110 -80 L 130 120 L -130 120 Z" fill="#05070e" />
      <path d={`M 100 -60 L ${190 + Math.sin(f / 5) * 20} ${-170 + Math.cos(f / 5) * 20}`} stroke="#05070e" strokeWidth={34} strokeLinecap="round" />
    </g>
    {/* podium + mics */}
    <path d="M 380 620 L 700 620 L 660 940 L 420 940 Z" fill="#3a2a1a" stroke="#6b4a2a" strokeWidth={6} />
    <rect x={380} y={600} width={320} height={30} fill="#6b4a2a" />
    {[-60, -20, 20, 60].map((d, i) => (
      <g key={i}>
        <line x1={540 + d} y1={600} x2={540 + d * 0.6} y2={520} stroke="#222" strokeWidth={6} />
        <rect x={540 + d * 0.6 - 12} y={500} width={24} height={34} rx={10} fill={["#e23b3b", "#2a7ad8", "#f2b632", "#3ab76a"][i]} />
      </g>
    ))}
    {/* crowd backs */}
    {Array.from({ length: 16 }).map((_, i) => (
      <g key={i} transform={`translate(${30 + i * 68} ${1080 + (i % 2) * 30})`}>
        <circle cx={0} cy={-60} r={34} fill="#111830" />
        <rect x={-46} y={-30} width={92} height={160} rx={40} fill="#111830" />
      </g>
    ))}
    {/* camera flashes */}
    {flash > 0
      ? Array.from({ length: 6 }).map((_, i) => {
          const on = (Math.floor(f / 2) + i * 3) % 7 === 0;
          return on ? <circle key={i} cx={120 + i * 170} cy={980 + (i % 2) * 50} r={40} fill="#fff" opacity={0.9 * flash} style={{ filter: "blur(6px)" }} /> : null;
        })
      : null}
  </svg>
);

export const Stunt: React.FC = () => {
  const f = useCurrentFrame();
  const c = { from: scenes().stunt, thula: at("ठूला"), sapana: at("सपना देखाउने"), stunt: at("Stunt"), sarkar: at("सरकार"), hamile: at("हामीले"), dherai: at("धेरै देखिसक्यौँ।"), to: scenes().vote };
  const wall = ramp(f, c.hamile - 2, c.dherai + 8, ease.inOut);
  const sh = useShake([c.stunt], 18, 12);
  const n = 3;
  const s = 1 - wall * (1 - 1 / n);
  const { fps } = useVideoConfig();
  const st = spring({ frame: f - c.stunt, fps, config: { damping: 9, stiffness: 260 } });
  return (
    <AbsoluteFill style={{ background: "#03060e", transform: `translate(${sh.x}px, ${sh.y}px)` }}>
      <div style={{ position: "absolute", left: 0, top: 360, width: 1080, height: 1200 }}>
        {Array.from({ length: n * n }).map((_, i) => {
          const cx = (i % n) - 1;
          const cy = Math.floor(i / n) - 1;
          const center = cx === 0 && cy === 0;
          if (!center && wall <= 0) return null;
          return (
            <div key={i} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1200, transform: `translate(${cx * 1080 * s}px, ${cy * 1200 * s}px) scale(${s})`, transformOrigin: "50% 50%", opacity: center ? 1 : wall, filter: center ? "none" : "saturate(.6) brightness(.8)", border: wall > 0 ? `${8 / s}px solid #1a2238` : "none", boxSizing: "border-box", overflow: "hidden" }}>
              <Stage f={f + i * 7} flash={f >= c.stunt ? 1 : 0} />
            </div>
          );
        })}
      </div>
      <Note style={{ left: 40, top: 1500 }}>चित्रण · कुनै व्यक्ति विशेष होइन</Note>
      {/* dream bubble */}
      {f >= c.sapana && f < c.hamile ? (
        <div style={{ position: "absolute", left: 600, top: 470, padding: "20px 30px 26px", borderRadius: 60, background: "rgba(255,253,248,.92)", color: L.ink, fontFamily: F.dev, fontWeight: 800, fontSize: 40, transform: `scale(${ramp(f, c.sapana, c.sapana + 8, ease.out)})`, transformOrigin: "0% 100%", textAlign: "center", lineHeight: 1.2 }}>
          ✨ विकसित देश
          <br />✨ स्मार्ट सिटी
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 240, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 26 }}>
        <Pop text="भाषण।" at={c.thula} size={92} color="#fff" />
        <Pop text="सपना।" at={c.sapana} size={92} color={L.cyanHi} />
        {f >= c.stunt ? (
          <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 92, color: L.red, letterSpacing: 2, border: `8px solid ${L.red}`, borderRadius: 16, padding: "0 18px 4px", transform: `rotate(-8deg) scale(${interpolate(st, [0, 1], [2.4, 1])})`, opacity: Math.min(1, st * 2), textShadow: "0 0 30px rgba(255,59,59,.5)" }}>STUNT</div>
        ) : null}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, display: "flex", justifyContent: "center" }} />
      {f >= c.hamile ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", justifyContent: "center" }}>
          <Pop text="धेरै देखिसक्यौँ।" at={c.dherai} size={84} color={L.yellow} glow="rgba(255,207,74,.4)" />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- S15b the vote
// "तपाईंहरूलाई यति धेरै आशा गरेर जिताएको त केही फरक महसुस गर्न पाइन्छ भनेर हो नि।"
const BallotBox: React.FC<{ f: number; drop: number; fill: number }> = ({ f, drop, fill }) => {
  const y = interpolate(drop, [0, 1], [-260, 120], clamp);
  return (
    <svg width={700} height={760} viewBox="0 0 700 760">
      <defs>
        <linearGradient id="bbBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="rgba(220,235,255,.35)" />
          <stop offset="1" stopColor="rgba(120,150,200,.18)" />
        </linearGradient>
      </defs>
      {/* ballots inside */}
      {Array.from({ length: 22 }).map((_, i) => {
        const show = i / 22 < fill;
        return show ? <rect key={i} x={140 + rand(i * 3.1) * 380} y={650 - rand(i * 1.7) * 220 * fill} width={90} height={56} rx={6} fill="#fffdf8" opacity={0.85} transform={`rotate(${(rand(i) - 0.5) * 60} ${185 + rand(i * 3.1) * 380} ${678 - rand(i * 1.7) * 220 * fill})`} /> : null;
      })}
      <rect x={100} y={300} width={500} height={420} rx={20} fill="url(#bbBody)" stroke="rgba(220,235,255,.7)" strokeWidth={5} />
      <rect x={80} y={270} width={540} height={50} rx={12} fill="#2b3f6b" />
      <rect x={250} y={286} width={200} height={16} rx={8} fill="#0a1022" />
      {/* the ballot dropping in */}
      {drop < 1 ? (
        <g transform={`translate(350 ${y}) rotate(${Math.sin(f / 6) * 4})`}>
          <rect x={-90} y={-60} width={180} height={120} rx={8} fill="#fffdf8" stroke="#c9d3e6" strokeWidth={3} />
          <circle cx={0} cy={0} r={30} fill="none" stroke="#c4122f" strokeWidth={7} /><circle cx={0} cy={0} r={12} fill="#c4122f" />
        </g>
      ) : null}
      <circle cx={350} cy={510} r={120 * fill} fill={`rgba(255,207,74,${0.12 * fill})`} />
    </svg>
  );
};

export const Vote: React.FC = () => {
  const f = useCurrentFrame();
  const c = { from: scenes().vote, tapai: at("तपाईंहरूलाई"), asha: at("आशा"), jita: at("जिताएको"), keh: at("केही फरक"), mahasus: at("महसुस गर्न पाइन्छ"), pain: at("पाइन्छ"), to: scenes().end };
  const drop = ramp(f, c.jita - 14, c.jita + 4, ease.in);
  const fill = interpolate(f, [c.from, c.jita + 4, c.to], [0.2, 0.75, 0.85], clamp);
  const glow = ramp(f, c.asha - 2, c.asha + 10);
  return (
    <AbsoluteFill>
      <NightBg tint={`rgba(255,207,74,${0.08 + 0.1 * glow})`} />
      <Media src="loadshedding/stills/nepal-kavre-2013-election-long-voter-queue.jpg" dur={c.to - c.from} zoom={[1.35, 1.5]} pan={[60, -60]} grade="warm" style={{ filter: `brightness(${0.55 + 0.25 * glow}) saturate(.9)` }} fallback={null} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,9,20,.7) 0%, rgba(4,9,20,.15) 30%, rgba(4,9,20,.35) 55%, rgba(4,9,20,.92) 80%)" }} />
      <Motes n={26} color="rgba(255,226,160,.8)" seed={41} amount={glow} />
      <div style={{ position: "absolute", left: 250, top: 700, transform: "scale(.82)", transformOrigin: "50% 0%" }}>
        <BallotBox f={f} drop={drop} fill={fill} />
      </div>
      <Src style={{ position: "absolute", left: 40, top: 1520 }}>२०१३ (२०७०) को निर्वाचन, काभ्रे · तस्बिर: Krish Dulal, CC BY-SA 3.0 · मतपेटिका: चित्रण</Src>
      <div style={{ position: "absolute", left: 40, right: 40, top: 250, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
        <Pop text="तपाईंहरूलाई" at={c.tapai} size={70} color="#fff" />
        <div style={{ display: "flex", gap: 18, alignItems: "baseline" }}>
          <Pop text="यति धेरै" at={c.tapai + 18} size={70} color="#fff" />
          <Pop text="आशा" at={c.asha} size={96} color={L.yellow} glow="rgba(255,207,74,.55)" />
          <Pop text="गरेर" at={c.asha + 6} size={70} color="#fff" />
        </div>
        <Pop text="जिताएको…" at={c.jita} size={84} color={L.cyanHi} />
      </div>
      {f >= c.keh ? (
        <div style={{ position: "absolute", left: 40, right: 40, top: 1330, display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 26 }}>
            <Pop text="केही फरक" at={c.keh} size={70} color="#fff" />
            <Pop text="महसुस" at={c.mahasus} size={92} color={L.warm} glow="rgba(255,200,107,.6)" />
          </div>
          <Pop text="गर्न पाइन्छ कि?" at={c.pain} size={70} color="#fff" />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- S16 the valley lights up again
// "देश विकसित हुँदै छ भन्ने भाषण धेरै सुन्यौँ प्रधानमन्त्रीज्यू। अब यही देशमा बाँच्न अलिकति सहज हुँदै छ भन्ने
// महसुस पनि गर्न पाऔँ।" The valley, dark; from "अब" the neighbourhoods come back one by one; the camera
// pulls back to the whole lit valley. Hold.
const ORDER = [5, 3, 6, 4, 7, 1, 0, 2];
export const End: React.FC = () => {
  const f = useCurrentFrame();
  const c = { from: scenes().end, desh: at("देश विकसित हुँदै"), bhashan: at("भाषण धेरै"), pm: at("प्रधानमन्त्रीज्यू।"), ab: at("अब यही"), banchna: at("बाँच्न"), sahaj: at("सहज"), mahasus: at("महसुस पनि"), paun: at("पाऔँ।"), to: scenes().cta };
  const lvl = Array.from({ length: 8 }).map((_, i) => lightAt(f, [[c.ab + 2 + ORDER.indexOf(i) * 8, 1]], 0));
  const pull = ramp(f, c.ab, c.to - 10, ease.inOut);
  const cam = { s: interpolate(pull, [0, 1], [1.45, 1.0]), fx: interpolate(pull, [0, 1], [560, 540]), fy: interpolate(pull, [0, 1], [1180, 1000]) };
  const first = 1 - ramp(f, c.ab - 6, c.ab + 4);
  return (
    <AbsoluteFill>
      <Valley lvl={lvl} cam={cam} showPole={false} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,5,14,.7) 0%, rgba(2,5,14,0) 40%)" }} />
      {lvl.map((v, i) => (f >= c.ab + 2 + ORDER.indexOf(i) * 8 && f < c.ab + 10 + ORDER.indexOf(i) * 8 ? <Zap key={i} at={c.ab + 2 + ORDER.indexOf(i) * 8} color="#fff1c8" max={0.08} /> : null))}
      <div style={{ position: "absolute", left: 40, right: 40, top: 250, display: "flex", flexDirection: "column", alignItems: "center", opacity: first, transform: `translateY(${(1 - first) * -40}px)` }}>
        <Pop text="देश विकसित हुँदै छ भन्ने" at={c.desh} size={72} color="#fff" />
        <Pop text="भाषण धेरै सुन्यौँ।" at={c.bhashan} size={88} color={L.cyanHi} />
      </div>
      {f >= c.ab - 2 ? (
        <div style={{ position: "absolute", left: 40, right: 40, top: 250, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
          <Pop text="अब यही देशमा बाँच्न" at={c.ab} size={74} color="#fff" />
          <Pop text="अलिकति सहज हुँदै छ भन्ने" at={c.sahaj - 8} size={74} color="#fff" />
          <div style={{ display: "flex", gap: 20, alignItems: "baseline" }}>
            <Pop text="महसुस" at={c.mahasus} size={120} color={L.yellow} glow="rgba(255,207,74,.65)" />
            <Pop text="पनि गर्न पाऔँ।" at={c.paun - 6} size={74} color="#fff" />
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- CTA (3.5 s, no voice)
const FEATURES = ["नजिर खोज", "Legal Research", "Legal Drafting", "Case Management"];
export const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = scenes().cta;
  const logo = spring({ frame: f - a, fps, config: { damping: 14, stiffness: 150 } });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(70% 45% at 50% 38%, rgba(57,216,255,.16), rgba(0,0,0,0) 70%), linear-gradient(180deg, #061026, #030814)" }} />
      <Motes n={24} color="rgba(166,241,255,.6)" seed={51} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center" }}>
        <Img src={LOGO_SRC} style={{ width: 520, height: "auto", opacity: Math.min(1, logo * 1.5), transform: `scale(${interpolate(logo, [0, 1], [0.8, 1])})`, filter: "drop-shadow(0 0 1.5px rgba(255,255,255,.95)) drop-shadow(0 0 1.5px rgba(255,255,255,.95)) drop-shadow(0 0 24px rgba(166,241,255,.45))" }} />
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 760, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18 }}>
        {FEATURES.map((t, i) => {
          const p = spring({ frame: f - (a + 10 + i * 5), fps, config: { damping: 14, stiffness: 200 } });
          return (
            <div key={t} style={{ padding: "12px 28px 16px", borderRadius: 999, background: "rgba(10,20,44,.6)", border: "1.5px solid rgba(166,241,255,.4)", color: "#fff", fontFamily: /^[\x00-\x7F\s]+$/.test(t) ? F.en : F.dev, fontWeight: 700, fontSize: 40, opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 30}px)` }}>{t}</div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1030, display: "flex", justifyContent: "center", gap: 22 }}>
        {[
          ["14 Days Free Trial", L.yellow, L.ink],
          ["Book a Free Demo", "rgba(255,255,255,.1)", "#fff"],
        ].map(([t, bg, fg], i) => {
          const p = spring({ frame: f - (a + 34 + i * 6), fps, config: { damping: 12, stiffness: 220 } });
          return (
            <div key={t} style={{ padding: "18px 30px 22px", borderRadius: 22, background: bg, color: fg, border: i ? "1.5px solid rgba(255,255,255,.4)" : "none", fontFamily: F.en, fontWeight: 800, fontSize: 40, transform: `scale(${p})`, boxShadow: i ? "none" : "0 0 40px rgba(255,207,74,.45)" }}>{t}</div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1220, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 64, color: L.cyanHi, opacity: ramp(f, a + 46, a + 56), textShadow: "0 0 30px rgba(57,216,255,.5)" }}>hellowokil.com</div>
    </AbsoluteFill>
  );
};
void VOICE_END;
