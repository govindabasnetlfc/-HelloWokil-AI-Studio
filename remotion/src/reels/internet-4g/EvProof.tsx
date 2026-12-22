import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { Crop, Doc, L } from "./kit";
import { at, scenes } from "./timing";
import { CAP, Chip, Curtain, Glow, GridFloor, Ico, Phone, Sparks, StatusBar, StuckPage, T, keyed, sheet, sp } from "./EvParts";

// S15 "त्यसैले अर्कोपटक रिसाएर मात्रै नबस्नुस्। समय, Location र Screen Recording राख्नुस्। कम्पनीमा Complaint
// गर्नुस्। समाधान नभए नेपाल दूरसञ्चार प्राधिकरणमा उजुरी गर्नुस्।" The phone is illustrative ("उदाहरण").
// Real: ntc.net.np Contact Info (1498 for mobile complaints) and NTA's notice of २०८३/०१/३०.
// Ncell's number was not verified, so none is shown. No officer's personal number appears.
export const proofCues = () => ({
  from: scenes().proof,
  arko: at("अर्कोपटक"),
  risa: at("रिसाएर"),
  nabasnus: at("नबस्नुस्"),
  flip: at("नबस्नुस्") + 2,
  samaya: at("समय, Location"),
  loc: at("Location र"),
  rec: at("Screen Recording"),
  rakhnus: at("राख्नुस्"),
  company: at("कम्पनीमा Complaint"),
  complaint: at("Complaint गर्नुस्"),
  number: at("Complaint गर्नुस्") + 15,
  samadhan: at("समाधान नभए"),
  nepal: at("नेपाल दूरसञ्चार"),
  door: at("दूरसञ्चार प्राधिकरणमा"),
  pradhi: at("प्राधिकरणमा उजुरी"),
  save: at("उजुरी गर्नुस्") - 6,
  to: scenes().suggest,
});
type C = ReturnType<typeof proofCues>;

const NTC = CAP("ntc-official-contact-customer-care.png");
const NTA_M = CAP("nta-notice-consumer-rights-2083-masthead.png");
const NTA = CAP("nta-notice-consumer-rights-2083-notice.png");

// ---------- the phone loses its temper ----------
const Face: React.FC<{ f: number; c: C }> = ({ f, c }) => {
  const k = ramp(f, c.from + 2, c.from + 10);
  return (
    <svg width="100%" height="100%" viewBox="0 0 410 830" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0 }}>
      <rect width={410} height={830} fill={`rgb(${120 + 60 * k + 20 * Math.sin(f / 2)}, 18, 34)`} />
      <g transform={`translate(205 ${380 + Math.sin(f * 1.7) * 4})`}>
        {/* brows */}
        <rect x={-150} y={-150} width={118} height={26} rx={13} fill="#fff" transform={`rotate(${24 * k} -90 -137)`} />
        <rect x={32} y={-150} width={118} height={26} rx={13} fill="#fff" transform={`rotate(${-24 * k} 90 -137)`} />
        {/* eyes: two spinners going round */}
        {[-88, 88].map((x) => (
          <g key={x} transform={`translate(${x} -50) rotate(${f * 14})`}>
            <circle r={40} fill="none" stroke="rgba(255,255,255,.25)" strokeWidth={15} />
            <circle r={40} fill="none" stroke="#fff" strokeWidth={15} strokeLinecap="round" strokeDasharray="90 400" />
          </g>
        ))}
        {/* mouth: gritted loading bar */}
        <rect x={-108} y={74} width={216} height={62} rx={20} fill="#fff" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={-74 + i * 37 - 3} y={78} width={7} height={54} fill="#7a1220" />
        ))}
        <rect x={-104} y={101} width={208} height={7} fill="#7a1220" />
      </g>
      <text x={205} y={640} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={54} fill="#fff">लोड हुँदै…</text>
    </svg>
  );
};

