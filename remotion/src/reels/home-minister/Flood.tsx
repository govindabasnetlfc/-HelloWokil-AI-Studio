import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { clamp, ease, ramp } from "../traffic-jam/theme";
import map from "./districts.json";
import { Bg, Chip, Counter, Crop, F, Hit, Marker, P, PhotoFrame, Pop, Q3D, Rise, Src, SpokenLine } from "./kit";
import { TarpCamp } from "./Props";
import { at } from "./timing";

// S03 flood ("अब यही logic … कतिपय पीडित अझै त्रिपालमा छन्।") and S04 the Prime Minister question.
// Figures are the Ministry of Finance dashboard's own (mofnepal.github.io/rasuwa-flood-update, updated
// 2083 Mangsir 15): rupee-account collection after the flood रु. १२,३८,८०,०६,६६०, transferred from the
// fund रु. १,००,००,००,००० = "सङ्कलनको ८.१%". Nothing here says the rest is missing or unspent.
export const floodCues = () => ({
  ab: at("अब यही logic"),
  logic: at("logic"),
  lagaune: at("लगाउने हो भने"),
  bhote: at("भोटेकोशी"),
  rupaiya: at("रुपैयाँ खातामा"),
  n12: at("१२ अर्बभन्दा"),
  uthyo: at("उठ्यो,"),
  mangsir: at("मंसिर"),
  hastantaran: at("हस्तान्तरण"),
  pct: at("८.१"),
  matrai: at("८.१ प्रतिशत मात्रै"),
  katipay: at("कतिपय"),
  tripal: at("त्रिपालमा छन्"),
  end: at("के प्रधानमन्त्री"),
});

type D = { d: string; c: [number, number] };
const DIST = (map as unknown as { w: number; h: number; districts: Record<string, D> }).districts;
const MW = 1000;
const MH = (map as unknown as { h: number }).h;
const HOT = ["Rasuwa", "Nuwakot"];

const NepalMap: React.FC<{ zoom: number; hot: number }> = ({ zoom, hot }) => {
  const cx = (DIST.Rasuwa.c[0] + DIST.Nuwakot.c[0]) / 2;
  const cy = (DIST.Rasuwa.c[1] + DIST.Nuwakot.c[1]) / 2;
  const s = 1 + zoom * 2.3;
  const tx = (MW / 2 - cx) * zoom;
  const ty = (MH / 2 - cy) * zoom;
  return (
    <svg width={1000} height={MH} viewBox={`0 0 ${MW} ${MH}`} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="landG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24406e" />
          <stop offset="1" stopColor="#152645" />
        </linearGradient>
      </defs>
      <g transform={`translate(${MW / 2} ${MH / 2}) scale(${s}) translate(${-MW / 2 + tx} ${-MH / 2 + ty})`}>
        {Object.entries(DIST).map(([k, v]) =>
          HOT.includes(k) ? null : <path key={k} d={v.d} fill="url(#landG)" stroke="rgba(232,214,160,.35)" strokeWidth={1.2 / s} />,
        )}
        {HOT.map((k) => (
          <path key={k} d={DIST[k].d} fill={`rgba(227,20,31,${0.25 + 0.7 * hot})`} stroke="#ffd7d2" strokeWidth={2.5 / s} />
        ))}
        {HOT.map((k) => (
          <text key={`${k}t`} x={DIST[k].c[0] + (k === "Rasuwa" ? 4 : -6) / s} y={DIST[k].c[1] + (k === "Rasuwa" ? -10 : 14) / s} fontFamily={F.dev} fontWeight={800} fontSize={38 / s} fill="#fff" stroke="rgba(80,0,0,.6)" strokeWidth={3 / s} paintOrder="stroke" textAnchor="middle" opacity={hot}>
            {k === "Rasuwa" ? "रसुवा" : "नुवाकोट"}
          </text>
        ))}
      </g>
    </svg>
  );
};

