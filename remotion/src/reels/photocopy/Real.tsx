import React from "react";
import { AbsoluteFill } from "remotion";
import { Clip, Dark, L } from "./kit";
import { Big, Tag, type Cut } from "./Days";
import type { How } from "./shot";
import { S, at, atFrom } from "./timing";

// Short real shots cut into the drawn scenes. People and offices in them are never presented as Nepal: only hands, screens, machines
// and flags, with a label where a viewer could think otherwise.
type Ins = { a: number; b: number; src: string; how: How; back: How; from?: number; rate?: number; pos?: string; zoom?: [number, number]; dark?: number; label?: string; big?: React.ComponentProps<typeof Big>["rows"]; size?: number | number[]; top?: number; half?: number };
const Real: React.FC<Ins> = (x) => (
  <AbsoluteFill style={{ background: L.navy }}>
    <Clip src={`photocopy/${x.src}`} a={x.a - 12} b={x.b + 12} from={x.from ?? 0.3} rate={x.rate ?? 1} zoom={x.zoom ?? [1.03, 1.12]} pos={x.pos ?? "50% 50%"} />
    <Dark top={0.42} bottom={0.62} all={x.dark ?? 0.08} />
    {x.big && <Big rows={x.big} top={x.top ?? 262} size={x.size ?? 170} st="slam" />}
    {x.label && <Tag style={{ left: 54, top: 1748 }} size={26}>{x.label}</Tag>}
  </AbsoluteFill>
);
const same = atFrom("त्यही", S.think + 60); // "… त्यही System बनाउन सक्ने"
const LIST = (): Ins[] => [
  { a: at("Server Down!") - 5, b: at("Server Down!") + 16, src: "router-cables-blinking-lights-vertical-not-nepal.mp4", how: "cut", back: "cut", rate: 1.2, dark: 0.16, big: [[["SERVER", at("Server Down!") - 1]]], size: 232, top: 700 },
  { a: S.india, b: S.india + 25, src: "india-flag-waving-vertical.mp4", how: "push", back: "iris", dark: 0.02 },
  { a: S.agenda, b: S.agenda + 25, src: "nepal-flag-waving-pokhara-vertical.mp4", how: "fade", back: "sheet", dark: 0.02 },
  { a: same + 2, b: same + 33, src: "programmer-over-shoulder-code-screen-vertical-not-nepal.mp4", how: "scan", back: "push", dark: 0.1, label: "प्रतिनिधिमूलक दृश्य (Stock)", half: 5 },
  { a: atFrom("कहाँ", S.order) - 2, b: atFrom("भनेर", S.order) + 3, src: "hands-taping-parcel-box-vertical-not-nepal.mp4", how: "sheet", back: "push", from: 1.5, rate: 1.3, big: [[["Packed", atFrom("कहाँ", S.order) + 2, L.yellow]]], size: 210, half: 5 },
  { a: S.file, b: S.file + 25, src: "hands-flipping-paper-stack-vertical-not-nepal.mp4", how: "fold", back: "push", from: 1, dark: 0 },
];
// put each real shot into the cut list; the drawn scene it interrupts carries on where it was
export const withReal = (cuts: Cut[]): Cut[] => {
  let out = [...cuts];
  for (const x of LIST()) {
    const i = out.findIndex((c, k) => c.a <= x.a && (out[k + 1]?.a ?? 1e9) > x.a), host = out[i], next = out[i + 1]?.a ?? 1e9;
    const real: Cut = { a: x.a, how: x.how, half: x.half ?? 7, el: <Real {...x} /> };
    out = [...out.slice(0, i), ...(host.a < x.a ? [host] : []), real, ...(x.b < next ? [{ ...host, a: x.b, how: x.back, half: x.back === "cut" ? undefined : 6 }] : []), ...out.slice(i + 1)];
  }
  return out;
};