const Fist: React.FC<{ f: number; side: -1 | 1; o: number }> = ({ f, side, o }) => (
  <g transform={`translate(${540 + side * 246} 1050) scale(${side * 1.12} 1.12) rotate(${-34 + Math.sin(f * 1.5 + side) * 17})`} opacity={o}>
    <path d="M0 0 C70 10 120 -40 150 -120" fill="none" stroke="#39496f" strokeWidth={34} strokeLinecap="round" />
    <g transform="translate(158 -158)">
      <rect x={-52} y={-52} width={112} height={100} rx={34} fill="#d99a72" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={-48 + i * 27} y={-62} width={25} height={58} rx={12.5} fill="#e6ab84" stroke="#a56a48" strokeWidth={3} />
      ))}
      <rect x={-60} y={-4} width={72} height={30} rx={15} fill="#e6ab84" stroke="#a56a48" strokeWidth={3} />
      <rect x={-38} y={42} width={84} height={30} rx={10} fill={L.cyan} />
    </g>
  </g>
);

const Checklist: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#f6f9ff,#e3ecfb)" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 84, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 62, color: L.ink }}>प्रमाण</div>
    {["समय", "Location", "Recording"].map((t, i) => (
      <div key={t} style={{ position: "absolute", left: 28, right: 28, top: 214 + i * 172, height: 146, borderRadius: 30, background: "#fff", boxShadow: "0 16px 36px -18px rgba(9,23,47,.45)", display: "flex", alignItems: "center", gap: 22, padding: "0 24px" }}>
        <div style={{ width: 58, height: 58, borderRadius: 16, border: `6px solid ${L.cyan}`, flex: "none" }} />
        <span style={{ fontFamily: i ? F.en : F.dev, fontWeight: 800, fontSize: i ? 46 : 58, color: L.ink, letterSpacing: i ? -1 : 0 }}>{t}</span>
      </div>
    ))}
  </div>
);

const Angry: React.FC<{ f: number; c: C }> = ({ f, c }) => {
  const turn = ramp(f, c.flip, c.flip + 15, ease.inOut);
  const mad = 1 - ramp(f, c.flip - 2, c.flip + 5);
  const jx = Math.sin(f * 2.9) * 9 * mad;
  const jy = Math.cos(f * 3.7) * 6 * mad;
  const front = turn < 0.5;
  const leave = ramp(f, c.samaya - 8, c.samaya + 6, ease.inOut);
  return (
    <AbsoluteFill>
      {/* steam */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 22 }).map((_, i) => {
          const life = 26;
          const t = ((f - c.from + rand(i) * life) % life) / life;
          const side = i % 2 ? 1 : -1;
          const x = 540 + side * (225 + t * 190 + rand(i * 3) * 30);
          const y = 660 - t * 300 + rand(i * 5) * 40;
          return <circle key={i} cx={x + side * 24} cy={y + 60} r={24 + t * 84} fill="#f3f7ff" opacity={0.8 * (1 - t) * mad} style={{ filter: `blur(${6 + t * 12}px)` }} />;
        })}
        <Fist f={f} side={-1} o={mad} />
        <Fist f={f} side={1} o={mad} />
      </svg>
      <AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: "50% 48%" }}>
        <div style={{ position: "absolute", left: 320 + jx - 270 * leave, top: 550 + jy - 130 * leave, width: 440, height: 860 + 150 * leave, transform: `rotateY(${front ? turn * 180 : turn * 180 - 180}deg) scale(${1 + Math.sin(Math.PI * turn) * 0.1 + 0.12 * (1 - leave)})` }}>
          <Phone w={440} h={860 + 150 * leave} glow={front ? "rgba(255,65,77,.6)" : "rgba(49,133,255,.6)"} style={{ left: 0, top: 0 }}>
            {front ? <Face f={f} c={c} /> : <Checklist />}
          </Phone>
        </div>
      </AbsoluteFill>
      <T t="अर्कोपटक…" at={c.arko - 3} y={236} x={62} w={800} size={128} align="left" mode="drop" color={L.cyanHi} out={c.risa - 6} />
      <T t="रिसाएर मात्रै" at={c.risa} y={206} x={62} w={800} size={122} align="left" mode="left" out={c.samaya - 8} />
      <T t="नबस्नुस्।" at={c.nabasnus} y={334} x={62} w={900} size={138} align="left" color={L.yellow} glow="rgba(255,212,71,.35)" mode="left" out={c.samaya - 8} style={{ textShadow: "0 8px 30px rgba(0,0,0,.8)" }} />
    </AbsoluteFill>
  );
};

