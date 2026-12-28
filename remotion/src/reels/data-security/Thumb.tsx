import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, CaseDoc, Check, F, Lock, Stage, useFonts } from "./kit";

// Cover: the question, the confidential paper with the green lock, the logo.
export const DataSecurityThumb: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill>
      <Stage>
        <div style={{ position: "absolute", left: 110, top: 230, fontFamily: F.dev, fontWeight: 800, fontSize: 132, lineHeight: 1.15, color: C.ink }}>हजुरहरूको <span style={{ color: C.brass }}>डेटा</span><br />कति <span style={{ color: C.green }}>सुरक्षित</span> छ?</div>
        <div style={{ position: "absolute", left: 116, top: 600, display: "flex", gap: 14 }}>{["Encryption", "Access Control", "2FA · Passkey", "AI Privacy"].map((t) => <div key={t} style={{ padding: "12px 24px", borderRadius: 999, background: C.greenHi, color: C.green, fontFamily: F.en, fontWeight: 800, fontSize: 30, display: "flex", alignItems: "center", gap: 8 }}><Check s={24} c={C.green} />{t}</div>)}</div>
        <div style={{ position: "absolute", left: 1290, top: 150, transform: "rotate(4deg)" }}><CaseDoc w={470} glow={0.9} /></div>
        <div style={{ position: "absolute", left: 1450, top: 430, width: 170, height: 170, borderRadius: "50%", background: "#fff", boxShadow: "0 24px 50px -18px rgba(14,26,51,.5)", display: "flex", alignItems: "center", justifyContent: "center" }}><Lock s={100} c={C.green} /></div>
        <Img src={staticFile("brand/hello-wokil-logo-clear.png")} style={{ position: "absolute", right: 46, top: 38, width: 150 }} />
        <div style={{ position: "absolute", left: 116, top: 780, fontFamily: F.dev, fontWeight: 700, fontSize: 40, color: C.muted }}>एउटा गोप्य कागजातको सुरक्षा यात्रा</div>
      </Stage>
    </AbsoluteFill>
  );
};
