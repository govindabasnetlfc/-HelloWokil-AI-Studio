import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, ease, ramp } from "../traffic-jam/theme";
import { askHand, gesture, spr } from "../internet-4g/moves";
import { L, Note, dev } from "./kit";
import { Bulb, Kinetic } from "./Props";
import { Founder, type Pose } from "./Founder";
import { EX, Employee, HAND, HX, Officer, STAND, Student, Villager, blinkAt, exprAt, speak } from "./Folk";
import { at, scenes } from "./timing";
import { Bars, Bench, City, Coin, CoinSlot, Counter, FundDesk, G, Office, ProductBox, Road, Tips, Tree } from "./SolveParts";

// Scene 9: one long walk from a dark street to daylight.
// राम्रो Idea → सानो Investment → Product Development → Progress अनुसार थप Investment → पहिलो Customer → Sales & Growth
export const solveCues = () => {
  const s = scenes();
  const c = { a: s.solve, b: s.leave, good: at("राम्रो Idea भएका"), idea: at("Idea भएका"), small: at("सानो Investment"), inv: at("सानो Investment") + 11, prog: at("Progress हेर्दै"), more: at("थप Investment"), inv2: at("थप Investment") + 10, prod: at("Product तयार"), ready: at("तयार भएपछि"), gov: at("सरकार आफैँ"), self: at("आफैँ पहिलो"), first: at("पहिलो Customer"), cust: at("पहिलो Customer") + 14, others: at("अरूलाई प्रयोग"), use: at("प्रयोग गर्न प्रोत्साहन"), enc: at("प्रोत्साहन गरे"), how: at("कस्तो होला"), grow: at("यसरी त"), biz: at("Business पनि सुरु"), run: at("सुरु हुन्थ्यो"), earn: at("कमाइ पनि") };
  return { ...c, pay: c.inv - 8, caught: c.inv + 3, slot1: c.prog + 5, slot2: c.inv2, box: c.prod + 17, hand: c.cust - 2 };
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
type Key = number[];
const track = (f: number, keys: Key[], i: number, e = ease.inOut) => { let v = keys[0][i]; for (let k = 1; k < keys.length; k++) { const p = ramp(f, keys[k - 1][0], keys[k][0], e); if (p <= 0) break; v += (keys[k][i] - v) * p; } return v; };

const K = 1.16, A = 138;
const X = { idea: 540, fund: 1420, bench: 2130, office: 3300, counter: 3176, grow: 4570 };

// ankle targets of a walk that never slides: the phase comes from the distance covered
const step = (x: number, half: number, mv: number, side: "R" | "L"): [number, number, number] => {
  const u = (((x / (4 * A * K)) + half) % 1 + 1) % 1;
  let dx: number, lift = 0;
  if (u < 0.5) dx = A - 4 * A * u; else { const t = (u - 0.5) * 2, m = t * t * (3 - 2 * t); dx = -A + 2 * A * m; lift = 46 * Math.sin(Math.PI * t); }
  const hx = side === "R" ? -34 : 34;
  return [mix(hx + (side === "R" ? -9 : 9), dx + hx * 0.4, mv), mix(372, 350, mv) - lift * mv, -1];
};

export const Solve: React.FC = () => {
  const f = useCurrentFrame();
  const c = solveCues();
  // camera and founder: calm stops, brisk walks
  const camK: Key[] = [[c.a - 7, 540, 1.04], [c.small - 27, 556, 1.0], [c.small, 1262, 1], [c.pay + 14, 1280, 1.02], [c.prog + 6, X.bench, 1], [c.box - 2, X.bench + 24, 1.06], [c.self + 3, 3150, 1], [c.others - 10, 3190, 1.03], [c.others + 10, 3456, 0.84], [c.how - 8, 3466, 0.86], [c.grow + 9, X.grow, 1], [c.b + 7, X.grow + 24, 1.04]];
  const cx = track(f, camK, 1), z = track(f, camK, 2);
  const manK: Key[] = [[c.small - 27, 470], [c.small - 1, 1168], [c.caught + 6, 1168], [c.prog + 3, 1950], [c.box - 4, 1950], [c.self + 6, 2920], [c.how - 6, 2930], [c.grow + 12, X.grow - 306]];
  const mx = (t: number) => track(t, manK, 1, (p) => p * p * (3 - 2 * p));
  const x = mx(f), v = (mx(f + 1) - mx(f - 1)) / 2, mv = Math.min(1, Math.abs(v) / 11);
  const q = Math.max(0, Math.min(1, (cx - 540) / (X.grow - 540)));
  const drop = 22 * mv - 5 * mv * Math.cos((x / (2 * A * K)) * Math.PI * 2);
  const ry = G - 400 * K + drop * K;
  const sx = (w: number) => 540 + (w - cx) * z, sy = (w: number) => G + (w - G) * z;

  // what he carries: the bulb, the coin, the product
  const holdBulb = 1 - ramp(f, c.small - 26, c.small - 12, ease.inOut);
  const bulbIn = spr(f, c.a - 2, 14, 120), on = ramp(f, c.idea - 2, c.idea + 5) * (0.6 + 0.4 * Math.min(1, Math.abs(Math.sin((f - c.idea) * 0.9)) + ramp(f, c.idea + 6, c.idea + 9)));
  const toBox = ramp(f, c.ready - 7, c.ready + 2, ease.in);
  const bx = mix(mix(x - 128 + 6 * Math.sin(f / 14), x + 190, holdBulb), 2306, toBox), by = mix(mix(mix(580, 668, ramp(f, c.prog - 6, c.prog + 8, ease.inOut)) + 10 * Math.sin(f / 11), 628 + 7 * Math.sin(f / 12), holdBulb) - 104 * Math.sin(holdBulb * Math.PI), 906, toBox); // it hops over his head, never across his face
  const bk = mix(mix(100, 150, holdBulb), 40, toBox) * (0.4 + 0.6 * bulbIn);
  const palm = spr(f, c.small - 4, 14, 120) * (1 - ramp(f, c.prog - 2, c.prog + 6, ease.inOut)); // the palm out for the coin
  const carry = ramp(f, c.box - 4, c.box + 5, ease.inOut), given = ramp(f, c.hand - 9, c.hand + 1, ease.inOut);
  const hold = carry * (1 - ramp(f, c.hand - 1, c.hand + 8, ease.inOut));
  const typing = ramp(f, c.prog + 3, c.prog + 10) * (1 - ramp(f, c.box - 9, c.box - 2));
  const joy = f > c.biz - 4 ? spr(f, c.biz - 4, 12, 130) : 0;

  const sw = Math.sin((x / (4 * A * K)) * Math.PI * 2 + 0.6);
  const swing = (s: number): [number, number, number] => [mix(s * -7, -25 * sw * s, mv), mix(s * 16, -22 - 12 * sw * s, mv), 0];
  const yaw = mix(f > c.how ? 0.3 : 0.26, 0.74, mv);
  const type = Math.sin(f * 1.1) * 3;
  const pose: Pose = {
    ...STAND, yaw: typing > 0.3 ? 0.14 : yaw, headYaw: typing > 0.3 ? 0.34 : mix(0.34, 0.7, mv), spine: mix(0, 5, mv), head: mix(-2, 1, mv) + 1.4 * Math.sin(f / 13), nod: 6 * typing + 1.5 * Math.sin(f / 9) - 3 * joy,
    ikLegR: step(x, 0, mv, "R"), ikLegL: step(x, 0.5, mv, "L"),
    armR: swing(-1), xR: { k: "rest", curl: 0.5, lag: -6 * sw * mv }, armL: swing(1), xL: { k: "rest", curl: 0.5, lag: 6 * sw * mv }, behindL: mv > 0.5 && palm < 0.1 && hold < 0.1,
    // the idea sits over his open palm
    ...(holdBulb > 0.04 && f < c.small - 8 ? { ikL: [mix(96, 142, holdBulb), mix(-20, -176, holdBulb) + 3 * Math.sin(f / 12), 1], foreL: [0.82, 0.93], handAbsL: mix(-10, -120, holdBulb), xL: { k: "open", splay: 0.7, curl: 0.34, lag: 3 } } as Partial<Pose> : {}),
    ...(palm > 0.04 && f >= c.small - 8 ? { ikL: [mix(98, 148, palm), mix(-10, -128, palm) + 9 * Math.exp(-Math.max(0, f - c.caught) / 4) * (f >= c.caught ? 1 : 0), 1], foreL: [0.86, 0.95], handAbsL: mix(-10, -108, palm), behindL: false, xL: { k: "open", splay: 0.6, curl: 0.4, lag: 3 } } as Partial<Pose> : {}),
    ...(typing > 0.3 ? { ikR: [-40, -66 + type, 1], handAbsR: -24, xR: undefined, handR: HAND.flat, ikL: [44, -66 - type, -1], handAbsL: 24, behindL: false, xL: undefined, handL: { ...HAND.flat, side: -1 as const } } as Partial<Pose> : {}),
    ...(hold > 0.3 ? { ikR: [mix(-66, -40, given), -124, 1], foreR: [0.86, 0.9], handAbsR: -70, xR: undefined, handR: HAND.flat, ikL: [mix(66, 112, given), -124, 1], foreL: [0.86, 0.92], handAbsL: 60, behindL: false, xL: undefined, handL: { ...HAND.flat, side: -1 as const } } as Partial<Pose> : {}),
    ...(f > c.others + 4 && f < c.how - 4 ? askHand(f, c.others + 6, c.enc + 12) : {}),
    ...(f > c.biz - 4 ? { ...askHand(f, c.biz - 4, c.b + 60), ...gesture(f, c.biz - 2, c.b + 60) } : {}),
  };
  const talk = f > c.first - 6 && f < c.cust + 4;
  const e0 = exprAt(f, [[0, { ...HX.lean, gx: 0.7, gy: -0.5 }], [c.idea - 2, { ...HX.happy, gx: 0.7, gy: -0.7 }, 6], [c.small - 20, { ...HX.happy, gx: 0.8, gy: 0 }, 8], [c.prog + 4, { ...HX.lean, gx: 0.5, gy: 0.5 }, 7], [c.inv2 + 2, { ...HX.happy, gx: 0.7, gy: 0.2 }, 6], [c.self, { ...HX.happy, gx: 0.9, gy: 0 }, 8], [c.how - 2, { ...HX.puzzled, gx: 0.6, gy: -0.5 }, 7], [c.grow + 6, { ...HX.happy, gx: 0.8, gy: -0.4 }, 7]]);
  const e = talk ? speak(e0, 0.3 + 0.5 * Math.abs(Math.sin(f * 0.6)), 0.2) : e0;
  const man = { id: "svf", pose, e: { ...e, lid: e.lid * blinkAt(f, 6, c.ready + 6) }, f, shoes: true, walk: mv > 0.15, light: 1, rim: q > 0.6 ? "#fff1c4" : on > 0.3 ? "#ffe08a" : "#9fb6e8", glow: 0.12 + 0.3 * on * (1 - q), glowColor: "#ffdf80", hairLag: -8 * mv };

  // coins
  const palmX = x + 158 * K, palmY = G - 400 * K - 166 * K;
  const out = ramp(f, c.pay, c.caught, ease.inOut), into = ramp(f, c.slot1 - 11, c.slot1, ease.in);
  const c1x = mix(mix(X.fund - 40, palmX, out), 2128, into), c1y = mix(mix(1176, palmY, out) - 190 * Math.sin(out * Math.PI), 914, into) - 120 * Math.sin(into * Math.PI);
  const fall = ramp(f, c.more - 3, c.slot2, ease.in);
  const bp = Math.min(1, 0.5 * ramp(f, c.slot1 + 2, c.more, ease.inOut) + 0.5 * ramp(f, c.slot2 + 2, c.ready - 2, ease.inOut));
  const pieces = [c.prog - 6, c.slot1 + 3, c.slot1 + 11, c.slot2 + 5, c.slot2 + 15, c.ready + 1];
  // the product: on the bench, in his hands, on the counter
  const px = mix(mix(2300, x + 10, carry), X.counter - 34, given), py = mix(mix(G - 470, G - 400 * K - 44 + drop, carry), G - 476, given) - 60 * Math.sin(given * Math.PI);
  const deal = spr(f, c.hand, 11, 190);

  // the first customer and the ones she encourages
  const eo0 = exprAt(f, [[0, { ...EX.neutral, gx: -0.8 }], [c.self, { ...HX.happy, gx: -0.8 }, 7], [c.hand, { ...HX.happy, gx: -0.5, gy: 0.4 }, 6], [c.others - 2, { ...HX.happy, gx: 0.9 }, 7]]);
  const eo = (f > c.cust && f < c.others) || (f > c.use && f < c.how) ? speak(eo0, 0.3 + 0.5 * Math.abs(Math.sin(f * 0.5)), 0.2) : eo0;
  const turn = ramp(f, c.others - 6, c.others + 6, ease.inOut);
  const people = [
    { C: Villager, id: "svv", x: 3548, k: 1.12, h: 400, from: c.others - 8, get: c.use },
    { C: Student, id: "svs", x: 3756, k: 1.16, h: 304, from: c.others - 2, get: c.use + 7 },
    { C: Employee, id: "sve", x: 3944, k: 1.12, h: 400, from: c.others + 4, get: c.enc },
  ];
  const T = `translate(540 ${G}) scale(${z}) translate(${-cx} ${-G})`;
  const orders = [c.grow + 14, c.biz + 6, c.run + 4, c.earn - 4];

  return (
    <AbsoluteFill style={{ background: "#160811", overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <City f={f} cx={cx} z={z} q={q} sun={ramp(f, c.how + 6, c.biz + 10, ease.out)} />
        <Road cx={cx} z={z} q={q} lit={x} nodes={[462, 1160, 1942, 2910, X.grow - 314]} />
        <g transform={T}>
          {/* a lamp post in the dark street, trees where it turns green */}
          {f < c.prog && <g transform={`translate(250 ${G - 24})`}><path d="M 0 0 V -760 C 0 -800 30 -816 74 -816" fill="none" stroke="#0d0a14" strokeWidth={13} strokeLinecap="round" /><path d="M 60 -826 H 124 L 112 -806 H 70 Z" fill="#0d0a14" /></g>}
          {f > c.gov - 20 && <><g transform={`translate(2720 ${G - 20})`}><Tree f={f} s={1.5} k={1} q={q} /></g><g transform={`translate(4110 ${G - 18})`}><Tree f={f} s={1.7} k={2} q={q} /></g></>}
          {f > c.grow - 12 && <g transform={`translate(5010 ${G - 18})`}><Tree f={f} s={2} k={3} q={q} /></g>}
          {f > c.box && f < c.grow + 12 && <g transform={`translate(${X.office + 60} ${G - 8}) scale(1.14)`}><Office q={q} f={f} /></g>}
          {f < c.box + 6 && <g transform={`translate(${X.fund} ${G + 2})`}><FundDesk f={f} at={c.small - 22} pay={c.pay} /></g>}
          {/* the bench: he works behind it */}
          {f < c.gov + 14 && f > c.small - 6 && <g transform={`translate(${X.bench} ${G + 6})`}><Bench f={f} w={640} slotX={-2} boxX={176} pulses={[c.slot1, c.slot2]} part="top" /></g>}
          {f > c.grow - 14 && <g transform={`translate(${X.grow - 96} ${G + 2})`}><Bars f={f} at={c.grow} /></g>}
          {/* officer behind the counter */}
          {f > c.box && f < c.grow + 14 && (
            <g>
              <g transform={`translate(${X.counter + 112} ${G - 400 * K})`}><g transform={`scale(${K})`}><Officer id="svo" f={f} light={-1} rim="#cfe6ff" e={{ ...eo, lid: eo.lid * blinkAt(f, 15, c.gov) }} hideLegs
                pose={{ ...STAND, yaw: mix(-0.34, 0.28, turn), headYaw: mix(-0.5, 0.52, turn), head: 2 * Math.sin(f / 14), nod: f > c.cust && f < c.cust + 16 ? 7 * Math.sin((f - c.cust) / 3) ** 2 : 0, ...askHand(f, c.gov + 6, c.others - 4), ...(f > c.others - 6 ? gesture(f, c.others - 6, c.how + 8) : {}) }} /></g></g>
              <g transform={`translate(${X.counter + 40} ${G + 6})`}><Counter w={400} /></g>
            </g>
          )}
          {/* people who start using it */}
          {f > c.others - 9 && f < c.grow + 24 && people.map((p) => {
            const u = spr(f, p.from, 13, 130), got = f >= p.get + 9, fly = ramp(f, p.get - 3, p.get + 9, ease.inOut), kid = p.h < 400 ? 0.76 : 1;
            const ex0 = exprAt(f, [[0, { ...HX.puzzled, gx: -0.7 }], [p.get + 6, { ...HX.happy, gx: -0.6, gy: 0.1 }, 6]]);
            const hx = p.x - 163 * p.k * kid, hy = G - p.h * p.k - 168 * p.k * kid;
            return u > 0.01 && (
              <g key={p.id}>
                <ellipse cx={p.x} cy={G + 4} rx={92} ry={13} fill="#03122e" opacity={0.3 * Math.min(1, u)} />
                <g transform={`translate(${p.x + 90 * (1 - u)} ${G - p.h * p.k + (got ? -8 * Math.abs(Math.sin((f - p.get) / 5)) * Math.exp(-(f - p.get - 9) / 14) : 0)}) scale(${p.k})`} opacity={Math.min(1, u * 1.6)}>
                  <p.C id={p.id} f={f} light={-1} rim="#dff1ff" e={{ ...ex0, lid: ex0.lid * blinkAt(f, p.x % 13, p.get) }} pose={{ ...STAND, yaw: -0.22, headYaw: -0.4, head: 2 * Math.sin(f / 12 + p.x), ...askHand(f, p.get - 8, c.b + 90) }} />
                </g>
                {f > p.get - 3 && <g transform={`translate(${mix(X.counter - 20, hx, fly)} ${mix(G - 480, hy, fly) - 250 * Math.sin(fly * Math.PI)}) rotate(${-10 * Math.sin(fly * Math.PI)})`}><ProductBox id={`${p.id}b`} f={f} s={0.56} lit={1} /></g>}
                {f > p.get + 8 && f < p.get + 26 && <circle cx={hx} cy={hy - 46} r={40 + (f - p.get - 8) * 7} fill="none" stroke="#fff" strokeWidth={6} opacity={0.7 * (1 - (f - p.get - 8) / 18)} />}
              </g>
            );
          })}
          {/* him */}
          <ellipse cx={x} cy={G + 4} rx={108} ry={15} fill="#02060f" opacity={0.42} />
          {!(f > c.prog - 3 && f < c.self - 2) && <g transform={`translate(${x} ${ry}) scale(${K})`}><Founder {...man} /></g>}
          {f > c.prog - 3 && f < c.self - 2 && <g transform={`translate(${x} ${ry}) scale(${K})`}><Founder {...man} /></g>}
          {/* bench front, laptop and slot over him */}
          {f < c.gov + 14 && f > c.small - 6 && (
            <g transform={`translate(${X.bench} ${G + 6})`}>
              <Bench f={f} w={640} slotX={-2} boxX={176} pulses={[c.slot1, c.slot2]} part="front" />
              <g transform="translate(-180 -470)"><ellipse cx={0} cy={4} rx={136} ry={10} fill="#0a1330" opacity={0.35} /><path d="M -108 -148 Q -108 -160 -96 -160 H 96 Q 108 -160 108 -148 L 116 0 H -116 Z" fill="#aab5c9" /><path d="M -108 -148 Q -108 -160 -96 -160 H 96 Q 108 -160 108 -148" fill="none" stroke="#f3f8ff" strokeWidth={4} /><circle cx={0} cy={-84} r={17} fill="#eef3fb" /><path d="M -124 -4 H 124 L 128 8 H -128 Z" fill="#7d889e" /></g>
              <g transform="translate(-2 -470)"><CoinSlot f={f} hits={[c.slot1, c.slot2]} /></g>
            </g>
          )}
          {/* first and second coin */}
          {f >= c.pay && f < c.slot1 && <g transform={`translate(${c1x} ${c1y})`}><Coin r={mix(26, 44, out) * (1 - 0.35 * into)} spin={out < 1 ? out * 9.42 : into * 6.28 + Math.sin(f / 9) * 0.3} glow={out < 1 ? 0.4 : 1 - 0.5 * into} /></g>}
          {f >= c.more - 3 && f < c.slot2 && <g transform={`translate(2128 ${mix(450, 906, fall)})`}><path d={`M 0 -60 V ${-60 - 260 * fall}`} stroke="#ffe27a" strokeWidth={26} strokeLinecap="round" opacity={0.35} /><Coin r={64} spin={fall * 6.28} glow={1} /></g>}
          {/* the product */}
          {f > c.small && f < c.grow + 8 && <g transform={`translate(${px} ${py})`}>
            <ProductBox id="svp" f={f} ats={pieces} ghost={ramp(f, c.prog - 10, c.prog - 4) * (1 - ramp(f, c.slot2 + 14, c.ready))} s={mix(1.12, 1.0, carry)} lit={ramp(f, c.ready, c.ready + 4)} />
            {hold > 0.3 && given < 0.6 && <><g transform="translate(-92 -8) scale(1.12)"><Tips m={1} /></g><g transform="translate(92 -8) scale(1.12)"><Tips m={-1} /></g></>}
          </g>}
          {f > c.ready && f < c.ready + 22 && <circle cx={px + 10} cy={py - 96} r={70 + (f - c.ready) * 11} fill="none" stroke={L.green} strokeWidth={9} opacity={0.8 * (1 - (f - c.ready) / 22)} />}
          {/* the idea */}
          {toBox < 1 && <g transform={`translate(${bx} ${by}) rotate(${6 * Math.sin(f / 15) - 0.6 * v * (1 - holdBulb)})`} opacity={Math.min(1, bulbIn * 1.5)}><Bulb id="svb" on={on} size={bk} f={f} /></g>}
        </g>
      </svg>

      {/* progress over the bench */}
      {f > c.prog - 4 && f < c.gov && (() => { const o = ramp(f, c.prog - 2, c.prog + 6, ease.snap) * (1 - ramp(f, c.ready + 1, c.ready + 8)); return (
        <div style={{ position: "absolute", left: sx(2296) - 250, top: sy(600), width: 500, padding: "18px 26px 24px", boxSizing: "border-box", borderRadius: 30, opacity: o, transform: `translateY(${(1 - o) * 26}px)`, background: "linear-gradient(150deg, rgba(20,38,82,.94), rgba(8,18,46,.95))", boxShadow: "0 30px 70px -20px rgba(0,0,0,.8), inset 0 0 0 2px rgba(160,195,255,.4)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", color: "#fff", fontWeight: 800 }}><span style={{ fontFamily: F.en, fontSize: 40 }}>Progress</span><span style={{ fontFamily: F.dev, fontSize: 50, lineHeight: 1, color: bp > 0.98 ? L.green : L.yellow }}>{dev(Math.round(bp * 100))}%</span></div>
          <div style={{ marginTop: 12, height: 30, borderRadius: 15, background: "rgba(255,255,255,.16)", overflow: "hidden" }}><div style={{ width: `${bp * 100}%`, height: 30, borderRadius: 15, background: `linear-gradient(90deg, ${L.cyan}, ${bp > 0.6 ? L.green : "#8fd0ff"})`, boxShadow: "0 0 22px rgba(80,180,255,.8)" }} /></div>
        </div>); })()}
      {/* sold: the first customer */}
      {deal > 0.01 && f < c.others + 6 && <div style={{ position: "absolute", left: sx(X.counter) - 232, top: sy(966), padding: "10px 26px 14px", borderRadius: 30, background: "#12a874", color: "#fff", fontFamily: F.dev, fontWeight: 800, fontSize: 46, lineHeight: 1.2, whiteSpace: "nowrap", transform: `rotate(-5deg) scale(${1.7 - 0.7 * Math.min(1.05, deal)})`, opacity: Math.min(1, deal * 2) * (1 - ramp(f, c.others - 3, c.others + 6)), boxShadow: "0 24px 50px -14px rgba(0,40,30,.8), inset 0 0 0 4px rgba(255,255,255,.75)" }}>पहिलो Order ✓</div>}
      {/* orders coming in, then the earnings */}
      {orders.map((a, i) => { const p = spr(f, a, 13, 170), big = i === 3; return p > 0.01 && (
        <div key={a} style={{ position: "absolute", left: big ? 520 : 500 + (i % 2) * 30, top: big ? 476 : 846 - i * 100, display: "flex", alignItems: "center", gap: 14, padding: big ? "10px 34px 14px 26px" : "9px 26px 11px 16px", borderRadius: big ? 34 : 26, background: big ? "linear-gradient(150deg,#1fd79c,#0b8f66)" : "rgba(255,255,255,.96)", boxShadow: `0 24px 50px -18px rgba(0,50,60,.7)${big ? ", inset 0 0 0 4px rgba(255,255,255,.7)" : ""}`, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 70}px) scale(${0.75 + 0.25 * p})`, fontFamily: F.dev, fontWeight: 800, fontSize: big ? 72 : 42, lineHeight: 1.2, color: big ? "#fff" : L.ink, whiteSpace: "nowrap" }}>
          {big ? <><svg width={84} height={84} viewBox="-52 -52 104 104"><Coin r={44} spin={(f - a) * 0.13} /></svg>कमाइ <span style={{ fontFamily: F.en }}>↑</span></> : <><svg width={56} height={56} viewBox="-100 -194 244 206"><ProductBox id={`od${i}`} f={f} lit={1} /></svg>नयाँ Order</>}
        </div>); })}

      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(4,8,22,${0.62 - 0.3 * q}) 0%, rgba(4,8,22,${0.4 - 0.2 * q}) 24%, rgba(4,8,22,0) 36%)` }} />
      <Note at={c.a - 7} tone="light" style={{ left: 48, top: 122, fontSize: 38, padding: "8px 24px 11px", borderRadius: 18, color: L.ink }}>सम्भावित समाधान</Note>
      <Kinetic words={[{ t: "राम्रो", at: c.good }, { t: "Idea", at: c.idea, c: L.yellow }]} size={136} out={c.small - 16} style={{ top: 292 }} />
      <Kinetic words={[{ t: "सानो", at: c.small }, { t: "Investment", at: c.inv, c: L.yellow }]} size={108} out={c.prog - 9} style={{ top: 300 }} />
      <Kinetic words={[{ t: "Progress", at: c.prog }, { t: "अनुसार", at: c.prog + 6 }]} size={84} out={c.prod - 7} style={{ top: 254 }} />
      <Kinetic words={[{ t: "थप", at: c.more }, { t: "Investment", at: c.inv2, c: L.yellow }]} size={112} out={c.prod - 7} style={{ top: 356 }} />
      <Kinetic words={[{ t: "Product", at: c.prod }, { t: "तयार!", at: c.ready, c: L.green }]} size={132} out={c.gov - 9} style={{ top: 296 }} />
      <Kinetic words={[{ t: "सरकार", at: c.gov }, { t: "आफैँ", at: c.self }]} size={92} out={c.others - 7} style={{ top: 246 }} />
      <Kinetic words={[{ t: "पहिलो", at: c.first }, { t: "Customer", at: c.cust, c: L.yellow }]} size={112} out={c.others - 7} style={{ top: 356 }} />
      <Kinetic words={[{ t: "अरूलाई", at: c.others }, { t: "प्रयोग", at: c.use }, { t: "गर्न", at: c.use + 7 }]} size={88} out={c.how - 8} style={{ top: 250 }} />
      <Kinetic words={[{ t: "प्रोत्साहन", at: c.enc, c: L.yellow }]} size={132} out={c.how - 8} style={{ top: 354 }} />
      <Kinetic words={[{ t: "कस्तो", at: c.how }, { t: "होला?", at: c.how + 6, c: L.yellow }]} size={140} out={c.grow - 6} style={{ top: 300 }} />
      <Kinetic words={[{ t: "Sales", at: c.grow + 3 }, { t: "&", at: c.grow + 8 }, { t: "Growth", at: c.biz - 4, c: "#eafff6" }]} size={124} style={{ top: 292 }} gap={0.22} />
    </AbsoluteFill>
  );
};
