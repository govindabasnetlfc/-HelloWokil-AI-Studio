import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, CaseDoc, Chip, Db, F, Foot, Link, Node, SectionTag, Server, Shield, Stage, User, ease, rand, ramp } from "./kit";
import { S, at } from "./timing";

// 06 Where the data lives: a conceptual diagram only (not the real topology). The user's request passes the
// Cloudflare checkpoint, reaches the HelloWokil app, which runs on world-class data-centre infrastructure, where the
// paper is kept encrypted. A few unwanted requests (orange) stop at the checkpoint.
const Rack: React.FC<{ f: number; x: number; y: number; a: number }> = ({ f, x, y, a }) => {
  const p = ramp(f, a, a + 16, ease.back);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 40}px)`, display: "flex", gap: 14 }}>
      {[0, 1, 2].map((r) => <div key={r} style={{ width: 92, height: 210, borderRadius: 10, background: "#1a2236", padding: 8, boxShadow: "0 20px 30px -16px rgba(14,26,51,.5)" }}>
        {Array.from({ length: 7 }).map((_, i) => <div key={i} style={{ height: 22, marginBottom: 6, borderRadius: 4, background: "#26314a", display: "flex", alignItems: "center", gap: 5, padding: "0 7px" }}>{[0, 1, 2].map((k) => <div key={k} style={{ width: 6, height: 6, borderRadius: 3, background: rand(r * 50 + i * 7 + k + Math.floor(f / 6)) > 0.45 ? C.green : "#3b4a6b" }} />)}<div style={{ flex: 1, height: 3, background: "#33415f", borderRadius: 2 }} /></div>)}
      </div>)}
    </div>
  );
};

export const Infra: React.FC = () => {
  const f = useCurrentFrame();
  const q = S.infra + 6, ct = S.contabo, cf = S.cf, cfn = S.cfName, now = at("हाल");
  const Y = 420, X = { user: 200, cf: 560, app: 930, ct: 1300, st: 1680 };
  const docT = ramp(f, now, ct + 40, ease.inOut);
  const docX = X.user + (X.st - X.user) * docT;
  // unwanted requests bouncing off the checkpoint
  const bad = (i: number) => { const t0 = cfn - 30 + i * 22, t = (f - t0) / 34; if (t < 0 || t > 1.6) return null; const x = t < 1 ? 230 + (X.cf - 70 - 230) * t : X.cf - 70 - 90 * (t - 1), y = Y - 160 + i * 70 + Math.sin(t * 5) * 10; return <div key={i} style={{ position: "absolute", left: x - 9, top: y - 9, width: 18, height: 18, borderRadius: 9, background: i % 2 ? C.red : C.orange, opacity: t < 1 ? 1 : 1.6 - t, boxShadow: `0 0 14px ${C.orange}` }} />; };
  return (
    <Stage>
      <SectionTag n="05" en="Server Infrastructure" ne="डेटा कहाँ बस्छ?" a={S.infra + 4} />
      <div style={{ position: "absolute", left: 110, top: 200, fontFamily: F.dev, fontWeight: 800, fontSize: 52, color: C.ink, opacity: Math.min(ramp(f, q, q + 10), 1 - ramp(f, now - 4, now + 8)) }}>अनि हजुरहरूको डेटा <span style={{ color: C.brass }}>वास्तवमा कहाँ बस्छ</span> त?</div>
      {/* the pipeline */}
      <Node x={X.user} y={Y} a={q} icon={<User s={56} />} label="प्रयोगकर्ता" sub="वकिल" />
      <Link a={[X.user + 70, Y]} b={[X.cf - 70, Y]} at={now} color={C.navy} dots={4} />
      <Node x={X.cf} y={Y} a={cf - 10} r={74} icon={<Shield s={62} c={C.orange} />} label="Cloudflare" sub="Network Protection" on={cfn + 30} />
      <Link a={[X.cf + 74, Y]} b={[X.app - 70, Y]} at={now} color={C.navy} dots={3} />
      <Node x={X.app} y={Y} a={now} icon={<div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 30, color: C.navy }}>HW</div>} label="HelloWokil" sub="Application" />
      <Link a={[X.app + 70, Y]} b={[X.ct - 70, Y]} at={ct - 6} color={C.navy} dots={3} />
      <Node x={X.ct} y={Y} a={ct - 6} r={74} icon={<Server s={60} />} label="Data Center" sub="विश्वस्तरीय पूर्वाधार" on={ct + 30} />
      <Link a={[X.ct + 74, Y]} b={[X.st - 70, Y]} at={ct + 14} color={C.green} dots={3} />
      <Node x={X.st} y={Y} a={ct + 14} icon={<Db s={56} c={C.green} />} label="Encrypted Storage" sub="ताला लगाएर राखिएको" on={ct + 44} />
      {/* the paper travelling along */}
      {f >= now && f < ct + 60 && <div style={{ position: "absolute", left: docX - 34, top: Y - 160, opacity: Math.min(ramp(f, now, now + 8), 1 - ramp(f, ct + 44, ct + 60)), transform: `rotate(${Math.sin(f / 9) * 3}deg)` }}><CaseDoc w={68} stamp={false} enc={docT > 0.75 ? 1 : 0} /></div>}
      {/* the data-centre infrastructure (illustration; no provider named, as the owner asked) */}
      <Rack f={f} x={X.ct - 160} y={600} a={ct + 4} />
      <Chip a={at("सुरक्षित", 3)} tone="ink" size={26} out={cf - 10} style={{ left: X.ct - 260, top: 840 }}>विश्वभर प्रयोग हुने · सुरक्षित र भरपर्दो Data Center</Chip>
      {/* Cloudflare: the entrance checkpoint */}
      {f >= cf - 10 && <AbsoluteFill style={{ opacity: ramp(f, cf - 10, cf + 6) }}>
        {[0, 1, 2, 3].map(bad)}
        <div style={{ position: "absolute", left: X.cf - 6, top: Y - 230, width: 12, height: 460, borderRadius: 6, background: `linear-gradient(${C.orange}00, ${C.orange}88, ${C.orange}00)`, opacity: 0.6 + 0.4 * Math.sin(f / 6) }} />
        <Chip a={at("आक्रमणबाट")} tone="orange" size={26} style={{ left: X.cf - 200, top: Y + 190 }}>अनचाहेको ट्राफिक यहीँ रोकिन्छ</Chip>
      </AbsoluteFill>}
      <Foot a={q + 10} style={{ left: 110, top: 925, width: 1500 }}>प्रतीकात्मक चित्र मात्र; वास्तविक संरचना यस्तै हुनुपर्छ भन्ने होइन। Network सुरक्षा: Cloudflare।</Foot>
    </Stage>
  );
};
