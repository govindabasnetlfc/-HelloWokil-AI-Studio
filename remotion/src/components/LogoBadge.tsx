import { AbsoluteFill, Img, staticFile } from "remotion";

// Official HelloWokil logo, top-right on every reel, for the whole video.
export const LogoBadge: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <Img
      name="HelloWokil logo (top-right)"
      src={staticFile("brand/hello-wokil-logo.png")}
      style={{
        position: "absolute",
        top: 48,
        right: 48,
        width: 190,
        filter: "drop-shadow(0 6px 14px rgba(4, 10, 24, 0.55))",
      }}
    />
  </AbsoluteFill>
);
