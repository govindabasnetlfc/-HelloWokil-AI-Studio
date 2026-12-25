import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, ease, ramp, rand } from "../traffic-jam/theme";
import { Chip, Glow, Rays, Sparks, T, devNum, sp } from "../internet-4g/EvParts";
import { askHand } from "../internet-4g/moves";
import { L, Note } from "../holidays/kit";
import { HX, blinkAt, exprAt } from "../holidays/People";
import { Bg, Coin, Founder, G, Icon, Push, Real, Stamp, Svg, Tick, Tx } from "./art";
import { at, scenes } from "./timing";

const Person1: React.FC<{ x: number; y: number; s: number; c: string; o?: number }> = ({ x, y, s, c, o = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill={c}><circle cy={-26} r={15} /><path d="M -25 32 C -25 -8 25 -8 25 32 Z" /></g>;
const Suggest: React.FC<{ at: number }> = ({ at: a }) => <Note at={a} tone="yellow" style={{ left: 56, top: 76, fontSize: 36, padding: "4px 24px 9px", borderRadius: 16 }}>सुझाव</Note>;
export const Card: React.FC<{ x: number; y: number; w: number; h: number; at: number; dir?: number; bg?: string; children?: React.ReactNode }> = ({ x, y, w, h, at: a, dir = 1, bg = "#fff", children }) => {
  const f = useCurrentFrame(), s = sp(f, a, { damping: 15, stiffness: 170 });
  if (f < a) return null;
  return <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 44, background: bg, transform: `translateY(${(1 - s) * 900 * dir}px)`, boxShadow: "0 50px 100px -30px rgba(0,0,0,.85)", overflow: "hidden" }}>{children}</div>;
};

// ---------- 6a: the government loan ----------
export const loanCues = () => ({ in: scenes().loan, three: at("तीन", 2), gov: at("सरकारले"), gh: at("घरजग्गा"), na: at("नमागी"), rin: at("ऋण"), de: at("दिन्छ"), end: scenes().dots });
export const Loan: React.FC = () => {
  const f = useCurrentFrame(), c = loanCues();
  const rows: [string, string, number, string][] = [["घरजग्गा धितो", "चाहिँदैन", c.gh, "#18b886"], ["ब्याज", "३%", c.na, "#2a72ea"], ["ऋण", "५–२० लाख", c.rin, "#2a72ea"]];
  return (
    <AbsoluteFill>
      <Bg tone="mint" />
      <Push a={c.in} b={c.end + 6} to={1.06}>
        <Svg>{f >= c.rin && Array.from({ length: 12 }).map((_, i) => { const k = f - c.rin - i * 1.6; return k > 0 ? <Coin key={i} x={100 + rand(i * 3.1) * 880} y={-80 + k * (26 + rand(i) * 14)} r={46} sq={Math.cos(k / 4 + i)} /> : null; })}</Svg>
        <Card x={70} y={360} w={940} h={1010} at={c.in + 2}>
          <svg width={940} height={1010}><rect width={940} height={230} fill="#0f7a62" /><g transform="translate(140 118)"><Icon k="gov" s={1.35} c2="#37E9B0" /></g><Tx x={250} y={112} s={76} a="start">सरकारी ऋण</Tx><Tx x={252} y={176} s={44} a="start" w={700} c="#c8fbe9">Startup उद्यम कर्जा</Tx>
            {rows.map(([a, b, t, col], i) => { const s = sp(f, t, { damping: 13 }); return <g key={a} transform={`translate(0 ${270 + i * 236})`}><rect x={40} width={860} height={206} rx={36} fill={f >= t ? "#e6f6ef" : "#eef2f8"} /><Tx x={84} y={72} s={54} a="start" w={700} c="#4b5875">{a}</Tx>{f >= t ? <g transform={`translate(${(1 - s) * 300} 0)`}><Tx x={84} y={176} s={92} a="start" c={col}>{b}</Tx></g> : <rect x={84} y={112} width={300} height={56} rx={28} fill="#d5deeb" />}</g>; })}
            <Tick x={806} y={373} r={62} at={c.na} />
          </svg>
        </Card>
      </Push>
      <T t="३" at={c.three} x={56} w={150} y={100} size={190} color={G} align="left" />
      <T t="योजना त छ!" at={c.gov} x={200} w={700} y={160} size={120} mode="rise" />
      <Note at={c.gh} style={{ left: 70, top: 1410, fontSize: 31, padding: "4px 18px 8px" }}>स्रोत: अर्थ संसार, १६ मंसिर २०८३ · परियोजना नै धितो</Note>
    </AbsoluteFill>
  );
};

