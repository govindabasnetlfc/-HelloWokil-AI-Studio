import { Audio } from "@remotion/media";
import type React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrandFonts } from "../../brand";
import { SfxTrack, type SfxCue, type SfxName } from "../../components/SfxTrack";
import { graphemes } from "../../components/TypeOn";
import { Icon, type IconName } from "../zoteva-multimodal/icons";
import { easeInOut, mix, pop, prog, track, useZotevaFonts, Z, zFont } from "../zoteva-multimodal/zoteva-brand";
import { ZotevaLogo } from "../zoteva-multimodal/ZotevaLogo";
import { AUDIO, DEMO, DURATION_FRAMES, FPS, T, WORDS } from "./timeline";
import { abs, bump, Captions, card, env, Heading, lin, Marker, Pointer, Ripple, typed, W } from "./ui";

// Zoteva AI Post #6 "AI Automation Engineer": 1080 x 1920, 30 fps, timed to the supplied voiceover.
// Scenes: hook (interview question) -> role -> n8n form to Google Sheets -> API -> AI draft + approve -> portfolio -> roadmap CTA.
// Every motion hangs off a spoken word in timeline.ts.

const w = (i: number) => WORDS[i].start;
const GREEN = Z.green;
const ink = (o: number) => `rgba(19,23,45,${o})`;

// ============ 1. HOOK: the interview question ============
const QLINE1: [string, number][] = [["“AI", T.qAI], ["use", T.qUse], ["गरेर", T.qGarera]];
const QLINE2: [string, number][] = [["के", T.qKe], ["बनाउनुभएको", T.qBana], ["छ?”", T.qChha]];

