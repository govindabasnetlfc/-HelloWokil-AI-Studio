import { Img, interpolate, staticFile } from "remotion";
import { colors, fonts } from "../../brand";
import { DEVICE, HOME, HOME_OFFSET, PDF_LEFT, PDF_SCALE, SCREEN, source } from "./layout";

// One device frame for the source scenes. It first shows the real HelloWokil homepage
// (signed-out capture, search field focused by a tap), then, inside the same frame, the
// official constitution PDF from the Nepal Law Commission, named in the header.
// The PDF is a 300 dpi render of the official file; highlights sit on the measured
// boxes of the real words (source.json), never on retyped text.
type Rect = { x: number; y: number; w: number; h: number };

// A highlight on measured words of the page: `to` is the page x the marker has reached
// (null = not started), `dim` fades it back when the next one leads, `underline` 0..1.
export type Box = { words: number[][]; top: number; bottom: number };
export type Mark = { box: Box; to: number | null; dim?: number; underline?: number };

export type DeviceProps = {
  reveal: number; // 0..1, clip grows from `from` to the full device
  from: Rect;
  exit: number; // 0..1 slides away
  mode: number; // 0 = HelloWokil page, 1 = official PDF
  focused: boolean;
  tap: number; // ripple 0..1 (0 = none)
  page: "p10" | "p14";
  scrollTop: number; // page px at the top of the screen
  marks: Mark[];
  article?: string; // header pill, defaults to the page's article
  h?: number; // device height (default DEVICE.h)
};

const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  w: a.w + (b.w - a.w) * t,
  h: a.h + (b.h - a.h) * t,
});

const Lock: React.FC = () => (
  <svg width={26} height={30} viewBox="0 0 26 30">
    <rect x={2} y={12} width={22} height={16} rx={4} fill={colors.onInk3} />
    <path d="M7 12 V8 a6 6 0 0 1 12 0 V12" fill="none" stroke={colors.onInk3} strokeWidth={3} />
  </svg>
);

