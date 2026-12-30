# SRT for the data-security video, with the same page rule as src/reels/data-security/Captions.tsx.
#   python3 scripts/data-security/srt.py  (from remotion/)
import json, re
W = json.load(open('src/reels/data-security/words.json'))['words']
MAX = 58
isEnd = lambda w: re.search(r'([।?!]|…)[”"]?$', w)
JOINED = re.compile(r'^(को|मा|मै|ले|लाई|बाट|हरू|छ|त|र|नै|पनि)$')
en = lambda w: re.fullmatch(r'[\x00-\x7F]+', w)
sent, cur = [], []
for w in W:
    cur.append(w)
    if isEnd(w['w']): sent.append(cur); cur = []
if cur: sent.append(cur)
L = lambda ws: sum(len(x['w']) + 1 for x in ws) - 1
def split(ws):
    if L(ws) <= MAX or len(ws) < 2: return [ws]
    tot, best, bs, acc = L(ws), 1, 1e9, 0
    for i in range(1, len(ws)):
        acc += len(ws[i - 1]['w']) + 1
        sc = abs(acc - tot / 2) - (10 if ws[i - 1]['w'].endswith(',') else 0) + (30 if JOINED.match(ws[i]['w']) else 0) + (40 if en(ws[i]['w']) and en(ws[i - 1]['w']) else 0)
        if sc < bs: bs, best = sc, i
    return split(ws[:best]) + split(ws[best:])
P = [p for s in sent for p in split(s)]
ts = lambda s: (lambda ms: f"{ms // 3600000:02d}:{ms % 3600000 // 60000:02d}:{ms % 60000 // 1000:02d},{ms % 1000:03d}")(round(s * 1000))
out = []
for i, p in enumerate(P):
    e = p[-1]['e'] + 0.8
    if i + 1 < len(P): e = min(P[i + 1][0]['s'] - 0.05, e)
    out.append(f"{i + 1}\n{ts(p[0]['s'])} --> {ts(e)}\n{' '.join(x['w'] for x in p)}\n")
open('../exports/data-security/HelloWokil-Data-Security.srt', 'w', encoding='utf-8').write('\n'.join(out))
print(len(P), 'captions')
