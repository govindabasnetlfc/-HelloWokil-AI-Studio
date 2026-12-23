import React from "react";
import { Img, spring, staticFile, useCurrentFrame } from "remotion";
import { fonts } from "../../brand";
import { RED, VIEW, np, ramp, type Beat } from "./kit";
import { S, T, type Box, type Shot } from "./shots";
import { CHAPTERS, FPS, at, find } from "./timing";

// Parts 11 (उपकरण) and 12 (टिप्स र अन्त्य). They need the owner's second take; until its words are
// merged into words.json, hasPart2() is false and the video stops after part 10.
export const hasPart2 = () => !!find("अदालती शुल्क खोल्नुहोस्") && !!find("धेरै धन्यवाद");

const b = (when: number, shot: Shot, o: Partial<Beat> = {}): Beat => ({ at: when, shot, ...o });
const run = (shots: Shot[], from: number, to: number, o: Partial<Beat> = {}): Beat[] =>
  shots.map((s, i) => ({ at: Math.round(from + ((to - from) * i) / Math.max(1, shots.length)), shot: s, cut: i > 0, ...o }));

export const toolsBeats = (): Beat[] => {
  const grid = S("t_tools", "grid");
  const grid2 = S("t_tools", "grid-2");
  const fee = T("tools", "fee");
  const feeAt = at("अदालती शुल्क खोल्नुहोस्");
  const typing = T("t_tools2", "typing-in");
  const dict = T("t_tools2", "dictionary-in");
  return [
    b(at("अन्तिम feature, तर") - 8, grid),
    b(at("मेनुमा उपकरण"), grid, { ring: { x: 8, y: 637, w: 66, h: 46 }, step: "मेनु → उपकरण" }),
    b(at("यहाँ चार समूह"), grid, { ring: { x: 136, y: 210, w: 1410, h: 236 }, step: "हिसाब" }),
    b(at("मिति र म्याद, कागजात"), grid2, { ring: { x: 136, y: 62, w: 940, h: 236 }, step: "मिति र म्याद" }),
    b(at("कागजात, र भाषा"), grid2, { ring: { x: 136, y: 322, w: 940, h: 236 }, step: "कागजात" }),
    b(at("र भाषा"), grid2, { ring: { x: 136, y: 582, w: 940, h: 236 }, step: "भाषा" }),
    b(feeAt, S("tools", "court-fee"), { step: "अदालती शुल्क" }),
    b(at("के दर्ता गर्दै"), S("tools", "court-fee"), { ring: { x: 210, y: 262, w: 640, h: 104 }, cam: { x: 180, y: 220, w: 1320, h: 460 }, step: "फिराद" }),
    b(at("मुद्दाको आधार: बिगो"), S("tools", "court-fee"), { ring: { x: 210, y: 424, w: 640, h: 58 }, cam: { x: 180, y: 220, w: 1320, h: 460 }, step: "बिगो खुलेको" }),
    ...run(fee, at("अनि दाबी रकम"), at("शुल्क तुरुन्तै आउँछ") - 4, { ring: true, cam: { x: 180, y: 220, w: 1320, h: 460 }, step: "दाबी रकम: ५,००,०००" }),
    b(at("शुल्क तुरुन्तै आउँछ"), S("tools", "fee-result"), { cam: { x: 860, y: 260, w: 640, h: 440 }, ring: { x: 880, y: 504, w: 600, h: 180 } }),
    b(at("मुद्दामा सुरक्षित गर्नुहोस् ले"), S("tools", "fee-result"), { ring: { x: 1316, y: 206, w: 176, h: 44 }, step: "मुद्दामा सुरक्षित गर्नुहोस्" }),
    b(at("ब्याज हिसाब ले"), S("tools", "interest"), { step: "ब्याज हिसाब" }),
    b(at("जग्गा क्षेत्रफल ले"), S("tools", "land-area"), { step: "जग्गा क्षेत्रफल" }),
    b(at("म्याद गणना ले"), S("tools", "deadlines"), { step: "म्याद गणना", cam: { x: 840, y: 180, w: 760, h: 480 } }),
    b(at("मिति रूपान्तरण ले"), S("tools", "date"), { step: "मिति रूपान्तरण" }),
    b(at("कागजात चेकलिस्ट मा"), S("tools", "checklist"), { step: "कागजात चेकलिस्ट" }),
    b(at("स्क्यान रिडर मा"), S("t_tools2", "scan-open-before"), { click: true, ring: true, step: "स्क्यान रिडर" }),
    b(at("स्क्यान रिडर मा") + 45, S("t_tools2", "scan-read-2")),
    b(at("नेपाली अक्षर निकालेर"), S("t_tools2", "scan-read-5"), { step: "मूलसँगै पढिएको पाठ" }),
    b(at("अनि भाषामा"), S("t_tools2", "typing-open-before"), { click: true, ring: true, step: "नेपाली टाइपिङ" }),
    b(at("अनि भाषामा") + 40, S("t_tools2", "typing-cleared")),
    ...run(typing, at("अंग्रेजी अक्षरमा nyaya"), at("न्याय बन्छ"), { step: "nyaya → न्याय" }),
    b(at("न्याय बन्छ"), S("t_tools2", "typing-result"), { cam: { x: 200, y: 400, w: 1200, h: 360 } }),
    b(at("पुरानो Preeti"), S("t_tools2", "typing-result-2"), { ring: { x: 196, y: 196, w: 1280, h: 46 }, step: "Preeti → Unicode" }),
    b(at("शब्दकोश मा"), S("t_tools2", "dictionary-open-before"), { click: true, ring: true, step: "शब्दकोश" }),
    ...run(dict, at("शब्दकोश मा") + 40, at("जस्तै हदम्याद") + 4),
    b(at("जस्तै हदम्याद") + 10, S("t_tools2", "dictionary-result"), { step: "हदम्याद" }),
  ];
};