// Precise donut: 1,00,00,00,000 / 12,38,80,06,660 = 8.07 %.
const Donut: React.FC<{ at: number }> = ({ at: a }) => {
  const f = useCurrentFrame();
  const share = 1e9 / 12388006660;
  const p = ramp(f, a, a + 26, ease.out) * share;
  const r = 150;
  const L = 2 * Math.PI * r;
  return (
    <svg width={360} height={360} viewBox="-180 -180 360 360">
      <circle r={r} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth={42} />
      <circle r={r} fill="none" stroke={P.red} strokeWidth={42} strokeDasharray={`${L * p} ${L}`} transform="rotate(-90)" strokeLinecap="butt" />
      <text y={22} fontFamily={F.dev} fontWeight={800} fontSize={86} fill="#fff" textAnchor="middle">
        ८.१%
      </text>
    </svg>
  );
};

export const Flood: React.FC = () => {
  const f = useCurrentFrame();
  const c = floodCues();
  const inMap = ramp(f, c.bhote - 8, c.bhote + 4);
  const zoom = ramp(f, c.bhote, c.bhote + 30, ease.inOut);
  const mapOut = ramp(f, c.rupaiya - 12, c.rupaiya - 3, ease.inOut);
  const dataIn = ramp(f, c.rupaiya - 3, c.rupaiya + 8, ease.out);
  const swapOut = ramp(f, c.hastantaran - 12, c.hastantaran - 4, ease.inOut);
  const swap = ramp(f, c.hastantaran - 4, c.hastantaran + 6, ease.out);
  const camp = ramp(f, c.katipay - 6, c.katipay + 8, ease.out);

  return (
    <AbsoluteFill>
      <Bg tone="night" y={45} />
      {/* L: "अब यही logic लगाउने हो भने," */}
      {f < c.bhote + 4 ? (
        <AbsoluteFill style={{ opacity: 1 - inMap, justifyContent: "center", alignItems: "center" }}>
          <div style={{ marginTop: -200, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
            <SpokenLine words={[["अब", c.ab], ["यही", at("यही logic")]]} size={92} />
            <Hit text="logic" at={c.logic} size={190} font={F.en} color="#fff" style={{ padding: "0 48px 18px", background: P.red, borderRadius: 34 }} />
            <SpokenLine words={[["लगाउने", c.lagaune], ["हो", at("हो भने,")], ["भने?", at("भने,")]]} size={80} hi={{ "भने?": P.yellow }} />
          </div>
        </AbsoluteFill>
      ) : null}

      {/* M: map → Rasuwa + Nuwakot */}
      {f >= c.bhote - 8 && mapOut < 1 ? (
        <AbsoluteFill style={{ opacity: inMap * (1 - mapOut) }}>
          <div style={{ position: "absolute", left: 40, top: 360 }}>
            <NepalMap zoom={zoom} hot={ramp(f, c.bhote + 10, c.bhote + 22)} />
          </div>
          <div style={{ position: "absolute", left: 60, top: 220 }}>
            <Pop at={c.bhote + 4}>
              <Chip tone="red" size={44}>भोटेकोशी बाढी · २०८३ भदौ १०</Chip>
            </Pop>
          </div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 1000 }}>
            <SpokenLine words={[["भोटेकोशी", c.bhote], ["बाढीपीडितका", at("बाढीपीडितका")], ["लागि", at("लागि रुपैयाँ")]]} size={78} />
          </div>
          <div style={{ position: "absolute", left: 60, bottom: 400 }}>
            <Src>नक्सा: geoJSON-Nepal (MIT), नेपालको आधिकारिक नक्सा अनुसार</Src>
          </div>
        </AbsoluteFill>
      ) : null}

      {/* D: the Ministry of Finance dashboard */}
      {dataIn > 0 && f < c.katipay + 10 ? (
        <AbsoluteFill style={{ opacity: dataIn * (1 - camp) }}>
          {/* collection */}
          <div style={{ position: "absolute", left: 60, right: 60, top: 520, opacity: 1 - swapOut, transform: `translateY(${-swapOut * 80}px)` }}>
            <div style={{ borderRadius: 28, overflow: "hidden", boxShadow: "0 40px 80px -30px rgba(0,0,0,.9)", border: "2px solid rgba(255,255,255,.2)", width: 960 }}>
              <Crop src="news/mof-pct.png" x={30} y={120} w={330} h={150} k={2.91} />
            </div>
            <div style={{ marginTop: 40, textAlign: "center" }}>
              {f >= c.n12 - 4 ? <Counter value={12388006660} at={c.n12 - 4} dur={30} prefix="रु. " size={96} color="#fff" /> : <div style={{ height: 120 }} />}
            </div>
            <div style={{ marginTop: 6, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 62, color: P.yellow, opacity: ramp(f, c.n12 + 8, c.n12 + 16) }}>१२ अर्ब ३८ करोडभन्दा बढी</div>
            <div style={{ marginTop: 22, display: "flex", justifyContent: "center" }}>
              <Pop at={c.rupaiya + 4}>
                <Chip tone="white" size={36}>नेपाली रुपैयाँ खाताको रकम</Chip>
              </Pop>
            </div>
          </div>
          {/* transfer */}
          {swap > 0 ? (
            <div style={{ position: "absolute", left: 60, right: 60, top: 300, opacity: swap, transform: `translateY(${(1 - swap) * 80}px)` }}>
              <div style={{ borderRadius: 28, overflow: "hidden", boxShadow: "0 40px 80px -30px rgba(0,0,0,.9)", border: "2px solid rgba(255,255,255,.2)", width: 960 }}>
                <Crop src="news/mof-pct.png" x={30} y={272} w={330} h={146} k={2.91}>
                  <Marker boxes={[{ x: 116, y: 377, w: 36, h: 20 }]} at={c.pct} per={8} />
                </Crop>
              </div>
              <div style={{ marginTop: 34, display: "flex", alignItems: "center", gap: 30 }}>
                <Donut at={c.pct - 6} />
                <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                  <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 70, lineHeight: 1.05, color: "#fff", opacity: ramp(f, c.pct, c.pct + 8) }}>
                    ८.१% <span style={{ color: P.red }}>हस्तान्तरण</span>
                  </div>
                  <Pop at={c.mangsir}>
                    <Chip tone="yellow" size={36}>मंसिर १५ सम्म</Chip>
                  </Pop>
                  <Pop at={c.matrai}>
                    <Chip tone="dark" size={26}>कोषबाट प्राधिकरणलाई गएको रकम</Chip>
                  </Pop>
                </div>
              </div>
            </div>
          ) : null}
          <div style={{ position: "absolute", left: 60, right: 60, top: 1430 }}>
            <Src>स्रोत: अर्थ मन्त्रालय, भोटेकोशी बाढी सहयोग ड्यासबोर्ड (अद्यावधिक २०८३ मंसिर १५)</Src>
          </div>
        </AbsoluteFill>
      ) : null}

      {/* T: winter tarps + evidence */}
      {camp > 0 ? (
        <AbsoluteFill style={{ opacity: camp }}>
          <TarpCamp at={c.katipay - 6} w={1080} h={1920} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,15,.75) 0%, rgba(4,7,15,0) 30%, rgba(4,7,15,0) 55%, rgba(4,7,15,.9) 80%)" }} />
          <div style={{ position: "absolute", left: 60, right: 60, top: 240 }}>
            <SpokenLine words={[["कतिपय", c.katipay], ["पीडित", at("पीडित अझै")], ["अझै", at("अझै त्रिपालमा")], ["त्रिपालमा", c.tripal]]} size={96} hi={{ त्रिपालमा: P.yellow }} />
          </div>
          <div style={{ position: "absolute", right: 46, top: 420, fontFamily: F.dev, fontWeight: 600, fontSize: 22, color: "rgba(255,255,255,.75)" }}>चित्रण</div>
          <div style={{ position: "absolute", left: 50, right: 50, top: 1130, display: "flex", gap: 20 }}>
            <Pop at={c.tripal - 4} style={{ flex: 1 }}>
              <div style={{ background: "#fffdf8", borderRadius: 18, padding: 12, boxShadow: "0 30px 60px -20px rgba(0,0,0,.8)" }}>
                <Crop src="news/kp-flood.png" x={4} y={104} w={380} h={112} k={1.18} />
                <Src light style={{ fontSize: 20 }}>Kathmandu Post · २७ नोभेम्बर २०२६</Src>
              </div>
            </Pop>
            <Pop at={c.tripal + 4} style={{ flex: 1 }}>
              <div style={{ background: "#fffdf8", borderRadius: 18, padding: 12, boxShadow: "0 30px 60px -20px rgba(0,0,0,.8)" }}>
                <Crop src="news/sabdapati.png" x={10} y={52} w={370} h={112} k={1.21} />
                <Src light style={{ fontSize: 20 }}>शब्दपाती (विचार) · मंसिर १२, २०८३</Src>
              </div>
            </Pop>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// S04: "के प्रधानमन्त्री बालेन शाहलाई पनि त्यही चिसो त्रिपालमा थुनिदिने?" — editorial satire: two