const HookScene: React.FC<{ t: number }> = ({ t }) => {
  if (t > T.nepal + 0.5) return null;
  const inP = pop(t, 0, 0.6, 0.06);
  const out = prog(t, T.nepal - 0.15, T.nepal + 0.35, easeInOut);
  const push = 1 + 0.03 * prog(t, T.qKe, T.qKe + 0.7);
  const live = bump(t, T.interview, 0.45);
  const glow = prog(t, T.qKe, T.qKe + 0.6);
  const ans = pop(t, T.tapai, 0.5, 0.1);
  const q = pop(t, T.dekhau, 0.5, 0.25);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - out, transform: `translateY(${-90 * out}px)` }}>
      <div
        style={{
          ...abs(90, 600), ...card, width: 900, padding: "36px 44px 50px",
          opacity: Math.min(1, inP * 1.5), transform: `translateY(${(1 - inP) * 70}px) scale(${push})`,
          boxShadow: `0 30px 70px -30px rgba(79,62,179,${0.3 + 0.3 * glow}), 0 2px 6px rgba(38,34,98,.06)`,
        }}
      >
        {/* header */}
        <div style={{ display: "flex", alignItems: "center", gap: 20, paddingBottom: 26, borderBottom: `2px solid ${Z.line}` }}>
          <div style={{ width: 76, height: 76, borderRadius: 99, background: Z.violetSoft, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="user" size={42} color={Z.violet} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 34, fontWeight: 700 }}>Interviewer</div>
            <div style={{ fontSize: 26, color: Z.muted, fontWeight: 500 }}>Tech interview · Round 1</div>
          </div>
          <div
            style={{
              display: "flex", alignItems: "center", gap: 10, padding: "10px 22px", borderRadius: 99,
              background: t > T.interview ? Z.violet : Z.violetSoft, color: t > T.interview ? "#fff" : Z.violet,
              fontSize: 28, fontWeight: 700, transform: `scale(${1 + 0.12 * live})`,
            }}
          >
            <div style={{ width: 12, height: 12, borderRadius: 9, background: t > T.interview ? "#fff" : Z.violet, opacity: 0.55 + 0.45 * Math.abs(Math.sin(t * 3)) }} />
            Interview
          </div>
        </div>
        {/* the question: ghosted from frame 0, lights up word by word with the voice */}
        <div style={{ marginTop: 40, fontSize: 64, fontWeight: 700, display: "flex", gap: 18, lineHeight: 1.3 }}>
          {QLINE1.map(([txt, at]) => {
            const p = prog(t, at - 0.03, at + 0.25);
            return (
              <span key={txt} style={{ color: ink(0.14 + 0.86 * p), transform: `translateY(${(1 - p) * 6}px)`, display: "inline-block" }}>{txt}</span>
            );
          })}
        </div>
        <div style={{ position: "relative", marginTop: 8, fontSize: 88, fontWeight: 800, display: "flex", gap: 20, lineHeight: 1.32, letterSpacing: -0.5 }}>
          <Marker p={prog(t, T.qKe + 0.15, T.qChha + 0.35)} color="rgba(79,62,179,.16)" />
          {QLINE2.map(([txt, at]) => {
            const p = prog(t, at - 0.03, at + 0.22);
            const sc = t > at ? 1 + 0.16 * (1 - pop(t, at, 0.45, 0.35)) : 1;
            return (
              <span key={txt} style={{ position: "relative", display: "inline-block", color: p > 0 ? Z.violet : ink(0.12), opacity: p > 0 ? 0.25 + 0.75 * p : 1, transform: `scale(${sc})`, transformOrigin: "50% 80%" }}>
                {txt}
              </span>
            );
          })}
        </div>
      </div>

      {/* your answer: an empty slot, then a short pause before the role reveal */}
      {ans > 0 ? (
        <div style={{ ...abs(250, 1140), width: 740, opacity: Math.min(1, ans * 1.5), transform: `translateY(${(1 - ans) * 40}px)` }}>
          <div style={{ fontFamily: zFont, fontSize: 30, fontWeight: 600, color: Z.muted, textAlign: "right", marginBottom: 14 }}>तपाईंको जवाफ</div>
          <div
            style={{
              display: "flex", alignItems: "center", gap: 24, padding: "30px 36px", borderRadius: 32,
              border: `3px dashed ${Z.violetLine}`, background: "rgba(243,242,251,.75)", fontFamily: zFont,
            }}
          >
            <Icon name="folder" size={56} color={Z.faint} />
            <div style={{ flex: 1 }}>
              <div style={{ height: 18, width: "70%", borderRadius: 9, background: Z.line }} />
              <div style={{ height: 18, width: "45%", borderRadius: 9, background: Z.line, marginTop: 14 }} />
            </div>
            <div style={{ width: 4, height: 56, background: Z.violet, opacity: Math.floor(t * 2.2) % 2 ? 0 : 1 }} />
            <div
              style={{
                width: 104, height: 104, borderRadius: 99, background: Z.violet, color: "#fff", fontSize: 70, fontWeight: 800,
                display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${q})`,
                boxShadow: "0 18px 30px -14px rgba(79,62,179,.8)",
              }}
            >
              ?
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

// ============ 2. ROLE ============
type CardState = { cx: number; cy: number; s: number; op: number };
const ROLE_KEYS: [number, CardState][] = [
  [T.nepal - 0.05, { cx: 540, cy: 900, s: 0.9, op: 0 }],
  [T.nepal + 0.45, { cx: 540, cy: 880, s: 1, op: 1 }],
  [T.roleUp, { cx: 540, cy: 880, s: 1, op: 1 }],
  [T.roleUp + 0.6, { cx: 540, cy: 318, s: 0.64, op: 1 }],
  [T.start - 0.15, { cx: 540, cy: 318, s: 0.64, op: 1 }],
  [T.start + 0.25, { cx: 540, cy: 240, s: 0.6, op: 0 }],
];
const APPS: { icon: IconName; label: string; x: number; y: number; color?: string }[] = [
  { icon: "form", label: "Form", x: 230, y: 760 },
  { icon: "sheet", label: "Sheets", x: 850, y: 760, color: GREEN },
  { icon: "mail", label: "Email", x: 230, y: 1250 },
  { icon: "chat", label: "Chat", x: 850, y: 1250 },
];
const HUB = { x: 540, y: 1005 };

const RoleScene: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.nepal - 0.1 || t > T.start + 0.5) return null;
  const st = track(t, ROLE_KEYS);
  const exit = prog(t, T.start - 0.15, T.start + 0.3, easeInOut);
  const title = (at: number) => prog(t, at - 0.04, at + 0.32);
  const auto = prog(t, T.automate, T.automate + 0.35);
  const counter = Math.min(99, Math.floor(1 + 98 * Math.pow(prog(t, T.repeat + 0.2, T.automate, lin), 2.2)));
  return (
    <>
      {/* role title card */}
      <div style={{ ...abs(st.cx - 450, st.cy - 200), width: 900, height: 400, transform: `scale(${st.s})`, opacity: st.op, ...card, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
        <div style={{ display: "flex", gap: 14, opacity: prog(t, T.nepal, T.nepal + 0.4), marginBottom: 14 }}>
          {[["pin", "Nepal"], ["briefcase", "Job role"]].map(([ic, label]) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 24px", borderRadius: 99, background: Z.violetSoft, color: Z.violet, fontSize: 30, fontWeight: 600 }}>
              <Icon name={ic as IconName} size={32} color={Z.violet} /> {label}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 24, fontSize: 92, fontWeight: 800, letterSpacing: -1, lineHeight: 1.12 }}>
          {[["AI", T.roleAI, Z.violet], ["Automation", T.roleAuto, Z.ink]].map(([txt, at, c]) => (
            <div key={txt as string} style={{ overflow: "hidden", padding: "0 0.05em" }}>
              <div style={{ color: c as string, transform: `translateY(${(1 - title(at as number)) * 105}%)` }}>{txt}</div>
            </div>
          ))}
        </div>
        <div style={{ position: "relative", fontSize: 92, fontWeight: 800, letterSpacing: -1, lineHeight: 1.12, overflow: "hidden", padding: "0 0.1em" }}>
          <Marker p={prog(t, T.roleEng + 0.3, T.roleEng + 0.8)} />
          <div style={{ transform: `translateY(${(1 - title(T.roleEng)) * 105}%)`, position: "relative" }}>Engineer</div>
        </div>
      </div>

      {/* apps connect to one automation hub */}
      {t > T.apps - 0.1 ? (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - exit, transform: `scale(${1 - 0.06 * exit})` }}>
          <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
            {APPS.map((a, k) => {
              const p = prog(t, T.connect + k * 0.08, T.connect + 0.4 + k * 0.08);
              const x2 = mix(a.x, HUB.x, p);
              const y2 = mix(a.y, HUB.y, p);
              return <line key={k} x1={a.x} y1={a.y} x2={x2} y2={y2} stroke={auto > 0 ? Z.violet : Z.violetLine} strokeWidth={5} strokeLinecap="round" strokeDasharray={auto > 0 ? "0" : "2 12"} opacity={p > 0 ? 1 : 0} />;
            })}
            {auto > 0
              ? APPS.map((a, k) =>
                  [0, 0.5].map((off) => {
                    const ph = ((t - T.automate) * 0.9 + off + k * 0.21) % 1;
                    const inward = k % 2 === 0;
                    const pp = inward ? ph : 1 - ph;
                    return <circle key={`${k}-${off}`} cx={mix(a.x, HUB.x, pp)} cy={mix(a.y, HUB.y, pp)} r={9} fill={Z.violet} opacity={auto * Math.sin(Math.PI * ph)} />;
                  }),
                )
              : null}
          </svg>
          {APPS.map((a, k) => {
            const p = pop(t, T.apps + k * 0.13, 0.5, 0.18);
            const hit = bump(t, T.connect + 0.4 + k * 0.08, 0.3);
            return (
              <div key={a.label} style={{ ...abs(a.x - 110, a.y - 85), width: 220, height: 170, ...card, borderRadius: 30, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, transform: `scale(${p * (1 + 0.06 * hit)})`, opacity: Math.min(1, p * 1.4) }}>
                <Icon name={a.icon} size={62} color={a.color ?? Z.violet} />
                <div style={{ fontSize: 32, fontWeight: 600 }}>{a.label}</div>
              </div>
            );
          })}
          {/* hub */}
          {(() => {
            const p = pop(t, T.connect + 0.2, 0.5, 0.15);
            const spin = t > T.repeat ? (t - T.repeat) * (auto > 0 ? 260 : 70) : 0;
            return (
              <div style={{ ...abs(HUB.x - 100, HUB.y - 100), width: 200, height: 200, borderRadius: 999, transform: `scale(${p * (1 + 0.1 * bump(t, T.automate, 0.4))})`, background: auto > 0 ? `linear-gradient(135deg, #6450D0, ${Z.violetDeep})` : "#fff", border: `3px solid ${auto > 0 ? Z.violet : Z.violetLine}`, boxShadow: `0 24px 50px -20px rgba(79,62,179,${0.3 + 0.5 * auto})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ position: "absolute", opacity: 1 - auto, transform: `rotate(${spin}deg)` }}>
                  <Icon name="gear" size={96} color={Z.violet} />
                </div>
                <div style={{ position: "absolute", opacity: auto, transform: `scale(${0.6 + 0.4 * auto})` }}>
                  <Icon name="bolt" size={96} color="#fff" stroke={2} />
                </div>
              </div>
            );
          })()}
          {/* repeated work -> automate */}
          {t > T.repeat - 0.1 ? (
            <div style={{ ...abs(0, 1400), width: W, display: "flex", justifyContent: "center" }}>
              <div style={{ position: "relative", height: 96 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16, height: 96, padding: "0 34px", borderRadius: 99, ...card, opacity: prog(t, T.repeat, T.repeat + 0.3) * (1 - auto), transform: `translateY(${(1 - prog(t, T.repeat, T.repeat + 0.35)) * 30}px)`, fontSize: 36, fontWeight: 600, whiteSpace: "nowrap" }}>
                  <div style={{ transform: `rotate(${(t - T.repeat) * 220}deg)`, display: "flex" }}><Icon name="repeat" size={44} color={Z.violet} /></div>
                  बारम्बार गर्नुपर्ने काम
                  <span style={{ color: Z.violet, fontWeight: 800, minWidth: 90 }}>×{counter}</span>
                </div>
                {auto > 0 ? (
                  <div style={{ position: "absolute", left: "50%", top: 0, transform: `translateX(-50%) scale(${pop(t, T.automate, 0.45, 0.2)})`, display: "flex", alignItems: "center", gap: 18, height: 96, padding: "0 20px 0 34px", borderRadius: 99, background: `linear-gradient(135deg, #6450D0, ${Z.violetDeep})`, color: "#fff", fontFamily: zFont, fontSize: 40, fontWeight: 700, whiteSpace: "nowrap", boxShadow: "0 20px 40px -18px rgba(79,62,179,.8)" }}>
                    <Icon name="bolt" size={42} color="#fff" stroke={2} /> automate
                    <div style={{ width: 96, height: 56, borderRadius: 99, background: "rgba(255,255,255,.28)", position: "relative" }}>
                      <div style={{ position: "absolute", top: 6, left: mix(6, 46, prog(t, T.automate + 0.2, T.automate + 0.45)), width: 44, height: 44, borderRadius: 99, background: "#fff" }} />
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
};

// ============ 3. n8n: form -> Google Sheets ============
const FORM = { w: 900, h: 720 };
const FORM_KEYS: [number, CardState][] = [
  [T.start + 0.05, { cx: 540, cy: 960, s: 0.9, op: 0 }],
  [T.kahabata + 0.25, { cx: 540, cy: 940, s: 1, op: 1 }],
  [T.submit + 0.45, { cx: 540, cy: 940, s: 1, op: 1 }],
  [T.data + 0.15, { cx: 540, cy: 690, s: 0.62, op: 1 }],
  [T.tyaspachi, { cx: 540, cy: 690, s: 0.62, op: 1 }],
  [T.tyaspachi + 0.6, { cx: 215, cy: 990, s: 0.32, op: 0 }],
];
const SHEET = { w: 900, h: 410 };
const SHEET_KEYS: [number, CardState][] = [
  [T.submit + 0.4, { cx: 540, cy: 1290, s: 0.95, op: 0 }],
  [T.data + 0.1, { cx: 540, cy: 1235, s: 1, op: 1 }],
  [T.tyaspachi, { cx: 540, cy: 1235, s: 1, op: 1 }],
  [T.tyaspachi + 0.6, { cx: 865, cy: 990, s: 0.32, op: 0 }],
];
const toScreen = (st: CardState, size: { w: number; h: number }, lx: number, ly: number) => ({
  x: st.cx + (lx - size.w / 2) * st.s,
  y: st.cy + (ly - size.h / 2) * st.s,
});
const FIELD = [
  { label: "नाम", y: 190, value: DEMO.name, a: T.form + 0.3, b: T.kasaile },
  { label: "Question", y: 370, value: DEMO.question, a: T.kasaile + 0.05, b: T.submit - 0.2 },
];
const SUBMIT_Y = 565;
const ROW_Y = (i: number) => 172 + i * 72; // sheet rows (card-local top)
const COL_X = [110, 420];
const FLY = [
  { a: T.data + 0.04, dur: 0.62 },
  { a: T.data + 0.2, dur: 0.62 },
];
const LAND = FLY.map((f) => f.a + f.dur);

const FormCard: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.start || t > T.tyaspachi + 0.7) return null;
  const st = track(t, FORM_KEYS);
  const fields = prog(t, T.form, T.form + 0.4);
  const press = bump(t, T.submit, 0.25);
  const done = prog(t, T.submit + 0.25, T.submit + 0.45);
  return (
    <div style={{ ...abs(st.cx - FORM.w / 2, st.cy - FORM.h / 2), width: FORM.w, height: FORM.h, transform: `scale(${st.s})`, opacity: st.op, ...card, overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, height: 110, padding: "0 40px", borderBottom: `2px solid ${Z.line}` }}>
        <Icon name="form" size={46} color={Z.violet} />
        <div style={{ flex: 1, fontSize: 36, fontWeight: 700, position: "relative", height: 54 }}>
          <span style={{ position: "absolute", opacity: 1 - fields, color: Z.muted, fontWeight: 600 }}>New workflow</span>
          <span style={{ position: "absolute", opacity: fields }}>Contact form</span>
        </div>
        <div style={{ padding: "10px 26px", borderRadius: 99, background: Z.violet, color: "#fff", fontSize: 32, fontWeight: 700, transform: `scale(${pop(t, T.n8n, 0.45, 0.25)})` }}>n8n</div>
      </div>
      {/* empty canvas with "add first step" */}
      <div style={{ position: "absolute", left: 0, top: 112, width: FORM.w, height: FORM.h - 112, opacity: 1 - fields, backgroundImage: `radial-gradient(${Z.violetLine} 2.2px, transparent 2.4px)`, backgroundSize: "34px 34px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
        <div style={{ width: 150, height: 150, borderRadius: 34, border: `4px dashed ${Z.violet}`, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.05 * Math.sin(t * 5)})` }}>
          <Icon name="plus" size={80} color={Z.violet} stroke={2.2} />
        </div>
        <div style={{ fontSize: 30, fontWeight: 600, color: Z.muted }}>Add first step</div>
      </div>
      {/* the form */}
      <div style={{ position: "absolute", left: 0, top: 0, width: FORM.w, height: FORM.h, opacity: fields }}>
        {FIELD.map((f, k) => {
          const val = typed(f.value, t, f.a, f.b);
          const active = t > f.a - 0.1 && t < f.b + 0.15;
          return (
            <div key={k} style={{ ...abs(50, f.y + (1 - fields) * 30) }}>
              <div style={{ fontSize: 30, fontWeight: 600, color: Z.muted, marginBottom: 12 }}>{f.label}</div>
              <div style={{ width: 800, height: 96, borderRadius: 20, border: `2.5px solid ${active ? Z.violet : Z.line}`, background: "#fff", display: "flex", alignItems: "center", padding: "0 28px", fontSize: 40, fontWeight: 500, boxShadow: active ? "0 0 0 6px rgba(79,62,179,.12)" : "none" }}>
                {val}
                {active ? <span style={{ width: 3, height: 46, marginLeft: 3, background: Z.violet, opacity: Math.floor(t * 3) % 2 ? 0.2 : 1 }} /> : null}
              </div>
            </div>
          );
        })}
        <div style={{ ...abs(50, SUBMIT_Y), width: 800, height: 100, borderRadius: 24, transform: `scale(${1 - 0.05 * press})`, background: done > 0 ? GREEN : `linear-gradient(135deg, #6450D0, ${Z.violetDeep})`, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 16, fontSize: 42, fontWeight: 700, boxShadow: "0 20px 36px -20px rgba(79,62,179,.9)" }}>
          {done > 0 ? <Icon name="check" size={46} color="#fff" stroke={3} /> : null}
          {done > 0 ? "Submitted" : "Submit"}
        </div>
      </div>
    </div>
  );
};

const SheetCard: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.submit + 0.35 || t > T.tyaspachi + 0.7) return null;
  const st = track(t, SHEET_KEYS);
  const slot = prog(t, LAND[0] - 0.3, LAND[0]);
  const flash = bump(t, T.sheets, 0.7);
  const added = pop(t, T.row, 0.45, 0.2);
  const rows = [...DEMO.oldRows, [DEMO.name, DEMO.question]];
  return (
    <div style={{ ...abs(st.cx - SHEET.w / 2, st.cy - SHEET.h / 2), width: SHEET.w, height: SHEET.h, transform: `scale(${st.s})`, opacity: st.op, ...card, overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, height: 92, padding: "0 34px", borderBottom: `2px solid ${Z.line}` }}>
        <Icon name="sheet" size={46} color={GREEN} />
        <div style={{ fontSize: 36, fontWeight: 700, flex: 1 }}>Google Sheets</div>
        <div style={{ fontSize: 26, color: Z.muted, fontWeight: 600, opacity: 1 - added }}>Responses</div>
      </div>
      <div style={{ ...abs(0, 100), width: SHEET.w, height: 64, display: "flex", alignItems: "center", fontSize: 26, fontWeight: 700, color: Z.muted, background: "#F7F7FB", borderBottom: `2px solid ${Z.line}` }}>
        <div style={{ width: 80, textAlign: "center" }} />
        <div style={{ position: "absolute", left: COL_X[0] }}>नाम</div>
        <div style={{ position: "absolute", left: COL_X[1] }}>Question</div>
      </div>
      {rows.map((r, i) => {
        const isNew = i === 2;
        const y = ROW_Y(i);
        return (
          <div key={i} style={{ ...abs(0, y), width: SHEET.w, height: 72, borderBottom: `2px solid ${Z.line}`, opacity: isNew ? slot : 1, background: isNew ? `rgba(34,160,107,${0.06 + 0.16 * flash})` : "transparent", fontSize: 32, fontWeight: 500 }}>
            <div style={{ ...abs(0, 0), width: 80, height: 72, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, color: Z.faint, borderRight: `2px solid ${Z.line}` }}>{i + 2}</div>
            {!isNew ? (
              <>
                <div style={{ ...abs(COL_X[0], 14) }}>{r[0]}</div>
                <div style={{ ...abs(COL_X[1], 14) }}>{r[1]}</div>
              </>
            ) : (
              <>
                {t >= LAND[0] ? <div style={{ ...abs(COL_X[0], 14), fontWeight: 600 }}>{r[0]}</div> : null}
                {t >= LAND[1] ? <div style={{ ...abs(COL_X[1], 14), fontWeight: 600 }}>{r[1]}</div> : null}
                {isNew ? <div style={{ position: "absolute", inset: 0, border: `3px solid ${GREEN}`, borderRadius: 6, opacity: slot * (0.4 + 0.6 * Math.max(flash, added > 0 ? 1 : 0)) }} /> : null}
              </>
            )}
          </div>
        );
      })}
      {added > 0 ? (
        <div style={{ ...abs(SHEET.w - 34 - 200, 24), display: "flex", alignItems: "center", gap: 8, padding: "6px 18px", borderRadius: 99, background: GREEN, color: "#fff", fontSize: 26, fontWeight: 700, transform: `scale(${added})` }}>
          <Icon name="check" size={28} color="#fff" stroke={3} /> New row
        </div>
      ) : null}
    </div>
  );
};

// The typed values fly from the form into the new sheet row.
const DataChips: React.FC<{ t: number }> = ({ t }) => (
  <>
    {FIELD.map((f, k) => {
      const { a, dur } = FLY[k];
      if (t < a || t > a + dur + 0.05) return null;
      const from = toScreen(track(a, FORM_KEYS), FORM, 50 + 28, f.y + 42 + 48);
      const sheetSt = track(a + dur, SHEET_KEYS);
      const to = toScreen(sheetSt, SHEET, COL_X[k], ROW_Y(2) + 36);
      const p = prog(t, a, a + dur, easeInOut);
      const x = mix(from.x, to.x, p);
      const y = mix(from.y, to.y, p) - 130 * Math.sin(Math.PI * p);
      return (
        <div key={k} style={{ ...abs(x, y - 34), height: 68, display: "flex", alignItems: "center", padding: "0 24px", borderRadius: 18, background: Z.violet, color: "#fff", fontFamily: zFont, fontSize: 32, fontWeight: 600, whiteSpace: "nowrap", boxShadow: "0 18px 30px -14px rgba(79,62,179,.9)", transform: `scale(${1 - 0.15 * p})`, transformOrigin: "0 50%" }}>
          {f.value}
        </div>
      );
    })}
  </>
);

// Pointer that presses Submit.
const SubmitPointer: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.kasaile + 0.2 || t > T.submit + 0.8) return null;
  const st = track(t, FORM_KEYS);
  const target = toScreen(st, FORM, 600, SUBMIT_Y + 60);
  const p = prog(t, T.kasaile + 0.25, T.submit - 0.05, easeInOut);
  return <Pointer x={mix(target.x + 260, target.x, p)} y={mix(target.y + 260, target.y, p)} press={bump(t, T.submit, 0.25)} op={prog(t, T.kasaile + 0.2, T.kasaile + 0.4) * (1 - prog(t, T.submit + 0.4, T.submit + 0.7))} />;
};

