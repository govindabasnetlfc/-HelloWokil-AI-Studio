// Footage slots for the Safe Nepal reel. Every file sits in public/footage/safe-nepal/ and is listed
// with its source and licence in exports/safe-nepal-footage-log.md. A slot set to null falls back to
// type and graphics only (never to unrelated footage).

export const FOOT = {
  // S01 protest hook: real Nepali protests (no victim photos, no placards with names)
  protest: ["protest-chant-blurred.mp4"] as string[], // the owner's clip; victim photos, names and the banner blurred
  // S01 "कानुनको डर": empty cell bars
  bars: "jail-cell-bars-empty.mp4" as string | null,
  // S02 a quiet memorial (candles), never a photo of the victim
  vigil: null as string | null,
  // S03 blackmail story (stock, labelled काल्पनिक / प्रतीकात्मक)
  phoneWoman: "woman-phone-dark-room-vertical.mp4",
  phoneHands: "hands-typing-phone-dark.mp4",
  corridor: "hotel-corridor-empty-forward.mp4",
  reception: "hotel-passport-handover-hands-reception.mp4",
  register: "hotel-guest-signs-registration-form.mp4",
  penHesitate: "hand-pen-hesitating-over-form.mp4",
  // S04 law
  gavel: "gavel-hand-strikes-close-up.mp4",
  lawBook: "law-book-on-desk.mp4" as string | null,
  // S07 family (South Asian, vertical)
  daughter: "family-mother-daughter-talking-vertical-south-asian.mp4" as string | null,
  son: "family-father-son-sofa-vertical-south-asian.mp4" as string | null,
  // S08 classroom
  classroom: "classroom-boys-attentive-bangladesh.mp4" as string | null,
  chalk: "chalkboard-algebra-hand-writing.mp4" as string | null,
  teacher: "classroom-teacher-lecturing-south-asian.mp4" as string | null,
  // S09 USA
  usSchool: "us-high-school-hallway-students.mp4" as string | null,
  // S11 proposals
  schoolNepal: "school-aerial-urban-nepal.mp4" as string | null,
  counselling: "counselling-session-man-clipboard.mp4" as string | null,
  // S12 power
  cash: "cash-counting-rupee-notes-hands.mp4" as string | null,
  car: "luxury-car-headlights-garage-vertical.mp4" as string | null,
  cuffedHands: "handcuffed-hands-behind-back.mp4" as string | null,
  handcuffs: "handcuffs-dangling-police-lights.mp4" as string | null,
  // S13 ending: Kathmandu development, night street, a woman walking safely
  ktmDay: "emergency-response/kathmandu-aerial-rooftops-hills-morning.mp4" as string | null,
  ktmDay2: "traffic-jam/kathmandu-rooftops-skyline-establishing.mp4" as string | null,
  ktmNight: "women-safety/kathmandu-night-street-lights-crowd-from-behind.mp4" as string | null,
  nightRoad: "emergency-response/night-empty-road-streetlights-trees.mp4" as string | null,
  womanWalk: "woman-walking-away-night-street-bokeh-vertical.mp4" as string | null,
};
