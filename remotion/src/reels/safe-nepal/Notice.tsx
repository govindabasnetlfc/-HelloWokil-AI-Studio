import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { FOOT } from "./assets";
import { K, SpokenLine, usePop } from "./kit";
import { Shade, ShotAt } from "./media";
import { Desk, NoticeTag, PageCam, SIGN_LINES, Signature, type CamKey } from "./NoticeDoc";
import { at } from "./timing";

// S02 ("आकृति" – "तर सरकार"): a quiet memorial line (no photo), then the Ministry's real notice:
// ID check, a phone call to a guardian for minors, and the signed अनुसूची for adults sharing a room.
export const noticeCues = () => ({
  akriti: at("आकृति"),
  shah: at("शाहको"),
  after: at("घटनापछि"),
  kanun: at("कानून मन्त्रालयको"),
  suchana: at("सूचना"),
  hotel: at("होटलमा"),
  id: at("ID"),
  verif: at("verification"),
  minor: at("नाबालिग"),
  parents: at("parents"),
  confirm: at("confirm"),
  two: at("दुईजना"),
  adult: at("वयस्क"),
  basda: at("बस्दा"),
  written: at("written"),
  consent: at("consent।"),
  ramro: at("राम्रो initiative"),
  init: at("initiative"),
  ho: at("हो।"),
  tara: at("तर सरकार"),
});

