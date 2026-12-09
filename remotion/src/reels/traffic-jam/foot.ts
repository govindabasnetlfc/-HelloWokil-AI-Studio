// Which licensed clip plays where (see exports/traffic-jam-footage-log.md for source and licence).
// `from` = seconds into the clip.
type Shot = { name: string; from?: number; rate?: number; objectPosition?: string };

export const FOOT: Record<string, Shot> = {
  hook: { name: "kathmandu-unpaved-street-motorbikes-jeeps", from: 0 },
  rushA: { name: "kathmandu-unpaved-street-motorbikes-jeeps", from: 4 },
  rushB: { name: "kathmandu-aerial-wide-road-light-traffic", from: 0 },
  rushC: { name: "kathmandu-unpaved-street-motorbikes-jeeps", from: 8 },
  evening: { name: "kathmandu-rooftops-skyline-establishing", from: 0 },
  construction: { name: "kathmandu-roadside-construction-workers", from: 0 },
  parking: { name: "kathmandu-unpaved-street-motorbikes-jeeps", from: 2 },
  bus: { name: "kathmandu-unpaved-street-motorbikes-jeeps", from: 6 },
};
