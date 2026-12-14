import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { clamp, ease, ramp } from "../traffic-jam/theme";
import { Bg, Chip, Crop, F, Glass, Marker, P, PhotoFrame, Pop, Q3D, Src, SpokenLine } from "./kit";
import { Calendar16 } from "./Props";
import { at } from "./timing";

// S05 women's safety ("१६ दिनमै १५ जना बलात्कारबाट पीडित भएको इन्सेकको तथ्यांक छ। अपराध रोक्ने जिम्मेवारी
// तपाईंकै हो, तर अपराध त रोकिएको छैन। मतलब तपाईंबाट पनि १००% राम्रो काम भएको छैन। अब … कहाँ थुन्ने?").
// Respectful: a calendar of the 16-day campaign (25 Nov – 10 Dec 2026), the figure as type only, the
// real Ratopati report of INSEC's numbers marked, prevention vs response as icons, then the Home
// Minister's static photo with a question mark. The music stops for this scene.
export const womenCues = () => ({
  n16: at("१६ दिनमै"),
  n15: at("१५ जना"),
  balatkar: at("बलात्कारबाट"),
  insec: at("इन्सेकको"),
  apradh: at("अपराध रोक्ने"),
  nadine: at("रोक्ने जिम्मेवारी"),
  jimmewari: at("जिम्मेवारी"),
  tapaikai: at("तपाईंकै"),
  tara: at("तर अपराध"),
  rokiyeko: at("रोकिएको"),
  matlab: at("मतलब"),
  tapaibat: at("तपाईंबाट"),
  pct: at("१००%"),
  ramroKaam: at("राम्रो काम भएको"),
  ab: at("अब तपाईंलाई"),
  tapailai: at("तपाईंलाई"),
  chahi: at("चाहिँ"),
  kaha: at("कहाँ थुन्ने"),
  thunne: at("थुन्ने", 2), // the 2nd "थुन्ने" (the 1st is the hook's "थुन्ने!")
  end: at("संविधानको धारा"),
});

const RAPE15 = [
  { x: 234, y: 150, w: 143, h: 34 },
  { x: 13, y: 186, w: 54, h: 34 },
];

const Icon: React.FC<{ kind: "search" | "file" | "badge" | "lamp" | "patrol" | "phone" | "school"; color: string }> = ({ kind, color }) => {
  const st = { fill: "none", stroke: color, strokeWidth: 7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={110} height={110} viewBox="0 0 110 110">
      {kind === "search" ? (
        <g {...st}>
          <circle cx={46} cy={46} r={28} />
          <line x1={67} y1={67} x2={94} y2={94} />
        </g>
      ) : null}
      {kind === "file" ? (
        <g {...st}>
          <path d="M 26 14 L 66 14 L 86 34 L 86 96 L 26 96 Z" />
          <line x1={40} y1={50} x2={72} y2={50} />
          <line x1={40} y1={66} x2={72} y2={66} />
          <line x1={40} y1={82} x2={60} y2={82} />
        </g>
      ) : null}
      {kind === "badge" ? (
        <g {...st}>
          <path d="M 55 10 L 92 24 L 92 52 C 92 76 74 92 55 100 C 36 92 18 76 18 52 L 18 24 Z" />
          <path d="M 40 54 L 51 65 L 72 42" />
        </g>
      ) : null}
      {kind === "lamp" ? (
        <g {...st}>
          <line x1={40} y1={100} x2={40} y2={20} />
          <path d="M 40 20 L 80 20 L 80 30" />
          <path d="M 66 30 L 94 30 L 88 44 L 72 44 Z" />
          <path d="M 70 56 L 64 70 M 80 56 L 80 72 M 90 56 L 96 70" />
        </g>
      ) : null}
      {kind === "patrol" ? (
        <g {...st}>
          <path d="M 12 74 L 20 50 L 34 36 L 76 36 L 90 50 L 98 74 Z" />
          <circle cx={32} cy={80} r={10} />
          <circle cx={78} cy={80} r={10} />
          <path d="M 48 24 L 62 24 L 62 36 L 48 36 Z" />
        </g>
      ) : null}
      {kind === "phone" ? (
        <g {...st}>
          <rect x={32} y={10} width={46} height={90} rx={10} />
          <text x={55} y={64} fontFamily={F.dev} fontWeight={800} fontSize={24} fill={color} stroke="none" textAnchor="middle">
            १००
          </text>
        </g>
      ) : null}
      {kind === "school" ? (
        <g {...st}>
          <path d="M 10 44 L 55 18 L 100 44 L 55 70 Z" />
          <path d="M 28 56 L 28 80 C 40 92 70 92 82 80 L 82 56" />
        </g>
      ) : null}
    </svg>
  );
};

