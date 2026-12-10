import { DispatchCues } from "./Dispatch";
import { at, endOf, scenes } from "./timing";

// Scene-local cue frames, all looked up from spoken words.
export const dispatchCues = (): { from: number; dur: number; c: DispatchCues } => {
  const s = scenes();
  const from = s.us;
  const L = (x: number) => x - from;
  return {
    from,
    dur: s.cases - from,
    c: {
      dial: L(at("911")),
      connect: L(at("911") + 16),
      operator: L(at("operator")),
      location: L(at("location")),
      danger: L(at("खतरा")),
      ifNeeded: L(endOf("आवश्यक परे")),
      dispatch: L(at("तुरुन्त police")),
      np: L(at("हाम्रो नेपालमा") - 6),
      dial100: L(at("१००")),
      ringing: L(at("फोन उठ्छ")),
      pickup: L(at("उठ्यो भने पनि")),
      other: L(at("अर्को चौकीमा")),
      condition: L(at("सुन्नुपर्‍यो भने")),
      where: L(at("emergency response")),
      end: s.cases - from,
    },
  };
};