// ---------- the three steps: a rail that grows into the final card ----------
const STEPS = ["प्रमाण", "कम्पनी", "प्राधिकरण"];
const COL = [L.cyan, L.yellow, L.green];
const INK = ["#fff", L.ink, "#04281c"];
const Rail: React.FC<{ f: number; c: C }> = ({ f, c }) => {
  const active = f >= c.samadhan - 3 ? 2 : f >= c.company - 3 ? 1 : 0;
  const m = ramp(f, c.save, c.save + 11, ease.inOut);
  const X = [60, 344, 640];
  const W = [266, 278, 380];
  const lines: [string, string][] = [
    ["समय · Location", "Screen Recording"],
    ["Complaint दर्ता", "Complaint Number"],
    ["complain.nta.gov.np", ""],
  ];
  return (
    <>
      {STEPS.map((t, i) => {
        const p = sp(f, c.samaya - 6 + i * 3, { damping: 14, stiffness: 220 });
        const on = i <= active;
        const x = X[i] + (60 - X[i]) * m;
        const y = 232 + (452 + i * 350 - 232) * m;
        const w = W[i] + (960 - W[i]) * m;
        const h = 92 + (300 - 92) * m;
        const pulse = m === 0 ? (i === active ? 1 + 0.02 * Math.sin(f / 3) : 1) : 1 + 0.035 * Math.max(0, Math.sin((f - c.save - 12 - i * 5) / 4)) * ramp(f, c.save + 11, c.save + 13);
        return (
          <div key={t} style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 30 + 14 * m, overflow: "hidden", background: on || m > 0 ? COL[i] : "rgba(169,205,255,.12)", border: on || m > 0 ? "none" : "2px solid rgba(169,205,255,.3)", color: on || m > 0 ? INK[i] : "rgba(201,211,230,.7)", transform: `scale(${p * pulse})`, boxShadow: i === active || m > 0 ? `0 24px 60px -20px ${COL[i]}` : "none" }}>
            <div style={{ position: "absolute", left: 22 + 22 * m, top: (h - (62 + 118 * m)) / 2, width: 62 + 118 * m, height: 62 + 118 * m, borderRadius: "50%", background: "rgba(255,255,255,.94)", color: L.ink, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 46 + 92 * m, lineHeight: 1 }}>
              <span style={{ transform: "translateY(4px)" }}>{["१", "२", "३"][i]}</span>
            </div>
            <div style={{ position: "absolute", left: 98 + 164 * m, top: 14 + 10 * m, fontFamily: F.dev, fontWeight: 800, fontSize: 48 + 54 * m, lineHeight: 1.3, whiteSpace: "nowrap" }}>{t}</div>
            {m > 0 ? (
              <div style={{ position: "absolute", left: 262, top: 160, fontFamily: F.dev, fontWeight: 700, fontSize: i === 2 ? 62 : 48, lineHeight: 1.2, whiteSpace: "nowrap", opacity: ramp(f, c.save + 5, c.save + 10) }}>
                {i === 2 ? <span style={{ fontFamily: F.en, fontWeight: 800, letterSpacing: -1.500 }}>{lines[i][0]}</span> : (<>{lines[i][0]}<br />{lines[i][1]}</>)}
              </div>
            ) : null}
          </div>
        );
      })}
      {m > 0 ? (
        <>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            {[0, 1].map((i) => {
              const p = ramp(f, c.save + 9 + i * 3, c.save + 14 + i * 3);
              return <path key={i} d={`M194 ${748 + i * 350} v${24 * p} m-20 -10 l20 20 l20 -20`} fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={p} />;
            })}
          </svg>
          <div style={{ position: "absolute", left: 60, top: 252, display: "flex", alignItems: "center", gap: 26, opacity: ramp(f, c.save + 4, c.save + 9), transform: `translateX(${(1 - ramp(f, c.save + 3, c.save + 11)) * -200}px)` }}>
            <Ico k="save" s={140} c={L.yellow} />
            <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 168, lineHeight: 1, letterSpacing: 2, color: "#fff" }}>SAVE</span>
          </div>
        </>
      ) : null}
    </>
  );
};

