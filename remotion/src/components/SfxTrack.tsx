import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";

// Sound effects from public/sfx (made by scripts/make-sfx.sh), mixed under the voice.
export type SfxName =
  | "whoosh" | "swoosh" | "click" | "tick" | "pop" | "chime" | "scribble"
  | "upload" | "send" | "snap" | "scan" | "sparkle"; // last five: scripts/make-sfx-extra.sh
export type SfxCue = { at: number; sfx: SfxName; volume: number };

export const SfxTrack: React.FC<{ cues: SfxCue[] }> = ({ cues }) => (
  <>
    {cues
      .filter((c) => c.at >= 0)
      .map((c, i) => (
        <Sequence key={i} name={`SFX ${c.sfx}`} from={c.at} durationInFrames={45} layout="none">
          <Audio src={staticFile(`sfx/${c.sfx}.wav`)} volume={c.volume} />
        </Sequence>
      ))}
  </>
);
