import React from "react";
import { AbsoluteFill, Freeze, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, ease } from "../traffic-jam/theme";

// Real, licensed Kathmandu footage (see exports/women-safety-footage-log.md). Always muted.
export const shotSrc = (name: string) => staticFile(name.includes("/") ? `footage/${name}.mp4` : `footage/women-safety/${name}.mp4`);

export type ShotProps = {
  name: string;
  from?: number; // seconds into the clip
  dur: number; // frames on screen (for the camera move)
  zoom?: [number, number];
  pan?: [number, number];
  panY?: [number, number];
  freezeAt?: number; // local frame to hold on
  grade?: string;
  objectPosition?: string;
  rate?: number;
};

export const Shot: React.FC<ShotProps> = ({ name, from = 0, dur, zoom = [1.04, 1.12], pan = [0, 0], panY = [0, 0], freezeAt, grade = "contrast(1.08) saturate(.9) brightness(.9)", objectPosition = "center", rate = 1 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tf = freezeAt !== undefined ? Math.min(f, freezeAt) : f;
  const p = interpolate(tf, [0, Math.max(1, dur)], [0, 1], { ...clamp, easing: ease.inOut });
  const s = zoom[0] + (zoom[1] - zoom[0]) * p;
  const video = (
    <OffthreadVideo src={shotSrc(name)} muted trimBefore={Math.round(from * fps)} playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition }} />
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${pan[0] + (pan[1] - pan[0]) * p}px, ${panY[0] + (panY[1] - panY[0]) * p}px) scale(${s})`, filter: grade }}>
        {freezeAt !== undefined && f >= freezeAt ? <Freeze frame={freezeAt}>{video}</Freeze> : video}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