// ============ 4. API ============
const APP_TILE = [
  { x: 215, icon: "form" as IconName, label: "Form", sub: "App 1", color: Z.violet, at: T.app1 },
  { x: 865, icon: "sheet" as IconName, label: "Google Sheets", sub: "App 2", color: GREEN, at: T.app2 },
];
const API_Y = 990;
const REQ = { a: T.packet, mid: T.packet + 0.32, hold: T.exchange, b: T.exchange + 0.4 };
const RES = { a: T.exchange + 0.5, b: T.exchange + 1.15 };

const ApiScene: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.tyaspachi + 0.1 || t > T.ab + 0.7) return null;
  const e = env(t, T.tyaspachi + 0.2, T.ab + 0.55, 0.5, 0.55);
  const apiP = pop(t, T.api, 0.5, 0.2);
  const reqX = t < REQ.mid ? mix(215, 540, prog(t, REQ.a, REQ.mid, easeInOut)) : t < REQ.hold ? 540 : mix(540, 865, prog(t, REQ.hold, REQ.b, easeInOut));
  const reqOp = prog(t, REQ.a, REQ.a + 0.15) * (1 - prog(t, REQ.b - 0.05, REQ.b + 0.1));
  const resX = mix(865, 215, prog(t, RES.a, RES.b, easeInOut));
  const resOp = prog(t, RES.a, RES.a + 0.15) * (1 - prog(t, RES.b - 0.05, RES.b + 0.12));
  const apiGlow = Math.max(t > REQ.mid && t < REQ.hold + 0.1 ? 1 : 0, bump(t, (RES.a + RES.b) / 2 - 0.15, 0.3));
  // the exit: tiles fly up into the workflow strip of scene 5
  const toStrip = prog(t, T.ab, T.ab + 0.55, easeInOut);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: e.in * (1 - prog(t, T.ab + 0.3, T.ab + 0.55)) }}>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0, opacity: 1 - toStrip }}>
        <line x1={360} y1={API_Y} x2={720} y2={API_Y} stroke={Z.violetLine} strokeWidth={5} strokeDasharray="3 13" strokeLinecap="round" />
        {[400, 660].map((x) => (
          <path key={x} d={`M${x} ${API_Y - 14} l14 14 -14 14`} fill="none" stroke={Z.violet} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" opacity={0.6} />
        ))}
      </svg>
      {APP_TILE.map((a, k) => {
        const p = prog(t, T.tyaspachi + 0.3 + k * 0.08, T.tyaspachi + 0.75 + k * 0.08);
        const ring = prog(t, a.at, a.at + 0.7, lin);
        const got = k === 1 ? bump(t, REQ.b - 0.05, 0.35) : bump(t, RES.b - 0.05, 0.35);
        const target = stripPoint(T.ab + 0.55, STRIP[k].x);
        const sx = mix(a.x, target.x, toStrip);
        const sy = mix(API_Y, target.y, toStrip);
        const sc = mix(1, 0.4 * target.s, toStrip);
        return (
          <div key={k}>
            <div style={{ ...abs(sx - 145, sy - 150), width: 290, height: 300, ...card, borderRadius: 34, transform: `scale(${sc * (0.85 + 0.15 * p) * (1 + 0.07 * got)})`, opacity: p, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, border: `2.5px solid ${t > a.at && t < a.at + 1.2 ? Z.violet : Z.line}` }}>
              <Icon name={a.icon} size={88} color={a.color} />
              <div style={{ fontSize: 34, fontWeight: 700 }}>{a.label}</div>
              <div style={{ fontSize: 26, fontWeight: 600, color: Z.muted }}>{a.sub}</div>
            </div>
            <Ripple cx={a.x} cy={API_Y} p={ring} size={420} />
          </div>
        );
      })}
      <div style={{ ...abs(540 - 90, API_Y - 64), width: 180, height: 128, borderRadius: 30, background: `linear-gradient(135deg, #6450D0, ${Z.violetDeep})`, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, color: "#fff", fontFamily: zFont, fontSize: 46, fontWeight: 800, transform: `scale(${apiP * (1 + 0.08 * apiGlow)})`, opacity: 1 - toStrip, boxShadow: `0 0 0 ${10 * apiGlow}px rgba(79,62,179,.18), 0 24px 40px -18px rgba(79,62,179,.9)` }}>
        <Icon name="braces" size={44} color="#fff" stroke={2.2} /> API
      </div>
      {/* request and response packets */}
      {reqOp > 0 ? (
        <div style={{ ...abs(reqX - 150, API_Y - 250), width: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, opacity: reqOp }}>
          <div style={{ fontFamily: zFont, fontSize: 26, fontWeight: 700, color: Z.violet }}>Request →</div>
          <div style={{ padding: "14px 22px", borderRadius: 18, background: Z.ink, color: "#fff", fontFamily: "ui-monospace, Menlo, monospace", fontSize: 28, whiteSpace: "nowrap", boxShadow: "0 16px 30px -14px rgba(19,23,45,.8)" }}>
                {"{ name: \"Sita\" }"}
          </div>
        </div>
      ) : null}
      {resOp > 0 ? (
        <div style={{ ...abs(resX - 150, API_Y + 175), width: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, opacity: resOp }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 24px", borderRadius: 18, background: GREEN, color: "#fff", fontFamily: zFont, fontSize: 30, fontWeight: 700, whiteSpace: "nowrap", boxShadow: "0 16px 30px -14px rgba(34,160,107,.8)" }}>
            <Icon name="check" size={32} color="#fff" stroke={3} /> Saved
          </div>
          <div style={{ fontFamily: zFont, fontSize: 26, fontWeight: 700, color: GREEN }}>← Response</div>
        </div>
      ) : null}
    </div>
  );
};

