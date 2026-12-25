import React from "react";
import { Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { bankCues, eyeCues, openCues, swingCues, threeCues } from "./PartA";
import { daysCues, dotCues, formCues, loanCues, queueCues, reasonCues } from "./PartB";
import { answerCues, buyCues, doorCues, pollCues, roadCues, stepCues } from "./PartC";
import { at, scenes } from "./timing";

// Every sound sits on a word or an action. "u:" = synthesized for this reel (scripts/startup/sound.py), "h:" = synthesized for the
// holiday reel, "s:" = shared studio set, "n:" and the rest = the logged Mixkit sets in sfx/safe-nepal and sfx/internet-4g.
const src = (n: string) => staticFile(n.startsWith("u:") ? `sfx/startup/${n.slice(2)}.wav` : n.startsWith("h:") ? `sfx/holidays/${n.slice(2)}.wav` : n.startsWith("s:") ? `sfx/${n.slice(2)}.wav` : n.startsWith("n:") ? `sfx/safe-nepal/${n.slice(2)}.wav` : `sfx/internet-4g/${n}.wav`);
const Sfx: React.FC<{ at: number; n: string; v?: number; len?: number; skip?: number }> = ({ at: a, n, v = 0.12, len = 30, skip = 0 }) => (
  <Sequence from={Math.max(0, Math.round(a))} durationInFrames={len} layout="none" name={`sfx ${n}`}>
    <Audio src={src(n)} trimBefore={skip || undefined} volume={(f) => v * Math.min(1, (len - f) / 4)} />
  </Sequence>
);
const Amb: React.FC<{ a: number; b: number; n: string; v: number; i?: number; o?: number }> = ({ a, b, n, v, i = 8, o = 8 }) => (
  <Sequence from={Math.max(0, Math.round(a))} durationInFrames={Math.max(1, Math.round(b - a))} layout="none" name={`amb ${n}`}>
    <Audio src={src(n)} loop volume={(f) => v * Math.max(0, Math.min(1, (f + 1) / i, (b - a - f) / o))} />
  </Sequence>
);
const Ticks: React.FC<{ a: number; n: number; gap: number; v?: number }> = ({ a, n, gap, v = 0.09 }) => <>{Array.from({ length: n }).map((_, i) => <Sfx key={i} at={a + i * gap} n="h:tick-soft" v={v} len={5} />)}</>;

export const Sound: React.FC = () => {
  const s = scenes(), o = openCues(), b = bankCues(), t = threeCues(), e = eyeCues(), w = swingCues(), l = loanCues(), d = dotCues(), q = queueCues();
  const fo = formCues(), da = daysCues(), r = reasonCues(), bu = buyCues(), st = stepCues(), ro = roadCues(), dr = doorCues(), an = answerCues(), p = pollCues();
  return (
    <>
      <Audio src={staticFile("reels/startup/audio/bed.wav")} volume={(f) => 0.42 + 0.5 * Math.max(0, Math.min(1, (f - s.outro + 8) / 8))} />
      {/* scene changes: soft, alternating */}
      {[s.land, s.swing, s.days, s.buy].map((a) => <Sfx key={a} at={a - 5} n="whoosh-quick-accent" v={0.09} len={11} />)}
      {[s.bank, s.eye, s.queue, s.steps, s.road, s.answer].map((a) => <Sfx key={a} at={a - 5} n="n:whoosh-air-soft" v={0.1} len={18} />)}
      {[s.three, s.loan, s.form, s.reason, s.poll].map((a) => <Sfx key={a} at={a - 5} n="whoosh-air-sweep" v={0.08} len={22} />)}

      {/* hook */}
      <Sfx at={0} n="u:bulb-on" v={0.22} len={18} />
      <Sfx at={o.idea} n="h:sparkle" v={0.12} len={12} />
      <Sfx at={o.no} n="h:stamp" v={0.42} len={8} /><Sfx at={o.no + 1} n="u:glass" v={0.24} len={13} />
      <Sfx at={o.jag - 5} n="newspaper-page-turn" v={0.14} len={30} />
      <Sfx at={o.yes} n="h:stamp" v={0.4} len={8} />
      {/* bank */}
      <Amb a={b.in} b={b.end} n="office-ambience-murmur-keys" v={0.06} />
      <Sfx at={b.idea} n="s:pop" v={0.12} len={8} /><Sfx at={b.go} n="s:pop" v={0.12} len={8} />
      <Sfx at={b.dh - 1} n="h:soft-impact" v={0.34} len={15} /><Sfx at={b.dh + 9} n="motor-wind-down-power-off" v={0.1} len={22} />
      <Sfx at={t.n - 1} n="h:soft-impact" v={0.28} len={15} />
      {[t.n, t.v, t.ch].map((a) => <Sfx key={a} at={a - 1} n="s:pop" v={0.13} len={8} />)}
      {/* the eye */}
      <Sfx at={e.see} n="confirmation-tone" v={0.08} len={24} /><Sfx at={e.no} n="s:hit" v={0.16} len={15} />
      {/* investor chat, then the swing */}
      <Sfx at={w.in + 6} n="sms-ping-4-long-pop" v={0.09} len={12} />
      {[0, 7, 12, 18, 22].map((k) => <Sfx key={k} at={w.her + k} n={k === 0 || k === 12 || k === 22 ? "sms-ping-1-bubble" : "s:pop"} v={0.1} len={10} />)}
      {[0, 13, 26].map((k) => <Sfx key={k} at={w.an + k} n="u:creak" v={0.13} len={21} />)}
      {[0, 1, 2, 3, 4].map((i) => <Sfx key={i} at={w.mon + i * 6.5} n="h:page-flip" v={0.15} len={8} />)}
      {/* the loan and the hundred people */}
      {[l.gh, l.na, l.rin].map((a) => <Sfx key={a} at={a} n="phone-tap-soft-tone" v={0.13} len={5} />)}
      <Sfx at={l.rin} n="u:coins" v={0.14} len={18} />
      <Sfx at={d.last - 2} n="newspaper-page-turn" v={0.12} len={30} /><Sfx at={d.ten} n="marker-line-squeak" v={0.16} len={11} />
      <Sfx at={d.nine - 5} n="whoosh-air-sweep" v={0.09} len={22} /><Ticks a={d.more - 6} n={9} gap={2.4} v={0.1} />
      <Sfx at={d.khali} n="h:soft-impact" v={0.32} len={15} /><Sfx at={d.ret - 4} n="h:sparkle" v={0.1} len={12} />
      <Ticks a={q.n - 9} n={7} gap={2} v={0.1} /><Sfx at={q.n + 5} n="h:soft-impact" v={0.28} len={15} />
      {/* what to do */}
      <Sfx at={at("गर्ने के") + 7} n="h:grow" v={0.13} len={15} />
      {[fo.l, fo.s, fo.o, fo.g].map((a) => <Sfx key={a} at={a} n="s:click" v={0.22} len={8} />)}
      <Sfx at={da.d} n="s:pop" v={0.13} len={8} /><Sfx at={da.n} n="s:pop" v={0.13} len={8} />
      <Amb a={da.d} b={da.t} n="counter-ticking" v={0.28} i={2} o={4} /><Sfx at={da.din + 4} n="h:stamp" v={0.36} len={8} />
      <Sfx at={r.k + 2} n="n:pen-signing-fast" v={0.12} len={24} /><Sfx at={r.su - 3} n="h:page-flip" v={0.24} len={10} />
      <Sfx at={r.su + 5} n="s:click" v={0.18} len={8} /><Sfx at={r.su + 10} n="s:click" v={0.18} len={8} />
      <Sfx at={bu.st} n="h:soft-impact" v={0.2} len={15} /><Sfx at={bu.pa} n="n:whoosh-air-soft" v={0.09} len={18} />
      <Sfx at={bu.kin} n="u:coins" v={0.17} len={18} /><Sfx at={bu.rin} n="motor-wind-down-power-off" v={0.08} len={22} />
      {[st.a, st.b, st.d].map((a, i) => <Sfx key={a} at={a + 5} n={["h:choice-a", "h:choice-b", "h:choice-c"][i]} v={0.17} len={11} />)}
      <Sfx at={st.aj} n="h:sparkle" v={0.18} len={12} />
      {/* the podium, the road, the door */}
      <Sfx at={ro.d - 7} n="whoosh-air-sweep" v={0.08} len={22} /><Amb a={ro.d - 4} b={ro.end} n="rooftop-wind-ambience" v={0.05} />
      {[8, 28, 46].map((k) => <Sfx key={k} at={ro.d + k} n="chair-wood-squeak" v={0.04} len={8} />)}
      <Sfx at={dr.h} n="marker-line-squeak" v={0.18} len={11} /><Sfx at={dr.m - 3} n="u:door" v={0.3} len={21} /><Sfx at={dr.d} n="h:sparkle" v={0.16} len={12} />
      {/* the answer and the question */}
      <Sfx at={an.dh - 2} n="s:pop" v={0.13} len={8} />
      <Sfx at={an.me} n="h:soft-impact" v={0.4} len={15} /><Sfx at={an.me} n="u:bulb-on" v={0.18} len={18} />
      <Sfx at={p.a} n="h:choice-a" v={0.17} len={11} /><Sfx at={p.b} n="h:choice-b" v={0.17} len={11} /><Sfx at={p.c} n="h:choice-c" v={0.17} len={11} />
      <Sfx at={p.cm - 2} n="n:phone-message-pop" v={0.14} len={16} />
      <Sfx at={s.outro - 3} n="n:whoosh-air-soft" v={0.12} len={18} /><Sfx at={s.outro + 2} n="h:sparkle" v={0.16} len={12} />
    </>
  );
};
