# Replace one sentence of the raw narration with a NEW sentence (different words) from a separate
# take of the same voice and settings. Cuts sit inside real silences; alignment is rebuilt with the
# new characters and every later character is shifted by the length change.
import json, sys, subprocess, numpy as np, wave, re, tempfile
_T = tempfile.mkdtemp()
D, NEW, OLD, NEWS = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
SR = 44100
def dec(p):
    subprocess.run(["ffmpeg","-v","error","-y","-i",p,"-ac","1","-ar",str(SR),"-c:a","pcm_s16le",_T+"/s.wav"],check=True)
    w=wave.open(_T+"/s.wav"); return np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)
def sil(p):
    e=subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",p,"-af","silencedetect=noise=-40dB:d=0.08","-f","null","-"],capture_output=True,text=True).stderr
    return [(float(a),float(b)) for a,b in re.findall(r"silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)",e)]
raw=dec(f"{D}/audio-raw.mp3"); new=dec(f"{NEW}/audio.mp3")
R=json.load(open(f"{D}/alignment-raw.json")); N=json.load(open(f"{NEW}/alignment.json"))
def find(al,s):
    c=''.join(al['characters']); i=c.find(s); assert i>=0, s; return i, i+len(s)-1
a=R['alignment']; i0,i1=find(a,OLD); j0,j1=find(N,NEWS)
s0=a['character_start_times_seconds'][i0]; e0=a['character_end_times_seconds'][i1-1]
gs=sil(f"{D}/audio-raw.mp3")
before=max((g for g in gs if g[1]<=s0+0.25),key=lambda g:g[1]); after=min((g for g in gs if g[0]>=e0-0.25),key=lambda g:g[0])
rs,re_=before[1],after[0]
A=(before[0]+before[1])/2; B=(after[0]+after[1])/2
env=np.convolve(np.abs(new),np.ones(441)/441,'same'); thr=10**(-40/20)*32768
idx=np.where(env>thr)[0]; ns,ne=idx[0]/SR,idx[-1]/SR
seg=new[int(ns*SR):int(ne*SR)]
g=np.sqrt(np.mean(raw[int(rs*SR):int(re_*SR)]**2))/np.sqrt(np.mean(seg**2)); seg=seg*g
out=np.concatenate([raw[:int(A*SR)],np.zeros(int((rs-A)*SR),np.float32),seg,np.zeros(int((B-re_)*SR),np.float32),raw[int(B*SR):]])
delta=(ne-ns)-(re_-rs); off=rs-ns
def rebuild(al,i0,i1):
    ch,st,en=al['characters'],al['character_start_times_seconds'],al['character_end_times_seconds']
    nch=N['characters'][j0:j1+1]
    nst=[max(rs,t+off) for t in N['character_start_times_seconds'][j0:j1+1]]
    nen=[min(re_+delta+(B-re_),t+off) for t in N['character_end_times_seconds'][j0:j1+1]]
    al['characters']=ch[:i0]+nch+ch[i1+1:]
    al['character_start_times_seconds']=st[:i0]+nst+[t+delta for t in st[i1+1:]]
    al['character_end_times_seconds']=en[:i0]+nen+[t+delta for t in en[i1+1:]]
rebuild(a,i0,i1)
na=R['normalized_alignment']; m0,m1=find(na,OLD); rebuild(na,m0,m1)
json.dump(R,open(f"{D}/alignment-raw.json","w"),ensure_ascii=False)
w=wave.open(_T+"/o.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.clip(out,-32768,32767).astype(np.int16).tobytes()); w.close()
subprocess.run(["ffmpeg","-v","error","-y","-i",_T+"/o.wav","-c:a","libmp3lame","-b:a","192k",f"{D}/audio-raw.mp3"],check=True)
print(f"raw {rs:.2f}-{re_:.2f}s ({re_-rs:.2f}s) -> take {ns:.2f}-{ne:.2f}s ({ne-ns:.2f}s); gain {g:.2f}; later audio {delta:+.3f}s")