// ============ 5. AI draft, approve, then send ============
const STRIP = [
  { x: 270, icon: "form" as IconName, label: "Form", color: Z.violet },
  { x: 540, icon: "sheet" as IconName, label: "Sheets", color: GREEN },
  { x: 810, icon: "spark" as IconName, label: "AI", color: "#fff" },
];
const STRIP_Y = 545;
const STRIP_KEYS: [number, { y: number; s: number }][] = [
  [T.ab, { y: 960, s: 1.45 }],
  [T.customer - 0.2, { y: 960, s: 1.45 }],
  [T.customer + 0.3, { y: STRIP_Y, s: 1 }],
];
const stripPoint = (t: number, x: number) => {
  const k = track(t, STRIP_KEYS);
  return { x: 540 + (x - 540) * k.s, y: k.y, s: k.s };
};
const CHAT = { x: 90, y: 690, w: 900, h: 440 };
const DRAFT = { x: 90, y: 1160, w: 900, h: 340 };
const DRAFT_TYPE = { a: T.draftAI + 0.35, b: T.review - 0.15 };
const REVIEW = { a: T.reviewDraft, b: T.tapaile };
const SENT_LOCAL_Y = 250; // reply bubble in the chat card
const FLY_SEND = { a: T.send + 0.02, b: T.send + 0.5 };
const AI_WRAP_KEYS: [number, { s: number; y: number }][] = [
  [T.demo - 0.05, { s: 1, y: 0 }],
  [T.demo + 0.55, { s: 0.53, y: -70 }],
];

