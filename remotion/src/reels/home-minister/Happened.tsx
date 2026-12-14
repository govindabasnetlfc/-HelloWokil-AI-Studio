import React from "react";
import { AbsoluteFill, Img, useCurrentFrame } from "remotion";
import { ease, ramp } from "../traffic-jam/theme";
import { Chip, Crop, F, Marker, P, Pop, Src, hm } from "./kit";
import { Corridor } from "./Props";
import { at } from "./timing";

// S02 what happened ("वीर अस्पतालको फोहोर शौचालयमा … सचिवालयले नै जनाएको छ।"): the real Bir Hospital
// front, the reported sequence as chips, then an original corridor (closed toilet door, mop, a wall
// clock turning 30 minutes, labelled "सचिवालयका अनुसार", with the hospital source's 8–10 minutes beside
// it), and the real Onlinekhabar paragraph with the secretariat's words marked.
export const happenedCues = () => ({
  bir: at("वीर अस्पतालको"),
  fohor: at("फोहोर"),
  sarsafai: at("सरसफाइ सुपरभाइजरलाई"),
  supervisor: at("सुपरभाइजरलाई"),
  nirdeshan: at("गृहमन्त्रीकै निर्देशनमा"),
  aadha: at("आधा घण्टा"),
  thuniyeko: at("थुनिएको सचिवालयले"),
  sachiwalay: at("सचिवालयले नै"),
  nai: at("नै जनाएको"),
  end: at("अब यही logic"),
});

const SECRETARIAT = [{ x: 20, y: 150, w: 204, h: 34 }];
const SUPERVISOR = [
  { x: 224, y: 186, w: 132, h: 34 },
  { x: 20, y: 222, w: 108, h: 34 },
];
const HALF_HOUR = [
  { x: 133, y: 222, w: 165, h: 34 },
  { x: 20, y: 258, w: 72, h: 34 },
];

const Arrow: React.FC<{ at: number }> = ({ at: a }) => {
  const f = useCurrentFrame();
  const p = ramp(f, a, a + 8);
  return (
    <div style={{ height: 56, display: "flex", justifyContent: "center" }}>
      <svg width={40} height={56} style={{ opacity: p }}>
        <line x1={20} y1={4} x2={20} y2={4 + 38 * p} stroke="rgba(255,255,255,.7)" strokeWidth={5} strokeLinecap="round" />
        <path d="M 8 38 L 20 52 L 32 38" fill="none" stroke="rgba(255,255,255,.7)" strokeWidth={5} strokeLinecap="round" opacity={p > 0.8 ? 1 : 0} />
      </svg>
    </div>
  );
};

export const Happened: React.FC = () => {
  const f = useCurrentFrame();
  const c = happenedCues();
  const s2 = c.aadha - 8;
  const one = 1 - ramp(f, s2, s2 + 10);
  const two = ramp(f, s2, s2 + 12, ease.out);
  const card = ramp(f, c.sachiwalay - 10, c.sachiwalay + 6, ease.out);

  return (
    <AbsoluteFill>
      {/* ---------- stage 1: the hospital + the reported sequence ---------- */}
      {one > 0 ? (
        <AbsoluteFill style={{ opacity: one }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 820, overflow: "hidden" }}>
            <Img src={hm("photos/bir-2019.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "60% 35%", filter: "brightness(.78) contrast(1.06)", transform: `scale(${1.04 + 0.1 * ramp(f, c.bir, s2, ease.inOut)})` }} />
            <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,15,.5) 0%, rgba(4,7,15,0) 30%, rgba(4,7,15,.95) 100%)" }} />
            <div style={{ position: "absolute", left: 50, bottom: 90, fontFamily: F.dev, fontWeight: 800, fontSize: 60, color: "#fff" }}>वीर अस्पताल, काठमाडौं</div>
            <div style={{ position: "absolute", left: 52, bottom: 52, fontFamily: F.dev, fontWeight: 600, fontSize: 22, color: "rgba(255,255,255,.7)" }}>फोटो: Sandeep Raut, विकिमिडिया कमन्स (CC BY-SA 4.0) · फाइल</div>
          </div>
          <div style={{ position: "absolute", left: 40, right: 40, top: 900, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <Pop at={c.fohor}>
              <Chip tone="white" size={56}>अस्पतालको सरसफाइमा गुनासो</Chip>
            </Pop>
            <Arrow at={c.sarsafai - 4} />
            <Pop at={c.sarsafai}>
              <Chip tone="white" size={56}>सरसफाइ कम्पनीका सुपरभाइजर</Chip>
            </Pop>
            <Arrow at={c.nirdeshan - 4} />
            <Pop at={c.nirdeshan}>
              <Chip tone="red" size={62}>गृहमन्त्रीकै निर्देशनमा</Chip>
            </Pop>
          </div>
        </AbsoluteFill>
      ) : null}

      {/* ---------- stage 2: corridor + clock + the article ---------- */}
      {two > 0 ? (
        <AbsoluteFill style={{ opacity: two }}>
          <div style={{ position: "absolute", left: 0, top: 120, transform: `scale(${1.02 + 0.04 * ramp(f, s2, c.end, ease.inOut)})`, transformOrigin: "50% 40%" }}>
            <Corridor at={s2} clockAt={c.aadha} />
          </div>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,15,.55) 0%, rgba(4,7,15,0) 16%, rgba(4,7,15,0) 50%, rgba(4,7,15,.92) 75%)" }} />
          <div style={{ position: "absolute", left: 50, top: 200, display: "flex", flexDirection: "column", gap: 14, alignItems: "flex-start" }}>
            <Pop at={c.aadha + 4}>
              <div style={{ padding: "8px 30px 16px", borderRadius: 24, background: P.red, color: "#fff", fontFamily: F.dev, fontWeight: 800, fontSize: 92, lineHeight: 1.05, boxShadow: "0 24px 50px -16px rgba(0,0,0,.7)" }}>३० मिनेट</div>
            </Pop>
            <Pop at={c.aadha + 10}>
              <Chip tone="white" size={34}>सचिवालयका अनुसार</Chip>
            </Pop>
            <Pop at={c.thuniyeko + 4}>
              <Chip tone="dark" size={26}>अस्पताल स्रोतका अनुसार ८–१० मिनेट (कान्तिपुर)</Chip>
            </Pop>
          </div>
          <div style={{ position: "absolute", right: 46, top: 860, fontFamily: F.dev, fontWeight: 600, fontSize: 22, color: "rgba(255,255,255,.7)" }}>प्रतीकात्मक चित्रण</div>
          {/* the real paragraph */}
          {card > 0 ? (
            <div
              style={{
                position: "absolute",
                left: 70,
                top: 1100,
                width: 940,
                padding: "18px 22px 20px",
                borderRadius: 26,
                background: "#fffdf8",
                boxShadow: "0 40px 90px -30px rgba(0,0,0,.9)",
                transform: `translateY(${(1 - card) * 160}px)`,
                opacity: card,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <Src light style={{ fontWeight: 800, color: P.red }}>अनलाइनखबर · २७ मंसिर २०८३</Src>
                <Src light>सचिवालयको भनाइ</Src>
              </div>
              <Crop src="news/onlinekhabar-secretariat.png" x={14} y={142} w={366} h={154} k={2.45}>
                <Marker boxes={SECRETARIAT} at={c.sachiwalay} per={10} />
                <Marker boxes={SUPERVISOR} at={c.sachiwalay + 6} per={8} color="#ffd0cc" />
                <Marker boxes={HALF_HOUR} at={c.nai} per={8} />
              </Crop>
            </div>
          ) : null}
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
