import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame } from "remotion";
import { easeInOut, fonts } from "../../brand";
import type { Box, Shot } from "../tutorial/shots";
import { FPS, PARTS, VIDEOS, np, type BodyId, type Item, type Phr, type VideoId } from "./data";
import { GOLD, GREEN, Icon, RED, VIEW, glassDark, glassLight, ramp } from "./stage";

// Full-screen moments of the tutorial: greeting, overview, "आज सिकौँ", part titles, endings.
const pop = (fr: number, a: number, damping = 14) => Math.min(1, spring({ frame: fr - a, fps: FPS, config: { damping, stiffness: 150 } }));
const life = (fr: number, a: number, z: number, inF = 12, outF = 12) => Math.min(ramp(fr, a, a + inF), 1 - ramp(fr, z - outF, z, easeInOut));

// A whole page, scaled down (nothing cropped).
export const Thumb: React.FC<{ shot: Shot; w: number; blur?: Box[]; radius?: number; style?: React.CSSProperties }> = ({ shot, w, blur, radius = 14, style }) => {
  const k = w / 1600;
  return (
    <div style={{ width: w, height: 900 * k, borderRadius: radius, overflow: "hidden", position: "relative", background: "#f5f4f0", boxShadow: "0 18px 40px -14px rgba(0,0,0,.6)", ...style }}>
      <Img src={shot.src} style={{ position: "absolute", left: 0, top: 0, width: w, height: (w * shot.h) / shot.w }} />
      {(blur ?? []).map((b, i) => (
        <div key={i} style={{ position: "absolute", left: b.x * k, top: b.y * k, width: b.w * k, height: b.h * k, backdropFilter: "blur(5px)", background: "rgba(245,244,240,.5)" }} />
      ))}
    </div>
  );
};

// A real piece of a capture.
export const Crop: React.FC<{ shot: Shot; box: Box; scale: number }> = ({ shot, box, scale }) => (
  <div style={{ width: box.w * scale, height: box.h * scale, overflow: "hidden", borderRadius: 14, position: "relative", boxShadow: "0 12px 30px -10px rgba(0,0,0,.6)", border: "1px solid rgba(255,255,255,.25)" }}>
    <Img src={shot.src} style={{ position: "absolute", left: -box.x * scale, top: -box.y * scale, width: 1600 * scale, height: 900 * scale }} />
  </div>
);

const Logo: React.FC<{ w: number }> = ({ w }) => <Img src={staticFile("brand/hello-wokil-logo.png")} style={{ width: w, filter: "drop-shadow(0 10px 24px rgba(0,0,0,.45))" }} />;