const Strip: React.FC<{ t: number }> = ({ t }) => {
  const inP = prog(t, T.ab + 0.25, T.ab + 0.65);
  const ai = pop(t, T.aiNode, 0.5, 0.25);
  const joined = prog(t, T.join, T.join + 0.35);
  const run = (k: number) => {
    // a pulse runs Form -> Sheets -> AI when the customer's question arrives, and keeps running in the demo
    const p1 = bump(t, T.question + k * 0.35, 0.5);
    const p2 = t > T.demo + 0.6 ? bump(((t - T.demo - 0.6) % 1.6) + 10, 10 + k * 0.35, 0.5) : 0;
    return Math.max(p1, p2);
  };
  return (
    <div style={{ position: "absolute", inset: 0, opacity: inP, transformOrigin: `540px ${STRIP_Y}px`, transform: `translateY(${track(t, STRIP_KEYS).y - STRIP_Y}px) scale(${track(t, STRIP_KEYS).s})` }}>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        {[0, 1].map((k) => {
          const x1 = STRIP[k].x + 70;
          const x2 = STRIP[k + 1].x - 70;
          const p = k === 0 ? 1 : joined;
          return (
            <g key={k}>
              <line x1={x1} y1={STRIP_Y} x2={x2} y2={STRIP_Y} stroke={Z.violetLine} strokeWidth={5} strokeDasharray="3 12" strokeLinecap="round" />
              <line x1={x1} y1={STRIP_Y} x2={mix(x1, x2, p)} y2={STRIP_Y} stroke={Z.violet} strokeWidth={5} strokeLinecap="round" opacity={k === 1 ? 1 : 0.9} />
            </g>
          );
        })}
      </svg>
      {STRIP.map((n, k) => {
        const isAI = k === 2;
        const r = run(k);
        return (
          <div key={k} style={{ ...abs(n.x - 64, STRIP_Y - 64), width: 128, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <div style={{ position: "relative", width: 128, height: 128 }}>
              {isAI ? (
                <div style={{ position: "absolute", inset: 0, borderRadius: 32, border: `4px dashed ${Z.violetLine}`, display: "flex", alignItems: "center", justifyContent: "center", opacity: 1 - prog(t, T.aiNode, T.aiNode + 0.2) }}>
                  <Icon name="plus" size={56} color={Z.faint} stroke={2.2} />
                </div>
              ) : null}
              <div style={{ position: "absolute", inset: 0, borderRadius: 32, ...(isAI ? { background: `linear-gradient(135deg, #6450D0, ${Z.violetDeep})`, border: "none" } : card), display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${(isAI ? ai : 1) * (1 + 0.1 * r + 0.08 * (isAI ? bump(t, T.join, 0.3) : 0))})`, boxShadow: `0 0 0 ${12 * r}px rgba(79,62,179,.16), 0 18px 34px -18px rgba(79,62,179,.7)` }}>
                <Icon name={n.icon} size={64} color={n.color} stroke={isAI ? 2 : 1.8} />
              </div>
            </div>
            <div style={{ fontFamily: zFont, fontSize: 28, fontWeight: 700, color: isAI && t < T.aiNode ? Z.faint : Z.ink }}>{n.label}</div>
          </div>
        );
      })}
    </div>
  );
};

const ChatCard: React.FC<{ t: number }> = ({ t }) => {
  const inP = prog(t, T.customer + 0.05, T.customer + 0.45);
  if (inP <= 0) return null;
  const qP = pop(t, T.question, 0.45, 0.15);
  const sent = t >= FLY_SEND.b;
  const ticks = prog(t, FLY_SEND.b + 0.15, FLY_SEND.b + 0.4);
  return (
    <div style={{ ...abs(CHAT.x, CHAT.y), width: CHAT.w, height: CHAT.h, ...card, opacity: inP, transform: `translateY(${(1 - inP) * 50}px)`, overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, height: 104, padding: "0 34px", borderBottom: `2px solid ${Z.line}` }}>
        <div style={{ width: 64, height: 64, borderRadius: 99, background: "#EEF0F6", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="user" size={36} color={Z.muted} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 32, fontWeight: 700 }}>{DEMO.name}</div>
          <div style={{ fontSize: 24, fontWeight: 600, color: Z.muted }}>Customer</div>
        </div>
        <Icon name="chat" size={44} color={Z.violet} />
      </div>
      {qP > 0 ? (
        <div style={{ ...abs(34, 132), padding: "18px 28px", borderRadius: "28px 28px 28px 8px", background: "#EFF0F6", fontSize: 38, fontWeight: 500, transform: `scale(${qP})`, transformOrigin: "0 100%" }}>
          {DEMO.question}
        </div>
      ) : null}
      {sent ? (
        <div style={{ ...abs(CHAT.w - 34 - 700, SENT_LOCAL_Y), width: 700, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
          <div style={{ padding: "18px 28px", borderRadius: "28px 28px 8px 28px", background: `linear-gradient(135deg, #6450D0, ${Z.violetDeep})`, color: "#fff", fontSize: 34, fontWeight: 500, lineHeight: 1.4 }}>{DEMO.reply}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 24, fontWeight: 700, color: GREEN, opacity: ticks }}>
            <Icon name="check" size={26} color={GREEN} stroke={3} /> Sent
          </div>
        </div>
      ) : null}
    </div>
  );
};

const DraftCard: React.FC<{ t: number }> = ({ t }) => {
  const inP = prog(t, T.draftAI - 0.15, T.draftAI + 0.3);
  if (inP <= 0) return null;
  const approved = t >= T.approve + 0.12;
  const sending = prog(t, FLY_SEND.a, FLY_SEND.b, easeInOut);
  const text = typed(DEMO.reply, t, DRAFT_TYPE.a, DRAFT_TYPE.b);
  const typing = t > DRAFT_TYPE.a && t < DRAFT_TYPE.b + 0.1;
  const sweep = prog(t, REVIEW.a, REVIEW.b, easeInOut);
  const btn = pop(t, T.review, 0.45, 0.2);
  const press = bump(t, T.approve, 0.25);
  return (
    <div style={{ ...abs(DRAFT.x, DRAFT.y), width: DRAFT.w, height: DRAFT.h, ...card, background: "rgba(246,245,253,.97)", border: `3px ${approved ? "solid" : "dashed"} ${approved ? GREEN : Z.violet}`, opacity: inP, transform: `translateY(${(1 - inP) * 50}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, height: 92, padding: "0 32px" }}>
        <Icon name="spark" size={42} color={Z.violet} />
        <div style={{ flex: 1, fontSize: 34, fontWeight: 800, color: Z.violet }}>AI draft</div>
        {t > T.review && !approved ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 26, fontWeight: 600, color: Z.muted, marginRight: 8, opacity: prog(t, T.review, T.review + 0.3) }}>
            <Icon name="eye" size={30} color={Z.muted} /> Reviewing
          </div>
        ) : null}
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 20px", borderRadius: 99, fontSize: 26, fontWeight: 700, background: approved ? GREEN : "#FFF3DC", color: approved ? "#fff" : "#9A6100", transform: `scale(${approved ? pop(t, T.approve + 0.12, 0.4, 0.25) : 1})` }}>
          <Icon name={approved ? "check" : "clock"} size={28} color={approved ? "#fff" : "#9A6100"} stroke={approved ? 3 : 2} />
          {approved ? "Approved" : "Pending review"}
        </div>
      </div>
      {/* draft text: stays here until approved, then flies to the chat */}
      <div style={{ ...abs(32, 104), width: DRAFT.w - 64, fontSize: 38, fontWeight: 500, lineHeight: 1.45, opacity: 1 - sending }}>
        <span style={{ position: "relative", backgroundImage: "linear-gradient(rgba(79,62,179,.16), rgba(79,62,179,.16))", backgroundRepeat: "no-repeat", backgroundSize: `${sweep * 100}% 100%`, borderRadius: 6 }}>{text}</span>
        {typing ? <span style={{ display: "inline-block", width: 3, height: 42, marginLeft: 3, verticalAlign: "middle", background: Z.violet }} /> : null}
      </div>
      {t > FLY_SEND.b ? (
        <div style={{ ...abs(32, 112), display: "flex", alignItems: "center", gap: 10, fontSize: 32, fontWeight: 600, color: GREEN, opacity: prog(t, FLY_SEND.b, FLY_SEND.b + 0.3) }}>
          <Icon name="send" size={34} color={GREEN} /> Customer लाई पठाइयो
        </div>
      ) : null}
      {btn > 0 ? (
        <div style={{ ...abs(DRAFT.w - 32 - 280, DRAFT.h - 32 - 84), width: 280, height: 84, borderRadius: 22, background: approved ? GREEN : `linear-gradient(135deg, #6450D0, ${Z.violetDeep})`, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontSize: 36, fontWeight: 700, transform: `scale(${btn * (1 - 0.07 * press)})`, boxShadow: "0 18px 30px -16px rgba(79,62,179,.9)" }}>
          <Icon name="check" size={38} color="#fff" stroke={3} /> {approved ? "Approved" : "Approve"}
        </div>
      ) : null}
      {btn > 0 && !approved ? (
        <div style={{ ...abs(DRAFT.w - 32 - 280 - 24 - 180, DRAFT.h - 32 - 84), width: 180, height: 84, borderRadius: 22, border: `2.5px solid ${Z.line}`, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 600, color: Z.muted, opacity: btn }}>
          Edit
        </div>
      ) : null}
      <Ripple cx={DRAFT.w - 32 - 140} cy={DRAFT.h - 32 - 42} p={prog(t, T.approve, T.approve + 0.6, lin)} size={360} color={GREEN} />
    </div>
  );
};

// The approved reply lifts off the draft and lands in the chat.
const SendFlight: React.FC<{ t: number }> = ({ t }) => {
  if (t < FLY_SEND.a || t > FLY_SEND.b) return null;
  const p = prog(t, FLY_SEND.a, FLY_SEND.b, easeInOut);
  const x = mix(DRAFT.x + 32, CHAT.x + CHAT.w - 34 - 700, p);
  const y = mix(DRAFT.y + 100, CHAT.y + SENT_LOCAL_Y, p) - 60 * Math.sin(Math.PI * p);
  return (
    <div style={{ ...abs(x, y), width: 700, padding: "18px 28px", borderRadius: "28px 28px 8px 28px", background: `linear-gradient(135deg, #6450D0, ${Z.violetDeep})`, color: "#fff", fontFamily: zFont, fontSize: 34, fontWeight: 500, lineHeight: 1.4, boxShadow: "0 24px 40px -16px rgba(79,62,179,.9)", transform: `scale(${1 + 0.05 * Math.sin(Math.PI * p)})` }}>
      {DEMO.reply}
    </div>
  );
};

const ApprovePointer: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.tapaile - 0.2 || t > T.approve + 0.9) return null;
  const tx = DRAFT.x + DRAFT.w - 32 - 140;
  const ty = DRAFT.y + DRAFT.h - 32 - 42;
  const p = prog(t, T.tapaile - 0.15, T.approve - 0.05, easeInOut);
  return <Pointer x={mix(tx + 230, tx, p)} y={mix(ty + 200, ty, p)} press={bump(t, T.approve, 0.25)} op={prog(t, T.tapaile - 0.2, T.tapaile) * (1 - prog(t, T.approve + 0.5, T.approve + 0.8))} />;
};

// Scene 5 content, which shrinks into the demo window in scene 6.
const AiScene: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.ab || t > T.road1 + 0.5) return null;
  const k = track(t, AI_WRAP_KEYS);
  const out = prog(t, T.yahi + 0.1, T.yahi + 0.6, easeInOut);
  const exit = prog(t, T.road1 - 0.2, T.road1 + 0.3, easeInOut);
  const thumb = mix(1, 0.489, out); // 564 px window -> 276 px thumbnail
  return (
    <div style={{ position: "absolute", inset: 0, transformOrigin: "540px 985px", opacity: 1 - exit, transform: `translate(${-268 * out}px, ${k.y + 10 * out - 60 * exit}px) scale(${k.s * thumb})` }}>
      <Strip t={t} />
      <ChatCard t={t} />
      <DraftCard t={t} />
      <SendFlight t={t} />
      <ApprovePointer t={t} />
    </div>
  );
};

// ============ 6. demo window -> First Portfolio Project ============
// The recording window, then the same rect shrunk into the project card's thumbnail.
// It first closes in from full screen, in step with the AI scene shrinking (AI_WRAP_KEYS).
const winRect = (t: number) => {
  const pull = prog(t, T.demo - 0.05, T.demo + 0.55, easeInOut);
  const out = prog(t, T.yahi + 0.1, T.yahi + 0.6, easeInOut);
  const x = mix(mix(60, 258, pull), 134, out);
  const y = mix(mix(410, 560, pull), 742, out);
  const w = mix(mix(960, 564, pull), 276, out);
  const h = mix(mix(1110, 700, pull), 343, out);
  return { out, x, y, w, h };
};
const DemoWindow: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.demo || t > T.road1 + 0.5) return null;
  const inP = prog(t, T.demo + 0.1, T.demo + 0.55);
  const out = winRect(t).out;
  const exit = prog(t, T.road1 - 0.2, T.road1 + 0.3, easeInOut);
  const rec = t > T.record;
  const secs = Math.max(0, Math.floor(t - T.record));
  const win = winRect(t);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - exit, transform: `translateY(${-60 * exit}px)` }}>
      {/* the recording window around the shrunken workflow */}
      <div style={{ ...abs(win.x, win.y), width: win.w, height: win.h, borderRadius: mix(30, 22, out), border: `3px solid ${Z.navy}`, opacity: inP, boxShadow: "0 30px 60px -26px rgba(38,34,98,.6)", overflow: "hidden" }}>
        <div style={{ height: mix(54, 28, out), background: Z.navy, display: "flex", alignItems: "center", gap: 10, padding: `0 ${mix(20, 12, out)}px` }}>
          {[0, 1, 2].map((k) => <div key={k} style={{ width: mix(14, 8, out), height: mix(14, 8, out), borderRadius: 9, background: "rgba(255,255,255,.45)" }} />)}
          <div style={{ flex: 1 }} />
          {rec && out < 0.5 ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: zFont, fontSize: 24, fontWeight: 700, color: "#fff", opacity: 1 - out * 2 }}>
              <div style={{ width: 16, height: 16, borderRadius: 9, background: "#FF4D5E", opacity: Math.floor(t * 2) % 2 ? 0.35 : 1 }} />
              REC 0:0{Math.min(9, secs)}
            </div>
          ) : null}
        </div>
      </div>
      {/* play button on the thumbnail */}
      {out > 0.6 ? (
        <div style={{ ...abs(win.x + win.w / 2 - 44, win.y + win.h / 2 - 30), width: 88, height: 88, borderRadius: 99, background: "rgba(38,34,98,.85)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(t, T.pahilo - 0.2, 0.4, 0.2)})` }}>
          <Icon name="play" size={44} color="#fff" stroke={2} />
        </div>
      ) : null}
    </div>
  );
};