const Panel: React.FC<{ title: string; items: [React.ComponentProps<typeof Icon>["kind"], string][]; at: number; hot: number; color: string }> = ({ title, items, at: a, hot, color }) => {
  const f = useCurrentFrame();
  return (
    <Glass style={{ width: 470, padding: "30px 26px 34px", border: hot > 0 ? `3px solid rgba(65,217,141,${hot})` : undefined, boxShadow: hot > 0 ? `0 0 ${60 * hot}px rgba(65,217,141,${0.45 * hot})` : undefined }}>
      <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 44, color, textAlign: "center", lineHeight: 1.15 }}>{title}</div>
      <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 26 }}>
        {items.map(([k, t], i) => {
          const p = ramp(f, a + 4 + i * 5, a + 14 + i * 5, ease.out);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, opacity: p, transform: `translateX(${(1 - p) * 30}px)` }}>
              <div style={{ width: 92, height: 92, borderRadius: 22, background: "rgba(255,255,255,.08)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <div style={{ transform: "scale(.78)" }}>
                  <Icon kind={k} color={color} />
                </div>
              </div>
              <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 36, color: "#fff", lineHeight: 1.2 }}>{t}</div>
            </div>
          );
        })}
      </div>
    </Glass>
  );
};

export const Women: React.FC = () => {
  const f = useCurrentFrame();
  const c = womenCues();
  const fig = ramp(f, c.n15 - 4, c.n15 + 8, ease.out);
  const card = ramp(f, c.insec - 8, c.insec + 6, ease.out);
  const toB = ramp(f, c.apradh - 8, c.apradh + 6, ease.inOut);
  const toB2 = ramp(f, c.matlab - 8, c.matlab + 4, ease.inOut);
  const toC = ramp(f, c.ab - 8, c.ab + 4, ease.inOut);
  const notStopped = ramp(f, c.rokiyeko, c.rokiyeko + 8, ease.out);
  const slash = ramp(f, c.ramroKaam, c.ramroKaam + 10, ease.out);

  return (
    <AbsoluteFill>
      <Bg tone="navy" y={42} />
      {/* A: calendar, the figure, the report */}
      {toB < 1 ? (
        <AbsoluteFill style={{ opacity: 1 - toB }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center" }}>
            <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 54, color: "#fff" }}>लैङ्गिक हिंसाविरुद्धको १६ दिने अभियान</div>
            <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 36, color: P.yellow, marginTop: 6 }}>२५ नोभेम्बर – १० डिसेम्बर २०२६</div>
          </div>
          <div style={{ position: "absolute", left: 113, top: 380, transform: `scale(${1 - fig * 0.42}) translateY(${-fig * 60}px)`, transformOrigin: "50% 0", opacity: 1 - fig * 0.5 }}>
            <Calendar16 at={c.n16 - 2} per={1.1} />
          </div>
          {fig > 0 ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", opacity: fig, transform: `translateY(${(1 - fig) * 40}px)` }}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 170, lineHeight: 1, color: "#fff" }}>१५ जना</div>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 62, color: "#ffb4ae", marginTop: 8, opacity: ramp(f, c.balatkar, c.balatkar + 8) }}>बलात्कारबाट पीडित</div>
            </div>
          ) : null}
          {card > 0 ? (
            <div style={{ position: "absolute", left: 70, top: 1110, width: 940, padding: "16px 20px 18px", borderRadius: 24, background: "#fffdf8", boxShadow: "0 40px 90px -30px rgba(0,0,0,.9)", opacity: card, transform: `translateY(${(1 - card) * 120}px)` }}>
              <Crop src="news/ratopati-insec.png" x={6} y={142} w={378} h={84} k={2.43}>
                <Marker boxes={RAPE15} at={c.insec + 2} per={8} />
              </Crop>
              <Src light style={{ marginTop: 6 }}>इन्सेकको प्रतिवेदन, रातोपाटी · २५ मंसिर २०८३</Src>
            </div>
          ) : null}
        </AbsoluteFill>
      ) : null}

      {/* B: response vs prevention */}
      {toB > 0 && toB2 < 1 ? (
        <AbsoluteFill style={{ opacity: toB * (1 - toB2) }}>
          <div style={{ position: "absolute", left: 50, right: 50, top: 210 }}>
            <SpokenLine words={[["अपराध", c.apradh], ["रोक्ने", c.nadine], ["जिम्मेवारी", c.jimmewari], ["तपाईंकै", c.tapaikai], ["हो,", at("हो, तर")]]} size={66} hi={{ रोक्ने: P.greenHi, जिम्मेवारी: P.greenHi }} />
            <div style={{ height: 8 }} />
            <SpokenLine words={[["तर", c.tara], ["अपराध", at("अपराध त रोकिएको")], ["त", at("त रोकिएको")], ["रोकिएको", c.rokiyeko], ["छैन।", at("रोकिएको छैन") + 12]]} size={66} hi={{ रोकिएको: "#ff6a60", "छैन।": "#ff6a60" }} />
          </div>
          <div style={{ position: "absolute", left: 44, right: 44, top: 500, display: "flex", justifyContent: "space-between", transform: "scale(1.0)" }}>
            <Panel title="घटनापछि अनुसन्धान" items={[["search", "अनुसन्धान"], ["file", "मुद्दा र प्रमाण"], ["badge", "पक्राउ"]]} at={c.apradh} hot={0} color="#ffb4ae" />
            <Panel
              title="घटनाअघि रोकथाम"
              items={[["lamp", "सुरक्षित सडक"], ["patrol", "गस्ती"], ["phone", "आपत्कालीन सम्पर्क"], ["school", "सचेतना"]]}
              at={c.nadine}
              hot={ramp(f, c.jimmewari, c.jimmewari + 10) * (1 - notStopped)}
              color={P.greenHi}
            />
          </div>
          {/* "तर अपराध त रोकिएको छैन": a red stamp over the prevention side */}
          {notStopped > 0 ? (
            <div style={{ position: "absolute", left: 570, top: 760, transform: `rotate(-8deg) scale(${1.4 - 0.4 * notStopped})`, opacity: notStopped }}>
              <div style={{ padding: "8px 26px 14px", border: `6px solid ${P.red}`, borderRadius: 18, color: P.red, background: "rgba(255,255,255,.92)", fontFamily: F.dev, fontWeight: 800, fontSize: 56 }}>रोकिएको छैन</div>
            </div>
          ) : null}
          <div style={{ position: "absolute", left: 0, right: 0, top: 1340, display: "flex", justifyContent: "center" }}>
            <Pop at={c.tara + 4}>
              <Chip tone="dark" size={28}>१६ दिनमै बलात्कारका १५ पीडित · इन्सेक</Chip>
            </Pop>
          </div>
        </AbsoluteFill>
      ) : null}

      {/* B2: "मतलब तपाईंबाट पनि १००% राम्रो काम भएको छैन।" */}
      {toB2 > 0 && toC < 1 ? (
        <AbsoluteFill style={{ opacity: toB2 * (1 - toC), justifyContent: "center", alignItems: "center" }}>
          <div style={{ marginTop: -160, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <SpokenLine words={[["मतलब", c.matlab], ["तपाईंबाट", c.tapaibat], ["पनि", at("पनि १००%")]]} size={74} />
            <div style={{ position: "relative", marginTop: 10 }}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 260, lineHeight: 1.05, color: "#fff", opacity: ramp(f, c.pct - 2, c.pct + 6), transform: `scale(${0.8 + 0.2 * ramp(f, c.pct - 2, c.pct + 10, ease.out)})` }}>१००%</div>
              <div style={{ position: "absolute", left: -20, right: -20, top: "50%", height: 26, borderRadius: 13, background: P.red, boxShadow: `0 0 30px ${P.red}`, transform: `rotate(-10deg) scaleX(${slash})`, transformOrigin: "0 50%" }} />
            </div>
            <SpokenLine words={[["राम्रो", c.ramroKaam], ["काम", at("काम भएको छैन।")], ["भएको", at("भएको छैन", 2)], ["छैन।", at("छैन", 3)]]} size={84} hi={{ "छैन।": "#ff6a60" }} />
          </div>
        </AbsoluteFill>
      ) : null}

      {/* C: the Home Minister, a question mark */}
      {toC > 0 ? (
        <AbsoluteFill style={{ opacity: toC, background: "radial-gradient(70% 45% at 50% 42%, #18223a 0%, #04070f 75%)" }}>
          <div style={{ position: "absolute", left: 190, top: 250 }}>
            <PhotoFrame src="photos/gurung-commons.png" w={700} h={742} pos="50% 30%" grade="contrast(1.05) saturate(.85)" credit="फोटो: विकिमिडिया कमन्स (CC0)" />
          </div>
          <div style={{ position: "absolute", left: 720, top: 760, opacity: interpolate(f, [c.kaha - 4, c.kaha + 4], [0, 1], clamp) }}>
            <Q3D at={c.kaha - 4} size={300} color={P.red} side="#5c070c" />
          </div>
          <div style={{ position: "absolute", left: 50, right: 50, top: 1100 }}>
            <SpokenLine words={[["अब", c.ab], ["तपाईंलाई", c.tapailai], ["चाहिँ", c.chahi], ["कहाँ", c.kaha], ["थुन्ने?", c.thunne]]} size={88} hi={{ "कहाँ": P.red, "थुन्ने?": P.red }} />
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