// ---------- greeting (every video) ----------
export const Greet: React.FC<{ it: Item; P: Phr; video: VideoId }> = ({ it, P, video }) => {
  const fr = useCurrentFrame();
  const z = it.from + it.len;
  if (fr < it.from - 2 || fr > z + 2) return null;
  const o = 1 - ramp(fr, z - 12, z, easeInOut);
  const hi = P.at("नमस्ते");
  const wel = P.at("HelloWokil tutorial मा");
  const chips = [
    { t: "Screen मै देखाउँदै", a: P.at("screen मै देखाउँदै") },
    { t: "Step by step", a: P.at("step by step") },
    { t: "Pause गरेर सँगसँगै", a: P.at("video pause गर्नुस्") },
  ];
  const lp = pop(fr, it.from + 2, 12);
  const title = video === "full" ? "HelloWokil पूरा Tutorial" : `Tutorial · ${VIDEOS[video].title}`;
  return (
    <AbsoluteFill style={{ fontFamily: fonts.sans, color: "#fff", opacity: o, alignItems: "center" }}>
      <div style={{ position: "absolute", top: 92, padding: "10px 26px", borderRadius: 30, ...glassDark, fontSize: 26, fontWeight: 700, color: GOLD, opacity: ramp(fr, it.from + 6, it.from + 18) }}>{title}</div>
      <div style={{ position: "absolute", top: 170, width: 250, height: 250, borderRadius: 60, ...glassLight, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.6 + 0.4 * lp}) rotate(${(1 - lp) * -8}deg)`, opacity: lp }}>
        <Logo w={190} />
      </div>
      <div style={{ position: "absolute", top: 450, fontSize: 150, fontWeight: 800, letterSpacing: 1, transform: `translateY(${(1 - pop(fr, hi)) * 40}px)`, opacity: ramp(fr, hi - 2, hi + 8), textShadow: "0 18px 50px rgba(227,16,30,.35)" }}>नमस्ते!</div>
      <div style={{ position: "absolute", top: 660, fontSize: 56, fontWeight: 700, color: "#dfe5f5", opacity: ramp(fr, wel - 2, wel + 10), transform: `translateY(${(1 - ramp(fr, wel - 2, wel + 12)) * 24}px)` }}>
        HelloWokil Tutorial मा <span style={{ color: GOLD }}>स्वागत छ</span>
      </div>
      <div style={{ position: "absolute", top: 790, display: "flex", gap: 26 }}>
        {chips.map((c, i) => {
          const k = pop(fr, c.a);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 30px 16px 18px", borderRadius: 40, ...glassLight, opacity: k, transform: `translateY(${(1 - k) * 30}px) scale(${0.9 + 0.1 * k})`, fontSize: 32, fontWeight: 650 }}>
              <span style={{ width: 40, height: 40, borderRadius: 20, background: [RED, "#3b6cff", GREEN][i], display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 800 }}>{np(i + 1)}</span>
              {c.t}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- overview (full video): what is inside HelloWokil ----------
const OVERVIEW: { body: BodyId; phrase: string; line: string }[] = [
  { body: "najir", phrase: "नजिर खोजमा", line: "हजारौँ फैसला, आफ्नै शब्दमा" },
  { body: "niti", phrase: "नीति AI ले", line: "दफा र नजिरसहित उत्तर" },
  { body: "laws", phrase: "कानूनमा संविधान", line: "संविधान, ऐन, नियमावली, राजपत्र" },
  { body: "draft", phrase: "मस्यौदाले", line: "फिरादपत्रदेखि निवेदनसम्म" },
  { body: "cases", phrase: "मुद्दामा तारेख", line: "तारेख, म्याद र पेशी" },
  { body: "notes", phrase: "अनि नोट्स", line: "बहसको तयारी" },
  { body: "company", phrase: "कम्पनी दर्ता र दैनिक", line: "प्रबन्धपत्र र नियमावली" },
  { body: "tools", phrase: "कामका उपकरण", line: "शुल्क, ब्याज, म्याद, भाषा" },
];
export const Overview: React.FC<{ it: Item; P: Phr; thumbs: Record<BodyId, { shot: Shot; blur?: Box[] }> }> = ({ it, P, thumbs }) => {
  const fr = useCurrentFrame();
  const z = it.from + it.len;
  if (fr < it.from - 2 || fr > z + 2) return null;
  const head = P.at("सुरु गर्नुअघि");
  const railAt = P.at("तपाईं कुन भागमा");
  const go = P.at("ल सुरु गरौँ");
  const times = OVERVIEW.map((c) => P.at(c.phrase));
  let active = -1;
  times.forEach((t, i) => { if (fr >= t - 3) active = i; });
  const gridOut = ramp(fr, go - 6, go + 10, easeInOut);
  const goIn = pop(fr, go);
  return (
    <AbsoluteFill style={{ fontFamily: fonts.sans, color: "#fff", opacity: 1 - ramp(fr, z - 12, z, easeInOut) }}>
      <div style={{ position: "absolute", left: 0, width: 1920, top: 56, textAlign: "center", fontSize: 64, fontWeight: 800, opacity: ramp(fr, head, head + 12) * (1 - gridOut), transform: `translateY(${(1 - ramp(fr, head, head + 14)) * 20}px)` }}>
        HelloWokil भित्र <span style={{ color: GOLD }}>के-के</span> छ?
      </div>
      <div style={{ position: "absolute", left: 190, top: 170, width: 1600, display: "grid", gridTemplateColumns: "repeat(4, 380px)", gap: 26, opacity: 1 - gridOut, transform: `scale(${1 - 0.08 * gridOut})` }}>
        {OVERVIEW.map((c, i) => {
          const appear = ramp(fr, it.from + 4 + i * 5, it.from + 16 + i * 5);
          const lit = fr >= times[i] - 3;
          const now = i === active;
          const k = now ? pop(fr, times[i] - 3) : 0;
          return (
            <div key={c.body} style={{ padding: 16, borderRadius: 26, ...(now ? { ...glassLight, border: `2px solid ${RED}`, boxShadow: `0 0 40px rgba(227,16,30,.45), 0 30px 70px -24px rgba(0,0,0,.8)` } : glassDark),
              opacity: appear * (lit ? 1 : 0.42), transform: `translateY(${(1 - appear) * 30}px) scale(${1 + 0.05 * k})` }}>
              <Thumb shot={thumbs[c.body].shot} blur={thumbs[c.body].blur} w={346} radius={12} />
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 14 }}>
                <span style={{ width: 44, height: 44, borderRadius: 14, background: lit ? RED : "rgba(255,255,255,.1)", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name={c.body} size={25} /></span>
                <span style={{ fontSize: 30, fontWeight: 800 }}>{PARTS[c.body].title}</span>
              </div>
              <div style={{ fontSize: 22, color: "#c8d0e4", marginTop: 6 }}>{c.line}</div>
            </div>
          );
        })}
      </div>
      {fr >= railAt - 4 && fr < go ? (
        <div style={{ position: "absolute", left: 160, top: 880, display: "flex", alignItems: "center", gap: 18, opacity: ramp(fr, railAt - 4, railAt + 10), transform: `translateX(${Math.sin(fr / 6) * 6}px)` }}>
          <svg width="70" height="40" viewBox="0 0 70 40"><path d="M66 20H10 M24 6 8 20l16 14" fill="none" stroke={GOLD} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{ padding: "12px 24px", borderRadius: 30, ...glassDark, fontSize: 30, fontWeight: 700 }}>तपाईं यहाँ हुनुहुन्छ</div>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 0, width: 1920, top: 420, textAlign: "center", fontSize: 150, fontWeight: 800, opacity: goIn, transform: `scale(${0.7 + 0.3 * goIn})`, textShadow: "0 20px 60px rgba(227,16,30,.45)" }}>
        ल, सुरु गरौँ!
      </div>
    </AbsoluteFill>
  );
};

// ---------- "आज सिकौँ" (each feature video) ----------
export const OpenCard: React.FC<{ it: Item; video: VideoId; thumb: { shot: Shot; blur?: Box[] } }> = ({ it, video, thumb }) => {
  const fr = useCurrentFrame();
  const z = it.from + it.len;
  if (fr < it.from - 2 || fr > z + 2) return null;
  const v = VIDEOS[video];
  const o = 1 - ramp(fr, z - 10, z + 2, easeInOut);
  const k = pop(fr, it.from + 2);
  const drift = Math.sin((fr - it.from) / 40) * 6;
  return (
    <AbsoluteFill style={{ fontFamily: fonts.sans, color: "#fff", opacity: o }}>
      <div style={{ position: "absolute", left: 200, top: 210, width: 820 }}>
        <div style={{ display: "inline-block", padding: "10px 26px", borderRadius: 30, background: "rgba(217,183,121,.18)", border: `1.5px solid ${GOLD}`, color: GOLD, fontSize: 30, fontWeight: 800, opacity: ramp(fr, it.from, it.from + 10) }}>आज सिकौँ</div>
        <div style={{ fontSize: 104, fontWeight: 800, lineHeight: 1.12, marginTop: 24, opacity: k, transform: `translateY(${(1 - k) * 40}px)` }}>{v.title}</div>
        <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 16 }}>
          {(v.chips ?? []).map((c, i) => {
            const q = pop(fr, it.from + 22 + i * 10);
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 28px 14px 14px", borderRadius: 40, ...glassDark, width: "fit-content", opacity: q, transform: `translateX(${(1 - q) * -40}px)`, fontSize: 32, fontWeight: 650 }}>
                <span style={{ width: 38, height: 38, borderRadius: 19, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="check" size={22} width={3} /></span>
                {c}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: "absolute", left: 1040, top: 250, perspective: 1600 }}>
        <div style={{ padding: 14, borderRadius: 26, ...glassLight, transform: `rotateY(${-16 + 6 * (1 - k)}deg) rotateX(5deg) translateY(${drift}px) scale(${0.86 + 0.14 * k})`, opacity: k, transformOrigin: "30% 50%" }}>
          <Thumb shot={thumb.shot} blur={thumb.blur} w={760} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- part title (full video, at each bridge) ----------
export const TitleCard: React.FC<{ it: Item; n: number; total: number; next: { shot: Shot; blur?: Box[] } }> = ({ it, n, total, next }) => {
  const fr = useCurrentFrame();
  const z = it.from + it.len;
  if (fr < it.from - 4 || fr > z + 14) return null;
  const body = it.body!;
  const inK = pop(fr, it.from);
  const out = ramp(fr, z - 6, z + 12, easeInOut);
  const words = PARTS[body].title.split(" ");
  return (
    <AbsoluteFill style={{ fontFamily: fonts.sans, color: "#fff" }}>
      <div style={{ position: "absolute", left: VIEW.x + 160, top: VIEW.y + 90, opacity: 0.55 * ramp(fr, it.from, it.from + 14) * (1 - out), transform: `scale(${0.82 + 0.06 * ramp(fr, it.from, z)})`, transformOrigin: "50% 50%", filter: "blur(6px)" }}>
        <Thumb shot={next.shot} blur={next.blur} w={1280} radius={20} />
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: 1 - out, transform: `scale(${1 + 0.06 * out})` }}>
        <div style={{ minWidth: 900, padding: "50px 90px", borderRadius: 40, ...glassLight, background: "rgba(14,26,54,.55)", textAlign: "center", transform: `translateY(${(1 - inK) * 40}px) scale(${0.92 + 0.08 * inK})`, opacity: Math.min(1, inK * 1.4) }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
            <span style={{ background: RED, borderRadius: 30, padding: "8px 24px", fontSize: 28, fontWeight: 800, boxShadow: "0 10px 26px -8px rgba(227,16,30,.9)" }}>भाग {np(n)} / {np(total)}</span>
          </div>
          <div style={{ marginTop: 26, display: "flex", alignItems: "center", justifyContent: "center", gap: 30 }}>
            <span style={{ width: 110, height: 110, borderRadius: 34, background: "rgba(227,16,30,.16)", border: `2px solid rgba(227,16,30,.6)`, display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${(1 - inK) * -20}deg)` }}><Icon name={body} size={62} /></span>
            <span style={{ display: "flex", gap: 22 }}>
              {words.map((w, i) => {
                const q = pop(fr, it.from + 4 + i * 5);
                return <span key={i} style={{ fontSize: 112, fontWeight: 800, display: "inline-block", transform: `translateY(${(1 - q) * 50}px)`, opacity: q }}>{w}</span>;
              })}
            </span>
          </div>
          <div style={{ fontSize: 38, color: "#c8d0e4", marginTop: 14, opacity: ramp(fr, it.from + 12, it.from + 24) }}>{PARTS[body].sub}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- WhatsApp help card ----------
