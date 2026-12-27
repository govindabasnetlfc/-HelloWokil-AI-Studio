import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { Grain } from "../traffic-jam/Chrome";
import { useTrafficFonts } from "../traffic-jam/theme";
import { BrandLogo, L } from "./kit";
import { Shot, type How } from "./shot";
import type { TypeStyle } from "./type";
import { Open, openCues } from "./Open";
import { Again, Bank, againCues, bankCues } from "./Bank";
import { Meeting } from "./Investor";
import { Loop, loopCues } from "./Loop";
import { Agri, Farm } from "./Agri";
import { Loan } from "./Loan";
import { Law } from "./Law";
import { Site, Tubic, Versus } from "./Tubic";
import { Solve } from "./Solve";
import { Airport, Leave } from "./Airport";
import { Ask, Outro, Speech } from "./End";
import { Captions } from "./Captions";
import { Sound } from "./Sound";
import type { World } from "./Props";
import { at, scenes } from "./timing";

export const NARRATION = "narration/startup/take-final/audio.wav";

// The cut list: how each scene arrives (its own move), how its big words arrive, where the camera pushes.
// at = where the move opens from; from = the point in the old picture it closes on.
type Cut = { a: number; how: How; at?: [number, number]; from?: [number, number]; type?: TypeStyle; punch?: number[]; sway?: number; world?: World; el: React.ReactNode };
const plan = (): Cut[] => {
  const s = scenes(), op = openCues(), bk = bankCues(), ag = againCues(), lp = loopCues();
  return [
    { a: 0, how: "cut", type: "slam", punch: [op.slam], el: <Open /> },
    { a: s.bank, how: "dive", at: [770, 900], type: "swing", punch: [bk.ask, ...bk.p], el: <Bank /> },
    { a: s.investor, how: "cube", type: "slam", punch: [at("पहिला अलिकति"), at("पैसा चाहिएकै")], el: <Meeting /> },
    { a: s.loop, how: "iris", from: [300, 1010], type: "flip", punch: lp.hit, sway: 5, world: "tunnel", el: <Loop /> },
    { a: s.agri, how: "portal", at: [540, 880], type: "echo", el: <Agri /> },
    { a: s.farm, how: "tear", type: "rise", punch: [at("पाउँदैनन्"), at("सकिँदैन र")], el: <Farm /> },
    { a: s.loan, how: "slats", type: "blur", punch: [at("नचाहिने"), at("९२२"), at("१३")], sway: 3, world: "vault", el: <Loan /> },
    { a: s.law, how: "flip", type: "wipe", punch: [at("तीनै"), at("Incubation")], sway: 4, world: "court", el: <Law /> },
    { a: s.tubic, how: "roll", type: "swing", punch: [at("Training हुन्छ"), at("Workshop"), at("Certificate")], sway: 4, world: "blueprint", el: <Tubic /> },
    { a: s.site, how: "dots", type: "rise", punch: [at("नाम छैन"), at("Story छैन")], sway: 3, world: "void", el: <Site /> },
    { a: s.versus, how: "diag", type: "slam", punch: [at("Business चाहिँ"), at("खै")], sway: 3, world: "split", el: <Versus /> },
    { a: s.solve, how: "crack", type: "flip", punch: [at("Product तयार"), at("पहिलो Customer")], el: <Solve /> },
    { a: s.leave, how: "crt", el: <Leave /> },
    { a: s.airport, how: "door", at: [720, 200], type: "blur", el: <Airport /> },
    { a: s.speech, how: "fade", type: "echo", el: <Speech /> },
    { a: s.again, how: "cube", type: "swing", punch: [ag.ask], el: <Again /> },
    { a: s.ask, how: "burst", at: [540, 640], type: "swing", el: <Ask /> },
    { a: s.outro, how: "flip", el: <Outro /> },
  ];
};

// Every scene reads the absolute frame (Shot only mounts it), so cues are plain word frames.
export const StartupReel: React.FC = () => {
  useTrafficFonts();
  const s = scenes();
  return (
    <AbsoluteFill style={{ backgroundColor: L.night }}>
      <AbsoluteFill style={{ isolation: "isolate" }}>
        {plan().map((p, i, all) => {
          const n = all[i + 1];
          return <Shot key={i} a={p.a} b={n ? n.a : s.fin} how={p.how} at={p.at} exit={n?.how} exitAt={n?.from ?? n?.at} type={p.type} punch={p.punch} sway={p.sway} world={p.world}>{p.el}</Shot>;
        })}
      </AbsoluteFill>
      <Captions hideFrom={s.outro} />
      <BrandLogo hideFrom={s.outro} />
      <Grain opacity={0.035} />
      <Audio src={staticFile(NARRATION)} />
      <Sound />
    </AbsoluteFill>
  );
};
