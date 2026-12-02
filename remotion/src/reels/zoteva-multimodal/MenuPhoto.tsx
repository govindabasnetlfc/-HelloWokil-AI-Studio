import type React from "react";
import { MENU_FONT, type MenuItem, NAME_W, NAME_X, PHOTO, PRICE_RIGHT, PRICE_W, ROW_Y } from "./menu";
import { Z, zFont, zSerif } from "./zoteva-brand";

// An illustrated "photo" of a café menu card on a wooden table. Drawn at 600 x 520 and scaled by
// the caller. zoom/focus push the camera into the photo; scan/boxes show text recognition.
export const MenuPhoto: React.FC<{
  items: MenuItem[];
  zoom?: number;
  focus?: [number, number];
  scan?: number | null; // local y of the scan line, or null
  scanOpacity?: number;
  boxes?: number[]; // 0..1 per row: recognised text boxes
  dimRows?: number; // 0..1 fades the printed text after it was lifted out
  radius?: number;
}> = ({ items, zoom = 1, focus = [300, 330], scan = null, scanOpacity = 1, boxes = [0, 0, 0], dimRows = 0, radius = 22 }) => {
  return (
    <div style={{ position: "absolute", width: PHOTO.w, height: PHOTO.h, borderRadius: radius, overflow: "hidden", background: "#4a3123" }}>
      <div style={{ position: "absolute", inset: 0, transformOrigin: `${focus[0]}px ${focus[1]}px`, transform: `scale(${zoom})` }}>
        {/* table */}
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(120% 90% at 25% 10%, #8a6247 0%, #5b3d2b 45%, #3a261b 100%)" }} />
        <div style={{ position: "absolute", inset: 0, opacity: 0.18, background: "repeating-linear-gradient(8deg, rgba(0,0,0,.35) 0 2px, transparent 2px 23px)" }} />
        {/* cup on the table */}
        <svg width="170" height="170" viewBox="0 0 170 170" style={{ position: "absolute", right: -46, top: -40 }}>
          <circle cx="85" cy="85" r="70" fill="#f3ede4" />
          <circle cx="85" cy="85" r="56" fill="#6b3f26" />
          <circle cx="85" cy="85" r="56" fill="none" stroke="#3b2316" strokeWidth="5" opacity=".5" />
          <path d="M65 78c10-12 30-12 40 0" stroke="#d9b48c" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".8" />
        </svg>
        {/* paper menu */}
        <div style={{ position: "absolute", left: 34, top: 30, width: 500, height: 462, background: "linear-gradient(180deg, #fffaf0 0%, #f8efdc 100%)", borderRadius: 10, boxShadow: "0 18px 30px -10px rgba(0,0,0,.55), 0 2px 0 rgba(255,255,255,.5) inset" }} />
        <div style={{ position: "absolute", left: 34, width: 500, top: 64, textAlign: "center", fontFamily: zSerif, fontWeight: 700, fontSize: 50, letterSpacing: 2, color: "#3a2618" }}>
          CAFÉ MENU
        </div>
        <div style={{ position: "absolute", left: 184, width: 200, top: 146, height: 2, background: "#b99a74" }} />
        <div style={{ position: "absolute", left: 34, width: 500, top: 160, textAlign: "center", fontFamily: zSerif, fontSize: 22, letterSpacing: 6, color: "#8a6a4c" }}>
          TEA · COFFEE
        </div>
        {items.map((m, i) => (
          <div key={m.name} style={{ opacity: 1 - dimRows * 0.55 }}>
            <div style={{ position: "absolute", left: NAME_X, top: ROW_Y[i] - 28, width: NAME_W[i], height: 56, lineHeight: "56px", fontFamily: zFont, fontWeight: 600, fontSize: MENU_FONT, color: "#2a1d14", whiteSpace: "nowrap" }}>
              {m.name}
            </div>
            <div style={{ position: "absolute", left: NAME_X + NAME_W[i] + 8, right: 600 - PRICE_RIGHT + PRICE_W + 10, top: ROW_Y[i] + 8, borderBottom: "3px dotted #b49a7c" }} />
            <div style={{ position: "absolute", left: PRICE_RIGHT - PRICE_W, top: ROW_Y[i] - 28, width: PRICE_W, height: 56, lineHeight: "56px", textAlign: "right", fontFamily: zFont, fontWeight: 700, fontSize: MENU_FONT, color: "#2a1d14", whiteSpace: "nowrap" }}>
              {m.price}
            </div>
          </div>
        ))}
        {/* recognised text boxes */}
        {items.map((m, i) =>
          boxes[i] > 0 ? (
            <div key={`b${m.name}`} style={{ opacity: boxes[i] }}>
              {[
                [NAME_X - 10, NAME_W[i] + 16],
                [PRICE_RIGHT - PRICE_W - 6, PRICE_W + 16],
              ].map(([x, w], k) => (
                <div key={k} style={{ position: "absolute", left: x, top: ROW_Y[i] - 30, width: w, height: 60, border: `3px solid ${Z.violet}`, borderRadius: 10, background: "rgba(79,62,179,.10)", transform: `scale(${0.9 + 0.1 * boxes[i]})` }} />
              ))}
            </div>
          ) : null,
        )}
        {/* scan line */}
        {scan !== null ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: scan - 90, height: 100, opacity: scanOpacity, background: "linear-gradient(180deg, rgba(124,104,232,0) 0%, rgba(124,104,232,.28) 85%, rgba(124,104,232,.0) 100%)" }}>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 10, height: 4, background: "#7C68E8", boxShadow: "0 0 18px 4px rgba(124,104,232,.8)" }} />
          </div>
        ) : null}
        {/* photo glare */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(255,255,255,.10) 45%, rgba(255,255,255,0) 60%)" }} />
      </div>
      <div style={{ position: "absolute", inset: 0, borderRadius: radius, boxShadow: "inset 0 0 60px rgba(0,0,0,.35)" }} />
    </div>
  );
};
