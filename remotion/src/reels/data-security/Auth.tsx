import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { AppClip, Ban, C, Check, Chip, F, Finger, Foot, Key, Laptop, Lock, Ring, SectionTag, Stage, User, ease, ramp } from "./kit";
import { S, at } from "./timing";

// 05 Account security, step by step.
//  a) "what if someone knows the password?" over the real sign-in page (demo address, dots only)
//  b) the real 2FA + passkey panel
//  c) how 2FA works: password → the phone's Authenticator shows a 6-digit code that changes every few seconds →
//     the code is typed → signed in; someone else with only the password is stopped at the code
//  d) passkey: no password, fingerprint / face / PIN on the phone → signed in
// Codes are made up; they are not working codes.
const FONT_NUM = '"Manrope", sans-serif';
const Field: React.FC<{ label: string; value: string; ok?: number; bad?: number; w?: number; a: number }> = ({ label, value, ok = Infinity, bad = Infinity, w = 420, a }) => {
  const f = useCurrentFrame(); const k = ramp(f, ok, ok + 10), x = ramp(f, bad, bad + 10);
  return (
    <div style={{ marginTop: 18, opacity: ramp(f, a, a + 10) }}>
      <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 22, color: C.muted, marginBottom: 6 }}>{label}</div>
      <div style={{ width: w, height: 62, borderRadius: 14, border: `2px solid ${x ? C.red : k ? C.green : C.line}`, background: x ? "#fdecea" : "#fff", display: "flex", alignItems: "center", padding: "0 18px", boxSizing: "border-box", fontFamily: FONT_NUM, fontWeight: 800, fontSize: 30, color: C.ink, letterSpacing: 6, justifyContent: "space-between" }}>
        <span>{value}</span>{k > 0 && <span style={{ transform: `scale(${k})`, display: "inline-flex" }}><Check s={30} c={C.green} /></span>}{x > 0 && <span style={{ transform: `scale(${x})`, display: "inline-flex" }}><Ban s={30} c={C.red} /></span>}
      </div>
    </div>
  );
};
/** a sign-in card (drawn), password then code */
const SignIn: React.FC<{ a: number; who: string; pwOk: number; codeAt: number; code: string; codeOk?: number; codeBad?: number; result?: React.ReactNode; tone?: string }> = ({ a, who, pwOk, codeAt, code, codeOk, codeBad, result, tone = C.navy }) => {
  const f = useCurrentFrame(); const p = ramp(f, a, a + 16, ease.back);
  return (
    <div style={{ width: 500, padding: "26px 32px 30px", borderRadius: 28, background: "#fff", boxShadow: "0 30px 60px -30px rgba(14,26,51,.45)", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 40}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}><div style={{ width: 46, height: 46, borderRadius: "50%", background: C.bg2, display: "flex", alignItems: "center", justifyContent: "center", color: tone }}><User s={28} c={tone} /></div><div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 26, color: C.ink }}>{who}</div></div>
      <Field a={a + 6} label="पासवर्ड · Password" value="••••••••••" ok={pwOk} />
      {f >= codeAt && <Field a={codeAt} label="६ अङ्कको कोड · 2FA" value={code} ok={codeOk} bad={codeBad} />}
      {result}
    </div>
  );
};
/** the phone's Authenticator app: a 6-digit code and its countdown ring */
const Authenticator: React.FC<{ a: number; roll: number }> = ({ a, roll }) => {
  const f = useCurrentFrame(); const p = ramp(f, a, a + 16, ease.back);
  const per = 120, t0 = roll - per; // the ring empties exactly when the narration says the code changes
  const left = 1 - (((f - t0) % per) + per) % per / per;
  const codes = ["482 915", "730 264"], k = f < roll ? 0 : 1, flip = ramp(f, roll, roll + 10);
  return (
    <div style={{ width: 380, height: 700, borderRadius: 56, background: "#0d1322", padding: 14, boxShadow: "0 40px 80px -30px rgba(14,26,51,.6)", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 80}px)` }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 44, background: "#f7f9fc", overflow: "hidden", position: "relative" }}>
        <div style={{ height: 86, background: C.navy, display: "flex", alignItems: "flex-end", padding: "0 26px 16px", fontFamily: F.en, fontWeight: 800, fontSize: 22, color: "#fff" }}>Authenticator</div>
        <div style={{ margin: "28px 22px", padding: "22px 24px", borderRadius: 22, background: "#fff", boxShadow: "0 14px 30px -18px rgba(14,26,51,.4)" }}>
          <div style={{ fontFamily: F.en, fontWeight: 600, fontSize: 18, color: C.muted }}>HelloWokil · demo@example.com</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 12 }}>
            <div style={{ fontFamily: FONT_NUM, fontWeight: 800, fontSize: 44, color: C.blue, letterSpacing: 2, transform: `perspective(400px) rotateX(${f >= roll && flip < 1 ? (1 - flip) * 80 : 0}deg)` }}>{codes[k]}</div>
            <svg width={52} height={52} viewBox="0 0 52 52"><circle cx={26} cy={26} r={21} fill="none" stroke={C.bg2} strokeWidth={6} /><circle cx={26} cy={26} r={21} fill="none" stroke={left < 0.2 ? C.orange : C.blue} strokeWidth={6} strokeDasharray={132} strokeDashoffset={132 * (1 - left)} transform="rotate(-90 26 26)" strokeLinecap="round" /></svg>
          </div>
        </div>
        <div style={{ margin: "0 26px", fontFamily: F.dev, fontWeight: 700, fontSize: 21, color: C.muted, lineHeight: 1.45 }}>कोड केही सेकेन्डमै फेरिन्छ।<br />पुरानो कोड फेरि चल्दैन।</div>
        <div style={{ position: "absolute", left: 26, bottom: 26, fontFamily: F.dev, fontWeight: 600, fontSize: 16, color: C.grey }}>नमुना कोड · काम गर्ने कोड होइन</div>
      </div>
    </div>
  );
};
/** passkey: fingerprint, face and PIN on the phone */
const PasskeyPhone: React.FC<{ a: number; fp: number }> = ({ a, fp }) => {
  const f = useCurrentFrame(); const p = ramp(f, a, a + 16, ease.back);
  const scan = ramp(f, fp, fp + 34, ease.inOut), done = ramp(f, fp + 34, fp + 44, ease.back);
  const opts: [string, number][] = [["औँठाछाप", fp], ["अनुहार", at("अनुहार")], ["PIN", at("PIN")]];
  return (
    <div style={{ width: 380, height: 700, borderRadius: 56, background: "#0d1322", padding: 14, boxShadow: "0 40px 80px -30px rgba(14,26,51,.6)", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 80}px)` }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 44, background: "#f7f9fc", overflow: "hidden", position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ marginTop: 70, fontFamily: F.en, fontWeight: 800, fontSize: 26, color: C.ink }}>HelloWokil</div>
        <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 21, color: C.muted, marginTop: 6 }}>Password बिना साइन इन</div>
        <div style={{ marginTop: 60, width: 170, height: 170, borderRadius: 44, background: done ? C.greenHi : "#fff", boxShadow: "0 20px 40px -18px rgba(14,26,51,.45)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
          {done > 0 ? <div style={{ transform: `scale(${done})` }}><Check s={110} c={C.green} /></div> : <Finger s={120} c={C.navy} />}
          {f >= fp && done <= 0 && <div style={{ position: "absolute", left: 0, right: 0, top: 10 + 150 * scan, height: 5, background: C.green, boxShadow: `0 0 18px ${C.green}` }} />}
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 44 }}>{opts.map(([t, s]) => <div key={t} style={{ padding: "8px 16px", borderRadius: 999, background: f >= s ? C.navy : C.bg2, color: f >= s ? "#fff" : C.muted, fontFamily: /^[\x00-\x7F]+$/.test(t) ? F.en : F.dev, fontWeight: 700, fontSize: 21 }}>{t}</div>)}</div>
        <div style={{ marginTop: 40, fontFamily: F.dev, fontWeight: 800, fontSize: 28, color: C.green, opacity: done }}>✓ सुरक्षित रूपमा साइन इन</div>
      </div>
    </div>
  );
};

