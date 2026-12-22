import { at, endOf, scenes } from "./timing";

// Key frames of the two network scenes, all looked up by the spoken words.
const build = () => {
  const s = scenes();
  return {
    start: s.why,
    akhir: at("आखिर किन"),
    kina: at("किन हुन्छ यस्तो"),
    whyEnd: endOf("किन हुन्छ यस्तो"),
    batti: at("बत्ती गयो, टोलभरिको"),
    out: at("गयो, टोलभरिको"), // the blackout wave starts here
    wifi: at("Wi-Fi एकैचोटि"), // Wi-Fi signs snap off from here …
    band: at("बन्द। अनि सबै"), // … and "बन्द" lands here
    phones: at("अनि सबै Mobile"), // phone glows wake up
    all: at("सबै Mobile Data मा"),
    mobile: at("Mobile Data मा! Tower"),
    ma: at("मा! Tower को"),
    tower: at("Tower को Capacity"),
    capacity: at("Capacity उही"), // clamp locks
    uhi: at("उही, चलाउने"),
    chalaune: at("चलाउने मान्छे एक्कासि"),
    users: at("मान्छे एक्कासि धेरै"), // phone icons start multiplying
    ekkasi: at("एक्कासि धेरै"),
    dherai: at("धेरै। अनि सुरु"),
    swoop: at("अनि सुरु हुन्छ, Network"), // packets fold down into lanes
    suru: at("सुरु हुन्छ, Network"),
    network: at("Network मा पनि Traffic"),
    traffic: at("Traffic Jam! त्यसमाथि"),
    jam: at("Jam! त्यसमाथि"),
    battery: s.battery,
    tyasmathi: at("त्यसमाथि Tower"),
    bTower: at("Tower को Battery"),
    bBattery: at("Battery ले धानेन"),
    dhanena: at("धानेन भने त"),
    bhane: at("भने त, कुरै"),
    dead: at("कुरै सकियो"), // battery 0 %, tower lamp and waves off
    sakiyo: at("सकियो। तर नेपाल"),
    end: s.claim,
  };
};
let C: ReturnType<typeof build> | null = null;
export const netCues = () => (C ??= build());
export type NetCues = ReturnType<typeof build>;