const WhatsApp: React.FC<{ k: number }> = ({ k }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 60, padding: "50px 70px", borderRadius: 40, ...glassLight, transform: `scale(${0.92 + 0.08 * k})`, opacity: k }}>
    <div>
      <div style={{ fontSize: 40, fontWeight: 700, color: "#c8d0e4" }}>कतै अड्किनुभयो?</div>
      <div style={{ fontSize: 58, fontWeight: 800, marginTop: 6 }}>हामीलाई message गर्नुस्</div>
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 30 }}>
        <svg width="76" height="76" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#25D366" /><path d="M17.6 14.2c-.3-.2-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 2.5 1 3 .8 3.5.7.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4 0-.2-.2-.3-.5-.4z" fill="#fff" /></svg>
        <div>
          <div style={{ fontSize: 30, color: "#9fe0bd", fontWeight: 700 }}>WhatsApp</div>
          <div style={{ fontSize: 62, fontWeight: 800, letterSpacing: 1 }}>+977 9823946988</div>
        </div>
      </div>
    </div>
    <div style={{ background: "#fff", borderRadius: 26, padding: 18 }}>
      <Img src={staticFile("reels/tutorial/qr-whatsapp.svg")} style={{ width: 290, height: 290, display: "block" }} />
      <div style={{ color: "#0b1838", fontSize: 24, fontWeight: 700, textAlign: "center", marginTop: 6 }}>Scan गरेर WhatsApp</div>
    </div>
  </div>
);

