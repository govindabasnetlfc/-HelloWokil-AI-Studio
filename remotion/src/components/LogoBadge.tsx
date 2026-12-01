import { AbsoluteFill, Img, staticFile } from "remotion";

// Official HelloWokil logo, top-right on every reel, for the whole video.
export const LogoBadge: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <Img
      name="HelloWokil logo (top-right)"
      src={staticFile("brand/hello-wokil-logo.png")}
      style={{
        position: "absolute",
        top: 44,
        right: 44,
        width: 95, // owner asked for half of the earlier 190 px
        filter: "drop-shadow(0 4px 10px rgba(4, 10, 24, 0.55))",
      }}
    />
  </AbsoluteFill>
);