// A small candle (CSS), flickering
const Candle: React.FC<{ x: number; y: number; scale?: number; seed?: number }> = ({ x, y, scale = 1, seed = 0 }) => {
  const f = useCurrentFrame();
  const fl = Math.sin(f * 0.7 + seed) * 0.06 + Math.sin(f * 1.9 + seed * 2) * 0.04;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${scale})`, transformOrigin: "50% 100%" }}>
      <div style={{ position: "absolute", left: -260, top: -330, width: 520, height: 520, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,190,90,.35), rgba(255,150,60,.08) 60%, rgba(0,0,0,0))", transform: `scale(${1 + fl})` }} />
      <div
        style={{
          position: "absolute",
          left: -16,
          top: -92,
          width: 32,
          height: 70,
          borderRadius: "50% 50% 46% 46% / 64% 64% 36% 36%",
          background: "radial-gradient(60% 50% at 50% 70%, #fff7d6 0%, #ffd27a 45%, #ff9a3c 75%, rgba(255,120,40,0) 100%)",
          transform: `rotate(${fl * 40}deg) scaleY(${1 + fl * 1.5})`,
          transformOrigin: "50% 100%",
          filter: "blur(.6px)",
        }}
      />
      <div style={{ position: "absolute", left: -2, top: -26, width: 4, height: 16, background: "#2b1d12", borderRadius: 2 }} />
      <div style={{ position: "absolute", left: -46, top: -12, width: 92, height: 210, borderRadius: "10px 10px 6px 6px", background: "linear-gradient(90deg,#d9cdb4,#fbf4e4 45%,#c8bb9f)" }} />
    </div>
  );
};

// One check row item: grey, then lit green with a tick on its spoken word
const CheckChip: React.FC<{ label: string; at: number; show: number }> = ({ label, at: a, show }) => {
  const f = useCurrentFrame();
  const inP = ramp(f, show, show + 10);
  const on = usePop(a);
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 22px 14px 14px",
        borderRadius: 999,
        background: on > 0.02 ? `rgba(31,157,97,${0.25 + 0.6 * on})` : "rgba(6,11,24,.6)",
        border: `2px solid ${on > 0.02 ? "rgba(120,240,170,.8)" : "rgba(255,255,255,.25)"}`,
        backdropFilter: "blur(14px)",
        color: "#fff",
        fontFamily: F.dev,
        fontWeight: 700,
        fontSize: 32,
        opacity: inP,
        transform: `translateY(${(1 - inP) * 16}px) scale(${1 + 0.08 * Math.sin(Math.min(1, on) * Math.PI)})`,
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          width: 40,
          height: 40,
          borderRadius: 99,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          background: on > 0.02 ? "#fff" : "rgba(255,255,255,.12)",
          color: K.green,
          fontFamily: F.en,
          fontWeight: 800,
          fontSize: 28,
          transform: `scale(${0.6 + 0.4 * on})`,
        }}
      >
        {on > 0.02 ? "✓" : ""}
      </span>
      {label}
    </div>
  );
};

export const Notice: React.FC = () => {
  const f = useCurrentFrame();
  const c = noticeCues();
  const memorial = f < c.kanun + 6;
  // page 1 → 2 → 3 slide (anchor x of each page)
  const s12 = ramp(f, c.two - 4, c.two + 8, ease.inOut);
  const s23 = ramp(f, c.written - 6, c.written + 6, ease.inOut);
  const ax1 = 540 - s12 * 1500;
  const ax2 = 540 + (1 - s12) * 1500 - s23 * 1500;
  const ax3 = 540 + (1 - s23) * 1500;

  const k1: CamKey[] = [
    { f: c.kanun, cx: 1240, cy: 4900, s: 0.4, rot: -7 },
    { f: c.kanun + 16, cx: 1240, cy: 1500, s: 0.4, rot: -2 },
    { f: c.suchana + 2, cx: 1244, cy: 1050, s: 0.55, rot: 0 },
    { f: c.id - 6, cx: 1244, cy: 1050, s: 0.55, rot: 0 },
    { f: c.id + 4, cx: 1290, cy: 1760, s: 0.55, rot: 0 },
    { f: c.minor, cx: 1290, cy: 1760, s: 0.55, rot: 0 },
    { f: c.minor + 12, cx: 1100, cy: 2732, s: 0.62, rot: 0 },
  ];
  const k2: CamKey[] = [
    { f: c.two - 4, cx: 1268, cy: 1675, s: 0.55, rot: 3 },
    { f: c.two + 10, cx: 1268, cy: 1675, s: 0.55, rot: 0 },
  ];
  const k3: CamKey[] = [
    { f: c.written - 6, cx: 1240, cy: 1250, s: 0.46, rot: -3 },
    { f: c.written + 8, cx: 1240, cy: 1250, s: 0.46, rot: 0 },
    { f: c.consent + 4, cx: 1240, cy: 1250, s: 0.46, rot: 0 },
    { f: c.consent + 18, cx: 1900, cy: 1360, s: 0.72, rot: 0 },
    { f: c.ramro + 8, cx: 1700, cy: 1330, s: 0.6, rot: 0 },
    { f: c.tara, cx: 1300, cy: 1250, s: 0.46, rot: -1 },
  ];

  const good = usePop(c.ramro, true);
  const dimEnd = interpolate(f, [c.tara - 6, c.tara], [0, 0.7], clamp);

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: K.night }}>
      {memorial ? (
        <AbsoluteFill style={{ opacity: interpolate(f, [c.kanun, c.kanun + 6], [1, 0], clamp) }}>
          {FOOT.vigil ? (
            <>
              <ShotAt a={c.akriti - 4} b={c.kanun + 6} src={FOOT.vigil} grade="warm" zoom={[1.08, 1.16]} />
              <Shade top={0.4} bottom={0.8} />
            </>
          ) : (
            <AbsoluteFill style={{ background: "radial-gradient(60% 40% at 50% 62%, #2a1a10 0%, #0b0707 70%)" }}>
              <Candle x={540} y={1240} scale={1.25} />
              <Candle x={330} y={1300} scale={0.8} seed={2} />
              <Candle x={760} y={1310} scale={0.75} seed={4} />
            </AbsoluteFill>
          )}
          <div style={{ position: "absolute", top: 540, left: 60, right: 60 }}>
            <SpokenLine
              words={[
                ["आकृति", c.akriti],
                ["शाहको", c.shah],
              ]}
              size={120}
              color="#fff7e6"
            />
            <SpokenLine words={[["घटनापछि", c.after]]} size={78} color="rgba(255,240,215,.8)" weight={700} />
          </div>
        </AbsoluteFill>
      ) : null}

      {!memorial || f >= c.kanun ? (
        <AbsoluteFill style={{ opacity: ramp(f, c.kanun, c.kanun + 4) }}>
          <Desk />
          {f < c.two + 10 ? <PageCam page={1} keys={k1} anchor={[ax1, 860]} marks={[{ key: "urgent", at: c.suchana + 6, dur: 12 }, { key: "id", at: c.id + 2, dur: 18 }, { key: "guardian", at: c.parents - 2, dur: 22 }]} /> : null}
          {f >= c.two - 6 && f < c.written + 8 ? <PageCam page={2} keys={k2} anchor={[ax2, 860]} marks={[{ key: "adults", at: c.two + 6, dur: 16 }, { key: "free", at: c.basda - 2, dur: 12 }]} /> : null}
          {f >= c.written - 8 ? (
            <PageCam page={3} keys={k3} anchor={[ax3, 860]} marks={[{ key: "room", at: c.written + 2, dur: 12 }, { key: "freeForm", at: c.consent, dur: 12 }]}>
              <Signature x0={SIGN_LINES[0].x0} base={SIGN_LINES[0].base} width={SIGN_LINES[0].x1 - SIGN_LINES[0].x0} at={c.consent + 14} dur={18} seed={1} />
            </PageCam>
          ) : null}
          <AbsoluteFill style={{ background: "radial-gradient(110% 80% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.5) 100%)" }} />
          <NoticeTag at={c.suchana} />
          <div style={{ position: "absolute", left: 40, right: 40, top: 1420, display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap" }}>
            <CheckChip label="ID" show={c.hotel} at={c.id} />
            <CheckChip label="अभिभावकलाई फोन" show={c.hotel + 4} at={c.parents} />
            <CheckChip label="लिखित सहमति" show={c.hotel + 8} at={c.written} />
          </div>
          {/* "राम्रो initiative हो।" */}
          {f >= c.ramro ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center", opacity: interpolate(f, [c.tara - 4, c.tara], [1, 0], clamp) }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  padding: "22px 44px 26px 26px",
                  borderRadius: 999,
                  background: "rgba(16,92,58,.86)",
                  border: "2px solid rgba(140,255,190,.6)",
                  boxShadow: "0 30px 70px -20px rgba(0,0,0,.6)",
                  transform: `scale(${0.6 + 0.4 * good})`,
                  opacity: Math.min(1, good * 1.6),
                }}
              >
                <svg width={76} height={76} viewBox="0 0 76 76">
                  <circle cx={38} cy={38} r={36} fill="#fff" />
                  <path d="M20 39 L33 52 L57 26" fill="none" stroke={K.green} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={60} strokeDashoffset={60 * (1 - ramp(f, c.ramro + 4, c.ramro + 14))} />
                </svg>
                <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 64, color: "#fff", whiteSpace: "nowrap" }}>
                  राम्रो <span style={{ fontFamily: F.en }}>initiative</span>
                </span>
              </div>
            </div>
          ) : null}
          <AbsoluteFill style={{ background: "#000", opacity: dimEnd }} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
