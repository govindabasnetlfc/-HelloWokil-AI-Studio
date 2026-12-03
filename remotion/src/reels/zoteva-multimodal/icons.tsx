import type React from "react";

// Clean outline icons (24-unit grid), drawn for this reel.
export type IconName =
  | "text" | "image" | "audio" | "clip" | "send" | "spark" | "eye" | "link" | "bars" | "checkCircle"
  | "check" | "chip" | "userPlus" | "scan"
  // Zoteva Post #6 (AI Automation Engineer)
  | "user" | "briefcase" | "pin" | "form" | "sheet" | "mail" | "chat" | "gear" | "bolt" | "repeat" | "plus"
  | "braces" | "clock" | "record" | "folder" | "play" | "comment" | "flag";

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
  user: (<><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5v-.8a5.5 5.5 0 0 1 5.5-5.5h4a5.5 5.5 0 0 1 5.5 5.5v.8" /></>),
  briefcase: (<><rect x="3" y="7" width="18" height="13" rx="2.5" /><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" /><path d="M3 12.5h18" /></>),
  pin: (<><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.4" /></>),
  form: (<><rect x="4.5" y="3" width="15" height="18" rx="2.5" /><path d="M8 8h8M8 12h8M8 16h4.5" /></>),
  sheet: (<><rect x="3.5" y="3.5" width="17" height="17" rx="2.5" /><path d="M3.5 9h17M3.5 14.5h17M9.5 9v11.5" /></>),
  mail: (<><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.5 6.5l8.5 6.5 8.5-6.5" /></>),
  chat: (<><path d="M20.5 11.5a8 8 0 0 1-11.6 7.1L3.5 20l1.4-4.6A8 8 0 1 1 20.5 11.5z" /><path d="M8.5 11.5h.01M12.5 11.5h.01M16.5 11.5h.01" /></>),
  gear: (<><circle cx="12" cy="12" r="3.2" /><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8" /><circle cx="12" cy="12" r="6.6" /></>),
  bolt: (<path d="M13 2.5L4.5 13.5h6.5l-1 8 8.5-11h-6.5z" />),
  repeat: (<><path d="M17 2.5l3 3-3 3" /><path d="M4 11.5v-1a5 5 0 0 1 5-5h11" /><path d="M7 21.5l-3-3 3-3" /><path d="M20 12.5v1a5 5 0 0 1-5 5H4" /></>),
  plus: (<path d="M12 5v14M5 12h14" />),
  braces: (<><path d="M8 3.5H7a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2.5 2 2 0 0 1 2 2.5v4a2 2 0 0 0 2 2h1" /><path d="M16 3.5h1a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2.5 2 2 0 0 0-2 2.5v4a2 2 0 0 1-2 2h-1" /></>),
  clock: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.2 2" /></>),
  record: (<><rect x="2.5" y="6" width="13.5" height="12" rx="2.5" /><path d="M16 10.5l5.5-3v9l-5.5-3" /></>),
  folder: (<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.8l2 2.2h7.2A2.5 2.5 0 0 1 21 9.7v7.8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" />),
  play: (<path d="M8 5.5v13l10.5-6.5z" />),
  comment: (<><path d="M21 12a8.5 8.5 0 0 1-12.3 7.6L3 21l1.5-5.3A8.5 8.5 0 1 1 21 12z" /></>),
  flag: (<><path d="M5 21.5V3.5" /><path d="M5 4h12l-2.5 4L17 12H5" /></>),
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
