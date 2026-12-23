# Builds the narration-only text for ElevenLabs from the tutorial script (exports/hellowokil-tutorial-script.md):
# drops the on-screen notes, spells numbers and the web address for the voice, writes exports/hellowokil-tutorial-tts.txt.
#   python3 remotion/scripts/tutorial/make-tts-text.py
import re, pathlib
root = pathlib.Path(__file__).resolve().parents[3]
s = (root / "exports/hellowokil-tutorial-script.md").read_text()
start = s.index("## भाग १")
# The parts end at the first "## " heading that is not a part ("## भाग …"), e.g. the checks section.
body = s[start:start + re.search(r"\n## (?!भाग)", s[start:]).start()]
out = []
for block in re.split(r"\n## ", "\n" + body)[1:]:
    paras = []
    for ln in block.split("\n")[1:]:
        t = ln.strip()
        if not t or t.startswith("**स्क्रिनमा") or t.startswith("**याद") or t == "---":
            continue
        t = re.sub(r"^- \*\*(.+?)\*\*\s*", r"\1 ", t)
        m = re.match(r"^(\d)\. (.*)", t)
        if m:
            t = {"1": "एक:", "2": "दुई:", "3": "तीन:", "4": "चार:"}[m.group(1)] + " " + m.group(2)
        paras.append(t)
    out.append("\n\n".join(paras))
txt = "\n\n".join(out)
for a, b in [("app.hellowokil.com", "एप डट हेलोवकिल डट कम"), ("HelloWokil", "हेलोवकिल"), ('"२०"', '"बीस"'), ("धारा २०", "धारा बीस"), ("दफा २००", "दफा दुई सय"),
             ('"अपराध २००"', '"अपराध दुई सय"'), ("वडा ५", "वडा पाँच"), ("वि.सं. र ई.सं.", "विक्रम संवत र इस्वी संवत"),
             ('"मिति / म्याद"', '"मिति म्याद"'), ('"PDF / छाप्नुहोस्"', '"PDF वा छाप्नुहोस्"'), ('"Google / फोन पात्रो"', '"Google वा फोन पात्रो"'), ("रोपनी–आना", "रोपनी आना"),
             ("बिघा–कट्ठा", "बिघा कट्ठा"), ('"', ""), ("?:", "?"), ("हेलोवकिल मा", "हेलोवकिलमा"), ("हेलोवकिल को", "हेलोवकिलको"),
             ("हेलोवकिल ले", "हेलोवकिलले"), ("हेलोवकिल सँग", "हेलोवकिलसँग"), ("डट कम मा", "डट कममा")]:
    txt = txt.replace(a, b)
txt = re.sub(r"[ ]+", " ", txt).strip() + "\n"
(root / "exports/hellowokil-tutorial-tts.txt").write_text(txt)
left = re.findall(r"[०-९0-9]+", txt)
print(f"{len(txt)} characters, {len(txt.split())} words; digits left: {left}")
