import { Audio } from "@remotion/media";
import type React from "react";
import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useBrandFonts } from "../../brand";
import { SfxTrack, type SfxCue, type SfxName } from "../../components/SfxTrack";
import { graphemes } from "../../components/TypeOn";
import { Icon, type IconName } from "./icons";
import {
  CHEAPEST,
  MENU_FONT,
  NAME_W,
  NAME_X,
  PHOTO,
  PRICE_RIGHT,
  PRICE_W,
  ROW_Y,
} from "./menu";
import { MenuPhoto } from "./MenuPhoto";
import { FPS, type ReelLang, type Seg } from "./timeline";
import {
  cardShadow,
  easeInOut,
  mix,
  pop,
  prog,
  track,
  useZotevaFonts,
  Z,
  zFont,
} from "./zoteva-brand";
import { LOGO_ASPECT, ZotevaLogo } from "./ZotevaLogo";

// Zoteva AI Post #5 "Multimodal AI": 1080 x 1920, 30 fps, timed to the supplied voiceover.
// makeMultimodalReel(lang) builds one language version (timeline.ts = Nepali, timeline-en.ts = English).
// Time `t` is in seconds; every beat starts on a spoken word.

const W = 1080;
const lin = (x: number) => x;
const bump = (t: number, at: number, dur: number) =>
  t < at || t > at + dur ? 0 : Math.sin((Math.PI * (t - at)) / dur);
const abs = (x: number, y: number): React.CSSProperties => ({
  position: "absolute",
  left: x,
  top: y,
});