export const Auth: React.FC = () => {
  const f = useCurrentFrame();
  const q = S.auth + 6, pw = at("Password"), panel = at("त्यसका"), tfa = S.tfa, pk = S.pk, how = S.how;
  const toPanel = ramp(f, panel - 6, panel + 10), toHow = ramp(f, how - 8, how + 10), toPk = ramp(f, S.pk2 - 8, S.pk2 + 10);
  const typed = (n: number) => "730264".slice(0, n).replace(/(\d{3})(?=\d)/, "$1 ") + "●●●●●●".slice(n).replace(/^(.{3})(?=.)/, "$1 ");
  const nType = Math.max(0, Math.min(6, Math.floor((f - S.type) / 4)));
  return (
    <Stage>
      <SectionTag n="04" en="Account Security" ne="थप सुरक्षा तह" a={S.auth + 4} out={how - 8} />
      <SectionTag n="04" en="Two-Factor Authentication" ne="2FA ले कसरी काम गर्छ?" a={how} out={S.pk2 - 8} />
      <SectionTag n="04" en="Passkey" ne="Password बिना, सुरक्षित साइन इन" a={S.pk2} />
      {/* a + b: the question, then the real panel */}
      {f < how + 12 && <AbsoluteFill style={{ opacity: 1 - toHow }}>
        <div style={{ position: "absolute", left: 130, top: 250, width: 720, opacity: 1 - toPanel }}>
          <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 58, color: C.ink, lineHeight: 1.3, opacity: ramp(f, q, q + 10) }}>कसैले हजुरको</div>
          <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 96, color: C.seal, letterSpacing: -2, opacity: ramp(f, pw, pw + 8), transform: `scale(${0.8 + 0.2 * ramp(f, pw, pw + 14, ease.back)})`, transformOrigin: "0 50%" }}>Password</div>
          <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 58, color: C.ink, lineHeight: 1.3, opacity: ramp(f, at("थाहा"), at("थाहा") + 10) }}>नै थाहा पायो भने?</div>
        </div>
        <div style={{ position: "absolute", left: 130, top: 300, opacity: toPanel, display: "flex", flexDirection: "column", gap: 26 }}>
          <Chip a={tfa} tone="ink" size={40} style={{ position: "relative" }} icon={<Lock s={36} c="#fff" />}>Two-Factor Authentication</Chip>
          <Chip a={pk} tone="ink" size={40} style={{ position: "relative" }} icon={<Finger s={38} c="#fff" />}>Passkey</Chip>
          <Chip a={at("थप")} tone="green" size={28} style={{ position: "relative" }} icon={<Check s={24} c={C.green} />}>फर्मले 2FA सबैलाई अनिवार्य पनि गर्न सक्छ</Chip>
        </div>
        <div style={{ position: "absolute", left: 900, top: 190 }}>
          <Laptop w={900}>
            {f < panel + 8 && <AbsoluteFill style={{ opacity: 1 - toPanel }}><AppClip name="login" w={900} /><Ring name="login" k="pw" w={900} a={pw + 10} color={C.seal} /></AbsoluteFill>}
            {f >= panel - 6 && <AbsoluteFill style={{ opacity: toPanel }}><AppClip name="twofa" w={900} /><Ring name="twofa" k="tfa" w={900} a={tfa} out={pk - 4} pad={10} /><Ring name="twofa" k="pk" w={900} a={pk} pad={10} /></AbsoluteFill>}
          </Laptop>
          <Foot a={S.auth + 10} style={{ left: 0, top: 610, width: 940 }}>असली HelloWokil · साइन इन र खाता सुरक्षा (demo खाता; पासवर्ड नमुना मात्र)</Foot>
        </div>
      </AbsoluteFill>}
      {/* c: how 2FA works */}
      {f >= how - 8 && f < S.pk2 + 12 && <AbsoluteFill style={{ opacity: Math.min(toHow, 1 - toPk) }}>
        {/* step 1-3: you */}
        <div style={{ position: "absolute", left: 110, top: 210 }}>
          <SignIn a={how} who="हजुर" pwOk={at("Password", 2) + 4} codeAt={at("पुग्दैन")} code={f >= S.type ? typed(nType) : "●●● ●●●"} codeOk={S.type + 26}
            result={<div style={{ marginTop: 20, fontFamily: F.dev, fontWeight: 800, fontSize: 30, color: C.green, opacity: ramp(f, S.type + 30, S.type + 40) }}>✓ खाता खुल्यो</div>} />
        </div>
        <div style={{ position: "absolute", left: 120, top: 520, fontFamily: F.dev, fontWeight: 800, fontSize: 34, color: C.seal, opacity: Math.min(ramp(f, at("पुग्दैन"), at("पुग्दैन") + 8), 1 - ramp(f, S.code, S.code + 8)) }}>Password मात्र पुग्दैन…</div>
        {/* the phone */}
        <div style={{ position: "absolute", left: 720, top: 200, opacity: 1 - ramp(f, S.other - 6, S.other + 8) * 0.25 }}><Authenticator a={S.code - 10} roll={S.roll + 6} /></div>
        {/* the code goes from the phone into the field */}
        {f >= S.type - 4 && f < S.type + 30 && <div style={{ position: "absolute", left: 720 - 210 * ramp(f, S.type - 4, S.type + 20, ease.inOut), top: 400 + 40 * ramp(f, S.type - 4, S.type + 20, ease.inOut), fontFamily: FONT_NUM, fontWeight: 800, fontSize: 36, color: C.blue, opacity: 1 - ramp(f, S.type + 20, S.type + 30) }}>730 264</div>}
        {/* step 4: someone else, with only the password */}
        <div style={{ position: "absolute", left: 1220, top: 210 }}>
          <SignIn a={S.other} who="अरू कोही" tone={C.red} pwOk={at("पाए") + 2} codeAt={at("फोनबिना")} code="??? ???" codeBad={S.noPhone}
            result={<div style={{ marginTop: 20, fontFamily: F.dev, fontWeight: 800, fontSize: 30, color: C.red, opacity: ramp(f, S.noPhone + 4, S.noPhone + 14) }}>✗ फोनबिना खाता खुल्दैन</div>} />
        </div>
        {/* the steps, spoken, on the right until someone else tries */}
        <div style={{ position: "absolute", left: 1220, top: 250, width: 600, opacity: 1 - ramp(f, S.other - 8, S.other + 4) }}>
          {([["१", "पहिलो तह: Password", at("Password", 2), C.ink], ["२", "दोस्रो तह: फोनको ६ अङ्कको कोड", S.code, C.blue], ["३", "कोड केही सेकेन्डमै फेरिन्छ", S.roll, C.brass], ["४", "दुवै मिलेपछि मात्र खाता खुल्छ", S.type + 20, C.green]] as [string, string, number, string][]).map(([n, t, a, c]) => <div key={n} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 26, opacity: ramp(f, a, a + 10), transform: `translateX(${(1 - ramp(f, a, a + 14, ease.back)) * 40}px)` }}><div style={{ width: 56, height: 56, borderRadius: "50%", background: c, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 28 }}>{n}</div><div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 36, color: C.ink }}>{t}</div></div>)}
        </div>
        {f >= S.other && <div style={{ position: "absolute", left: 1150, top: 300, width: 4, height: 420, background: C.line, borderRadius: 2, opacity: ramp(f, S.other, S.other + 10) }} />}
      </AbsoluteFill>}
      {/* d: passkey */}
      {f >= S.pk2 - 8 && <AbsoluteFill style={{ opacity: toPk }}>
        <div style={{ position: "absolute", left: 130, top: 280, width: 660 }}>
          <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 60, color: C.ink, lineHeight: 1.3 }}><span style={{ fontFamily: F.en, color: C.seal, textDecoration: "line-through", textDecorationThickness: 6 }}>Password</span> नै नटाइपी</div>
          <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 18 }}>
            {([["औँठाछाप", S.fp, <Finger key="f" s={40} c={C.navy} />], ["अनुहार", at("अनुहार"), <User key="u" s={40} c={C.navy} />], ["PIN", at("PIN"), <Key key="k" s={40} c={C.navy} />]] as [string, number, React.ReactNode][]).map(([t, a, icon]) => <div key={t} style={{ display: "flex", alignItems: "center", gap: 20, opacity: ramp(f, a, a + 10), transform: `translateX(${(1 - ramp(f, a, a + 14, ease.back)) * -40}px)` }}><div style={{ width: 80, height: 80, borderRadius: 22, background: "#fff", boxShadow: "0 12px 26px -14px rgba(14,26,51,.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div><div style={{ fontFamily: /^[\x00-\x7F]+$/.test(t) ? F.en : F.dev, fontWeight: 800, fontSize: 46, color: C.ink }}>{t}</div></div>)}
          </div>
          <Foot a={at("Login")} style={{ left: 0, top: 470, width: 640, lineHeight: 1.45 }}>पासकी अनुमान गर्न वा नक्कली पानाले चोर्न मिल्दैन। (HelloWokil सेटिङ → पासकी)</Foot>
        </div>
        <div style={{ position: "absolute", left: 900, top: 190 }}><PasskeyPhone a={S.pk2} fp={S.fp + 4} /></div>
        <div style={{ position: "absolute", left: 1330, top: 260, width: 470 }}>
          <div style={{ borderRadius: 20, overflow: "hidden", boxShadow: "0 24px 50px -24px rgba(14,26,51,.45)", opacity: ramp(f, S.pk2 + 10, S.pk2 + 24) }}><Laptop w={450}><AppClip name="twofa" w={450} cursor={false} /><Ring name="twofa" k="pk" w={450} a={S.pk2 + 20} pad={6} /></Laptop></div>
          <Foot a={S.pk2 + 20} style={{ left: 0, top: 300, width: 470 }}>असली HelloWokil · पासकी विकल्प</Foot>
        </div>
      </AbsoluteFill>}
    </Stage>
  );
};
