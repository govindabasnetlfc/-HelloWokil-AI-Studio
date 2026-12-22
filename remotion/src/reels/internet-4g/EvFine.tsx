import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { Crop, Doc, L, Media, Src, useShake } from "./kit";
import { at, endOf, scenes } from "./timing";
import { CAP, Chip, ClockG, Curtain, Glow, Rays, Sparks, T, devNum, sheet, sp } from "./EvParts";

// S13 "पत्यार लागेन? भर्खरै एउटा छुट्टै घटनामा, तीन घण्टा ४५ मिनेट सेवा रोकिएकोमा Ncell लाई ५० हजार जरिवाना र
// ग्राहकको त्यति नै समय Validity थपिदिने निर्णय भयो।" Real: TechPana, पौष ६, २०८३ (NTA decision on the
// ५ माघ २०८२ outage, ११:३०–३:१५). A separate case: the cause is not stated, and the screen says so.
// The fine and the validity are two separate things here; nothing suggests the fine went to customers.
export const fineCues = () => ({
  from: scenes().fine,
  patyar: at("पत्यार लागेन"),
  lagena: at("लागेन"),
  tear: at("भर्खरै एउटा") - 3,
  bharkhar: at("भर्खरै एउटा"),
  chuttai: at("छुट्टै घटनामा"),
  ghatana: at("घटनामा"),
  clock: at("तीन घण्टा ४५") - 5,
  teen: at("तीन घण्टा ४५"),
  pachas45: at("४५ मिनेट"),
  minute: at("मिनेट सेवा"),
  rokiyo: at("सेवा रोकिएकोमा"),
  ncell: at("Ncell लाई"),
  fifty: at("५० हजार"),
  hajar: at("हजार जरिवाना"),
  stamp: at("जरिवाना"),
  ra: endOf("हजार जरिवाना") + 1,
  grahak: at("ग्राहकको त्यति"),
  tyati: at("त्यति नै"),
  samaya: at("समय Validity"),
  validity: at("Validity थपिदिने"),
  thapi: at("थपिदिने"),
  nirnaya: at("निर्णय भयो"),
  to: scenes().slow,
});

const HEAD = CAP("techpana-ncell-fine-headline.png");
const PHOTO = CAP("techpana-ncell-fine-photo.png");
const TIME = CAP("techpana-ncell-fine-outage-time-para.png");
const FINE = CAP("techpana-ncell-fine-fine-decision-para.png");
const VALID = CAP("techpana-ncell-fine-validity-compensation-para.png");

// torn edge: jagged line across the frame, slightly diagonal
const EDGE = Array.from({ length: 28 }).map((_, i) => [i * 40, 940 + (i - 13.5) * -7 + (rand(i * 4.7) - 0.5) * 62] as const);
const up = `polygon(0 0, 1080px 0, ${[...EDGE].reverse().map(([x, y]) => `${x}px ${y}px`).join(", ")})`;
const down = `polygon(${EDGE.map(([x, y]) => `${x}px ${y}px`).join(", ")}, 1080px 1920px, 0 1920px)`;

