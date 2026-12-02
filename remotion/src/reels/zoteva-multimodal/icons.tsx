import type React from "react";

// Clean outline icons (24-unit grid), drawn for this reel.
export type IconName =
  | "text" | "image" | "audio" | "clip" | "send" | "spark" | "eye" | "link" | "bars" | "checkCircle"
  | "check" | "chip" | "userPlus" | "scan";

const P: Record<IconName, React.ReactNode> = {
  text: (<><path d="M5 7V5h14v2" /><path d="M12 5v14" /><path d="M9 19h6" /></>),
  image: (<><rect x="3" y="4.5" width="18" height="15" rx="2.5" /><circle cx="8.5" cy="9.5" r="1.6" /><path d="M21 15.5l-4.8-4.8L6 20" /></>),
  audio: (<><rect x="9" y="2.8" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0" /><path d="M12 17.5v3.2" /><path d="M8.5 20.7h7" /></>),
  clip: (<path d="M21 11.3l-8.6 8.6a5.6 5.6 0 0 1-7.9-7.9l8.6-8.6a3.75 3.75 0 0 1 5.3 5.3l-8.6 8.6a1.9 1.9 0 0 1-2.65-2.65l7.95-7.95" />),
  send: (<><path d="M21.5 2.5L10.5 13.5" /><path d="M21.5 2.5l-7 19-4-8-8-4z" /></>),
  spark: (<><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /><path d="M19 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" /></>),
  eye: (<><path d="M2 12s3.6-6.8 10-6.8S22 12 22 12s-3.6 6.8-10 6.8S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>),
  link: (<><path d="M10 13.5a4.8 4.8 0 0 0 7.2.5l2.9-2.9a4.8 4.8 0 0 0-6.8-6.8l-1.6 1.6" /><path d="M14 10.5a4.8 4.8 0 0 0-7.2-.5l-2.9 2.9a4.8 4.8 0 0 0 6.8 6.8l1.6-1.6" /></>),
  bars: (<><path d="M3 20.5h18" /><path d="M6.5 20.5v-6" /><path d="M12 20.5v-10" /><path d="M17.5 20.5V4" /></>),
  checkCircle: (<><circle cx="12" cy="12" r="9.2" /><path d="M7.8 12.4l2.9 2.9 5.5-5.7" /></>),
  check: (<path d="M5 12.5l4.5 4.5L19 7.5" />),
  chip: (<><rect x="6.5" y="6.5" width="11" height="11" rx="2" /><path d="M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21" /><path d="M10 14V10h4" /></>),
  userPlus: (<><path d="M15.5 20.5v-1.8a4 4 0 0 0-4-4h-6a4 4 0 0 0-4 4v1.8" /><circle cx="8.5" cy="7.5" r="3.8" /><path d="M19.5 8v6M22.5 11h-6" /></>),
  scan: (<><path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3" /><path d="M7 12h10" /></>),
};

export const Icon: React.FC<{ name: IconName; size: number; color: string; stroke?: number; style?: React.CSSProperties }> = ({
  name, size, color, stroke = 1.8, style,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke}
    strokeLinecap="round" strokeLinejoin="round" style={style}>
    {P[name]}
  </svg>
);