// Behind the shrunken AI scene: the project card and the window's background.
const DemoBackdrop: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.demo || t > T.road1 + 0.5) return null;
  const inP = prog(t, T.demo + 0.1, T.demo + 0.55);
  const exit = prog(t, T.road1 - 0.2, T.road1 + 0.3, easeInOut);
  const win = winRect(t);
  const out = win.out;
  const cardP = pop(t, T.yahi + 0.3, 0.55, 0.12);
  const title = (at: number) => prog(t, at - 0.04, at + 0.32);
  const done = pop(t, T.hunSakchha, 0.45, 0.3);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - exit, transform: `translateY(${-60 * exit}px)` }}>
      {/* project card behind the thumbnail */}
      {cardP > 0 ? (
        <div style={{ ...abs(100, 710), width: 880, height: 410, ...card, borderRadius: 40, transform: `scale(${0.9 + 0.1 * cardP})`, opacity: Math.min(1, cardP * 1.5) }}>
          <div style={{ ...abs(330, 50), display: "flex", alignItems: "center", gap: 10, fontSize: 28, fontWeight: 600, color: Z.muted, opacity: title(T.yahi + 0.3) }}>
            <Icon name="folder" size={34} color={Z.violet} /> Project #1
          </div>
          <div style={{ ...abs(330, 104), fontSize: 56, fontWeight: 800, lineHeight: 1.18, letterSpacing: -0.5 }}>
            <div style={{ overflow: "hidden" }}><div style={{ transform: `translateY(${(1 - title(T.pahilo)) * 105}%)`, color: Z.violet }}>First</div></div>
            <div style={{ overflow: "hidden" }}><div style={{ transform: `translateY(${(1 - title(T.portfolio)) * 105}%)` }}>Portfolio Project</div></div>
          </div>
          <div style={{ ...abs(330, 290), display: "flex", gap: 12 }}>
            {["n8n", "API", "AI"].map((tag, k) => (
              <div key={tag} style={{ padding: "8px 22px", borderRadius: 99, background: Z.violetSoft, color: Z.violet, fontSize: 28, fontWeight: 700, transform: `scale(${pop(t, T.project + k * 0.1, 0.4, 0.2)})` }}>{tag}</div>
            ))}
          </div>
          <div style={{ ...abs(790, -26), width: 96, height: 96, borderRadius: 99, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${done})`, boxShadow: "0 16px 30px -12px rgba(34,160,107,.8)" }}>
            <Icon name="check" size={56} color="#fff" stroke={3} />
          </div>
        </div>
      ) : null}
      <div style={{ ...abs(win.x, win.y), width: win.w, height: win.h, borderRadius: mix(30, 22, out), background: "#F6F6FB", opacity: inP }} />
    </div>
  );
};

// ============ 7. roadmap + CTA ============
const ROAD = [
  { label: "n8n", sub: "Form → Google Sheets", icon: "repeat" as IconName, at: T.road1 + 0.05 },
  { label: "API Basics", sub: "Apps बीच data", icon: "braces" as IconName, at: T.order },
  { label: "AI Workflow", sub: "Draft → Approve → Send", icon: "spark" as IconName, at: T.road3 },
  { label: "Portfolio Project", sub: "Demo record", icon: "folder" as IconName, at: T.road4 },
];
const ROAD_Y = (i: number) => 575 + i * 150;

const Roadmap: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.road1 - 0.1) return null;
  return (
    <>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2].map((i) => {
          const p = prog(t, ROAD[i + 1].at - 0.3, ROAD[i + 1].at);
          const y1 = ROAD_Y(i) + 40;
          const y2 = ROAD_Y(i + 1) - 40;
          return (
            <g key={i}>
              <line x1={170} y1={y1} x2={170} y2={y2} stroke={Z.violetLine} strokeWidth={5} strokeDasharray="2 11" strokeLinecap="round" />
              <line x1={170} y1={y1} x2={170} y2={mix(y1, y2, p)} stroke={Z.violet} strokeWidth={5} strokeLinecap="round" />
              {p >= 1 ? <path d={`M158 ${y2 - 14} l12 12 12 -12`} fill="none" stroke={Z.violet} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" /> : null}
            </g>
          );
        })}
      </svg>
      {ROAD.map((r, i) => {
        const p = pop(t, r.at, 0.5, 0.15);
        const now = t > r.at && (i === 3 || t < ROAD[i + 1].at);
        return (
          <div key={i} style={{ opacity: Math.min(1, p * 1.5) }}>
            <div style={{ ...abs(170 - 40, ROAD_Y(i) - 40), width: 80, height: 80, borderRadius: 99, background: p > 0 ? Z.violet : "#fff", color: "#fff", fontFamily: zFont, fontSize: 38, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, boxShadow: now ? "0 0 0 12px rgba(79,62,179,.16)" : "none" }}>{i + 1}</div>
            <div style={{ ...abs(240, ROAD_Y(i) - 60), width: 750, height: 120, ...card, borderRadius: 30, display: "flex", alignItems: "center", gap: 22, padding: "0 30px", transform: `translateX(${(1 - p) * 60}px)`, border: `2.5px solid ${now ? Z.violet : Z.line}` }}>
              <Icon name={r.icon} size={50} color={Z.violet} />
              <div style={{ fontSize: 46, fontWeight: 800, whiteSpace: "nowrap" }}>{r.label}</div>
              <div style={{ flex: 1, textAlign: "right", fontSize: 26, fontWeight: 600, color: Z.muted, whiteSpace: "nowrap" }}>{r.sub}</div>
            </div>
          </div>
        );
      })}
    </>
  );
};

const CommentCta: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.pura - 0.1) return null;
  const inP = prog(t, T.pura, T.pura + 0.45);
  const word = "ROADMAP";
  const shown = graphemes(word).slice(0, Math.floor(prog(t, T.comment + 0.05, T.comment + 0.5, lin) * word.length)).join("");
  const send = bump(t, T.commentWord, 0.25);
  const pill = pop(t, T.comment, 0.55, 0.2);
  const ring = prog(t, T.comment + 0.1, T.comment + 1.0, lin);
  return (
    <>
      {/* comment composer with the Zoteva logo building up */}
      <div style={{ ...abs(90, 1170), width: 900, height: 124, ...card, borderRadius: 62, display: "flex", alignItems: "center", gap: 20, padding: "0 16px 0 22px", opacity: inP, transform: `translateY(${(1 - inP) * 40}px)` }}>
        <div style={{ width: 88, height: 88, borderRadius: 99, background: Z.violetSoft, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ZotevaLogo id="cta" width={56} t={t - T.pura} shine={prog(t, T.commentWord + 0.1, T.commentWord + 0.9, lin)} />
        </div>
        <div style={{ flex: 1, fontSize: 40, fontWeight: shown ? 800 : 500, color: shown ? Z.ink : Z.faint, letterSpacing: shown ? 1 : 0 }}>
          {shown || "Add a comment…"}
          {t > T.comment && t < T.commentWord + 0.3 ? <span style={{ display: "inline-block", width: 3, height: 44, marginLeft: 4, verticalAlign: "middle", background: Z.violet }} /> : null}
        </div>
        <div style={{ width: 92, height: 92, borderRadius: 99, background: shown ? Z.violet : Z.violetSoft, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - 0.12 * send})` }}>
          <Icon name="send" size={44} color={shown ? "#fff" : Z.violet} stroke={2} />
        </div>
      </div>
      {/* the CTA */}
      <div style={{ ...abs(0, 1338), width: W, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", transform: `scale(${pill})` }}>
          {ring > 0 && ring < 1 ? <div style={{ position: "absolute", left: -40 * ring, right: -40 * ring, top: -30 * ring, bottom: -30 * ring, borderRadius: 99, border: `3px solid ${Z.violet}`, opacity: 0.6 * (1 - ring) }} /> : null}
          <div style={{ display: "flex", alignItems: "center", gap: 20, height: 132, padding: "0 56px", borderRadius: 66, background: `linear-gradient(135deg, #6450D0, ${Z.violetDeep})`, color: "#fff", fontFamily: zFont, fontSize: 58, fontWeight: 800, whiteSpace: "nowrap", boxShadow: `0 26px 50px -18px rgba(79,62,179,${0.7 + 0.2 * Math.sin(t * 4)})` }}>
            <Icon name="comment" size={60} color="#fff" stroke={2.2} />
            Comment ‘ROADMAP’
          </div>
        </div>
      </div>
    </>
  );
};

// ============ headings (one at a time, each word on its spoken time) ============
const Headings: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Heading t={t} from={0} to={T.tar} size={64} big={[{ text: "आजकल", at: w(0) }, { text: "धेरै", at: w(1) }, { text: "जना", at: w(2) }, { text: "AI", at: w(3), hl: true }, { text: "सिक्दै", at: w(5) }, { text: "छन्", at: w(6) }]} />
    <Heading t={t} from={T.tar} to={T.tapai} size={74} small={[{ text: "आजकल धेरै जना AI सिक्दै छन्", at: T.tar - 0.2 }]} big={[{ text: "तर", at: w(7) }, { text: "भोलि", at: w(8) }, { text: "interview", at: w(9), hl: true }, { text: "मा,", at: w(10) }]} />
    <Heading t={t} from={T.tapai} to={T.nepal} size={76} big={[{ text: "तपाईं", at: w(20) }, { text: "के", at: w(21) }, { text: "देखाउनुहुन्छ?", at: w(22), hl: true }]} />
    <Heading t={t} from={T.nepal} to={T.roleUp} size={66} big={[{ text: "नेपालमै", at: w(23) }, { text: "देखिएको", at: w(24) }, { text: "एउटा", at: w(25) }, { text: "role", at: w(26), hl: true }]} />
    <Heading t={t} from={T.start} to={T.n8n} size={80} big={[{ text: "सुरु", at: w(43) }, { text: "कहाँबाट", at: w(44), hl: true }, { text: "गर्ने?", at: w(45) }]} />
    <Heading t={t} from={T.n8n} to={T.data} size={80} small={[{ text: "Step 1", at: T.n8n }]} big={[{ text: "n8n", at: w(46), hl: true }, { text: "मा", at: w(49) }, { text: "एउटा", at: w(50) }, { text: "form", at: w(51), hl: true }]} />
    <Heading t={t} from={T.data} to={T.tyaspachi} size={66} big={[{ text: "data", at: w(57) }, { text: "आफैँ", at: w(58) }, { text: "Google Sheets", at: w(59), hl: true }, { text: "मा", at: w(61) }]} />
    <Heading t={t} from={T.tyaspachi} to={T.packet} size={84} small={[{ text: "Step 2", at: w(64) }]} big={[{ text: "API", at: w(65), hl: true }, { text: "को", at: w(68) }, { text: "basics", at: w(69) }]} />
    <Heading t={t} from={T.packet} to={T.ab} size={70} big={[{ text: "data", at: w(77) }, { text: "कसरी", at: w(78) }, { text: "exchange", at: w(79), hl: true }, { text: "गर्छ?", at: w(80) }]} />
    <Heading t={t} from={T.ab} to={T.customer} size={84} small={[{ text: "Step 3 · अब त्यही workflow मा", at: w(83) }]} big={[{ text: "AI", at: w(87), hl: true }, { text: "जोड्नुहोस्", at: w(89) }]} />
    <Heading t={t} from={T.customer} to={T.draftAI} size={68} big={[{ text: "Customer", at: w(90), hl: true }, { text: "ले", at: w(91) }, { text: "question", at: w(92) }, { text: "पठाउँदा", at: w(93) }]} />
    <Heading t={t} from={T.draftAI} to={T.review} size={72} big={[{ text: "AI", at: w(94) }, { text: "ले", at: w(95) }, { text: "reply", at: w(96) }, { text: "को", at: w(97) }, { text: "draft", at: w(98), hl: true }]} />
    <Heading t={t} from={T.review} to={T.send} size={64} small={[{ text: "त्यो", at: w(100) }, { text: "draft", at: w(101) }, { text: "हेरेर", at: w(102) }]} big={[{ text: "तपाईंले", at: w(103) }, { text: "approve", at: w(104), hl: true }, { text: "गरेपछि", at: w(105) }, { text: "मात्रै", at: w(106) }]} />
    <Heading t={t} from={T.send} to={T.demo} size={80} small={[{ text: "approve गरेपछि मात्रै", at: T.send - 0.2 }]} big={[{ text: "reply", at: w(107), hl: true }, { text: "पठाउने", at: w(108) }]} />
    <Heading t={t} from={T.demo} to={T.yahi} size={78} small={[{ text: "Step 4 ·", at: w(110) }, { text: "यसको", at: w(110) }, { text: "छोटो", at: w(111) }]} big={[{ text: "demo", at: w(112), hl: true }, { text: "record", at: w(113) }, { text: "गर्नुहोस्", at: w(114) }]} />
    <Heading t={t} from={T.yahi} to={T.road1} size={64} small={[{ text: "यही", at: w(115) }, { text: "तपाईंको", at: w(116) }]} big={[{ text: "पहिलो", at: w(117) }, { text: "portfolio project", at: w(118), hl: true }]} />
    <Heading t={t} from={T.road1} to={T.pura} size={76} small={[{ text: "कहाँबाट", at: w(122) }, { text: "सिक्ने,", at: w(123) }]} big={[{ text: "कुन", at: w(124) }, { text: "order", at: w(125), hl: true }, { text: "मा", at: w(126) }, { text: "सिक्ने?", at: w(127) }]} />
    <Heading t={t} from={T.pura} to={99} size={76} big={[{ text: "पूरा", at: w(133) }, { text: "roadmap", at: w(134), hl: true }, { text: "चाहिन्छ?", at: w(135) }]} />
  </>
);