export const SourceDevice: React.FC<DeviceProps> = ({ reveal, from, exit, mode, focused, tap, page, scrollTop, marks, article, h = DEVICE.h }) => {
  if (reveal <= 0 || exit >= 1) return null;
  const FULL: Rect = { x: DEVICE.x, y: DEVICE.y, w: DEVICE.w, h };
  const screenH = h - DEVICE.header;
  const pg = source.pages[page];
  const s = PDF_SCALE;
  const r = lerpRect(from, FULL, reveal);
  const inset = `inset(${r.y - FULL.y}px ${FULL.x + FULL.w - (r.x + r.w)}px ${FULL.y + FULL.h - (r.y + r.h)}px ${r.x - FULL.x}px round ${interpolate(reveal, [0, 1], [30, 44])}px)`;
  const toScreenX = (x: number) => (x - PDF_LEFT) * s;
  const toScreenY = (y: number) => (y - scrollTop) * s;
  const field = { cx: (HOME.field.x0 + HOME.field.x1) / 2, cy: (HOME.field.y0 + HOME.field.y1) / 2 };

  return (
    <div
      style={{
        position: "absolute",
        left: FULL.x,
        top: FULL.y,
        width: FULL.w,
        height: FULL.h,
        clipPath: inset,
        opacity: 1 - exit,
        translate: `0px ${exit * 120}px`,
        borderRadius: 44,
        backgroundColor: colors.ink950,
        boxShadow: "0 40px 90px -30px rgba(0,0,0,.8)",
      }}
    >
      {/* Header: the address of the real page, then the source of the official PDF. */}
      <div style={{ position: "absolute", left: 0, top: 0, width: DEVICE.w, height: DEVICE.header, backgroundColor: colors.ink900, borderBottom: "1px solid rgba(255,255,255,.12)" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            opacity: 1 - mode,
            fontFamily: fonts.sans,
            fontSize: 34,
            fontWeight: 600,
            color: colors.onInk2,
          }}
        >
          <Lock />
          hellowokil.com
        </div>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", padding: "0 28px", gap: 20, opacity: mode }}>
          <div
            style={{
              width: 62,
              height: 74,
              borderRadius: 10,
              backgroundColor: colors.seal,
              color: "#fff",
              fontFamily: fonts.sans,
              fontWeight: 800,
              fontSize: 22,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              paddingBottom: 10,
              flexShrink: 0,
            }}
          >
            PDF
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 36, color: colors.paper, lineHeight: 1.25 }}>नेपालको संविधान · आधिकारिक PDF</div>
            <div style={{ fontFamily: fonts.sans, fontWeight: 500, fontSize: 25, color: colors.onInk3, lineHeight: 1.35 }}>
              स्रोत: नेपाल कानून आयोग · lawcommission.gov.np
            </div>
          </div>
          <div
            style={{
              flexShrink: 0,
              borderRadius: 999,
              padding: "4px 24px 8px",
              backgroundColor: colors.brass,
              color: colors.ink950,
              fontFamily: fonts.sans,
              fontWeight: 800,
              fontSize: 40,
            }}
          >
            {article ?? pg.article}
          </div>
        </div>
      </div>

      {/* Screen */}
      <div style={{ position: "absolute", left: 0, top: DEVICE.header, width: SCREEN.w, height: screenH, overflow: "hidden", backgroundColor: "#5a6172" }}>
        {/* Real HelloWokil homepage (signed out), bottom of the first phone screen. */}
        {mode < 1 ? (
          <div style={{ position: "absolute", inset: 0, opacity: 1 - mode, translate: `${-mode * 35}% 0px` }}>
            <Img
              src={staticFile("hellowokil-home-mobile.png")}
              style={{ position: "absolute", left: 0, top: -HOME_OFFSET * HOME.scale, width: HOME.w * HOME.scale }}
            />
            {focused ? (
              <Img
                src={staticFile("reels/moot-court/typing/01-empty.png")}
                style={{ position: "absolute", left: 0, top: (HOME.focusStripY - HOME_OFFSET) * HOME.scale, width: HOME.w * HOME.scale }}
              />
            ) : null}
            {tap > 0 && tap < 1 ? (
              <div
                style={{
                  position: "absolute",
                  left: (field.cx - 170) * HOME.scale - 60,
                  top: (field.cy - HOME_OFFSET) * HOME.scale - 60,
                  width: 120,
                  height: 120,
                  borderRadius: 60,
                  border: `5px solid ${colors.brass}`,
                  backgroundColor: "rgba(217,183,121,.25)",
                  opacity: 1 - tap,
                  scale: String(0.4 + tap * 0.9),
                }}
              />
            ) : null}
          </div>
        ) : null}

        {/* Official PDF page, same device frame. */}
        {mode > 0 ? (
          <div style={{ position: "absolute", inset: 0, translate: `${(1 - mode) * 100}% 0px` }}>
            <Img
              src={staticFile(`reels/constitution-rights/source/${pg.file}`)}
              style={{ position: "absolute", left: -PDF_LEFT * s, top: -scrollTop * s, width: 2480 * s, height: 3508 * s }}
            />
            {marks.map((mk, i) => {
              const x0 = mk.box.words[0][0];
              const x1 = mk.box.words[mk.box.words.length - 1][1];
              return (
                <div key={i}>
                  {mk.to !== null && mk.to > x0 ? (
                    <div
                      style={{
                        position: "absolute",
                        left: toScreenX(x0 - 12),
                        top: toScreenY(mk.box.top - 30),
                        width: (mk.to - x0 + 24) * s,
                        height: (mk.box.bottom - mk.box.top + 46) * s,
                        borderRadius: 8,
                        backgroundColor: "#f3c94f",
                        mixBlendMode: "multiply",
                        opacity: 0.9 * (1 - (mk.dim ?? 0) * 0.6),
                      }}
                    />
                  ) : null}
                  {(mk.underline ?? 0) > 0 ? (
                    <div
                      style={{
                        position: "absolute",
                        left: toScreenX(x0 - 8),
                        top: toScreenY(mk.box.bottom + 18),
                        width: (x1 - x0 + 16) * s * (mk.underline ?? 0),
                        height: 7,
                        borderRadius: 4,
                        backgroundColor: colors.brassInk,
                      }}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
};
