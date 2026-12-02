import { interpolate } from "remotion";
import { colors, fonts, glass } from "../../brand";
import { Connector, PersonCard, type Who } from "./People";
import { PERSON, pop, ramp } from "./layout";

// Scene 5 ("फरक यही हो"): both flows on one screen, no new paragraph.
// Top: पक्राउको कारण -> both people (Article 20(1), "कुनै पनि व्यक्तिलाई").
// Bottom: धारा २७ अन्तर्गत सूचना माग्ने हक -> the Nepali citizen only (Article 27,
// "प्रत्येक नागरिकलाई"). The tourist simply has no line; no cross, no red.
const MINI = 0.68;
const PANELS = [
  { top: 268, tag: "धारा २०(१) · “कुनै पनि व्यक्तिलाई”", card: "पक्राउको कारण", to: ["citizen", "tourist"] as Who[] },
  { top: 898, tag: "धारा २७ · “प्रत्येक नागरिकलाई”", card: "धारा २७ अन्तर्गत सूचना माग्ने हक", to: ["citizen"] as Who[] },
];
const PANEL_H = 600;

export const Recap: React.FC<{ f: number; at: number; personAt: number; citizenAt: number; exit?: number }> = ({ f, at, personAt, citizenAt }) => {
  const focusTop = ramp(f, personAt - 2, personAt + 8) * (1 - ramp(f, citizenAt - 2, citizenAt + 8));
  const focusBottom = ramp(f, citizenAt - 2, citizenAt + 8);
  return (
    <>
      {PANELS.map((p, i) => {
        const appear = ramp(f, at + i * 6, at + i * 6 + 12);
        const focus = i === 0 ? focusTop : focusBottom;
        const otherFocus = i === 0 ? focusBottom : focusTop;
        const cardY = p.top + 98;
        const cardH = 104;
        const peopleTop = p.top + 262;
        const line = (k: number) => ramp(f, at + 10 + i * 8 + k * 2, at + 22 + i * 8 + k * 2);
        return (
          <div key={i}>
            <div
              style={{
                ...glass,
                position: "absolute",
                left: 40,
                top: p.top,
                width: 1000,
                height: PANEL_H - 24,
                borderRadius: 40,
                opacity: appear * (1 - otherFocus * 0.35),
                translate: `0px ${(1 - appear) * 40}px`,
                border: `${2 + focus * 2}px solid ${focus > 0.05 ? `rgba(217,183,121,${0.3 + focus * 0.7})` : "rgba(255,255,255,0.22)"}`,
                boxShadow: `0 24px 60px -20px rgba(4,10,24,.65), 0 0 ${focus * 70}px ${focus * 4}px rgba(217,183,121,${focus * 0.35})`,
              }}
            />
            <div style={{ opacity: appear * (1 - otherFocus * 0.35) }}>
              <div
                style={{
                  position: "absolute",
                  top: p.top + 30,
                  width: "100%",
                  textAlign: "center",
                  fontFamily: fonts.sans,
                  fontWeight: 700,
                  fontSize: 38,
                  color: colors.brass,
                }}
              >
                {p.tag}
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 540 - (i === 0 ? 300 : 440),
                  width: i === 0 ? 600 : 880,
                  top: cardY,
                  height: cardH,
                  borderRadius: 28,
                  backgroundColor: colors.paper,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: fonts.serif,
                  fontWeight: 700,
                  fontSize: i === 0 ? 52 : 46,
                  color: colors.heading,
                  scale: String(interpolate(pop(f, at + i * 6), [0, 1], [0.9, 1])),
                }}
              >
                {p.card}
              </div>
              {p.to.map((who, k) => (
                <Connector key={who} to={who} progress={line(k)} from={{ x: 540, y: cardY + cardH }} toTop={peopleTop} />
              ))}
              {(["citizen", "tourist"] as Who[]).map((who) => {
                const reached = p.to.includes(who);
                const lit = reached ? ramp(f, at + 20 + i * 8, at + 28 + i * 8) : 0;
                const emphasis = who === "tourist" && i === 0 ? focusTop : who === "citizen" && i === 1 ? focusBottom : 0;
                return (
                  <PersonCard
                    key={who}
                    who={who}
                    appear={appear}
                    lit={lit}
                    pulse={emphasis * 0.05}
                    top={peopleTop}
                    scale={MINI}
                    dim={reached ? 0 : 0.6}
                  />
                );
              })}
            </div>
          </div>
        );
      })}
    </>
  );
};

export const RECAP_PERSON_H = PERSON.h * MINI;
