import React from "react";
import { Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import type { Fx } from "./kit";
import { S, at, shiftSec, toFrame } from "./timing";

// Clean, quiet effects under the voice (no music bed, no whooshes): paper, clicks, soft pops, confirmations.
const LEN: Record<string, number> = { chime: 42, click: 6, confirm: 21, data: 24, key: 13, paper: 17, pop: 9, scroll: 9, stamp: 17, tick: 4, upload: 17, verify: 36 };
const CUES = (): Fx[] => [
  { f: 12, s: "paper", v: 0.5 }, { f: 66, s: "paper", v: 0.45 }, { f: at("राख्नुहुन्छ") - 6, s: "upload", v: 0.4 }, { f: at("राख्नुहुन्छ") + 26, s: "confirm", v: 0.3 },
  { f: S.title + 4, s: "pop", v: 0.3 }, { f: at("आउनुस्"), s: "pop", v: 0.3 },
  { f: S.enc + 4, s: "tick", v: 0.4 }, { f: at("End-to-End"), s: "pop", v: 0.3 }, { f: at("परिवर्तन"), s: "data", v: 0.3 }, { f: at("Encryption", 4), s: "data", v: 0.3 },
  { f: at("कागजात", 2), s: "pop", v: 0.25 }, { f: at("Backup"), s: "pop", v: 0.25 }, { f: at("सुरक्षित"), s: "verify", v: 0.3 },
  { f: S.acc + 4, s: "tick", v: 0.4 }, { f: S.ten, s: "tick", v: 0.3 }, { f: S.two, s: "confirm", v: 0.28 }, { f: S.view, s: "click", v: 0.4 }, { f: S.edit, s: "click", v: 0.4 }, { f: S.none, s: "click", v: 0.4 },
  { f: S.log + 4, s: "tick", v: 0.4 }, { f: S.who, s: "pop", v: 0.25 }, { f: at("समयमा"), s: "pop", v: 0.25 }, { f: at("गतिविधि"), s: "pop", v: 0.25 }, { f: at("Admin") + 30, s: "scroll", v: 0.3 },
  { f: S.shotKey + 14, s: "key", v: 0.5 }, { f: S.shotKey + 20, s: "confirm", v: 0.25 },
  { f: S.auth + 4, s: "tick", v: 0.4 }, { f: at("Password") + 20, s: "key", v: 0.3 }, { f: S.roll, s: "tick", v: 0.3 }, { f: S.type + 20, s: "verify", v: 0.28 }, { f: S.noPhone, s: "stamp", v: 0.3 }, { f: S.fp + 20, s: "verify", v: 0.3 },
  { f: S.infra + 4, s: "tick", v: 0.4 }, { f: S.contabo + 30, s: "confirm", v: 0.25 }, { f: S.cfName + 30, s: "verify", v: 0.28 },
  { f: S.ai + 4, s: "tick", v: 0.4 }, { f: S.no, s: "stamp", v: 0.45 }, { f: S.pathA + 4, s: "data", v: 0.25 }, { f: toFrame(shiftSec(105.83)), s: "click", v: 0.5 }, { f: at("अलग") - 4, s: "confirm", v: 0.28 },
  { f: S.future + 4, s: "tick", v: 0.4 }, { f: S.ktm, s: "pop", v: 0.3 }, { f: S.local, s: "pop", v: 0.3 },
  { f: S.close + 10, s: "data", v: 0.25 }, { f: S.trust, s: "verify", v: 0.3 }, { f: S.end - 2, s: "chime", v: 0.35 },
];
export const Sound: React.FC = () => (
  <>
    {CUES().map((x, i) => { const len = LEN[x.s] ?? 20; return <Sequence key={i} from={Math.max(0, x.f)} durationInFrames={len} layout="none" name={`sfx ${x.s}`}><Audio src={staticFile(`sfx/data-security/${x.s}.wav`)} volume={x.v ?? 0.3} /></Sequence>; })}
  </>
);
