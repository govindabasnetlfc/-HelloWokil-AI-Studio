// Which licensed clip plays where (see exports/traffic-jam-footage-log.md for source and licence).
// `from` = seconds into the clip. Only four authentic Kathmandu clips could be sourced, so each is
// used for what it really shows: moving mixed traffic on a dug-up street, roadside construction and
// a rooftop city view. Parking and the bus beat are illustrated (CityProblems.tsx), not footage.
type Shot = { name: string; from?: number; rate?: number; objectPosition?: string };

export const FOOT: Record<string, Shot> = {
  // supplied by the owner (TikTok @ashmi_gaire, 0–5 s, cropped below the TikTok mark); needs the
  // creator's permission before publishing, and the on-screen credit stays (see Hook.tsx)
  hook: { name: "kathmandu-jam-overhead-ashmi-gaire", from: 0 },
  rushA: { name: "kathmandu-unpaved-street-motorbikes-jeeps", from: 4.3 },
  rushB: { name: "kathmandu-rooftops-skyline-establishing", from: 0 },
  rushC: { name: "kathmandu-unpaved-street-motorbikes-jeeps", from: 7.0 },
  evening: { name: "kathmandu-rooftops-skyline-establishing", from: 4.5 },
  construction: { name: "kathmandu-roadside-construction-workers", from: 0 },
  // kept for fallbacks only; not shown while CityProblems covers these beats
  parking: { name: "kathmandu-unpaved-street-motorbikes-jeeps", from: 2 },
  bus: { name: "kathmandu-unpaved-street-motorbikes-jeeps", from: 6 },
};
