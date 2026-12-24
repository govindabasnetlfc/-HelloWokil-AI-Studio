import { staticFile } from "remotion";
import tLogin from "../../../public/tutorial-capture/t_login/capture.json";
import tHome from "../../../public/tutorial-capture/t_home/capture.json";
import tNajir from "../../../public/tutorial-capture/t_najir/capture.json";
import najir from "../../../public/tutorial-capture/najir/capture.json";
import niti from "../../../public/tutorial-capture/niti/capture.json";
import doc from "../../../public/tutorial-capture/doc/capture.json";
import tLaws from "../../../public/tutorial-capture/t_laws/capture.json";
import tDraft from "../../../public/tutorial-capture/t_draft/capture.json";
import tDraft2 from "../../../public/tutorial-capture/t_draft2/capture.json";
import tCases from "../../../public/tutorial-capture/t_cases/capture.json";
import tNotes from "../../../public/tutorial-capture/t_notes/capture.json";
import tNotes2 from "../../../public/tutorial-capture/t_notes2/capture.json";
import tCompany from "../../../public/tutorial-capture/t_company/capture.json";
import tools from "../../../public/tutorial-capture/tools/capture.json";
import tTools2 from "../../../public/tutorial-capture/t_tools2/capture.json";
import tTools from "../../../public/tutorial-capture/t_tools/capture.json";
import tDeep from "../../../public/tutorial-capture/t_deep/capture.json";
import tDeep2 from "../../../public/tutorial-capture/t_deep2/capture.json";

// Real HelloWokil app captures (demo account, 23 Dec 2026), 1600×900 CSS px at 2x.
// Every box below is in those CSS px, as the capture script recorded them.
export type Box = { x: number; y: number; w: number; h: number };
export type Shot = { src: string; url: string; click?: Box; box?: Box; w: number; h: number };

type Step = { file?: string; url?: string; click?: Box | null; box?: Box | null };
const FLOWS: Record<string, { steps: Step[] }> = {
  t_login: tLogin as never, t_home: tHome as never, t_najir: tNajir as never, najir: najir as never, niti: niti as never, doc: doc as never,
  t_laws: tLaws as never, t_draft: tDraft as never, t_draft2: tDraft2 as never, t_cases: tCases as never, t_notes: tNotes as never,
  t_notes2: tNotes2 as never, t_company: tCompany as never, tools: tools as never, t_tools2: tTools2 as never, t_tools: tTools as never,
  t_deep: tDeep as never, t_deep2: tDeep2 as never, // inner features, 24 Dec 2026
};

// The address bar text: readable Nepali instead of %E0…, no long ids or query strings.
const tidyUrl = (u: string) => {
  let t = u.replace("https://", "");
  try { t = decodeURIComponent(t); } catch { /* keep as is */ }
  t = t.replace(/\/[0-9a-f]{8}-[0-9a-f-]{27,}/g, "/…").replace(/[?#].*$/, "");
  return t.length > 64 ? t.slice(0, 63) + "…" : t;
};

// S("t_najir", "results") -> the step whose file is "NNN-results.png".
export const S = (flow: string, name: string): Shot => {
  const steps = FLOWS[flow]?.steps ?? [];
  const st = steps.find((s) => s.file && s.file.replace(/^\d+-/, "").replace(/\.png$/, "") === name);
  if (!st || !st.file) throw new Error(`No capture ${flow}/${name}`);
  return {
    src: staticFile(`tutorial-capture/${flow}/${st.file}`),
    url: tidyUrl(st.url ?? "https://app.hellowokil.com/"),
    click: st.click ?? undefined,
    box: st.box ?? undefined,
    w: 1600,
    h: 900,
  };
};

// All shots of a typing run, e.g. T("t_najir", "type") -> type-1 … type-n.
export const T = (flow: string, prefix: string): Shot[] => {
  const steps = FLOWS[flow]?.steps ?? [];
  return steps
    .filter((s) => s.file && new RegExp(`^\\d+-${prefix}-\\d+\\.png$`).test(s.file))
    .map((s) => S(flow, s.file!.replace(/^\d+-/, "").replace(/\.png$/, "")));
};

// The finished plaint from the 9 Dec capture (1440×900 CSS px at 2x).
export const FINAL_DRAFT: Shot = { src: staticFile("launch-capture/draft-v2/final.png"), url: "app.hellowokil.com/drafts/eb4f6953…", w: 1440, h: 900 };

// The document notice ("पढेँ, अगाडि बढ्नुहोस्") from the 9 Dec capture (1440×900 CSS px); this run
// did not show it. Shown at 1600 px wide, so its box is scaled by 1600/1440.
const k = 1600 / 1440;
export const CONSENT: Shot = {
  src: staticFile("launch-capture/doc/004-consent-before.png"),
  url: "app.hellowokil.com/assistant",
  click: { x: 558 * k, y: 553 * k, w: 157 * k, h: 40 * k },
  w: 1440,
  h: 900,
};