// ---------- 6b: nine in a hundred ----------
export const dotCues = () => ({ in: scenes().dots, last: at("गत"), ten: at("दस"), mag: at("मागे"), nine: at("नौ"), more: at("बढी"), khali: at("खाली"), ret: at("फर्किए"), end: scenes().queue });
export const Dots: React.FC = () => {
  const f = useCurrentFrame(), c = dotCues();
  const fly = ramp(f, c.nine - 3, c.nine + 6, ease.inOut), got = new Set([7, 18, 31, 44, 52, 65, 73, 86, 98]);
  return (
    <AbsoluteFill>
      <Bg tone="navy" />
      <Push a={c.in} b={c.end + 6} to={1.05}>
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${-1300 * fly}px)`, opacity: 1 - fly }}>
          <T t="गत वर्ष" at={c.last} x={56} w={800} y={190} size={120} align="left" />
          <T t="१०,२४४" at={c.ten} x={40} w={1000} y={330} size={290} color={G} glow="rgba(255,212,71,.4)" />
          <T t="ले मागे" at={c.mag} x={40} w={1000} y={650} size={130} mode="rise" />
          <Real n="kp-headline" at={c.last - 2} mark={c.ten} x={56} y={920} w={924} src="स्रोत: The Kathmandu Post, २८ नोभेम्बर २०२५" rot={-1.5} />
        </div>
        {fly > 0 && <div style={{ position: "absolute", inset: 0, transform: `translateY(${1300 * (1 - fly)}px)` }}>
          <T t="हरेक १०० मा" at={c.nine - 3} x={56} w={820} y={136} size={96} align="left" mode="rise" />
          <T t="९१ खाली हात" at={c.khali} x={56} w={960} y={244} size={150} align="left" color="#ff7a83" />
          <Svg>
            {Array.from({ length: 100 }).map((_, i) => { const g = got.has(i), t0 = c.more - 8 + (i % 17) * 1.1, out = ramp(f, t0, t0 + 7), x = 114 + (i % 10) * 94.6, y = 520 + Math.floor(i / 10) * 84; return <Person1 key={i} x={x} y={y + (g ? -4 : out * 6)} s={(g ? 1.02 + 0.12 * sp(f, c.ret) : 0.98 - 0.12 * out) } c={g ? G : out > 0.5 ? "#46597f" : "#dfe9fb"} />; })}
          </Svg>
          <div style={{ position: "absolute", left: 56, right: 56, top: 1346, display: "flex", justifyContent: "center", gap: 20, transform: `scale(${sp(f, c.ret - 4)})` }}>
            <div style={{ padding: "8px 40px 16px", borderRadius: 40, background: G, color: L.ink, fontFamily: F.dev, fontWeight: 800, fontSize: 70, lineHeight: 1.2, whiteSpace: "nowrap" }}>पाए ९ जनाले</div>
          </div>
          <Note at={c.nine} style={{ left: 130, top: 1488, fontSize: 30, padding: "3px 18px 8px" }}>१०,२४४ मा ९२२ ले पाए · Kathmandu Post, Banking Khabar</Note>
        </div>}
      </Push>
    </AbsoluteFill>
  );
};

// ---------- 6c: this year's line ----------
export const queueCues = () => ({ in: scenes().queue, line: at("लाइनमा"), n: at("तेह्र"), end: scenes().what });
export const Queue: React.FC = () => {
  const f = useCurrentFrame(), c = queueCues(), p = ramp(f, c.line - 4, c.n + 8, ease.out);
  const COL = ["#3185FF", "#ff7a59", "#37E9B0", "#FFD447", "#a57bff", "#ff8fb0"];
  const P = Array.from({ length: 64 }).map((_, i) => { const t = i / 63, d = 1 - t; return { i, x: 540 + Math.sin(t * 9.2) * (330 * d + 60), y: 1385 - 605 * (1 - d * d) , s: 0.5 + 2.3 * d * d }; });
  return (
    <AbsoluteFill>
      <Bg tone="red" /><Glow x={540} y={760} r={620} c="rgba(255,212,71,.25)" />
      <Push a={c.in} b={c.end + 6} to={1.09} o="50% 70%">
        <Svg>
          <g transform="translate(540 735)"><Icon k="gov" s={1.9} c2="#18b886" /></g>
          {[...P].reverse().map((q) => q.i / 63 <= p + 0.02 ? <Person1 key={q.i} x={q.x} y={q.y + Math.abs(Math.sin(f / 5 + q.i)) * -5 * q.s} s={q.s} c={COL[q.i % 6]} /> : null)}
        </Svg>
      </Push>
      <T t="यसपालि" at={c.in + 3} x={56} w={800} y={130} size={110} align="left" />
      <T t={devNum((Math.round(13142 * ramp(f, c.n - 9, c.n + 6))).toLocaleString("en-US"))} at={c.n - 9} x={40} w={1000} y={258} size={270} color={G} glow="rgba(255,212,71,.4)" />
      <Note at={c.n} style={{ left: 150, top: 1510, fontSize: 30, padding: "3px 18px 8px" }}>२०८३/८४ का आवेदन · स्रोत: Banking Khabar, ९ पुस</Note>
    </AbsoluteFill>
  );
};

// ---------- 7: the turn ----------
export const whatCues = () => ({ in: scenes().what, a: at("अब गर्ने"), g: at("गर्ने"), k: at("के?") , end: scenes().form });
export const What: React.FC = () => {
  const f = useCurrentFrame(), c = { ...whatCues(), k: at("गर्ने के") + 8 };
  const e = exprAt(f, [[0, HX.puzzled], [c.k, HX.talk, 5]]);
  return (
    <AbsoluteFill>
      <Bg tone="mint" /><Rays cy={820} c="rgba(140,255,215,.1)" speed={1} />
      <Svg><Founder id="wh" x={540} y={1900} k={2.05} f={f} hideLegs rim="#a8f5dc" e={{ ...e, lid: e.lid * blinkAt(f, 5, c.in) }} pose={{ yaw: 0.05, headYaw: 0.05, head: 4, ...askHand(f, c.in, 9999) }} /></Svg>
      <T t="अब गर्ने" at={c.a} x={40} w={870} y={150} size={160} />
      <T t="के?" at={c.k - 1} x={40} w={1000} y={372} size={330} color={G} glow="rgba(255,212,71,.45)" />
      <Sparks at={c.k} x={540} y={560} n={30} v={28} />
    </AbsoluteFill>
  );
};

// ---------- 8: the bank's form ----------
export const formCues = () => ({ in: scenes().form, b: at("बैंक", 2), l: at("लालपुर्जासँगै"), s: at("बिक्री"), o: at("order"), g: at("ग्राहक"), h: at("हेर"), end: scenes().days });
export const Form: React.FC = () => {
  const f = useCurrentFrame(), c = formCues();
  const R = [["paper", "लालपुर्जा", c.l, "#e0b469"], ["chart", "बिक्री", c.s, "#37E9B0"], ["box", "Order", c.o, "#ff9d2e"], ["people", "ग्राहक", c.g, "#7FB2FF"]] as const;
  return (
    <AbsoluteFill>
      <Bg tone="navy" />
      <Push a={c.in} b={c.end + 6} to={1.05}>
        <T t="बैंक," at={c.b} x={56} w={500} y={226} size={150} align="left" color={G} />
        <T t="यो पनि हेर" at={c.s - 2} x={440} w={470} y={266} size={84} align="left" mode="right" />
        <Card x={70} y={420} w={940} h={1090} at={c.in + 3}>
          <svg width={940} height={1090}><rect width={940} height={150} fill="#123a7a" /><Tx x={56} y={104} s={74} a="start">कर्जा मूल्याङ्कन</Tx>
            {R.map(([k, t, a, col], i) => { const s = sp(f, a - 1, { damping: 11, stiffness: 230 }), on = f >= a - 1, y = 180 + i * 222; return (
              <g key={k} transform={`translate(0 ${y})`}><rect x={36} width={868} height={200} rx={38} fill={on ? (i ? "#e2f9f0" : "#f6ecd6") : "#eef2f8"} stroke={on ? (i ? "#18b886" : "#d9a441") : "#d5deeb"} strokeWidth={6} /><g transform={`translate(146 100) scale(${on ? 0.8 + 0.2 * s : 0.8})`} opacity={on ? 1 : 0.3}><Icon k={k} s={1.35} c="#22304f" c2={col} /></g><Tx x={262} y={132} s={98} a="start" en={i === 2} c={L.ink} o={on ? 1 : 0.3}>{t}</Tx><rect x={766} y={48} width={104} height={104} rx={26} fill="#fff" stroke="#9fb0cc" strokeWidth={6} /><Tick x={818} y={100} r={54} at={a + 1} /></g>); })}
          </svg>
        </Card>
      </Push>
      <Suggest at={c.in + 4} />
    </AbsoluteFill>
  );
};

// ---------- 9: thirty days ----------
export const daysCues = () => ({ in: scenes().days, i: at("Investor"), d: at("दिने"), n: at("नदिने"), t: at("तीस"), din: at("दिनभित्र"), b: at("भन"), end: scenes().reason });
export const Days: React.FC = () => {
  const f = useCurrentFrame(), c = daysCues(), n = f >= c.t ? 30 : Math.max(1, Math.round(1 + 29 * ramp(f, c.d, c.t, (t) => t)));
  return (
    <AbsoluteFill>
      <Bg tone="violet" />
      <Push a={c.in} b={c.end + 6} to={1.05}>
        <T t="Investor," at={c.i} x={56} w={820} y={210} size={140} align="left" color={G} />
        {([["दिने", c.d, "#18b886", 70], ["नदिने", c.n, L.red, 560]] as const).map(([t, a, col, x]) => <div key={t} style={{ position: "absolute", left: x, top: 420, width: 450, height: 210, borderRadius: 60, background: col, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 124, lineHeight: 1, paddingTop: 10, boxSizing: "border-box", border: "6px solid rgba(255,255,255,.8)", transform: `scale(${sp(f, a, { damping: 10, stiffness: 240 })})`, boxShadow: `0 30px 70px -10px ${col}` }}>{t}</div>)}
        {f >= c.in && <Svg><g transform={`translate(540 1050) scale(${sp(f, c.in + 2)})`}>
          <circle r={318} fill="rgba(5,11,24,.72)" stroke="rgba(255,255,255,.2)" strokeWidth={10} />
          {Array.from({ length: 30 }).map((_, i) => <rect key={i} x={-13} y={-306} width={26} height={62} rx={10} fill={i < n ? G : "#46406e"} transform={`rotate(${i * 12})`} />)}
          <Tx x={0} y={76} s={280} c={f >= c.t ? G : "#fff"}>{devNum(n)}</Tx><Tx x={0} y={166} s={72}>दिन</Tx>
        </g></Svg>}
        <Stamp t="भित्र भन!" at={c.din + 4} x={540} y={1420} s={116} w={640} rot={-4} c="#4b2f9c" />
      </Push>
      <Suggest at={c.in + 4} />
          </AbsoluteFill>
  );
};

// ---------- 10: tell them why ----------
export const reasonCues = () => ({ in: scenes().reason, s: at("सरकार"), n: at("नपाउनेलाई"), k: at("कारण"), d: at("देऊ"), a: at("अर्को"), su: at("सुधारेर"), au: at("आउँछन्"), end: scenes().buy });
export const Reason: React.FC = () => {
  const f = useCurrentFrame(), c = reasonCues(), flip = ramp(f, c.su - 3, c.su + 9, ease.inOut), ok = flip > 0.5;
  const R = ["बिक्रीको प्रमाण पुगेन", "हिसाब मिलेन"];
  return (
    <AbsoluteFill>
      <Bg tone="mint" />
      <Push a={c.in} b={c.end + 6} to={1.05}>
        <T t="सरकार," at={c.s} x={56} w={820} y={204} size={150} align="left" color={G} />
        <div style={{ position: "absolute", left: 80, top: 420, width: 920, height: 900, perspective: 1800 }}>
          <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - sp(f, c.in + 3, { damping: 15 })) * 1000}px) rotateY(${flip * 180}deg)` }}>
            <svg width={920} height={900} style={{ borderRadius: 40, background: "#fff", boxShadow: "0 50px 100px -30px rgba(0,0,0,.85)", transform: ok ? "scaleX(-1)" : undefined }}>
              {!ok ? <g>
                <rect width={920} height={170} fill="#22304f" /><Tx x={56} y={114} s={80} a="start">आवेदनको नतिजा</Tx>
                <Tx x={56} y={296} s={88} a="start" c={L.red}>छनोट भएन</Tx>
                <rect x={44} y={350} width={832} height={500} rx={36} fill={f >= c.k ? "#fff4cf" : "#eef2f8"} stroke={f >= c.k ? "#e8b52d" : "#c9d6ea"} strokeWidth={7} strokeDasharray={f >= c.k ? undefined : "20 16"} />
                <Tx x={88} y={460} s={92} a="start" c={L.ink}>कारण:</Tx>
                {R.map((t, i) => { const q = ramp(f, c.k + 3 + i * 9, c.k + 12 + i * 9); return <g key={t} opacity={q} transform={`translate(${(1 - q) * 60} 0)`}><circle cx={112} cy={566 + i * 126} r={17} fill={L.red} /><Tx x={156} y={592 + i * 126} s={76} a="start" c={L.ink}>{t}</Tx></g>; })}
              </g> : <g>
                <rect width={920} height={170} fill="#0f8f5f" /><Tx x={56} y={114} s={80} a="start">अर्को पटक</Tx>
                {R.map((t, i) => <g key={t} transform={`translate(0 ${230 + i * 190})`}><rect x={44} width={832} height={160} rx={36} fill="#e2f9f0" /><Tx x={190} y={106} s={76} a="start" c={L.ink}>{["बिक्रीको प्रमाण", "मिलेको हिसाब"][i]}</Tx><Tick x={116} y={80} r={46} at={c.su + 5 + i * 5} /></g>)}
                <Tx x={460} y={764} s={128} c="#0f8f5f">फेरि आवेदन</Tx>
              </g>}
            </svg>
          </div>
        </div>
        <Chip t="कारण देऊ" at={c.d - 8} x={60} y={1362} size={92} tone="yellow" out={c.a - 4} />
        <Chip t="सुधारेर आउँछन्" at={c.su} x={60} y={1362} size={92} tone="white" />
      </Push>
      <Suggest at={c.in + 4} /><Note at={c.in + 6} style={{ left: 200, top: 100, fontSize: 28, padding: "4px 18px 8px" }}>नमुना पत्र</Note>
    </AbsoluteFill>
  );
};
