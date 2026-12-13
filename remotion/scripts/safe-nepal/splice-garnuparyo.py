# Explicit-time splice: replace the tail of two sentences of the Safe Nepal take with new takes.
import json, subprocess, numpy as np, wave, tempfile, sys
T=tempfile.mkdtemp(); SR=44100; N="public/narration/safe-nepal"
def dec(p):
    subprocess.run(["ffmpeg","-v","error","-y","-i",p,"-ac","1","-ar",str(SR),"-c:a","pcm_s16le",T+"/s.wav"],check=True)
    w=wave.open(T+"/s.wav"); return np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)
raw=dec(f"{N}/take-raw/audio.mp3"); A=json.load(open(f"{N}/take-raw/alignment.json"))
# (dir, old text, new text, silence before in raw, silence after in raw, silence before in new take, voiced end in new take)
JOBS=[("l2","अपराध गरेपछि उम्किन सक्दिनँ भन्ने डर पैदा गर।","अपराध गरेपछि उम्किन सक्दिनँ भन्ने डर पैदा गर्नुपर्‍यो।",(97.197,97.4816),(100.429,100.758),(3.64088,3.75272),7.11018),
      ("l1","school र hostel मा background check अनिवार्य गर।","school र hostel मा background check अनिवार्य गर्नुपर्‍यो।",(84.9677,85.1763),(87.6569,87.9215),(2.83059,3.22424),6.05701)]
total=0
for d,old,news,sb,sa,nb,ne in JOBS:  # later line first, so earlier times stay valid
    new=dec(f"{N}/fix-garnuparyo/{d}/audio.mp3"); Nn=json.load(open(f"{N}/fix-garnuparyo/{d}/alignment.json"))
    rs,re_=sb[1],sa[0]; a=(sb[0]+sb[1])/2; b=(sa[0]+sa[1])/2; ns=nb[1]
    seg=new[int(ns*SR):int(ne*SR)]
    g=np.sqrt(np.mean(raw[int(rs*SR):int(re_*SR)]**2))/np.sqrt(np.mean(seg**2)); seg=seg*g
    fade=int(0.01*SR); seg[:fade]*=np.linspace(0,1,fade); seg[-fade:]*=np.linspace(1,0,fade)
    raw=np.concatenate([raw[:int(a*SR)],np.zeros(int((rs-a)*SR),np.float32),seg,np.zeros(int((b-re_)*SR),np.float32),raw[int(b*SR):]])
    delta=(len(seg)/SR)-(re_-rs); off=rs-ns; total+=delta
    c=''.join(A['characters']); i0=c.find(old); assert i0>=0 and c.count(old)==1, old; i1=i0+len(old)
    cn=''.join(Nn['characters']); j0=cn.find(news); assert j0>=0, news; j1=j0+len(news)
    st,en=A['character_start_times_seconds'],A['character_end_times_seconds']
    A['characters']=A['characters'][:i0]+Nn['characters'][j0:j1]+A['characters'][i1:]
    A['character_start_times_seconds']=st[:i0]+[max(rs,t+off) for t in Nn['character_start_times_seconds'][j0:j1]]+[t+delta for t in st[i1:]]
    A['character_end_times_seconds']=en[:i0]+[min(re_+delta,t+off) for t in Nn['character_end_times_seconds'][j0:j1]]+[t+delta for t in en[i1:]]
    print(f"{d}: raw {rs:.2f}-{re_:.2f} -> new {ns:.2f}-{ne:.2f}, gain {g:.2f}, later audio {delta:+.3f}s")
A["edit_note"]="v2.2: the endings of 'background check अनिवार्य गर।' and '…डर पैदा गर।' replaced with 'गर्नुपर्‍यो।' from fix-garnuparyo/l1, l2 (same voice and settings; cuts inside real silences)."
json.dump(A,open(f"{N}/take-final/alignment.json","w"),ensure_ascii=False)
w=wave.open(f"{N}/take-final/audio.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.clip(raw,-32768,32767).astype(np.int16).tobytes()); w.close()
print(f"total {total:+.3f}s, new length {len(raw)/SR:.3f}s")