const Paper: React.FC<{ f: number; c: ReturnType<typeof fineCues> }> = ({ f, c }) => {
  const p = 1 + 0.06 * ramp(f, c.from, c.tear);
  return (
    <AbsoluteFill style={{ background: "#f4efe2" }}>
      {/* printed columns, like the back page of a paper: bars only, no invented text */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 3 }).map((_, k) =>
          Array.from({ length: 46 }).map((__, r) => (
            <rect key={`${k}-${r}`} x={56 + k * 334} y={70 + r * 40 - ((f - c.from) * 0.9)} width={r % 7 === 6 ? 150 : 300} height={13} rx={4} fill="#0b1a35" opacity={0.085} />
          )),
        )}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, height: 760, background: "radial-gradient(60% 60% at 50% 50%, #f4efe2 55%, rgba(244,239,226,0) 100%)" }} />
      <AbsoluteFill style={{ transform: `scale(${p}) rotate(-3deg)`, transformOrigin: "50% 49%" }}>
        <T t="पत्यार" at={c.patyar - 1} y={610} size={310} color={L.ink} shadow={false} />
        <T t="लागेन?" at={c.lagena} y={930} size={310} color={L.red} shadow={false} />
        <div style={{ position: "absolute", left: 190, top: 1296, height: 22, width: 700 * ramp(f, c.lagena + 4, c.lagena + 14), background: L.yellow, borderRadius: 11 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Fine: React.FC = () => {
  const f = useCurrentFrame();
  const c = fineCues();
  const tear = ramp(f, c.tear - 6, c.tear + 15, ease.inOut);
  const news = f >= c.tear - 6 && f < c.clock + 10;
  const cardIn = sp(f, c.tear + 1, { damping: 15, stiffness: 140 });
  const zoomIn = ramp(f, c.clock - 12, c.clock + 6, ease.inOut);
  const clockOn = f >= c.clock - 6 && f < c.ncell + 8;
  const clockIn = ramp(f, c.clock - 6, c.clock + 9, ease.inOut);
  const time = interpolate(f, [c.teen, c.rokiyo + 8], [11.5, 15.25], { ...clamp, easing: ease.inOut });
  const clockOut = ramp(f, c.ncell - 11, c.ncell + 7, ease.inOut);
  const fineOn = f >= c.ncell - 11 && f < c.grahak + 12;
  const docIn = sp(f, c.ncell - 4, { damping: 15, stiffness: 170 });
  const noteIn = sp(f, c.ncell + 2, { damping: 15, stiffness: 170 });
  const stampY = interpolate(f, [c.stamp - 9, c.stamp, c.stamp + 3, c.stamp + 14], [-900, 0, 0, -1300], { ...clamp, easing: (t) => t });
  const inked = f >= c.stamp;
  const sh = useShake([c.stamp], 30, 12);
  const flip = ramp(f, c.ra - 3, c.grahak + 11, ease.inOut);
  const custOn = f >= c.ra - 3;
  const W0 = 520; // validity already there
  const WX = 400; // = 3 h 45 min, the same width in both bars
  const drop = ramp(f, c.tyati, c.validity - 4, ease.inOut);
  const grow = ramp(f, c.validity - 4, c.validity + 14, ease.inOut);
  const hrs = 3.75 * grow;
  const hh = Math.floor(hrs + 1e-6);
  const mm = Math.round((hrs - hh) * 60);

  return (
    <AbsoluteFill style={{ background: L.night, overflow: "hidden" }}>
      {/* ---------------- the report ---------------- */}
      {news ? (
        <AbsoluteFill style={{ opacity: 1 - ramp(f, c.clock + 1, c.clock + 5) }}>
          <Media src={PHOTO} dur={90} zoom={[2.4, 2.75]} grade="mute" blur={16} style={{ opacity: 0.75 }} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,11,24,.72), rgba(9,23,47,.55) 50%, rgba(5,11,24,.9))" }} />
          {/* origin = the small clock beside the report's date: the camera flies into it */}
          <AbsoluteFill style={{ transformOrigin: "304px 612px", transform: `scale(${1 + 12 * zoomIn * zoomIn})` }}>
            <AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: "50% 30%" }}>
              <div style={{ position: "absolute", left: 50, top: 238, opacity: Math.min(1, cardIn * 1.6), transform: `scale(${1.25 - 0.25 * cardIn}) rotateX(${(1 - cardIn) * 24}deg)` }}>
                <Doc
                  src={HEAD}
                  srcW={1290}
                  srcH={582}
                  w={980}
                  h={442}
                  style={sheet}
                  keys={[{ at: 0, r: [0, 0, 1290, 582] }]}
                  marks={[
                    { at: c.bharkhar + 5, r: [60, 272, 494, 62], dur: 12 },
                    { at: c.bharkhar + 14, r: [374, 470, 196, 62], color: "rgba(49,133,255,.38)", dur: 8 },
                  ]}
                />
              </div>
              <div style={{ position: "absolute", left: 50, top: 720, opacity: Math.min(1, sp(f, c.bharkhar + 4) * 1.5), transform: `translateY(${(1 - sp(f, c.bharkhar + 4, { damping: 15, stiffness: 150 })) * 500}px) rotateY(${interpolate(f, [c.bharkhar, c.clock + 6], [-13, 6], clamp)}deg)` }}>
                <Crop src={PHOTO} srcW={1166} crop={[3, 5, 1160, 650]} w={980} style={{ ...sheet, border: "10px solid #fff" }}>
                  <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${-40 + (f - c.bharkhar) * 5}%, rgba(255,255,255,.28) ${-25 + (f - c.bharkhar) * 5}%, transparent ${-10 + (f - c.bharkhar) * 5}%)` }} />
                </Crop>
              </div>
            </AbsoluteFill>
          </AbsoluteFill>
          <Chip t="छुट्टै घटना · कारण बत्ती भनिएको छैन" at={c.chuttai} y={1336} size={50} out={c.clock - 2} />
          <Src at={c.bharkhar + 10} style={{ position: "absolute", left: 60, right: 60, textAlign: "center", top: 1448, fontSize: 32, color: "#dfe8f8", opacity: ramp(f, c.bharkhar + 10, c.bharkhar + 18) * (1 - zoomIn) }}>स्रोत: TechPana, पौष ६, २०८३</Src>
        </AbsoluteFill>
      ) : null}

      {/* ---------------- three hours forty-five ---------------- */}
      {clockOn ? (
        <AbsoluteFill style={{ opacity: clockIn, transform: `translateX(${-1100 * clockOut}px) rotate(${-8 * clockOut}deg)` }}>
          <AbsoluteFill style={{ background: "radial-gradient(80% 50% at 50% 38%, #3b1226 0%, #160a1c 55%, #060914 100%)" }} />
          <Rays c="rgba(255,65,77,.07)" cy={745} speed={1.2} />
          <Glow x={540} y={745} r={620} c="rgba(255,65,77,.38)" o={0.75 + 0.25 * Math.sin(f / 4)} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, transform: `scale(${0.35 + 0.65 * clockIn + 0.03 * ramp(f, c.teen, c.ncell)})`, transformOrigin: "540px 745px" }}>
            <ClockG x={540} y={745} r={360} time={time} from={11.5} sector="rgba(255,65,77,.82)" rim="#ff8d94" />
          </svg>
          <Chip t="सेवा रोकिएको समय" at={c.teen} y={230} x={60} w={780} size={52} tone="red" style={{ justifyContent: "flex-start" }} />
          <T t="३ घण्टा" at={c.teen + 2} x={60} w={460} y={1160} size={138} color="#fff" align="right" />
          <T t="४५ मिनेट" at={c.pachas45} x={545} w={490} y={1160} size={138} color={L.yellow} align="left" />
          <div style={{ position: "absolute", left: 50, top: 1346, opacity: ramp(f, c.pachas45 - 4, c.pachas45 + 4), transform: `translateY(${(1 - ramp(f, c.pachas45 - 4, c.pachas45 + 6)) * 60}px)` }}>
            <Doc src={TIME} srcW={1198} srcH={394} w={980} h={106} style={sheet} keys={[{ at: 0, r: [318, 8, 830, 89] }]} marks={[{ at: c.pachas45, r: [522, 22, 616, 60], dur: 16 }, { at: c.rokiyo, r: [325, 22, 186, 60], color: "rgba(49,133,255,.36)", dur: 8 }]} />
          </div>
          <Src at={c.pachas45 + 2} style={{ position: "absolute", left: 60, right: 60, textAlign: "center", top: 1480, fontSize: 36, color: "#f3dfe5" }}>घटना: ५ माघ २०८२ · स्रोत: TechPana</Src>
        </AbsoluteFill>
      ) : null}

      {/* ---------------- the decision, stamped ---------------- */}
      {fineOn ? (
        <AbsoluteFill style={{ perspective: 1800 }}>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, #2a1a12 0%, #4a2d1b 45%, #24150d 100%)", transform: `translateX(${(1 - clockOut) * 1100}px)` }}>
            {/* desk grain */}
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 34 }).map((_, i) => (
                <path key={i} d={`M0 ${i * 60 + rand(i) * 30} C300 ${i * 60 + rand(i * 2) * 60} 700 ${i * 60 - 20 + rand(i * 3) * 60} 1080 ${i * 60 + rand(i * 5) * 40}`} fill="none" stroke={i % 3 ? "rgba(0,0,0,.18)" : "rgba(255,210,160,.07)"} strokeWidth={3 + rand(i * 7) * 5} />
              ))}
            </svg>
          </AbsoluteFill>
          <Glow x={540} y={700} r={900} c="rgba(255,226,170,.28)" o={clockOut} />
          <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y + (inked ? 0 : 0)}px) scale(${1 + 0.05 * ramp(f, c.ncell, c.grahak)})` }}>
            <div style={{ position: "absolute", left: 50, top: 236, width: 980, height: 420, ...sheet, background: "#fff", opacity: Math.min(1, docIn * 1.5), transform: `translateX(${(1 - docIn) * 1000}px) rotate(${(1 - docIn) * 9 - 1.4}deg)` }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "24px 34px 14px" }}>
                <Crop src={HEAD} srcW={1290} crop={[440, 34, 396, 96]} w={330} />
                <Crop src={HEAD} srcW={1290} crop={[318, 468, 366, 66]} w={400} />
              </div>
              <div style={{ height: 3, background: "rgba(11,26,53,.12)", margin: "0 40px" }} />
              <Doc
                src={FINE}
                srcW={1198}
                srcH={250}
                w={980}
                h={250}
                style={{ marginTop: 12 }}
                keys={[{ at: 0, r: [0, 0, 1198, 250] }]}
                marks={[
                  { at: c.ncell, r: [765, 22, 170, 60], color: "rgba(49,133,255,.36)", dur: 9 },
                  { at: c.fifty - 1, r: [941, 22, 243, 60], dur: 12 },
                  { at: c.stamp - 3, r: [14, 94, 120, 60], dur: 5 },
                ]}
              />
            </div>
            {/* our own summary card: the stamp lands here, not on the report */}
            <div style={{ position: "absolute", left: 50, top: 690, width: 980, height: 826, borderRadius: 30, background: "#fff1c4", boxShadow: "0 50px 110px -34px rgba(0,0,0,.85)", opacity: Math.min(1, noteIn * 1.5), transform: `translateY(${(1 - noteIn) * 900}px) rotate(${(1 - noteIn) * -8 + 1.2}deg)` }}>
              <Chip t="निर्णयको सार" at={c.ncell} x={0} w={980} y={22} size={36} tone="navy" />
              <T t="Ncell लाई" at={c.ncell} x={0} w={980} y={86} size={128} color="#1657c9" shadow={false} mode="rise" />
              <T t="५० हजार" at={c.fifty} x={0} w={980} y={206} size={222} color={L.ink} shadow={false} />
              {/* the ink */}
              {inked ? (
                <div style={{ position: "absolute", left: 90, top: 440, width: 800, height: 346, transform: "rotate(-7deg)", border: `16px solid ${L.redDeep}`, borderRadius: 36, color: L.redDeep, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", mixBlendMode: "multiply", boxShadow: `inset 0 0 0 6px #fff1c4, inset 0 0 0 11px ${L.redDeep}`, opacity: 0.93 }}>
                  <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 124, lineHeight: 1.1, whiteSpace: "nowrap" }}>रु. ५०,०००</div>
                  <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 134, lineHeight: 1.1 }}>जरिवाना</div>
                  <svg width={800} height={346} style={{ position: "absolute", inset: -16 }}>
                    {Array.from({ length: 90 }).map((_, i) => (
                      <circle key={i} cx={rand(i * 1.9) * 830} cy={rand(i * 3.7) * 370} r={1.5 + rand(i * 5.3) * 4.5} fill="#fff1c4" opacity={0.75} />
                    ))}
                  </svg>
                </div>
              ) : null}
            </div>
            {/* the hand stamp */}
            {f >= c.stamp - 9 && f < c.stamp + 14 ? (
              <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, transform: `translateY(${stampY}px)` }}>
                <g transform="translate(540 1290) rotate(-7)">
                  <ellipse cx={0} cy={70} rx={430} ry={70} fill="rgba(0,0,0,.35)" />
                  <rect x={-420} y={-90} width={840} height={150} rx={34} fill="#7b1420" />
                  <rect x={-420} y={-140} width={840} height={110} rx={34} fill="#c22a38" />
                  <rect x={-70} y={-420} width={140} height={300} rx={50} fill="#8a4a22" />
                  <ellipse cx={0} cy={-450} rx={130} ry={110} fill="#b5662f" />
                  <ellipse cx={-36} cy={-484} rx={44} ry={28} fill="rgba(255,255,255,.28)" />
                </g>
              </svg>
            ) : null}
          </AbsoluteFill>
          <Sparks at={c.stamp} x={540} y={1290} c="#ff8d94" v={30} n={30} seed={12} />
        </AbsoluteFill>
      ) : null}
      <Curtain o={interpolate(f, [c.stamp - 1, c.stamp, c.stamp + 5], [0, 0.4, 0], clamp)} c="#fff" />

      {/* ---------------- the same time, added back ---------------- */}
      {custOn ? (
        <AbsoluteFill style={{ clipPath: `circle(${flip * 1500}px at 540px 1180px)`, background: "linear-gradient(180deg, #07302f 0%, #0a2745 48%, #06142a 100%)" }}>
          <Glow x={540} y={900} r={820} c="rgba(55,233,176,.28)" />
          <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(169,205,255,.13) 3px, transparent 3.5px)", backgroundSize: "54px 54px", backgroundPosition: `${f * 0.7}px ${f * 0.5}px` }} />
          <T t="ग्राहकलाई" at={c.grahak} x={62} w={800} y={228} size={96} align="left" mode="left" />
          <T t="त्यति नै समय" at={c.tyati} x={62} w={900} y={338} size={140} align="left" color={L.green} glow="rgba(55,233,176,.35)" mode="left" />

          {/* red: the outage */}
          <div style={{ position: "absolute", left: 60 + W0, top: 574, width: WX, height: 150, borderRadius: 26, background: "linear-gradient(180deg,#ff7a83,#FF414D 60%,#c92433)", opacity: ramp(f, c.grahak, c.grahak + 6), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 52, color: "#fff", whiteSpace: "nowrap" }}>३ घण्टा ४५ मिनेट</div>
          <div style={{ position: "absolute", left: 60, top: 574, width: W0 - 30, height: 150, display: "flex", alignItems: "center", justifyContent: "flex-end", fontFamily: F.dev, fontWeight: 800, fontSize: 56, color: "#ffb9be", opacity: ramp(f, c.grahak, c.grahak + 6), whiteSpace: "nowrap" }}>सेवा रोकिएको</div>
          {/* guides: same width */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: ramp(f, c.tyati, c.tyati + 8) }}>
            {[60 + W0, 60 + W0 + WX].map((x) => (
              <line key={x} x1={x} x2={x} y1={724} y2={724 + 158 * drop} stroke={L.green} strokeWidth={5} strokeDasharray="14 12" strokeDashoffset={-f * 1.2} />
            ))}
            {/* the copy sliding down, turning mint */}
            <rect x={60 + W0} y={574 + 308 * drop} width={WX} height={150} rx={26} fill={L.green} opacity={drop > 0 && grow < 1 ? 0.35 + 0.4 * drop : 0} />
          </svg>
          {/* validity bar */}
          <div style={{ position: "absolute", left: 60, top: 882, width: W0 + WX, height: 190, borderRadius: 34, border: "4px solid rgba(169,205,255,.35)", background: "rgba(5,11,24,.55)", opacity: ramp(f, c.grahak + 6, c.grahak + 14) }} />
          <div style={{ position: "absolute", left: 60, top: 882, width: W0, height: 190, borderRadius: "34px 0 0 34px", background: "linear-gradient(180deg,#6aa8ff,#3185FF 60%,#1657c9)", opacity: ramp(f, c.grahak + 6, c.grahak + 14), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.en, fontWeight: 800, fontSize: 92, color: "#fff", letterSpacing: -2 }}>Validity</div>
          <div style={{ position: "absolute", left: 60 + W0, top: 882, width: WX * grow, height: 190, borderRadius: "0 34px 34px 0", overflow: "hidden", background: "linear-gradient(180deg,#a4ffe2,#37E9B0 55%,#12a878)", boxShadow: `0 0 ${80 * grow}px rgba(55,233,176,.75)` }}>
            <div style={{ position: "absolute", left: 0, width: WX, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.en, fontWeight: 800, fontSize: 170, lineHeight: 1, color: "#04281c", transform: `scale(${1 + 0.06 * Math.sin(f / 3)})` }}>+</div>
            <div style={{ position: "absolute", top: 0, bottom: 0, width: 110, left: ((f - c.validity) * 22) % 620 - 140, background: "linear-gradient(100deg, transparent, rgba(255,255,255,.6), transparent)" }} />
          </div>
          <Sparks at={c.validity + 12} x={60 + W0 + WX} y={978} c={L.green} v={24} n={28} seed={4} />
          {f >= c.validity - 4 ? (
            <div style={{ position: "absolute", left: 40, right: 40, top: 1096, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 122, lineHeight: 1.15, color: L.green, whiteSpace: "nowrap", opacity: ramp(f, c.validity - 4, c.validity + 1), textShadow: "0 0 50px rgba(55,233,176,.4)" }}>
              {`+ ${devNum(hh)} घण्टा ${devNum(String(mm).padStart(2, "0"))} मिनेट`}
            </div>
          ) : null}
          {/* the quote */}
          <div style={{ position: "absolute", left: 50, top: 1262, opacity: ramp(f, c.grahak + 8, c.grahak + 16), transform: `translateY(${(1 - ramp(f, c.grahak + 8, c.grahak + 18)) * 120}px)` }}>
            <Doc src={VALID} srcW={1198} srcH={250} w={980} h={168} style={sheet} keys={[{ at: 0, r: [250, 86, 878, 150] }, { at: c.samaya + 2, r: [320, 86, 878, 150], dur: 30 }]} marks={[{ at: c.validity, r: [398, 94, 724, 60], dur: 22, color: "rgba(55,233,176,.55)" }]} />
          </div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 1472, textAlign: "center", fontFamily: F.dev, fontWeight: 700, fontSize: 34, lineHeight: 1.3, color: "#d7e6f7", opacity: ramp(f, c.validity, c.validity + 8) }}>दूरसञ्चार ऐन, २०५३ दफा ४७(१) · स्रोत: TechPana</div>
        </AbsoluteFill>
      ) : null}

      {/* paper on top, torn open */}
      {f < c.tear + 15 ? (
        <>
          <AbsoluteFill style={{ clipPath: up, transform: `translateY(${-1150 * tear}px) rotate(${-7 * tear}deg)`, filter: tear > 0 ? "drop-shadow(0 30px 40px rgba(0,0,0,.6))" : undefined }}><Paper f={f} c={c} /></AbsoluteFill>
          <AbsoluteFill style={{ clipPath: down, transform: `translateY(${1150 * tear}px) rotate(${6 * tear}deg)` }}><Paper f={f} c={c} /></AbsoluteFill>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

