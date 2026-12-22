import json
W=json.load(open("src/reels/internet-4g/words.json"))["words"]
line=[]
for w in W:
    if w["p"] and line: print(f"{line[0]['s']:.2f}-{line[-1]['e']:.2f}", " ".join(x["w"] for x in line)); line=[]
    line.append(w)
print(f"{line[0]['s']:.2f}-{line[-1]['e']:.2f}", " ".join(x["w"] for x in line))