export const makeMultimodalReel = (L: ReelLang) => {
  const {
    T,
    words: WORDS,
    captionPages: CAPTION_PAGES,
    captionSpelling: CAPTION_SPELLING,
    copy: C,
  } = L;
  const MENU = C.menu;
  const SEND_AT = T.qEnds[T.qEnds.length - 1];

  // ---------- shared layout ----------
  const PANEL = { x: 110, y: 520, w: 860, h: 920 };
  const COMPOSER_Y = 1365; // centre line of the chat composer
  const THUMB = { x: 262, y: COMPOSER_Y, s: 0.14 };
  const G = L.layout.grid; // scene 4 chip rows
  const R = [600, 730, 860]; // scene 5 menu rows
  const PERM = [1, 2, 0]; // where each price lands after OCR (text comes out unordered)
  const LANE_X = [300, 540, 780];
  const LANE_BOTTOM = 1400;
  const LOGO_W = 420;
  const LOGO_CY = 800;

  // ---------- the menu photo's path through the reel ----------
  type MenuState = {
    cx: number;
    cy: number;
    s: number;
    rot: number;
    op: number;
  };
  const MENU_KEYS: [number, MenuState][] = [
    [T.photo - 0.2, { cx: 540, cy: -420, s: 1.0, rot: -12, op: 1 }],
    [T.photo + 0.3, { cx: 540, cy: 900, s: 1.0, rot: -3, op: 1 }],
    [T.attach + 0.2, { cx: 540, cy: 900, s: 1.0, rot: -3, op: 1 }],
    [T.attach + 0.6, { cx: THUMB.x, cy: THUMB.y, s: THUMB.s, rot: 0, op: 1 }],
    [T.inside, { cx: THUMB.x, cy: THUMB.y, s: THUMB.s, rot: 0, op: 1 }],
    [T.inside + 0.5, { cx: 540, cy: 975, s: 1.28, rot: 0, op: 1 }],
    [T.s1End, { cx: 540, cy: 960, s: 1.36, rot: 0, op: 1 }],
    [T.s1End + 0.5, { cx: 540, cy: 1060, s: 0.45, rot: 0, op: 0 }],
    [T.menu - 0.05, { cx: THUMB.x, cy: THUMB.y, s: THUMB.s, rot: 0, op: 0 }],
    [T.menu + 0.25, { cx: THUMB.x, cy: THUMB.y, s: THUMB.s, rot: 0, op: 1 }],
    [SEND_AT + 0.06, { cx: THUMB.x, cy: THUMB.y, s: THUMB.s, rot: 0, op: 1 }],
    [SEND_AT + 0.46, { cx: 770, cy: 860, s: 0.5, rot: 0, op: 1 }],
    [T.pahile + 0.3, { cx: 770, cy: 860, s: 0.5, rot: 0, op: 1 }],
    [T.pahile + 0.9, { cx: 540, cy: L.layout.readCy, s: 1.05, rot: 0, op: 1 }],
    [T.tyaspachi, { cx: 540, cy: L.layout.readCy, s: 1.05, rot: 0, op: 1 }],
    [
      T.tyaspachi + 0.6,
      { cx: 540, cy: L.layout.readCy - 60, s: 0.7, rot: 0, op: 0 },
    ],
  ];
  const menuState = (t: number) => {
    const st = track(t, MENU_KEYS);
    const zoom =
      t < T.s1End + 0.6
        ? mix(1, 1.22, prog(t, T.inside + 0.6, T.s1End, easeInOut))
        : 1;
    return { ...st, zoom };
  };
  const FOCUS: [number, number] = [300, 330];
  const menuToScreen = (
    lx: number,
    ly: number,
    m: ReturnType<typeof menuState>,
  ) => {
    const px = FOCUS[0] + (lx - FOCUS[0]) * m.zoom;
    const py = FOCUS[1] + (ly - FOCUS[1]) * m.zoom;
    return {
      x: m.cx + (px - PHOTO.w / 2) * m.s,
      y: m.cy + (py - PHOTO.h / 2) * m.s,
    };
  };

  // scan line over the menu (scene 4)
  const SCAN = { a: T.photoma, b: T.photoma + 1.35, y0: 150, y1: 480 };
  const scanY = (t: number) =>
    mix(SCAN.y0, SCAN.y1, prog(t, SCAN.a, SCAN.b, easeInOut));
  const rowScannedAt = (i: number) => {
    // time when the (eased) scan line passes the bottom of row i
    const target = (ROW_Y[i] + 30 - SCAN.y0) / (SCAN.y1 - SCAN.y0);
    let lo = 0;
    let hi = 1;
    for (let k = 0; k < 30; k++) {
      const m = (lo + hi) / 2;
      if (easeInOut(m) < target) lo = m;
      else hi = m;
    }
    return SCAN.a + lo * (SCAN.b - SCAN.a);
  };

  // ---------- small building blocks ----------
  const Mask: React.FC<{
    p: number;
    children: React.ReactNode;
    dy?: number;
    style?: React.CSSProperties;
  }> = ({ p, children, dy = 105, style }) => (
    <div
      style={{
        overflow: "hidden",
        padding: "0.3em 0.12em 0.25em",
        margin: "-0.3em -0.12em -0.25em",
        ...style,
      }}
    >
      <div
        style={{
          transform: `translateY(${(1 - p) * dy}%)`,
          opacity: Math.min(1, p * 1.6),
        }}
      >
        {children}
      </div>
    </div>
  );

  const Centered: React.FC<{
    y: number;
    children: React.ReactNode;
    style?: React.CSSProperties;
  }> = ({ y, children, style }) => (
    <div
      style={{
        position: "absolute",
        left: 0,
        width: W,
        top: y,
        display: "flex",
        justifyContent: "center",
        ...style,
      }}
    >
      {children}
    </div>
  );

  const Marker: React.FC<{ p: number }> = ({ p }) => (
    <div
      style={{
        position: "absolute",
        left: "-2%",
        bottom: "0.02em",
        height: "0.2em",
        width: `${104 * p}%`,
        borderRadius: 8,
        background: "rgba(79,62,179,.22)",
      }}
    />
  );

  // ---------- headings ----------
  const SegLine: React.FC<{
    t: number;
    segs: Seg[];
    gap: number;
    hlStyle?: React.CSSProperties;
    marker?: boolean;
  }> = ({ t, segs, gap, hlStyle, marker }) => (
    <div style={{ display: "flex", gap, alignItems: "baseline" }}>
      {segs.map((sg, k) => (
        <Mask key={k} p={prog(t, sg.at ?? 0, (sg.at ?? 0) + 0.35)}>
          <span
            style={{
              position: "relative",
              display: "inline-block",
              color: sg.hl ? Z.violet : Z.ink,
              ...(sg.hl ? hlStyle : null),
            }}
          >
            {sg.hl && marker ? (
              <Marker p={prog(t, (sg.at ?? 0) + 0.1, (sg.at ?? 0) + 0.5)} />
            ) : null}
            {sg.text}
          </span>
        </Mask>
      ))}
    </div>
  );
  const Inline: React.FC<{
    segs: Seg[];
    hlStyle?: React.CSSProperties;
    children?: React.ReactNode;
  }> = ({ segs, hlStyle, children }) => (
    <>
      {segs.map((sg, k) => (
        <span
          key={k}
          style={
            sg.hl
              ? {
                  position: "relative",
                  display: "inline-block",
                  color: Z.violet,
                  whiteSpace: "pre",
                  ...hlStyle,
                }
              : { whiteSpace: "pre" }
          }
        >
          {sg.hl ? children : null}
          {sg.text}
        </span>
      ))}
    </>
  );

  const Headings: React.FC<{ t: number }> = ({ t }) => {
    const out = (a: number, b: number) => 1 - prog(t, a, b, easeInOut);
    const finaleOut = 1 - prog(t, T.exit, T.exit + 0.4, easeInOut);
    const H: React.CSSProperties = {
      fontFamily: zFont,
      color: Z.ink,
      textAlign: "center",
      whiteSpace: "nowrap",
    };
    return (
      <>
        {/* 0: hook, word by word */}
        {t < T.inside + 0.3 ? (
          <div style={{ opacity: out(T.inside - 0.25, T.inside + 0.1) }}>
            <Centered y={262}>
              <div style={{ ...H, fontSize: 70, fontWeight: 700 }}>
                <SegLine t={t} segs={C.hook} gap={20} marker />
              </div>
            </Centered>
          </div>
        ) : null}

        {/* 1: question */}
        {t > T.inside - 0.1 && t < T.s1End + 0.6 ? (
          <div style={{ opacity: out(T.s1End + 0.1, T.s1End + 0.45) }}>
            <Centered y={232}>
              <Mask p={prog(t, T.inside, T.inside + 0.5)}>
                <div
                  style={{
                    ...H,
                    fontSize: 50,
                    fontWeight: 600,
                    color: Z.muted,
                  }}
                >
                  {C.h1a}
                </div>
              </Mask>
            </Centered>
            <Centered y={316}>
              <Mask p={prog(t, T.jawaf, T.jawaf + 0.5)}>
                <div
                  style={{
                    ...H,
                    fontSize: C.h1bSize,
                    fontWeight: 700,
                    display: "flex",
                  }}
                >
                  <Inline segs={C.h1b}>
                    <Marker p={prog(t, T.kasari, T.kasari + 0.4)} />
                  </Inline>
                </div>
              </Mask>
            </Centered>
          </div>
        ) : null}

        {/* 2: Multimodal AI (starts centred, glides up when the inputs arrive) */}
        {t > T.yaslai - 0.1 && t < T.jastai + 0.4 ? (
          <div style={{ opacity: out(T.jastai - 0.05, T.jastai + 0.3) }}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                transform: `translateY(${mix(440, 0, prog(t, T.text - 0.4, T.text + 0.15, easeInOut))}px)`,
              }}
            >
              <Centered y={196}>
                <Mask p={prog(t, T.yaslai, T.yaslai + 0.45)}>
                  <div
                    style={{
                      ...H,
                      fontSize: 44,
                      fontWeight: 500,
                      color: Z.muted,
                    }}
                  >
                    {C.h2small}
                  </div>
                </Mask>
              </Centered>
              <Centered y={262}>
                <div
                  style={{
                    transform: `scale(${1 + 0.05 * bump(t, T.nodeLabel, 0.6)})`,
                  }}
                >
                  <Mask
                    p={prog(t, T.multimodal1, T.multimodal1 + 0.6)}
                    dy={110}
                  >
                    <div
                      style={{
                        ...H,
                        fontSize: 116,
                        fontWeight: 800,
                        color: Z.violet,
                        letterSpacing: -1,
                        lineHeight: 1.15,
                      }}
                    >
                      Multimodal AI
                    </div>
                  </Mask>
                </div>
              </Centered>
              <Centered y={442}>
                <div style={{ ...H, fontSize: 42, fontWeight: 500 }}>
                  <SegLine
                    t={t}
                    segs={C.h2sub}
                    gap={13}
                    hlStyle={{ fontWeight: 700 }}
                  />
                </div>
              </Centered>
            </div>
          </div>
        ) : null}

        {/* 3: example */}
        {t > T.jastai && t < T.pahile + 0.4 ? (
          <div style={{ opacity: out(T.q[0] - 0.5, T.q[0] - 0.2) }}>
            <Centered y={196}>
              <Mask p={prog(t, T.jastai, T.jastai + 0.45)}>
                <div
                  style={{
                    ...H,
                    fontSize: 44,
                    fontWeight: 500,
                    color: Z.muted,
                  }}
                >
                  {C.h3small}
                </div>
              </Mask>
            </Centered>
            <Centered y={262}>
              <Mask p={prog(t, T.jastai + 0.15, T.jastai + 0.7)}>
                <div style={{ ...H, fontSize: 96, fontWeight: 700 }}>
                  Text <span style={{ color: Z.violet }}>+</span> Image
                </div>
              </Mask>
            </Centered>
          </div>
        ) : null}
        {t > T.q[0] - 0.3 && t < T.pahile + 0.5 ? (
          <div
            style={{
              opacity:
                prog(t, T.q[0] - 0.15, T.q[0] + 0.2) *
                out(T.pahile, T.pahile + 0.4),
            }}
          >
            <Centered y={250}>
              <div
                style={{ ...H, fontSize: 64, fontWeight: 700, display: "flex" }}
              >
                <Inline segs={C.qLabel} />
              </div>
            </Centered>
          </div>
        ) : null}

        {/* 4: Text Recognition + OCR */}
        {t > T.textRec - 0.1 && t < T.tyaspachi + 0.5 ? (
          <div style={{ opacity: out(T.tyaspachi, T.tyaspachi + 0.4) }}>
            <Centered y={262}>
              <Mask p={prog(t, T.textRec, T.textRec + 0.55)}>
                <div
                  style={{
                    ...H,
                    fontSize: 84,
                    fontWeight: 800,
                    color: Z.violet,
                    letterSpacing: -0.5,
                  }}
                >
                  Text Recognition
                </div>
              </Mask>
            </Centered>
            <Centered
              y={L.layout.ocrY}
              style={{ alignItems: "center", gap: 14 }}
            >
              <div
                style={{
                  transform: `scale(${Math.max(0, pop(t, T.ocr, 0.45, 0.25))})`,
                  padding: "4px 22px",
                  borderRadius: 18,
                  background: Z.navy,
                  color: "#fff",
                  fontFamily: zFont,
                  fontWeight: 700,
                  fontSize: 36,
                  letterSpacing: 1,
                }}
              >
                OCR
              </div>
              <Mask p={prog(t, C.ocr1At, C.ocr1At + 0.45)}>
                <div
                  style={{
                    ...H,
                    fontSize: 36,
                    fontWeight: 500,
                    display: "flex",
                  }}
                >
                  <Inline segs={C.ocr1} hlStyle={{ fontWeight: 700 }} />
                </div>
              </Mask>
            </Centered>
            {C.ocr2 && C.ocr2At !== undefined ? (
              <Centered y={L.layout.ocrY + 54}>
                <Mask p={prog(t, C.ocr2At, C.ocr2At + 0.45)}>
                  <div
                    style={{
                      ...H,
                      fontSize: 32,
                      fontWeight: 500,
                      color: Z.muted,
                      display: "flex",
                    }}
                  >
                    <Inline segs={C.ocr2} hlStyle={{ fontWeight: 700 }} />
                  </div>
                </Mask>
              </Centered>
            ) : null}
          </div>
        ) : null}

        {/* 5a: matching */}
        {t > T.kun1 - 0.1 && t < T.ani + 0.4 ? (
          <div style={{ opacity: out(T.ani - 0.1, T.ani + 0.25) }}>
            <Centered y={268}>
              <div style={{ ...H, fontSize: C.h5aSize, fontWeight: 700 }}>
                <SegLine t={t} segs={C.h5a} gap={18} />
              </div>
            </Centered>
          </div>
        ) : null}

        {/* 5b: comparison */}
        {t > T.number - 0.1 ? (
          <div style={{ opacity: finaleOut }}>
            <Centered y={262}>
              <Mask p={prog(t, T.number, T.number + 0.55)}>
                <div
                  style={{
                    ...H,
                    fontSize: C.h5bSize,
                    fontWeight: 800,
                    color: Z.violet,
                    letterSpacing: -0.5,
                  }}
                >
                  {C.h5b}
                </div>
              </Mask>
            </Centered>
          </div>
        ) : null}
      </>
    );
  };

  // ---------- step strip: READ -> MATCH -> COMPARE -> ANSWER ----------
  const STEPS: { icon: IconName; label: string; at: number }[] = [
    { icon: "eye", label: "READ", at: T.pahile },
    { icon: "link", label: "MATCH", at: T.kun1 },
    { icon: "bars", label: "COMPARE", at: T.compareStep },
    { icon: "checkCircle", label: "ANSWER", at: T.parne },
  ];
  const STEP_X = [215, 430, 650, 865];
  const StepStrip: React.FC<{ t: number }> = ({ t }) => {
    const vis =
      prog(t, T.pahile - 0.1, T.pahile + 0.4) *
      (1 - prog(t, T.exit, T.exit + 0.35, easeInOut));
    if (vis <= 0) return null;
    const current = STEPS.reduce((acc, s, i) => (t >= s.at ? i : acc), 0);
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: vis,
          transform: `translateY(${(1 - vis) * -20}px)`,
        }}
      >
        {STEP_X.slice(0, 3).map((x, i) => {
          const p = prog(t, STEPS[i + 1].at - 0.3, STEPS[i + 1].at + 0.2, lin);
          return (
            <div
              key={i}
              style={{
                ...abs(x + 42, 157),
                width: STEP_X[i + 1] - x - 84,
                height: 3,
                background: Z.line,
                borderRadius: 2,
              }}
            >
              <div
                style={{
                  width: `${p * 100}%`,
                  height: "100%",
                  background: Z.violet,
                  borderRadius: 2,
                }}
              />
            </div>
          );
        })}
        {STEPS.map((s, i) => {
          const on = prog(t, s.at, s.at + 0.35);
          const active = i === current;
          const sc = 1 + 0.18 * bump(t, s.at, 0.5);
          return (
            <div
              key={s.label}
              style={{
                ...abs(STEP_X[i] - 80, 128),
                width: 160,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: 18,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: `scale(${sc})`,
                  background:
                    active && on > 0
                      ? Z.violet
                      : on > 0
                        ? Z.violetSoft
                        : "#fff",
                  border: `2px solid ${on > 0 ? Z.violet : Z.line}`,
                  boxShadow:
                    active && on > 0
                      ? "0 10px 24px -8px rgba(79,62,179,.6)"
                      : "none",
                }}
              >
                <Icon
                  name={s.icon}
                  size={32}
                  color={
                    active && on > 0 ? "#fff" : on > 0 ? Z.violet : Z.faint
                  }
                  stroke={2}
                />
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontFamily: zFont,
                  fontWeight: 600,
                  fontSize: 22,
                  letterSpacing: 1.5,
                  color: on > 0 ? Z.ink : Z.faint,
                }}
              >
                {s.label}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // ---------- chat panel ----------
  const QUESTION_WORDS = L.questionWords.map((i) => ({
    text: WORDS[i].text.replace(/[“”"]/g, ""),
    start: WORDS[i].start,
    end: WORDS[i].end,
  }));
  const typedQuestion = (t: number) => {
    let out = "";
    QUESTION_WORDS.forEach((w, k) => {
      const g = graphemes(w.text);
      const n = Math.floor(
        prog(t, w.start, Math.max(w.start + 0.05, w.end - 0.04), lin) *
          g.length +
          1e-6,
      );
      if (n > 0) out += (k > 0 ? " " : "") + g.slice(0, n).join("");
    });
    return out;
  };
  const questionTicks = () =>
    QUESTION_WORDS.flatMap((w) => {
      const g = graphemes(w.text);
      return g
        .map(
          (_, k) => w.start + ((k + 0.5) / g.length) * (w.end - 0.04 - w.start),
        )
        .filter((_, k) => k % 2 === 0);
    });

  const ChatPanel: React.FC<{ t: number }> = ({ t }) => {
    const scene1 = t < T.s1End + 0.6;
    const scene3 = t > T.jastai + 0.5 && t < T.pahile + 0.75;
    if (!scene1 && !scene3) return null;
    const enter = scene1
      ? prog(t, 0, 0.5)
      : prog(t, T.jastai + 0.6, T.jastai + 1.15);
    const exit = scene1
      ? prog(t, T.s1End + 0.1, T.s1End + 0.5, easeInOut)
      : prog(t, T.pahile + 0.25, T.pahile + 0.7, easeInOut);
    const dim = scene1 ? prog(t, T.inside, T.inside + 0.45) : 0;
    const op = enter * (1 - exit) * (1 - 0.55 * dim);
    const scale = (0.94 + 0.06 * enter) * (1 - 0.06 * dim) * (1 - 0.06 * exit);

    // composer contents
    const attached = scene1 ? t > T.attach + 0.25 : t > T.menu - 0.2;
    const sendAt = SEND_AT;
    const sent = scene3 && t > sendAt + 0.05;
    const typed = scene3 && !sent ? typedQuestion(t) : "";
    const showAttach = attached && !(scene3 && sent);
    const textX = showAttach ? 200 : 120;
    const press = 1 - 0.14 * bump(t, sendAt - 0.02, 0.25);
    const clipTap = scene1 ? bump(t, T.ai0 + 0.1, 0.45) : 0;
    const sendReady =
      typed.length > 0 || (scene3 && t > sendAt - 0.1 && t < sendAt + 0.3);

    // thread (scene 3, after send)
    const bubbleIn = scene3 ? prog(t, sendAt + 0.08, sendAt + 0.5) : 0;
    const typingIn = scene3 ? pop(t, sendAt + 0.55, 0.4) : 0;

    return (
      <div
        style={{
          ...abs(PANEL.x, PANEL.y),
          width: PANEL.w,
          height: PANEL.h,
          opacity: op,
          transform: `translateY(${(1 - enter) * 90}px) scale(${scale})`,
          transformOrigin: "50% 60%",
          borderRadius: 46,
          background: Z.card,
          border: `2px solid ${Z.line}`,
          boxShadow: cardShadow,
          overflow: "hidden",
        }}
      >
        {/* header */}
        <div
          style={{
            ...abs(0, 0),
            width: PANEL.w,
            height: 116,
            borderBottom: `2px solid ${Z.line}`,
            display: "flex",
            alignItems: "center",
            gap: 20,
            paddingLeft: 36,
          }}
        >
          <div
            style={{
              width: 66,
              height: 66,
              borderRadius: 33,
              background: `linear-gradient(135deg, ${Z.violet}, ${Z.navy})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name="spark" size={38} color="#fff" stroke={1.8} />
          </div>
          <div style={{ fontFamily: zFont }}>
            <div
              style={{
                fontSize: 34,
                fontWeight: 700,
                color: Z.ink,
                lineHeight: 1.1,
              }}
            >
              AI Chat
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 500,
                color: Z.muted,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: 6,
                  background: Z.green,
                  display: "inline-block",
                }}
              />{" "}
              Online
            </div>
          </div>
        </div>

        {/* user message text (the image part is the shared menu photo) */}
        {bubbleIn > 0 ? (
          <div
            style={{
              position: "absolute",
              right: 40,
              top: 1012 - PANEL.y,
              opacity: bubbleIn,
              transform: `translateY(${(1 - bubbleIn) * (COMPOSER_Y - 1050)}px) scale(${0.85 + 0.15 * bubbleIn})`,
              transformOrigin: "100% 100%",
              padding: "14px 26px",
              borderRadius: "28px 28px 8px 28px",
              background: Z.violet,
              color: "#fff",
              fontFamily: zFont,
              fontWeight: 600,
              fontSize: 34,
              whiteSpace: "nowrap",
            }}
          >
            {C.question}
          </div>
        ) : null}
        {typingIn > 0 ? (
          <div
            style={{
              position: "absolute",
              left: 40,
              top: 1120 - PANEL.y,
              transform: `scale(${typingIn})`,
              transformOrigin: "0% 50%",
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 26,
                background: `linear-gradient(135deg, ${Z.violet}, ${Z.navy})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name="spark" size={30} color="#fff" />
            </div>
            <div
              style={{
                padding: "18px 26px",
                borderRadius: "26px 26px 26px 8px",
                background: Z.violetSoft,
                display: "flex",
                gap: 10,
              }}
            >
              {[0, 1, 2].map((k) => (
                <div
                  key={k}
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: 7,
                    background: Z.violet,
                    opacity:
                      0.35 + 0.65 * Math.max(0, Math.sin(t * 9 - k * 0.9)),
                    transform: `translateY(${-6 * Math.max(0, Math.sin(t * 9 - k * 0.9))}px)`,
                  }}
                />
              ))}
            </div>
          </div>
        ) : null}

        {/* composer */}
        <div
          style={{
            ...abs(30, COMPOSER_Y - PANEL.y - 55),
            width: PANEL.w - 60,
            height: 110,
            borderRadius: 55,
            background: Z.violetSoft,
            border: `2px solid ${Z.line}`,
          }}
        >
          <div
            style={{
              ...abs(26, 31),
              transform: `scale(${1 + 0.25 * clipTap})`,
            }}
          >
            <Icon
              name="clip"
              size={44}
              color={clipTap > 0.05 ? Z.violet : Z.muted}
              stroke={2}
            />
          </div>
          {clipTap > 0 ? (
            <div
              style={{
                ...abs(48 - 40 * clipTap - 10, 53 - 40 * clipTap - 10),
                width: 20 + 80 * clipTap,
                height: 20 + 80 * clipTap,
                borderRadius: 999,
                background: "rgba(79,62,179,.18)",
              }}
            />
          ) : null}
          <div
            style={{
              ...abs(textX, 0),
              height: 106,
              display: "flex",
              alignItems: "center",
              fontFamily: zFont,
              fontSize: 34,
              fontWeight: 500,
              color: typed ? Z.ink : Z.faint,
              whiteSpace: "nowrap",
            }}
          >
            {typed || "Message AI…"}
            {scene3 &&
            t > T.q[0] - 0.4 &&
            !sent &&
            Math.floor(t * 3.2) % 2 === 0 ? (
              <span
                style={{
                  display: "inline-block",
                  width: 3,
                  height: 40,
                  marginLeft: 4,
                  background: Z.violet,
                }}
              />
            ) : null}
          </div>
          <div
            style={{
              position: "absolute",
              right: 14,
              top: 13,
              width: 80,
              height: 80,
              borderRadius: 40,
              transform: `scale(${press})`,
              background: sendReady ? Z.violet : "#C9C5E6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: sendReady
                ? "0 10px 24px -8px rgba(79,62,179,.7)"
                : "none",
            }}
          >
            <Icon
              name="send"
              size={38}
              color="#fff"
              stroke={2}
              style={{ marginLeft: -3, marginTop: 3 }}
            />
          </div>
        </div>
      </div>
    );
  };

  // ---------- upload ring on the attachment ----------
  const UploadBadge: React.FC<{ t: number }> = ({ t }) => {
    const windows = [
      [T.attach + 0.6, T.attach + 1.0],
      [T.menu + 0.25, T.menu + 0.65],
    ];
    return (
      <>
        {windows.map(([a, b], k) => {
          if (t < a || t > b + 0.9) return null;
          const p = prog(t, a, b, lin);
          const done = pop(t, b, 0.35, 0.3);
          const fade = 1 - prog(t, b + 0.5, b + 0.9);
          return (
            <div
              key={k}
              style={{
                ...abs(THUMB.x - 30, THUMB.y - 30),
                width: 60,
                height: 60,
                opacity: fade,
              }}
            >
              <svg
                width={60}
                height={60}
                viewBox="0 0 60 60"
                style={{ position: "absolute", opacity: 1 - done }}
              >
                <circle cx={30} cy={30} r={22} fill="rgba(19,23,45,.55)" />
                <circle
                  cx={30}
                  cy={30}
                  r={16}
                  fill="none"
                  stroke="rgba(255,255,255,.35)"
                  strokeWidth={4}
                />
                <circle
                  cx={30}
                  cy={30}
                  r={16}
                  fill="none"
                  stroke="#fff"
                  strokeWidth={4}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - p}
                  transform="rotate(-90 30 30)"
                />
              </svg>
              <div
                style={{
                  ...abs(8, 8),
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  background: Z.green,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: `scale(${Math.max(0, done)})`,
                }}
              >
                <Icon name="check" size={30} color="#fff" stroke={3} />
              </div>
            </div>
          );
        })}
      </>
    );
  };

  // ---------- the menu photo (shared across scenes) ----------
  const MenuLayer: React.FC<{ t: number }> = ({ t }) => {
    const m = menuState(t);
    if (m.op <= 0.001) return null;
    const scanOn = t > SCAN.a - 0.05 && t < SCAN.b + 0.4;
    const boxes = ROW_Y.map(
      (_, i) =>
        prog(t, rowScannedAt(i), rowScannedAt(i) + 0.25) *
        (1 - 0.6 * prog(t, 28.2, 28.8)),
    );
    const radius = Math.min(110, Math.max(22, 14 / m.s));
    const qBadge =
      pop(t, T.kasari, 0.45, 0.3) * (1 - prog(t, T.s1End, T.s1End + 0.3));
    const corner = {
      x: m.cx + (PHOTO.w / 2) * m.s - 26,
      y: m.cy - (PHOTO.h / 2) * m.s + 26,
    };
    return (
      <>
        <div
          style={{
            ...abs(m.cx - PHOTO.w / 2, m.cy - PHOTO.h / 2),
            width: PHOTO.w,
            height: PHOTO.h,
            opacity: m.op,
            transform: `scale(${m.s}) rotate(${m.rot}deg)`,
            borderRadius: radius,
            boxShadow: `0 ${30 / m.s}px ${70 / m.s}px -${30 / m.s}px rgba(38,34,98,.55)`,
          }}
        >
          <MenuPhoto
            items={MENU}
            zoom={m.zoom}
            focus={FOCUS}
            radius={radius}
            scan={scanOn ? scanY(t) : null}
            scanOpacity={1 - prog(t, SCAN.b, SCAN.b + 0.35)}
            boxes={boxes}
            dimRows={0.45 * prog(t, T.price1 + 0.4, T.padhchha + 0.6)}
          />
        </div>
        {qBadge > 0 ? (
          <div
            style={{
              ...abs(corner.x - 46, corner.y - 46),
              width: 92,
              height: 92,
              borderRadius: 46,
              background: Z.violet,
              color: "#fff",
              fontFamily: zFont,
              fontWeight: 800,
              fontSize: 60,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${qBadge}) rotate(${mix(-30, 0, Math.min(1, qBadge))}deg)`,
              boxShadow: "0 14px 30px -10px rgba(79,62,179,.8)",
            }}
          >
            ?
          </div>
        ) : null}
      </>
    );
  };

  // ---------- scene 2: Text, Image, Audio -> Multimodal AI ----------
  const TILES: { icon: IconName; label: string; x: number; at: number }[] = [
    { icon: "text", label: "Text", x: 250, at: T.text },
    { icon: "image", label: "Image", x: 540, at: T.image },
    { icon: "audio", label: "Audio", x: 830, at: T.audio },
  ];
  const TILE_Y = 720;
  const NODE = { x: 540, y: 1170 };
  const ARROWS = [
    [
      [250, 850],
      [250, 990],
      [470, 1000],
      [505, 1092],
    ],
    [
      [540, 850],
      [540, 940],
      [540, 1000],
      [540, 1080],
    ],
    [
      [830, 850],
      [830, 990],
      [610, 1000],
      [575, 1092],
    ],
  ] as const;
  const cubic = (p: readonly (readonly [number, number])[], u: number) => {
    const v = 1 - u;
    return [0, 1].map(
      (k) =>
        v * v * v * p[0][k] +
        3 * v * v * u * p[1][k] +
        3 * v * u * u * p[2][k] +
        u * u * u * p[3][k],
    );
  };

  const MultimodalScene: React.FC<{ t: number }> = ({ t }) => {
    if (t < Math.min(T.text, T.node) - 0.1 || t > T.menu + 0.4) return null;
    const merge = prog(t, T.jastai, T.jastai + 0.5, easeInOut);
    const toChat = prog(t, T.jastai + 0.75, T.menu + 0.05, easeInOut);
    const graphOut = 1 - prog(t, T.jastai - 0.05, T.jastai + 0.35);
    const nodeP = pop(t, T.node, 0.5, 0.2);
    return (
      <>
        {/* arrows into the AI node */}
        <svg
          width={W}
          height={1920}
          style={{ position: "absolute", left: 0, top: 0, opacity: graphOut }}
        >
          {ARROWS.map((a, k) => {
            const p = prog(t, T.arrows[k], T.arrows[k] + 0.6, easeInOut);
            const d = `M${a[0][0]} ${a[0][1]} C${a[1][0]} ${a[1][1]}, ${a[2][0]} ${a[2][1]}, ${a[3][0]} ${a[3][1]}`;
            return (
              <g key={k}>
                <path
                  d={d}
                  fill="none"
                  stroke={Z.violetLine}
                  strokeWidth={5}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - p}
                />
                {p >= 1
                  ? [0, 1, 2].map((j) => {
                      const u =
                        ((t - T.arrows[k] - 0.6) * 0.75 + j / 3 + k * 0.11) % 1;
                      const [x, y] = cubic(a, u);
                      return (
                        <circle
                          key={j}
                          cx={x}
                          cy={y}
                          r={7}
                          fill={Z.violet}
                          opacity={Math.sin(Math.PI * u)}
                        />
                      );
                    })
                  : null}
              </g>
            );
          })}
        </svg>
        {/* AI node */}
        {nodeP > 0 ? (
          <div style={{ opacity: graphOut }}>
            {[0, 1].map((k) => {
              const r = prog(
                t,
                T.aiPulse + k * 0.25,
                T.aiPulse + 0.9 + k * 0.25,
                lin,
              );
              return r > 0 && r < 1 ? (
                <div
                  key={k}
                  style={{
                    ...abs(NODE.x - 85 - 70 * r, NODE.y - 85 - 70 * r),
                    width: 170 + 140 * r,
                    height: 170 + 140 * r,
                    borderRadius: 999,
                    border: `3px solid ${Z.violet}`,
                    opacity: 0.5 * (1 - r),
                  }}
                />
              ) : null;
            })}
            <div
              style={{
                ...abs(NODE.x - 85, NODE.y - 85),
                width: 170,
                height: 170,
                borderRadius: 85,
                background: "#fff",
                border: `4px solid ${Z.violet}`,
                boxShadow: "0 20px 50px -14px rgba(79,62,179,.55)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${nodeP * (1 + 0.08 * bump(t, T.aiPulse, 0.5))})`,
              }}
            >
              <div
                style={{
                  fontFamily: zFont,
                  fontWeight: 800,
                  fontSize: 62,
                  color: Z.violet,
                }}
              >
                AI
              </div>
            </div>
            <div
              style={{
                ...abs(0, NODE.y + 108),
                width: W,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  transform: `scale(${Math.max(0, pop(t, T.nodeLabel, 0.5, 0.2))})`,
                  padding: "10px 30px",
                  borderRadius: 30,
                  background: Z.violet,
                  color: "#fff",
                  fontFamily: zFont,
                  fontWeight: 700,
                  fontSize: 40,
                  boxShadow: "0 14px 30px -12px rgba(79,62,179,.8)",
                }}
              >
                Multimodal AI
              </div>
            </div>
          </div>
        ) : null}
        {/* "+" between Text and Image */}
        {merge > 0 ? (
          <div
            style={{
              ...abs(540 - 40, TILE_Y - 52),
              width: 80,
              textAlign: "center",
              fontFamily: zFont,
              fontWeight: 800,
              fontSize: 84,
              color: Z.violet,
              transform: `scale(${Math.max(0, pop(t, T.jastai + 0.3, 0.4, 0.3))})`,
              opacity: 1 - toChat,
            }}
          >
            +
          </div>
        ) : null}
        {/* tiles */}
        {TILES.map((tile, i) => {
          const p = pop(t, tile.at, 0.55, 0.18);
          if (p <= 0) return null;
          let x = tile.x;
          let y = TILE_Y;
          let sc = 0.6 + 0.4 * p;
          let op = Math.min(1, p * 2);
          if (i === 2) {
            y += 80 * merge;
            op *= 1 - merge;
          } else {
            x = mix(tile.x, i === 0 ? 375 : 705, merge);
            const target =
              i === 0
                ? { x: 420, y: COMPOSER_Y, s: 0.3 }
                : { x: THUMB.x, y: THUMB.y, s: 0.42 };
            x = mix(x, target.x, toChat);
            y = mix(y, target.y, toChat);
            sc = mix(sc, target.s, toChat);
            op *= 1 - prog(t, T.menu - 0.1, T.menu + 0.2);
          }
          const lit = i < 2 ? merge : 0;
          return (
            <div
              key={tile.label}
              style={{
                ...abs(x - 105, y - 105),
                width: 210,
                height: 210,
                opacity: op,
                transform: `translateY(${(1 - Math.min(1, p)) * 40}px) scale(${sc})`,
              }}
            >
              <div
                style={{
                  width: 210,
                  height: 210,
                  borderRadius: 40,
                  background: lit > 0.5 ? Z.violetSoft : "#fff",
                  border: `2px solid ${lit > 0.5 ? Z.violet : Z.line}`,
                  boxShadow: cardShadow,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon
                  name={tile.icon}
                  size={96}
                  color={Z.violet}
                  stroke={1.6}
                />
              </div>
              <div
                style={{
                  position: "absolute",
                  top: 226,
                  left: -40,
                  width: 290,
                  textAlign: "center",
                  fontFamily: zFont,
                  fontWeight: 600,
                  fontSize: 38,
                  color: Z.ink,
                  opacity: 1 - toChat,
                }}
              >
                {tile.label}
              </div>
            </div>
          );
        })}
      </>
    );
  };

  // ---------- text chips, rows, comparison and answer ----------
  const NAME_CHIP_W = 270;
  const PRICE_CHIP_W = 214;
  const chipLift = {
    name: (i: number) => T.naam - 0.22 + i * 0.13,
    price: (i: number) => T.price1 + i * 0.13,
  };
  const SNAP_AT = (i: number) => T.bhanera - 0.05 + i * 0.1;
  const LINE_AT = T.lines;
  const FORWARD_AT = [T.p120, T.p150, T.p200];

  const chipPose = (t: number, kind: "name" | "price", i: number) => {
    const m = menuState(Math.min(t, T.tyaspachi - 0.01));
    const local =
      kind === "name"
        ? [NAME_X + NAME_W[i] / 2, ROW_Y[i]]
        : [PRICE_RIGHT - PRICE_W / 2, ROW_Y[i]];
    const start = menuToScreen(local[0], local[1], m);
    const startScale = (MENU_FONT * m.s) / 40;
    const liftAt = kind === "name" ? chipLift.name(i) : chipLift.price(i);
    const grid =
      kind === "name" ? { x: 330, y: G[i] } : { x: 770, y: G[PERM[i]] };
    const pre =
      kind === "name" ? { x: 300, y: R[i] } : { x: 800, y: R[PERM[i]] };
    const row = kind === "name" ? { x: 300, y: R[i] } : { x: 800, y: R[i] };

    const lp = prog(t, liftAt, liftAt + 0.65, easeInOut);
    let x = mix(start.x, grid.x, lp);
    let y = mix(start.y, grid.y, lp) - 80 * Math.sin(Math.PI * lp);
    const s = mix(startScale, 1, lp) * (1 + 0.1 * Math.sin(Math.PI * lp));

    const mv = prog(
      t,
      T.tyaspachi + 0.05 + i * 0.05,
      T.tyaspachi + 0.75 + i * 0.05,
      easeInOut,
    );
    x = mix(x, pre.x, mv);
    y = mix(y, pre.y, mv);

    if (kind === "price") {
      const sp = prog(t, SNAP_AT(i), SNAP_AT(i) + 0.42, easeInOut);
      x = mix(x, row.x, sp) + 70 * Math.sin(Math.PI * sp);
      y = mix(y, row.y, sp);
    }
    return { x, y, s, op: t >= liftAt ? 1 : 0, lp };
  };

  const Chip: React.FC<{ t: number; kind: "name" | "price"; i: number }> = ({
    t,
    kind,
    i,
  }) => {
    const pose = chipPose(t, kind, i);
    if (!pose.op) return null;
    const glowAt = kind === "name" ? T.textWord : T.anka;
    const glow = bump(t, glowAt, 0.9);
    const inRow = prog(t, SNAP_AT(i) + 0.3, SNAP_AT(i) + 0.6);
    const fwd = kind === "price" ? bump(t, FORWARD_AT[i], 0.75) : 0;
    const isPrice = kind === "price";
    const bg = fwd > 0.05 ? Z.violet : glow > 0.05 ? Z.violetSoft : "#fff";
    return (
      <div
        style={{
          ...abs(
            pose.x - (isPrice ? PRICE_CHIP_W : NAME_CHIP_W) / 2,
            pose.y - 42,
          ),
          width: isPrice ? PRICE_CHIP_W : NAME_CHIP_W,
          height: 84,
          transform: `scale(${pose.s * (1 + 0.14 * fwd + 0.06 * glow)})`,
          zIndex: fwd > 0 ? 5 : 1,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 24,
            background: bg,
            border: `2px solid ${glow > 0.05 || fwd > 0.05 ? Z.violet : Z.violetLine}`,
            boxShadow: `0 ${14 + 16 * Math.sin(Math.PI * pose.lp)}px 30px -16px rgba(38,34,98,${0.35 + 0.25 * fwd})`,
            opacity: (0.25 + 0.75 * pose.lp) * (1 - inRow * (1 - fwd)),
          }}
        />
        <div
          style={{
            position: "relative",
            height: 84,
            display: "flex",
            alignItems: "center",
            justifyContent: isPrice ? "center" : "flex-start",
            paddingLeft: isPrice ? 0 : 30,
            fontFamily: zFont,
            fontWeight: isPrice ? 700 : 600,
            fontSize: 40,
            color:
              fwd > 0.05 ? "#fff" : isPrice && inRow > 0.5 ? Z.violet : Z.ink,
            whiteSpace: "nowrap",
          }}
        >
          {isPrice ? MENU[i].price : MENU[i].name}
        </div>
      </div>
    );
  };

  const ColumnHeads: React.FC<{ t: number }> = ({ t }) => {
    const out = 1 - prog(t, T.tyaspachi, T.tyaspachi + 0.35);
    return (
      <>
        {[
          {
            x: 330,
            label: C.colText,
            icon: "text" as IconName,
            at: T.textWord,
          },
          { x: 770, label: C.colNum, icon: "bars" as IconName, at: T.anka },
        ].map((h) => {
          const p = prog(t, h.at, h.at + 0.4);
          if (p <= 0) return null;
          return (
            <div
              key={h.label}
              style={{
                ...abs(h.x - 120, G[0] - 82),
                width: 240,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 8,
                opacity: p * out,
                transform: `translateY(${(1 - p) * 12}px)`,
                fontFamily: zFont,
                fontWeight: 700,
                fontSize: 30,
                color: Z.violet,
                letterSpacing: 1,
              }}
            >
              <Icon name={h.icon} size={30} color={Z.violet} stroke={2.2} />{" "}
              {h.label}
            </div>
          );
        })}
      </>
    );
  };

  const MatchLines: React.FC<{ t: number }> = ({ t }) => {
    if (t < LINE_AT[0] - 0.1 || t > SNAP_AT(2) + 0.8) return null;
    return (
      <svg
        width={W}
        height={1920}
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        {[0, 1, 2].map((i) => {
          const p = prog(t, LINE_AT[i], LINE_AT[i] + 0.4, easeInOut);
          if (p <= 0) return null;
          const a = chipPose(t, "name", i);
          const b = chipPose(t, "price", i);
          const x1 = a.x + NAME_CHIP_W / 2 + 6;
          const x2 = b.x - PRICE_CHIP_W / 2 - 6;
          const fade = 1 - prog(t, SNAP_AT(i) + 0.3, SNAP_AT(i) + 0.55);
          const d = `M${x1} ${a.y} C${x1 + 120} ${a.y}, ${x2 - 120} ${b.y}, ${x2} ${b.y}`;
          return (
            <g key={i} opacity={fade}>
              <path
                d={d}
                fill="none"
                stroke={Z.violet}
                strokeWidth={4}
                strokeLinecap="round"
                strokeDasharray="1"
                pathLength={1}
                strokeDashoffset={1 - p}
              />
              <circle cx={x1} cy={a.y} r={8} fill={Z.violet} />
              {p >= 1 ? (
                <circle cx={x2} cy={b.y} r={8} fill={Z.violet} />
              ) : null}
            </g>
          );
        })}
      </svg>
    );
  };

  const Rows: React.FC<{ t: number }> = ({ t }) => {
    const pick = prog(t, T.pick120, T.pick120 + 0.35);
    return (
      <>
        {[0, 1, 2].map((i) => {
          const p = prog(t, SNAP_AT(i) + 0.25, SNAP_AT(i) + 0.6);
          if (p <= 0) return null;
          const isPick = i === CHEAPEST;
          const hl = isPick ? pick : 0;
          const dimmed = isPick ? 1 : 1 - 0.5 * pick;
          const check = pop(t, T.milauchha + i * 0.08, 0.4, 0.3);
          return (
            <div
              key={i}
              style={{
                ...abs(120, R[i] - 56),
                width: 840,
                height: 112,
                opacity: p * dimmed,
                transform: `scale(${(0.96 + 0.04 * p) * (1 + 0.03 * hl)})`,
                zIndex: 0,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: 32,
                  background: hl > 0.5 ? Z.violetSoft : "#fff",
                  border: `${hl > 0.5 ? 3 : 2}px solid ${hl > 0.5 ? Z.violet : Z.line}`,
                  boxShadow:
                    hl > 0.5
                      ? "0 22px 50px -20px rgba(79,62,179,.6)"
                      : cardShadow,
                }}
              />
              <div
                style={{
                  ...abs(330, 54),
                  width: 210,
                  borderBottom: `4px dotted ${Z.violetLine}`,
                }}
              />
              {check > 0 ? (
                <div
                  style={{
                    ...abs(840 - 22, -14),
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    background: hl > 0.5 ? Z.violet : "#fff",
                    border: `2px solid ${Z.violet}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `scale(${check})`,
                  }}
                >
                  <Icon
                    name={hl > 0.5 ? "check" : "link"}
                    size={26}
                    color={hl > 0.5 ? "#fff" : Z.violet}
                    stroke={2.6}
                  />
                </div>
              ) : null}
            </div>
          );
        })}
      </>
    );
  };

  const BAR_H = MENU.map((m) => (m.value / 200) * 250);
  const Lane: React.FC<{ t: number }> = ({ t }) => {
    if (t < FORWARD_AT[0] - 0.1 || t > T.parne + 0.3) return null;
    const out = prog(t, T.parne - 0.25, T.parne + 0.15, easeInOut);
    const pick = prog(t, T.pick120, T.pick120 + 0.35);
    const sweep = prog(t, T.daanjera, T.daanjera + 0.6, easeInOut);
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 1 - out,
          transform: `translateY(${out * 30}px)`,
        }}
      >
        <div
          style={{
            ...abs(170, LANE_BOTTOM),
            width: 740,
            height: 4,
            borderRadius: 2,
            background: Z.line,
          }}
        />
        {MENU.map((m, i) => {
          const g = prog(t, FORWARD_AT[i] + 0.1, FORWARD_AT[i] + 0.6);
          if (g <= 0) return null;
          const h = BAR_H[i] * g;
          const isPick = i === CHEAPEST;
          const label = pop(t, FORWARD_AT[i] + 0.15, 0.45, 0.25);
          return (
            <div key={m.name}>
              <div
                style={{
                  ...abs(LANE_X[i] - 75, LANE_BOTTOM - h),
                  width: 150,
                  height: h,
                  borderRadius: "22px 22px 6px 6px",
                  background:
                    isPick && pick > 0
                      ? `linear-gradient(180deg, #6F5BD6, ${Z.violet})`
                      : pick > 0
                        ? "#E6E4F0"
                        : Z.violetSoft,
                  border: `3px solid ${pick > 0 && !isPick ? "#E6E4F0" : Z.violet}`,
                  boxShadow:
                    isPick && pick > 0
                      ? "0 20px 40px -16px rgba(79,62,179,.8)"
                      : "none",
                }}
              />
              <div
                style={{
                  ...abs(LANE_X[i] - 110, LANE_BOTTOM - h - 72),
                  width: 220,
                  textAlign: "center",
                  fontFamily: zFont,
                  fontWeight: 700,
                  fontSize: 46,
                  color: pick > 0 && !isPick ? Z.faint : Z.ink,
                  transform: `scale(${Math.max(0, label)})`,
                }}
              >
                {m.price}
              </div>
            </div>
          );
        })}
        {[0, 1].map((k) => {
          const p = pop(t, T.daanjera + 0.12 * k, 0.4, 0.3);
          return p > 0 ? (
            <div
              key={k}
              style={{
                ...abs((LANE_X[k] + LANE_X[k + 1]) / 2 - 40, LANE_BOTTOM - 100),
                width: 80,
                textAlign: "center",
                fontFamily: zFont,
                fontWeight: 800,
                fontSize: 88,
                lineHeight: 1,
                color: Z.violet,
                transform: `scale(${p})`,
              }}
            >
              {"<"}
            </div>
          ) : null;
        })}
        {sweep > 0 && sweep < 1 ? (
          <div
            style={{
              ...abs(mix(190, 890, sweep), LANE_BOTTOM - 300),
              width: 4,
              height: 300,
              background: Z.violet,
              boxShadow: "0 0 18px 4px rgba(124,104,232,.7)",
              opacity: Math.sin(Math.PI * sweep),
            }}
          />
        ) : null}
        {pick > 0 ? (
          <div
            style={{
              ...abs(LANE_X[0] - 130, LANE_BOTTOM - BAR_H[0] - 160),
              width: 260,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                transform: `scale(${Math.max(0, pop(t, T.pick120, 0.45, 0.3))})`,
                padding: "6px 18px",
                borderRadius: 16,
                background: Z.navy,
                color: "#fff",
                fontFamily: zFont,
                fontWeight: 600,
                fontSize: 28,
                whiteSpace: "nowrap",
              }}
            >
              {C.cheapest}
            </div>
          </div>
        ) : null}
      </div>
    );
  };

  const ANSWER: Seg[] = C.answer;
  const Answer: React.FC<{ t: number }> = ({ t }) => {
    const p = pop(t, T.parne, 0.5, 0.15);
    if (p <= 0) return null;
    const total = ANSWER.reduce((n, s) => n + graphemes(s.text).length, 0);
    let left = Math.floor(
      prog(t, T.parne + 0.15, T.chhanchha + 0.5, lin) * total + 1e-6,
    );
    const typing = left < total;
    return (
      <div
        style={{
          ...abs(70, 1085),
          width: 940,
          display: "flex",
          gap: 18,
          alignItems: "flex-start",
          opacity: Math.min(1, p * 2),
          transform: `translateY(${(1 - Math.min(1, p)) * 40}px)`,
        }}
      >
        <div
          style={{
            flex: "0 0 auto",
            width: 76,
            height: 76,
            borderRadius: 38,
            marginTop: 6,
            background: `linear-gradient(135deg, ${Z.violet}, ${Z.navy})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 10px 24px -8px rgba(79,62,179,.7)",
          }}
        >
          <Icon name="spark" size={44} color="#fff" />
        </div>
        <div
          style={{
            flex: 1,
            padding: "24px 32px 26px",
            borderRadius: "10px 36px 36px 36px",
            background: "#fff",
            border: `3px solid ${Z.violet}`,
            boxShadow: "0 30px 60px -26px rgba(79,62,179,.55)",
            fontFamily: zFont,
            fontWeight: 600,
            fontSize: 44,
            lineHeight: 1.5,
            color: Z.ink,
            minHeight: 150,
          }}
        >
          {ANSWER.map((s, k) => {
            const g = graphemes(s.text);
            const n = Math.max(0, Math.min(g.length, left));
            left -= n;
            if (n === 0) return null;
            return (
              <span
                key={k}
                style={
                  s.hl
                    ? {
                        color: Z.violet,
                        fontWeight: 700,
                        background: "rgba(79,62,179,.12)",
                        borderRadius: 10,
                        padding: "0 6px",
                      }
                    : undefined
                }
              >
                {g.slice(0, n).join("")}
              </span>
            );
          })}
          {typing && Math.floor(t * 4) % 2 === 0 ? (
            <span
              style={{
                display: "inline-block",
                width: 4,
                height: 46,
                marginLeft: 4,
                verticalAlign: "-8px",
                background: Z.violet,
              }}
            />
          ) : null}
        </div>
      </div>
    );
  };

  // ---------- finale: logo + CTA ----------
  const Finale: React.FC<{ t: number }> = ({ t }) => {
    const LOGO_AT = T.logo;
    if (t < LOGO_AT - 0.3) return null;
    const ring = prog(t, LOGO_AT - 0.2, LOGO_AT + 0.6, lin);
    const float =
      t > LOGO_AT + 2.2 ? 6 * Math.sin((t - LOGO_AT - 2.2) * 2.2) : 0;
    const word = prog(t, T.zoteva, T.zoteva + 0.55);
    const cta = pop(t, T.follow, 0.55, 0.2);
    const press = bump(t, T.follow + 0.45, 0.3);
    const ripple = prog(t, T.follow + 0.45, T.follow + 1.1, lin);
    const logoH = LOGO_W * LOGO_ASPECT;
    return (
      <>
        {ring > 0 && ring < 1 ? (
          <div
            style={{
              ...abs(540 - 40 - 600 * ring, LOGO_CY - 40 - 600 * ring),
              width: 80 + 1200 * ring,
              height: 80 + 1200 * ring,
              borderRadius: 9999,
              border: `${mix(30, 2, ring)}px solid ${Z.violet}`,
              opacity: 0.45 * (1 - ring),
            }}
          />
        ) : null}
        <div
          style={{
            ...abs(540 - 260, LOGO_CY - 260),
            width: 520,
            height: 520,
            borderRadius: 999,
            background:
              "radial-gradient(closest-side, rgba(79,62,179,.16), rgba(79,62,179,0))",
            opacity: prog(t, LOGO_AT, LOGO_AT + 1),
          }}
        />
        <div style={{ ...abs(540 - LOGO_W / 2, LOGO_CY - logoH / 2 + float) }}>
          <ZotevaLogo
            id="finale"
            width={LOGO_W}
            t={t - LOGO_AT}
            shine={prog(t, T.shine, T.shine + 0.8, lin)}
          />
        </div>
        <Centered y={1092}>
          <Mask p={word}>
            <div
              style={{
                fontFamily: zFont,
                fontWeight: 800,
                fontSize: 104,
                letterSpacing: -1,
                color: Z.navy,
                lineHeight: 1.1,
              }}
            >
              Zoteva <span style={{ color: Z.violet }}>AI</span>
            </div>
          </Mask>
        </Centered>
        {cta > 0 ? (
          <Centered y={1268}>
            <div
              style={{
                position: "relative",
                transform: `scale(${cta * (1 - 0.06 * press)})`,
              }}
            >
              {ripple > 0 && ripple < 1 ? (
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    width: 700 * ripple,
                    height: 700 * ripple * 0.35,
                    marginLeft: -350 * ripple,
                    marginTop: -122 * ripple,
                    borderRadius: 999,
                    border: `3px solid ${Z.violet}`,
                    opacity: 0.6 * (1 - ripple),
                  }}
                />
              ) : null}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  padding: "0 54px",
                  height: 118,
                  borderRadius: 59,
                  background: `linear-gradient(135deg, #6450D0, ${Z.violetDeep})`,
                  color: "#fff",
                  fontFamily: zFont,
                  fontWeight: 700,
                  fontSize: 50,
                  boxShadow: `0 24px 50px -18px rgba(79,62,179,${0.7 + 0.2 * Math.sin(t * 4)})`,
                  whiteSpace: "nowrap",
                }}
              >
                <Icon name="userPlus" size={52} color="#fff" stroke={2.2} />
                Follow Zoteva AI
              </div>
            </div>
          </Centered>
        ) : null}
        {C.learn?.at !== undefined && t > C.learn.at - 0.1 ? (
          <Centered y={1420}>
            <Mask p={prog(t, C.learn.at, C.learn.at + 0.5)}>
              <div
                style={{
                  fontFamily: zFont,
                  fontWeight: 500,
                  fontSize: 38,
                  color: Z.ink,
                  whiteSpace: "nowrap",
                }}
              >
                {C.learn.text}
              </div>
            </Mask>
          </Centered>
        ) : null}
      </>
    );
  };

  // ---------- captions ----------
  const Captions: React.FC<{ t: number }> = ({ t }) => {
    const pages = CAPTION_PAGES.map(([a, b], k) => {
      const next = CAPTION_PAGES[k + 1];
      const start = WORDS[a].start - 0.12;
      const end = next
        ? Math.min(WORDS[next[0]].start - 0.06, WORDS[b].end + 0.7)
        : 99;
      return { a, b, start, end };
    });
    const page = pages.find((p) => t >= p.start && t < p.end);
    if (!page) return null;
    const inP = prog(t, page.start, page.start + 0.16);
    const outP = 1 - prog(t, page.end - 0.12, page.end);
    const box = Math.min(inP, outP);
    const words = WORDS.slice(page.a, page.b + 1).map((w, k) => ({
      ...w,
      shown: CAPTION_SPELLING[page.a + k] ?? w.text,
    }));
    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          width: W,
          bottom: 1920 - 1676,
          display: "flex",
          justifyContent: "center",
          opacity: box,
          transform: `translateY(${(1 - inP) * 14}px)`,
        }}
      >
        <div
          style={{
            maxWidth: 960,
            padding: "14px 34px 16px",
            borderRadius: 28,
            background: "rgba(255,255,255,.9)",
            border: `2px solid ${Z.line}`,
            boxShadow: "0 18px 40px -22px rgba(38,34,98,.45)",
            backdropFilter: "blur(10px)",
            fontFamily: zFont,
            fontWeight: 600,
            fontSize: 42,
            lineHeight: 1.5,
            textAlign: "center",
            textWrap: "balance",
            color: Z.ink,
          }}
        >
          {words.map((w, k) => {
            const said = t >= w.start - 0.03;
            const now = t >= w.start - 0.03 && t < w.end + 0.08;
            return (
              <span key={k}>
                <span
                  style={{
                    color: now ? Z.violet : Z.ink,
                    opacity: said ? 1 : 0.32,
                  }}
                >
                  {w.shown}
                </span>
                {k < words.length - 1 ? " " : null}
              </span>
            );
          })}
        </div>
      </div>
    );
  };

  // ---------- sound ----------
  const SFX: [number, SfxName, number][] = [
    [0.02, "swoosh", 0.22],
    [T.ai0 + 0.1, "click", 0.45],
    [T.photo - 0.15, "whoosh", 0.32],
    [T.attach + 0.2, "swoosh", 0.3],
    [T.attach + 0.6, "upload", 0.42],
    [T.attach + 1.0, "pop", 0.3],
    [T.inside, "whoosh", 0.28],
    [T.kasari, "pop", 0.3],
    [T.s1End + 0.1, "whoosh", 0.3],
    [T.multimodal1, "swoosh", 0.25],
    [T.multimodal1 + 0.05, "pop", 0.35],
    [T.text, "pop", 0.3],
    [T.image, "pop", 0.3],
    [T.audio, "pop", 0.3],
    [T.arrows[0], "swoosh", 0.22],
    [T.aiPulse, "tick", 0.3],
    [T.nodeLabel, "pop", 0.35],
    [T.jastai, "swoosh", 0.3],
    [T.jastai + 0.6, "whoosh", 0.26],
    [T.menu + 0.05, "snap", 0.35],
    [T.menu + 0.25, "upload", 0.38],
    [SEND_AT - 0.02, "click", 0.45],
    [SEND_AT + 0.05, "send", 0.45],
    [T.pahile + 0.3, "whoosh", 0.28],
    [SCAN.a, "scan", 0.75],
    ...[0, 1, 2].map(
      (i) => [chipLift.name(i) + 0.05, "pop", 0.2] as [number, SfxName, number],
    ),
    ...[0, 1, 2].map(
      (i) =>
        [chipLift.price(i) + 0.05, "pop", 0.2] as [number, SfxName, number],
    ),
    [T.textWord, "tick", 0.3],
    [T.anka, "tick", 0.3],
    [T.textRec, "swoosh", 0.25],
    [T.textRec + 0.05, "pop", 0.32],
    [T.ocr, "pop", 0.35],
    [T.tyaspachi, "whoosh", 0.28],
    ...LINE_AT.map((a) => [a, "tick", 0.3] as [number, SfxName, number]),
    ...[0, 1, 2].map(
      (i) => [SNAP_AT(i) + 0.38, "snap", 0.4] as [number, SfxName, number],
    ),
    ...FORWARD_AT.map((a) => [a, "pop", 0.3] as [number, SfxName, number]),
    [T.daanjera, "swoosh", 0.28],
    [T.pick120, "pop", 0.4],
    [T.parne, "chime", 0.34],
    [T.number, "pop", 0.32],
    [T.exit, "whoosh", 0.36],
    [T.logo, "swoosh", 0.22],
    [T.logo + 0.95, "pop", 0.28],
    [T.shine, "sparkle", 0.34],
    [T.follow, "pop", 0.4],
    [T.follow + 0.45, "click", 0.45],
  ];

  const Reel: React.FC<{ muteVoice?: boolean; hideCaptions?: boolean }> = ({
    muteVoice = false,
    hideCaptions = false,
  }) => {
    useZotevaFonts();
    useBrandFonts();
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const t = frame / fps;
    const contentOut = prog(t, T.exit, T.exit + 0.45, easeInOut);
    const sfx: SfxCue[] = [
      ...SFX.map(([at, s, v]) => ({
        at: Math.round(at * FPS),
        sfx: s,
        volume: v,
      })),
      ...questionTicks().map((at) => ({
        at: Math.round(at * FPS),
        sfx: "tick" as SfxName,
        volume: 0.14,
      })),
    ];
    return (
      <AbsoluteFill style={{ backgroundColor: "#fff" }}>
        <Img
          src={staticFile("brand/zoteva/zoteva-bg-9x16.png")}
          style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }}
        />

        <AbsoluteFill name="Stage">
          <ChatPanel t={t} />
          <MultimodalScene t={t} />
          <div
            style={{
              position: "absolute",
              inset: 0,
              opacity: 1 - contentOut,
              transform: `scale(${1 - 0.12 * contentOut})`,
              transformOrigin: `540px ${LOGO_CY}px`,
            }}
          >
            <Rows t={t} />
            <MenuLayer t={t} />
            <UploadBadge t={t} />
            <ColumnHeads t={t} />
            <MatchLines t={t} />
            {[0, 1, 2].map((i) => (
              <Chip key={`n${i}`} t={t} kind="name" i={i} />
            ))}
            {[0, 1, 2].map((i) => (
              <Chip key={`p${i}`} t={t} kind="price" i={i} />
            ))}
            <Lane t={t} />
            <Answer t={t} />
          </div>
          <StepStrip t={t} />
          <Headings t={t} />
          <Finale t={t} />
        </AbsoluteFill>

        {hideCaptions ? null : <Captions t={t} />}
        <div style={{ position: "absolute", top: 50, right: 38 }}>
          <ZotevaLogo id="corner" width={92} />
        </div>

        {muteVoice ? null : <Audio src={staticFile(L.audio)} />}
        <SfxTrack cues={sfx} />
      </AbsoluteFill>
    );
  };

  return Reel;
};