// ---------- step 1: collect ----------
const Item: React.FC<{ f: number; at: number; y: number; icon: "clock" | "pin" | "rec"; title: string; sub: string; c: string; en?: boolean; size: number; h: number; out: number; i: number }> = ({ f, at: a, y, icon, title, sub, c, en, size, h, out, i }) => {
  const s = sp(f, a - 1, { damping: 13, stiffness: 210 });
  if (f < a - 1) return null;
  const fly = ramp(f, out + i * 2, out + 12 + i * 2, ease.in);
  return (
    <div style={{ position: "absolute", left: 512, top: y, width: 516, height: h, borderRadius: 36, background: "#fff", color: L.ink, boxShadow: `0 40px 80px -30px rgba(0,0,0,.8), 0 0 0 5px ${c}`, opacity: Math.min(1, s * 1.6) * (1 - ramp(f, out + 9 + i * 2, out + 13 + i * 2)), transform: `translate(${(1 - s) * -330 - fly * 100}px, ${fly * (1000 - y)}px) scale(${(0.4 + 0.6 * s) * (1 - 0.7 * fly)}) rotate(${(1 - s) * -10}deg)` }}>
      <div style={{ position: "absolute", left: 26, top: 28, width: 112, height: 112, borderRadius: 30, background: c, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: icon === "rec" && f % 14 > 8 ? "scale(.84)" : icon === "pin" ? `translateY(${-8 * Math.abs(Math.sin(f / 5))}px)` : `rotate(${icon === "clock" ? (f - a) * 6 : 0}deg)` }}>
          <Ico k={icon} s={76} c="#fff" bg={c} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 160, top: 24, fontFamily: en ? F.en : F.dev, fontWeight: 800, fontSize: size, lineHeight: en ? 1.08 : 1.2, letterSpacing: en ? -1.500 : 0, whiteSpace: "pre" }}>{title}</div>
      <div style={{ position: "absolute", left: 30, right: 20, bottom: 22, fontFamily: F.dev, fontWeight: 700, fontSize: 40, lineHeight: 1.25, color: "#42557c", whiteSpace: "nowrap" }}>{sub}</div>
      <div style={{ position: "absolute", right: -18, top: -18, width: 70, height: 70, borderRadius: "50%", background: L.green, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${sp(f, a + 8, { damping: 10, stiffness: 260 })})` }}>
        <Ico k="check" s={46} c="#04281c" />
      </div>
    </div>
  );
};

const Collect: React.FC<{ f: number; c: C }> = ({ f, c }) => {
  const recOn = ramp(f, c.rec, c.rec + 5);
  const fail = ramp(f, c.rec + 14, c.rec + 21);
  const out = ramp(f, c.company - 8, c.company + 4, ease.in);
  const secs = Math.max(0, Math.floor((f - c.rec) / 10));
  const phoneTilt = interpolate(f, [c.samaya, c.company], [10, 2], clamp);
  return (
    <AbsoluteFill style={{ perspective: 1700, perspectiveOrigin: "40% 45%" }}>
      <div style={{ position: "absolute", left: 50, top: 420, width: 440, height: 1010, transform: `translateX(${-700 * out}px) rotateY(${phoneTilt + out * 40}deg)` }}>
        <Phone w={440} h={1010} glow={recOn > 0 ? "rgba(255,65,77,.6)" : "rgba(49,133,255,.6)"} style={{ left: 0, top: 0 }}>
          <StuckPage w={410} h={930} load={interpolate(f, [c.samaya, c.rec + 14], [0.12, 0.38], clamp)} fail={fail} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 52, background: "#0b1a35" }} />
          <StatusBar w={410} rec={recOn > 0.5} bars={interpolate(f, [c.samaya, c.rec], [4, 1], clamp)} />
          {/* status-bar time gets noticed */}
          <div style={{ position: "absolute", left: 10, top: 3, width: 118, height: 46, borderRadius: 23, border: `5px solid ${L.yellow}`, opacity: ramp(f, c.samaya, c.samaya + 4) * (1 - ramp(f, c.loc + 4, c.loc + 10)), transform: `scale(${1.5 - 0.5 * ramp(f, c.samaya, c.samaya + 7)})` }} />
          {/* map sheet slides up inside the phone */}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 400, borderRadius: "34px 34px 0 0", overflow: "hidden", background: "#dcebdc", transform: `translateY(${(1 - ramp(f, c.loc - 3, c.loc + 6)) * 420 + recOn * 420}px)`, boxShadow: "0 -20px 40px -14px rgba(9,23,47,.5)" }}>
            <svg width={410} height={400}>
              <g transform={`translate(${-(f - c.loc) * 0.7} 0)`}>
                <path d="M-20 120 L470 70 M-20 270 L470 330 M110 -20 L70 420 M290 -20 L330 420 M-20 210 L470 180" stroke="#fff" strokeWidth={24} />
                <path d="M-20 350 C120 300 220 420 470 260" stroke="#8ec7ff" strokeWidth={30} fill="none" />
                {[[130, 130, 120, 48], [150, 226, 110, 60], [10, 150, 46, 40], [345, 210, 90, 60], [140, 14, 110, 60]].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} rx={8} fill="#c3d3c0" />)}
              </g>
              {[0, 1].map((i) => {
                const t = ((f - c.loc + i * 12) % 24) / 24;
                return <circle key={i} cx={205} cy={218} r={20 + 110 * t} fill="none" stroke={L.cyan} strokeWidth={6} opacity={1 - t} />;
              })}
            </svg>
            <div style={{ position: "absolute", left: 145, top: 100 - (1 - sp(f, c.loc, { damping: 9, stiffness: 200 })) * 260 }}><Ico k="pin" s={120} c={L.red} bg="#fff" /></div>
          </div>
          {/* recording frame and timer */}
          <div style={{ position: "absolute", inset: 0, border: `${12 * recOn}px solid ${L.red}`, borderRadius: 40, opacity: recOn * (0.7 + 0.3 * Math.sin(f / 2)) }} />
          <div style={{ position: "absolute", left: 58, right: 58, bottom: 56, height: 86, borderRadius: 43, whiteSpace: "nowrap", background: L.red, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: F.en, fontWeight: 800, fontSize: 44, opacity: recOn, transform: `translateY(${(1 - recOn) * 80}px)` }}>
            <span style={{ width: 26, height: 26, borderRadius: "50%", background: "#fff", opacity: f % 14 < 8 ? 1 : 0.25 }} />
            REC 0:0{Math.min(9, secs)}
          </div>
        </Phone>
      </div>
      <Item f={f} i={0} at={c.samaya} y={446} h={262} icon="clock" c={L.cyan} title="समय" sub="बन्द भएको बेला: ७:४२" size={92} out={c.company - 10} />
      <Item f={f} i={1} at={c.loc} y={762} h={262} icon="pin" c="#12a878" title="Location" sub="तपाईंको टोल, Ward" en size={74} out={c.company - 10} />
      <Item f={f} i={2} at={c.rec} y={1078} h={302} icon="rec" c={L.red} title={"Screen\nRecording"} sub="पेज नखुलेको देखिने" en size={66} out={c.company - 10} />
      <Chip t="उदाहरण" at={c.samaya + 2} x={50} w={440} y={1448} size={36} tone="dark" out={c.company - 10} />
    </AbsoluteFill>
  );
};

// ---------- step 2: the company ----------
const Company: React.FC<{ f: number; c: C }> = ({ f, c }) => {
  const a = sp(f, c.company - 2, { damping: 15, stiffness: 180 });
  const b = sp(f, c.company + 3, { damping: 15, stiffness: 180 });
  const t = sp(f, c.complaint + 4, { damping: 12, stiffness: 190 });
  const out = ramp(f, c.samadhan - 6, c.samadhan + 6, ease.in);
  const ring = Math.sin(f * 1.8) * 9 * (f % 24 < 13 ? 1 : 0);
  return (
    <AbsoluteFill style={{ perspective: 1600, perspectiveOrigin: "50% 40%", opacity: 1 - ramp(f, c.samadhan, c.samadhan + 6), transform: `translateY(${-700 * out}px) scale(${1 - 0.12 * out})` }}>
      {/* the real NTC contact page */}
      <div style={{ position: "absolute", left: 50, top: 384, opacity: Math.min(1, a * 1.5), transform: `translateX(${(1 - a) * 900}px) rotateY(${(1 - a) * -50 - 3}deg)` }}>
        <Doc
          src={NTC}
          srcW={1290}
          srcH={2010}
          w={980}
          h={330}
          style={sheet}
          keys={[{ at: 0, r: [0, 350, 1290, 434] }, { at: c.company + 4, r: [8, 480, 1274, 420], dur: 16 }]}
          marks={[{ at: c.company + 10, r: [66, 652, 726, 62], dur: 12 }, { at: c.complaint, r: [933, 650, 116, 62], ring: true }]}
        />
      </div>
      <Chip t="स्रोत: ntc.net.np" at={c.company + 8} y={722} size={34} tone="dark" out={c.samadhan - 2} />
      {/* dial pill */}
      <div style={{ position: "absolute", left: 60, top: 800, width: 960, height: 178, borderRadius: 44, background: "linear-gradient(135deg,#3f8dff,#1657c9)", opacity: Math.min(1, b * 1.6), transform: `translateX(${(1 - b) * -900}px)`, boxShadow: "0 40px 90px -30px rgba(49,133,255,.8)", display: "flex", alignItems: "center", padding: "0 36px", gap: 32 }}>
        <div style={{ width: 112, height: 112, borderRadius: "50%", background: L.green, display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${ring}deg)`, flex: "none" }}><Ico k="phone" s={68} c="#04281c" /></div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 54, color: "#fff", lineHeight: 1.15, letterSpacing: -1 }}>Nepal Telecom</div>
          <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 38, color: "#d7e6ff", lineHeight: 1.3 }}>मोबाइल Complaint</div>
        </div>
        <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 122, color: L.yellow, letterSpacing: -3, lineHeight: 1 }}>1498</div>
      </div>
      <div style={{ position: "absolute", left: 60, top: 1000, width: 960, height: 122, borderRadius: 40, background: L.cyanHi, color: L.ink, opacity: Math.min(1, sp(f, c.company + 9) * 1.6), transform: `translateX(${(1 - sp(f, c.company + 9, { damping: 15, stiffness: 180 })) * 900}px)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 62, whiteSpace: "nowrap" }}>Ncell को आधिकारिक Care</div>
      {/* ticket */}
      <div style={{ position: "absolute", left: 60, top: 1156, width: 960, height: 330, opacity: Math.min(1, t * 1.6), transform: `translateY(${(1 - t) * 500}px) rotate(${(1 - t) * 14 - 1.500}deg)` }}>
        <svg width={960} height={330} style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 30px 50px rgba(0,0,0,.6))" }}>
          <path d="M30 0 H930 a30 30 0 0 1 30 30 V130 a36 36 0 0 0 0 72 V300 a30 30 0 0 1 -30 30 H30 a30 30 0 0 1 -30 -30 V202 a36 36 0 0 0 0 -72 V30 a30 30 0 0 1 30 -30Z" fill={L.yellow} />
          <line x1={48} x2={912} y1={166} y2={166} stroke="rgba(11,26,53,.45)" strokeWidth={5} strokeDasharray="16 14" />
        </svg>
        <div style={{ position: "absolute", left: 48, right: 48, top: 26, display: "flex", alignItems: "center", gap: 22, fontFamily: F.en, fontWeight: 800, fontSize: 78, letterSpacing: -2, color: L.ink, whiteSpace: "nowrap" }}>
          <Ico k="ticket" s={96} c={L.ink} />
          Complaint Number
        </div>
        <div style={{ position: "absolute", left: 48, right: 48, top: 196, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 14 }}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} style={{ width: 44, height: 62, borderRadius: 12, background: "rgba(11,26,53,.14)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ width: 20, height: 20, borderRadius: "50%", background: L.ink, transform: `scale(${sp(f, c.complaint + 8 + i * 2)})` }} />
              </div>
            ))}
          </div>
          <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 66, color: "#a3260f", whiteSpace: "nowrap" }}>सुरक्षित राख्नुस्</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- step 3: the regulator ----------
const Regulator: React.FC<{ f: number; c: C }> = ({ f, c }) => {
  const a = sp(f, c.samadhan - 2, { damping: 16, stiffness: 150 });
  const urlN = Math.floor(interpolate(f, [c.nepal, c.pradhi], [0, 19], clamp));
  const url = "complain.nta.gov.np".slice(0, urlN);
  const u = sp(f, c.nepal - 5, { damping: 14, stiffness: 190 });
  const files: [string, "clock" | "pin" | "rec" | "ticket"][] = [["समय", "clock"], ["Location", "pin"], ["Recording", "rec"], ["Number", "ticket"]];
  const gone = ramp(f, c.save - 1, c.save + 7, ease.in);
  return (
    <AbsoluteFill style={{ perspective: 1700, perspectiveOrigin: "50% 30%", opacity: 1 - gone, transform: `scale(${1 - 0.1 * gone})` }}>
      <div style={{ position: "absolute", left: 50, top: 384, width: 980, height: 651, ...sheet, opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 800}px) rotateX(${(1 - a) * -30 + 3}deg) rotateY(${interpolate(f, [c.samadhan, c.save], [5, -4], clamp)}deg)` }}>
        <Crop src={NTA_M} srcW={1290} crop={[100, 0, 1090, 190]} w={980} />
        <div style={{ height: 14, background: "#2485ff" }} />
        <Doc
          src={NTA}
          srcW={1290}
          srcH={1686}
          w={980}
          h={467}
          keys={[{ at: 0, r: [30, 156, 1230, 586] }, { at: c.nepal - 8, r: [165, 844, 780, 371], dur: 20 }]}
          marks={[
            { at: c.samadhan + 6, r: [45, 180, 1200, 48], dur: 14 },
            { at: c.nepal + 6, r: [214, 994, 692, 48], dur: 18 },
          ]}
        />
      </div>
      <Chip t="स्रोत: नेपाल दूरसञ्चार प्राधिकरणको सूचना" at={c.samadhan + 8} y={1064} size={36} tone="dark" />
      <div style={{ position: "absolute", left: 60, top: 1146, width: 960, height: 150, borderRadius: 75, background: "#fff", display: "flex", alignItems: "center", gap: 22, padding: "0 34px", opacity: Math.min(1, u * 1.6), transform: `scale(${0.7 + 0.3 * u})`, boxShadow: "0 0 0 8px rgba(55,233,176,.9), 0 40px 90px -30px rgba(55,233,176,.8)" }}>
        <Ico k="shield" s={84} c="#12a878" />
        <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 78, letterSpacing: -2, color: L.ink, whiteSpace: "nowrap" }}>
          {url}
          <span style={{ opacity: f % 12 < 7 ? 1 : 0, color: L.cyan }}>|</span>
        </span>
      </div>
      <T t="समाधान" at={c.samadhan} y={1150} size={176} mode="rise" out={c.nepal - 9} />
      <T t="नभए?" at={at("नभए नेपाल")} y={1330} size={176} color={L.yellow} glow="rgba(255,212,71,.35)" mode="rise" out={c.nepal - 8} />
      {/* the same evidence goes along */}
      {files.map(([t, k], i) => {
        const p = sp(f, c.nepal + 2 + i * 6, { damping: 13, stiffness: 210 });
        return (
          <div key={t} style={{ position: "absolute", left: 60 + i * 246, top: 1330, width: 222, height: 166, borderRadius: 32, background: i === 3 ? L.yellow : "rgba(169,205,255,.16)", border: i === 3 ? "none" : "2px solid rgba(169,205,255,.45)", color: i === 3 ? L.ink : "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 260}px)`, fontFamily: /^[A-Z]/.test(t) ? F.en : F.dev, fontWeight: 800, fontSize: 37, letterSpacing: -0.5, lineHeight: 1.25 }}>
            <Ico k={k} s={66} c={i === 3 ? L.ink : L.green} bg="#14305a" />
            {t}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const Proof: React.FC = () => {
  const f = useCurrentFrame();
  const c = proofCues();
  const calm = ramp(f, c.flip, c.flip + 12);
  const hue = keyed(f, [[c.from, 0], [c.company - 2, 1, 14], [c.samadhan - 2, 2, 14]]);
  const tint = hue < 1 ? `rgba(49,133,255,.34)` : hue < 2 ? `rgba(255,212,71,.20)` : `rgba(55,233,176,.26)`;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #0a1a38 0%, ${L.navy} 45%, #050b1b 100%)`, overflow: "hidden" }}>
      <Glow x={540} y={900} r={1000} c="rgba(255,65,77,.42)" o={1 - calm} />
      <Glow x={540} y={880} r={1000} c={tint} o={calm} />
      <GridFloor o={0.55} top={1180} speed={3} color={hue < 1 ? "rgba(49,133,255,.5)" : hue < 2 ? "rgba(255,212,71,.35)" : "rgba(55,233,176,.4)"} />
      {f < c.samaya + 6 ? <AbsoluteFill style={{ opacity: 1 - ramp(f, c.samaya, c.samaya + 6) }}><Angry f={f} c={c} /></AbsoluteFill> : null}
      {f >= c.samaya - 1 && f < c.company + 6 ? <AbsoluteFill style={{ opacity: ramp(f, c.samaya - 1, c.samaya + 5) }}><Collect f={f} c={c} /></AbsoluteFill> : null}
      {f >= c.company - 2 && f < c.samadhan + 7 ? <Company f={f} c={c} /> : null}
      {f >= c.samadhan - 2 && f < c.save + 8 ? <Regulator f={f} c={c} /> : null}
      {f >= c.samaya - 6 ? <Rail f={f} c={c} /> : null}
      <Sparks at={c.save + 10} x={150} y={330} c={L.yellow} n={26} v={22} seed={31} />
      <Curtain o={interpolate(f, [c.from, c.from + 5], [0.55, 0], clamp)} c="#2a0a14" />
    </AbsoluteFill>
  );
};