// ============ sound: voice upfront, low bed, subtle effects on the actions ============
const typingTicks = (text: string, a: number, b: number, every = 3) => {
  const n = graphemes(text).length;
  const out: number[] = [];
  for (let i = 0; i < n; i += every) out.push(a + ((b - a) * i) / n);
  return out;
};
const SFX: [number, SfxName, number][] = [
  [0.02, "swoosh", 0.18],
  [T.interview, "tick", 0.22],
  [T.qKe, "pop", 0.3],
  [T.tapai, "swoosh", 0.18],
  [T.nepal - 0.1, "whoosh", 0.26],
  [T.roleAI, "pop", 0.26],
  [T.roleUp, "swoosh", 0.2],
  [T.apps, "pop", 0.18],
  [T.apps + 0.26, "pop", 0.16],
  [T.connect + 0.3, "tick", 0.22],
  [T.automate, "click", 0.35],
  [T.automate + 0.1, "chime", 0.24],
  [T.start - 0.1, "whoosh", 0.24],
  [T.n8n, "pop", 0.28],
  [T.form, "swoosh", 0.18],
  [T.submit, "click", 0.5],
  [T.submit + 0.05, "send", 0.3],
  [T.data, "swoosh", 0.24],
  [LAND[0], "snap", 0.3],
  [T.row, "pop", 0.32],
  [T.tyaspachi, "whoosh", 0.24],
  [T.api, "pop", 0.3],
  [REQ.a, "swoosh", 0.2],
  [REQ.mid, "tick", 0.24],
  [RES.a, "swoosh", 0.18],
  [RES.b - 0.05, "snap", 0.26],
  [T.ab, "whoosh", 0.24],
  [T.aiNode, "pop", 0.28],
  [T.join, "snap", 0.32],
  [T.question, "pop", 0.26],
  [T.review, "pop", 0.2],
  [T.approve, "click", 0.5],
  [T.approve + 0.1, "chime", 0.26],
  [FLY_SEND.a, "send", 0.4],
  [T.demo, "whoosh", 0.26],
  [T.record, "tick", 0.24],
  [T.yahi + 0.1, "swoosh", 0.22],
  [T.hunSakchha, "sparkle", 0.26],
  [T.road1 - 0.15, "whoosh", 0.22],
  ...ROAD.map((r) => [r.at, "pop", 0.26] as [number, SfxName, number]),
  [T.pura, "swoosh", 0.22],
  [T.comment, "pop", 0.34],
  [T.commentWord, "click", 0.4],
  [T.commentWord + 0.15, "sparkle", 0.3],
];

