import type React from "react";
import { Interactive } from "remotion";

type BrowserMockupProps = {
  readonly children?: React.ReactNode;
  // Text shown in the address bar.
  readonly url: string;
  // Width of the page area in px. Its height follows the aspect ratio, so a
  // recording with the same ratio fits exactly, without cropping.
  readonly contentWidth: number;
  readonly aspectRatio?: number;
  readonly style?: React.CSSProperties;
};

const BrowserMockupInner: React.FC<BrowserMockupProps> = ({
  children,
  url,
  contentWidth,
  aspectRatio = 16 / 9,
  style,
}) => {
  return (
    <div
      style={{
        // Positioned so it stacks above absolutely positioned backgrounds.
        position: "relative",
        display: "flex",
        flexDirection: "column",
        boxSizing: "content-box",
        width: contentWidth,
        padding: "0 10px 10px",
        backgroundColor: "#0a241d",
        borderColor: "#1d4d3f",
        borderWidth: 2,
        borderStyle: "solid",
        borderRadius: 28,
        boxShadow: "0 24px 80px rgba(0, 0, 0, 0.55)",
        overflow: "hidden",
        ...style,
      }}
    >
      {/* Toolbar: window dots and address bar */}
      <div
        style={{
          height: 60,
          display: "flex",
          alignItems: "center",
          gap: 18,
          padding: "0 8px",
        }}
      >
        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: "#2f7d66" }} />
          <div style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: "#245f4e" }} />
          <div style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: "#1b4a3d" }} />
        </div>
        <div
          style={{
            flex: 1,
            height: 36,
            borderRadius: 18,
            display: "flex",
            alignItems: "center",
            padding: "0 18px",
            backgroundColor: "#061a15",
            border: "1px solid #174034",
            color: "#8dbcad",
            fontFamily: "Arial, Helvetica, sans-serif",
            fontSize: 20,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {url}
        </div>
      </div>
      {/* Page area */}
      <div
        style={{
          position: "relative",
          width: contentWidth,
          height: contentWidth / aspectRatio,
          // Square corners, so no part of the content is cut off.
          overflow: "hidden",
          backgroundColor: "#000000",
        }}
      >
        {children}
      </div>
    </div>
  );
};

// Reusable browser window frame. Put a recording or any page content inside it.
export const BrowserMockup = Interactive.create({
  Component: BrowserMockupInner,
  layout: "none",
  schema: {
    ...Interactive.backgroundSchema,
    ...Interactive.borderSchema,
    ...Interactive.borderRadiusSchema,
    url: { type: "string", default: "localhost", description: "Address bar text" },
    contentWidth: {
      type: "number",
      default: 992,
      min: 200,
      step: 1,
      keyframable: false,
      hiddenFromList: false,
      description: "Page width",
    },
  },
});
