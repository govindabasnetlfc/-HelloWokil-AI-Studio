import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { BrandLogo } from "../startup/kit";
import { Grain } from "../traffic-jam/Chrome";
import { useTrafficFonts } from "../traffic-jam/theme";
import { agendaShots } from "./Agenda";
import { buildShots } from "./Build";
import { Captions } from "./Captions";
import { daysShots, type Cut } from "./Days";
import { endShots } from "./End";
import { fineShots } from "./Fine";
import { hookShots } from "./Hook";
import { L, ramp } from "./kit";
import { LAW_WINDOW, lawShots } from "./Law";
import { loopShots } from "./Loop";
import { onlineShots } from "./Online";
import { orderShots } from "./Order";
import { withReal } from "./Real";
import { Shot } from "./shot";
import { Sound } from "./Sound";
import { S } from "./timing";
import { worldShots } from "./World";

export const NARRATION = "narration/photocopy/take-final/audio.wav";

// "Digital Nepal कि Photocopy Nepal?": every scene file lists its own cuts (how it arrives, how its big words arrive, where the camera
// pushes); here they are only put in order.
export const plan = (): Cut[] => withReal([...hookShots(), ...loopShots(), ...onlineShots(), ...daysShots(), ...fineShots(), ...lawShots(), ...worldShots(), ...agendaShots(), ...buildShots(), ...orderShots(), ...endShots()]);
export const PhotocopyReel: React.FC = () => {
  useTrafficFonts();
  const f = useCurrentFrame(), logo = 1 - ramp(f, LAW_WINDOW[0] - 9, LAW_WINDOW[0]) + ramp(f, LAW_WINDOW[1], LAW_WINDOW[1] + 9);
  return (
    <AbsoluteFill style={{ background: L.navy, overflow: "hidden" }}>
      <AbsoluteFill style={{ isolation: "isolate" }}>
        {plan().map((c, i, all) => { const n = all[i + 1]; return <Shot key={i} a={c.a} b={n?.a ?? S.fin} how={c.how} at={c.at} type={c.type} punch={c.punch} half={c.half} exit={n?.how ?? "cut"} exitAt={n?.at} exitHalf={n?.half}>{c.el}</Shot>; })}
      </AbsoluteFill>
      <AbsoluteFill style={{ zIndex: 20 }}><Captions hideFrom={S.outro} /><AbsoluteFill style={{ opacity: logo }}><BrandLogo hideFrom={S.outro} /></AbsoluteFill></AbsoluteFill>
      <Grain opacity={0.03} />
      <Audio src={staticFile(NARRATION)} />
      <Sound />
    </AbsoluteFill>
  );
};