// separate frames (a static official photo, an illustrated shelter), a divider and a question mark.
export const pmCues = () => ({
  ke: at("के प्रधानमन्त्री"),
  pm: at("प्रधानमन्त्री"),
  balen: at("बालेन"),
  chiso: at("चिसो"),
  tripal: at("त्रिपालमा थुनिदिने"),
  thunidine: at("थुनिदिने?"),
  end: at("१६ दिनमै"),
});

export const PrimeMinister: React.FC = () => {
  const f = useCurrentFrame();
  const c = pmCues();
  const inL = ramp(f, c.ke - 6, c.ke + 8, ease.out);
  const inR = ramp(f, c.chiso - 8, c.chiso + 6, ease.out);
  return (
    <AbsoluteFill>
      <Bg tone="night" y={50} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center" }}>
        <Pop at={c.ke}>
          <Chip tone="dark" size={30}>व्यङ्ग्यात्मक प्रश्न</Chip>
        </Pop>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 250 }}>
        <Rise at={c.ke + 2} dur={14}>
          <div style={{ textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 72, color: "#fff" }}>
            यही <span style={{ fontFamily: F.en, color: P.yellow }}>logic</span> लागू गर्ने हो भने?
          </div>
        </Rise>
      </div>
      <div style={{ position: "absolute", left: 40, top: 470, transform: `translateX(${(1 - inL) * -120}px)`, opacity: inL }}>
        <PhotoFrame src="photos/balen-pm.jpg" w={480} h={760} pos="34% 30%" credit="फोटो: PIB, भारत सरकार (GODL-India)" />
        <div style={{ marginTop: 56, fontFamily: F.dev, fontWeight: 800, fontSize: 36, color: "#fff", width: 480, textAlign: "center" }}>प्रधानमन्त्री बालेन शाह</div>
      </div>
      <div style={{ position: "absolute", right: 40, top: 470, transform: `translateX(${(1 - inR) * 120}px)`, opacity: inR }}>
        <div style={{ width: 480, height: 760, borderRadius: 22, overflow: "hidden", border: "5px solid rgba(255,255,255,.85)", boxShadow: "0 40px 90px -30px rgba(0,0,0,.8)" }}>
          <TarpCamp at={c.chiso - 8} w={480} h={760} />
        </div>
        <div style={{ marginTop: 56, fontFamily: F.dev, fontWeight: 800, fontSize: 32, color: "#fff", width: 480, textAlign: "center" }}>बाढीपीडितको चिसो त्रिपाल</div>
        <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 22, color: "rgba(255,255,255,.7)", width: 480, textAlign: "center" }}>चित्रण</div>
      </div>
      {/* divider + question mark */}
      <div style={{ position: "absolute", left: 537, top: 470, width: 6, height: 760 * ramp(f, c.ke, c.ke + 16), background: P.red, boxShadow: `0 0 30px ${P.red}` }} />
      <div style={{ position: "absolute", left: 540 - 150, top: 700, opacity: interpolate(f, [c.chiso, c.chiso + 6], [0, 1], clamp) }}>
        <Q3D at={c.chiso} size={300} color={P.red} side="#5c070c" />
      </div>
    </AbsoluteFill>
  );
};