// A real piece of a capture (CSS px box of a 1600×900 shot), shown at `scale`.
const Crop: React.FC<{ shot: Shot; box: Box; scale: number }> = ({ shot, box, scale }) => (
  <div style={{ width: box.w * scale, height: box.h * scale, overflow: "hidden", borderRadius: 14, position: "relative", boxShadow: "0 12px 30px -10px rgba(0,0,0,.6)", border: "1px solid rgba(255,255,255,.25)" }}>
    <Img src={shot.src} style={{ position: "absolute", left: -box.x * scale, top: -box.y * scale, width: 1600 * scale, height: 900 * scale }} />
  </div>
);

const pop = (fr: number, a: number) => spring({ frame: fr - a, fps: FPS, config: { damping: 14, stiffness: 160 } });

// Part 12: congratulations, four quick tips (each with the real control), all 12 parts done,
// the support WhatsApp (+977 9823946988, the owner's choice) and thanks.
export const Outro: React.FC<{ from: number; end: number }> = ({ from, end }) => {
  const fr = useCurrentFrame();
  if (fr < from - 12 || fr > end + 20) return null;
  const tips = [
    { at: at("एक: जुनसुकै"), t: "Ctrl + K: सबैतिर खोज", shot: S("t_home", "ctrlk-typed"), box: { x: 450, y: 30, w: 700, h: 200 } },
    { at: at("दुई: Box मा"), t: "Mic थिचेर बोलेर लेख्नुहोस्", shot: S("t_najir", "results"), box: { x: 94, y: 126, w: 700, h: 54 } },
    { at: at("तीन: दायाँ"), t: "नीति AI लाई सोध्नुहोस्", shot: S("t_tools", "grid"), box: { x: 1300, y: 808, w: 300, h: 92 } },
    { at: at("चार: नजिर"), t: "मुद्दामै सुरक्षित राख्नुहोस्", shot: S("tools", "fee-result"), box: { x: 1300, y: 196, w: 210, h: 64 } },
  ];
  const doneAt = at("अब तपाईं login");
  const helpAt = at("कतै अड्किनुभयो");
  const thanksAt = at("धेरै धन्यवाद");
  const scene = (a: number, z: number) => Math.min(ramp(fr, a, a + 12), 1 - ramp(fr, z - 10, z + 2));
  const out = 1 - ramp(fr, end - 8, end + 12);
  return (
    <div style={{ position: "absolute", left: VIEW.x, top: VIEW.y, width: VIEW.w, height: VIEW.h + VIEW.bar, fontFamily: fonts.sans, color: "#fff", opacity: Math.min(ramp(fr, from - 12, from + 4), out) }}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: scene(from, doneAt) }}>
        <div style={{ fontSize: 76, fontWeight: 800, transform: `scale(${0.8 + 0.2 * pop(fr, from)})` }}>बधाई छ!</div>
        <div style={{ fontSize: 36, color: "#c8d0e4", marginBottom: 40 }}>अब चारवटा छिटो टिप्स</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 700px)", gap: 28 }}>
          {tips.map((tp, i) => {
            const o = pop(fr, tp.at);
            const k = Math.min(1.4, 640 / tp.box.w, 150 / tp.box.h);
            return (
              <div key={i} style={{ padding: "22px 26px", borderRadius: 26, background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.2)", opacity: Math.min(1, o), transform: `translateY(${(1 - Math.min(1, o)) * 30}px)`, display: "flex", flexDirection: "column", gap: 14, alignItems: "flex-start" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <span style={{ width: 46, height: 46, borderRadius: 23, background: RED, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 24 }}>{np(i + 1)}</span>
                  <span style={{ fontSize: 34, fontWeight: 700 }}>{tp.t}</span>
                </div>
                <Crop shot={tp.shot} box={tp.box} scale={k} />
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: scene(doneAt, helpAt) }}>
        <div style={{ fontSize: 56, fontWeight: 800, marginBottom: 34 }}>login देखि कम्पनी दर्तासम्म, सबै सिक्नुभयो</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 330px)", gap: 18 }}>
          {CHAPTERS.map((c, i) => {
            const o = ramp(fr, doneAt + 8 + i * 6, doneAt + 18 + i * 6);
            return (
              <div key={c.n} style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 20px", borderRadius: 20, background: "rgba(31,157,97,.16)", border: "1px solid rgba(65,217,141,.35)", opacity: o }}>
                <span style={{ width: 44, height: 44, borderRadius: 22, background: "#1f9d61", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 24 }}>✓</span>
                <span style={{ fontSize: 30, fontWeight: 700 }}>{np(c.n)}. {c.title}</span>
              </div>
            );
          })}
        </div>
        <div style={{ fontSize: 34, color: "#c8d0e4", marginTop: 34 }}>कुनै भाग फेरि हेर्न: त्यही भागमा जानुहोस्</div>
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: scene(helpAt, thanksAt) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 60, padding: "50px 70px", borderRadius: 36, background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.22)", transform: `scale(${0.92 + 0.08 * Math.min(1, pop(fr, helpAt))})` }}>
          <div>
            <div style={{ fontSize: 40, fontWeight: 700, color: "#c8d0e4" }}>कतै अड्किनुभयो?</div>
            <div style={{ fontSize: 56, fontWeight: 800, marginTop: 6 }}>सहयोग टिमलाई सम्पर्क गर्नुहोस्</div>
            <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 30 }}>
              <svg width="72" height="72" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#25D366" /><path d="M17.6 14.2c-.3-.2-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 2.5 1 3 .8 3.5.7.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4 0-.2-.2-.3-.5-.4z" fill="#fff" /></svg>
              <div>
                <div style={{ fontSize: 30, color: "#9fe0bd", fontWeight: 700 }}>WhatsApp</div>
                <div style={{ fontSize: 60, fontWeight: 800, fontFamily: fonts.sans, letterSpacing: 1 }}>+977 9823946988</div>
              </div>
            </div>
          </div>
          <div style={{ background: "#fff", borderRadius: 24, padding: 18 }}>
            <Img src={staticFile("reels/tutorial/qr-whatsapp.svg")} style={{ width: 300, height: 300, display: "block" }} />
            <div style={{ color: "#0b1838", fontSize: 24, fontWeight: 700, textAlign: "center", marginTop: 6 }}>Scan गरेर WhatsApp</div>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: Math.min(ramp(fr, thanksAt, thanksAt + 12), out) }}>
        <Img src={staticFile("brand/hello-wokil-logo.png")} style={{ width: 260, transform: `scale(${0.8 + 0.2 * pop(fr, thanksAt)})` }} />
        <div style={{ fontSize: 86, fontWeight: 800, marginTop: 26 }}>धेरै धन्यवाद!</div>
        <div style={{ fontSize: 40, color: "#c8d0e4", marginTop: 6 }}>HelloWokil सँग तपाईंको काम अब सजिलो होस्।</div>
      </div>
    </div>
  );
};