export const AutomationReel: React.FC<{ muteVoice?: boolean; hideCaptions?: boolean }> = ({ muteVoice = false, hideCaptions = false }) => {
  useZotevaFonts();
  useBrandFonts();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const sfx: SfxCue[] = [
    ...SFX.map(([at, s, v]) => ({ at: Math.round(at * FPS), sfx: s, volume: v })),
    ...[...typingTicks(DEMO.name, FIELD[0].a, FIELD[0].b), ...typingTicks(DEMO.question, FIELD[1].a, FIELD[1].b), ...typingTicks(DEMO.reply, DRAFT_TYPE.a, DRAFT_TYPE.b, 4)].map((at) => ({ at: Math.round(at * FPS), sfx: "tick" as SfxName, volume: 0.1 })),
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: "#fff" }}>
      <Img src={staticFile("brand/zoteva/zoteva-bg-9x16.png")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />
      <AbsoluteFill name="Stage" style={{ fontFamily: zFont }}>
        <HookScene t={t} />
        <RoleScene t={t} />
        <FormCard t={t} />
        <SheetCard t={t} />
        <DataChips t={t} />
        <SubmitPointer t={t} />
        <ApiScene t={t} />
        <DemoBackdrop t={t} />
        <AiScene t={t} />
        <DemoWindow t={t} />
        <Roadmap t={t} />
        <CommentCta t={t} />
        <Headings t={t} />
      </AbsoluteFill>
      {hideCaptions ? null : <Captions t={t} />}
      <div style={{ position: "absolute", top: 50, right: 38 }}>
        <ZotevaLogo id="corner" width={92} />
      </div>
      {muteVoice ? null : <Audio src={staticFile(AUDIO)} />}
      <Audio
        src={staticFile("sfx/bed-soft.wav")}
        volume={(f) => 0.34 * interpolate(f, [0, 20, DURATION_FRAMES - 40, DURATION_FRAMES - 2], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      <SfxTrack cues={sfx} />
    </AbsoluteFill>
  );
};