const Thanks: React.FC<{ fr: number; a: number; big: string }> = ({ fr, a, big }) => {
  const k = pop(fr, a);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: ramp(fr, a, a + 10) }}>
      <div style={{ width: 230, height: 230, borderRadius: 56, ...glassLight, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.8 + 0.2 * k})` }}><Logo w={170} /></div>
      <div style={{ fontSize: 110, fontWeight: 800, marginTop: 30, transform: `translateY(${(1 - k) * 30}px)` }}>{big}</div>
      <div style={{ fontSize: 40, color: "#c8d0e4", marginTop: 4 }}>HelloWokil सँग तपाईंको काम अब सजिलो होस्।</div>
    </div>
  );
};

// ---------- short ending (each feature video) ----------
export const EndOne: React.FC<{ it: Item; P: Phr; video: VideoId }> = ({ it, P, video }) => {
  const fr = useCurrentFrame();
  const z = it.from + it.len;
  if (fr < it.from - 2 || fr > z + 2) return null;
  const more = P.at("अरू feature कसरी");
  const help = P.at("कतै अड्किनुभयो");
  const bye = P.at("धन्यवाद");
  const ids = (Object.keys(VIDEOS) as VideoId[]).filter((k) => k !== "full");
  return (
    <AbsoluteFill style={{ fontFamily: fonts.sans, color: "#fff", alignItems: "center", justifyContent: "center", opacity: 1 - ramp(fr, z - 10, z, easeInOut) }}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: life(fr, it.from, more + 2) }}>
        <div style={{ width: 120, height: 120, borderRadius: 60, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(fr, it.from)})`, boxShadow: "0 20px 50px -12px rgba(47,191,122,.8)" }}><Icon name="check" size={70} width={3} /></div>
        <div style={{ fontSize: 110, fontWeight: 800, marginTop: 26 }}>आजलाई यति!</div>
        <div style={{ fontSize: 40, color: "#c8d0e4" }}>{VIDEOS[video].title} सिक्नुभयो</div>
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: life(fr, more, help + 2) }}>
        <div style={{ fontSize: 58, fontWeight: 800, marginBottom: 34 }}>अरू tutorial पनि हेर्नुस्</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 470px)", gap: 20 }}>
          {ids.map((id, i) => {
            const q = ramp(fr, more + 4 + i * 4, more + 14 + i * 4);
            const mine = id === video;
            return (
              <div key={id} style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 22px", borderRadius: 22, ...(mine ? { ...glassLight, border: `2px solid ${GREEN}` } : glassDark), opacity: q, transform: `translateY(${(1 - q) * 20}px)` }}>
                <span style={{ width: 52, height: 52, borderRadius: 16, background: mine ? GREEN : "rgba(255,255,255,.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {mine ? <Icon name="check" size={28} width={3} /> : <Icon name="play" size={24} color={GOLD} />}
                </span>
                <span style={{ fontSize: 30, fontWeight: 700 }}>{np(+id)}. {VIDEOS[id].title}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: life(fr, help, bye + 2) }}>
        <WhatsApp k={pop(fr, help)} />
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{fr >= bye - 2 ? <Thanks fr={fr} a={bye} big="धन्यवाद!" /> : null}</div>
    </AbsoluteFill>
  );
};

// ---------- tips and ending (full video) ----------
export type Tip = { phrase: string; t: string; shot: Shot; box: Box };
export const EndFull: React.FC<{ it: Item; P: Phr; tips: Tip[]; parts: BodyId[] }> = ({ it, P, tips, parts }) => {
  const fr = useCurrentFrame();
  const z = it.from + it.len;
  if (fr < it.from - 2 || fr > z + 2) return null;
  const doneAt = P.at("कुनै भाग फेरि");
  const help = P.at("अड्किनुभयो भने");
  const bye = P.at("धेरै धन्यवाद");
  const tipsAt = P.at("अन्त्यमा चारवटा tips");
  return (
    <AbsoluteFill style={{ fontFamily: fonts.sans, color: "#fff", opacity: 1 - ramp(fr, z - 10, z, easeInOut) }}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: life(fr, it.from, doneAt + 2) }}>
        <div style={{ fontSize: 96, fontWeight: 800, transform: `scale(${0.8 + 0.2 * pop(fr, it.from)})`, marginTop: fr < tipsAt ? 0 : -10 }}>बधाई छ!</div>
        <div style={{ fontSize: 36, color: "#c8d0e4", marginBottom: 36 }}>अब चारवटा छिटो tips</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 720px)", gap: 26, opacity: ramp(fr, tipsAt - 4, tipsAt + 8) }}>
          {tips.map((tp, i) => {
            const a = P.at(tp.phrase);
            const q = pop(fr, a);
            const k = Math.min(1.4, 660 / tp.box.w, 150 / tp.box.h);
            return (
              <div key={i} style={{ padding: "22px 26px", borderRadius: 28, ...(fr >= a ? glassLight : glassDark), opacity: 0.35 + 0.65 * q, transform: `translateY(${(1 - q) * 24}px)`, display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <span style={{ width: 48, height: 48, borderRadius: 24, background: RED, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 24 }}>{np(i + 1)}</span>
                  <span style={{ fontSize: 34, fontWeight: 700 }}>{tp.t}</span>
                </div>
                <Crop shot={tp.shot} box={tp.box} scale={k} />
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: life(fr, doneAt, help + 2) }}>
        <div style={{ fontSize: 58, fontWeight: 800, marginBottom: 34 }}>login देखि उपकरणसम्म, सबै सिक्नुभयो</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 300px)", gap: 18 }}>
          {parts.map((b, i) => {
            const q = ramp(fr, doneAt + 6 + i * 4, doneAt + 16 + i * 4);
            return (
              <div key={b} style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 18px", borderRadius: 20, background: "rgba(47,191,122,.14)", border: "1px solid rgba(126,240,180,.38)", opacity: q, transform: `scale(${0.9 + 0.1 * q})` }}>
                <span style={{ width: 44, height: 44, borderRadius: 22, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="check" size={24} width={3} /></span>
                <span style={{ fontSize: 28, fontWeight: 700 }}>{np(i + 1)}. {PARTS[b].title}</span>
              </div>
            );
          })}
        </div>
        <div style={{ fontSize: 34, color: "#c8d0e4", marginTop: 34 }}>कुनै भाग फेरि हेर्न: video को त्यही भागमा जानुस्</div>
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: life(fr, help, bye + 2) }}>
        <WhatsApp k={pop(fr, help)} />
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{fr >= bye - 2 ? <Thanks fr={fr} a={bye} big="धेरै धन्यवाद!" /> : null}</div>
    </AbsoluteFill>
  );
};
