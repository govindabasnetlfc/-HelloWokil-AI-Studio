"""Voice + guitar recorded on one phone mic: tune the voice lightly, steady the bars, clean, mix.
Input: v.wav / g.wav (Demucs voice and the rest, 44.1 kHz). usage: polish.py <plan.json> <work dir> <out.wav>"""
import json,sys,numpy as np,soundfile as sf,parselmouth,pedalboard as pb
from parselmouth.praat import call
from scipy.signal import stft,istft,butter,sosfiltfilt
from scipy.ndimage import uniform_filter1d,gaussian_filter1d,percentile_filter
plan=json.load(open(sys.argv[1])); W=sys.argv[2]; out=sys.argv[3]; sr=44100
a0,a1=plan['range']; pad=.6
def load(n): x=sf.read(f'{W}/{n}.wav')[0]; return x.mean(1) if x.ndim>1 else x
V,G=load('v'),load('g')
def denoise(x,pct,floor_db,over=1.6,n=4096,h=1024,local=0):
    """Steady-noise reduction: noise per bin from the quietest frames of the whole song, smooth gains, no pumping."""
    f,t,Z=stft(x,sr,nperseg=n,noverlap=n-h); P=np.abs(Z)**2; N=np.percentile(uniform_filter1d(P,5,axis=1),pct,axis=1); N=gaussian_filter1d(np.log(N+1e-20),6); N=np.exp(N)[:,None]*over
    N=np.repeat(N,P.shape[1],1)
    if local:                                   # strings are thin lines: what lies between them is noise
        Q=uniform_filter1d(P,3,axis=1); N=np.maximum(N,local*percentile_filter(Q[:1500],45,size=(41,1))) if len(Q)<=1500 else np.vstack([np.maximum(N[:1500],local*percentile_filter(Q[:1500],45,size=(41,1))),N[1500:]])
    fl=10**(floor_db/20); g=np.zeros_like(P); prev=np.zeros(len(f)); G0=np.ones(len(f))
    for i in range(P.shape[1]):
        post=P[:,i]/N[:,i]; pri=.94*G0**2*prev+.06*np.maximum(post-1,0); pri=np.maximum(pri,.25*np.maximum(post-2,0)); G0=pri/(1+pri); prev=post; g[:,i]=G0
    g=np.maximum(gaussian_filter1d(g,.8,axis=0),fl); return istft(Z*g,sr,nperseg=n,noverlap=n-h)[1][:len(x)]
v=denoise(V,20,-16); g=denoise(G,8,-17,over=3.,local=2.2)
i0,i1=int((a0-pad)*sr),int((a1+pad)*sr); v,g=v[i0:i1].copy(),g[i0:i1].copy(); T=np.arange(len(v))/sr+a0-pad
# 1. keep the voice layer only where he sings
gate=np.zeros(len(v))
for a,b in plan['sung']: gate[(T>=a)&(T<=b)]=1
v*=np.clip(gaussian_filter1d(gate,int(.018*sr)),0,1)
# 2. light tuning (PSOLA keeps the voice's own texture)
snd=parselmouth.Sound(v,sr); man=call(snd,'To Manipulation',.005,85,420); pt=call(man,'Extract pitch tier'); n=call(pt,'Get number of points')
tp=np.array([call(pt,'Get time from index',k+1) for k in range(n)]); fp=np.array([call(pt,'Get value at index',k+1) for k in range(n)]); ta=tp+a0-pad
REF=plan['ref_hz']; c=1200*np.log2(fp/REF); sh=np.full(n,np.nan); new=c.copy(); K=plan['strength']
for s in plan['notes']:
    m=(ta>=s['a'])&(ta<=s['b'])
    if m.sum()<4: continue
    u=c[m]; slow=gaussian_filter1d(u,min(9,len(u)/5)); med=np.median(u[len(u)//5:-max(1,len(u)//8)]); tgt=s['to']*100
    glide=np.ones(len(u))                       # his own slide into the note stays
    new[m]=u+K*(tgt-med)+plan['steady']*(med-slow)*(abs(slow-med)<80); sh[m]=new[m]-u
ok=~np.isnan(sh); d=np.interp(ta,ta[ok],sh[ok]); d=gaussian_filter1d(d,2.5); new=c+d
call(pt,'Remove points between',0,snd.xmax)
for a,z in zip(tp,REF*2**(new/1200)): call(pt,'Add point',float(a),float(z))
call([pt,man],'Replace pitch tier'); vt=call(man,'Get resynthesis (overlap-add)').values[0]; vt=np.pad(vt,(0,max(0,len(v)-len(vt))))[:len(v)]
np.savez(f'{W}/tuned.npz',t=ta,old=c,new=new)
# 3. one time map for voice, guitar and picture: every bar the same length
A=np.array(plan['anchors']); src,dst=A[:,0],A[:,1]; ss=np.r_[a0-pad,src,a1+pad]; dd=np.r_[dst[0]-(src[0]-a0+pad),dst,dst[-1]+(a1+pad-src[-1])]
keep=np.r_[True,np.diff(ss)>1e-3]; ss,dd=ss[keep],dd[keep]
fac=np.empty(len(v))
for p,q,r,s in zip(ss,ss[1:],dd,dd[1:]): fac[(T>=p)&(T<=q+1e-6)]=(q-p)/(s-r)      # speed: >1 is shorter
fac=gaussian_filter1d(fac,int(.012*sr))
def warp(x,**k): return pb.time_stretch(x.astype('f4')[None],sr,stretch_factor=fac,high_quality=True,**k)[0]
vw=warp(vt,transient_mode='smooth',preserve_formants=True); gw=warp(g,transient_mode='crisp')
off=int((-dd[0]-plan['lead'])*sr); L=int((dst[-1]-dst[0]+plan['tail']+plan['lead'])*sr); vw=np.pad(vw,(0,sr))[off:off+L]; gw=np.pad(gw,(0,sr))[off:off+L]
sf.write(f'{W}/vw.wav',vw,sr,subtype='FLOAT'); sf.write(f'{W}/gw.wav',gw,sr,subtype='FLOAT'); json.dump({'src':ss.tolist(),'dst':dd.tolist()},open(f'{W}/timemap.json','w'))
# 4. tone and space
def rms(x): y=x[np.abs(x)>np.abs(x).max()*.02]; return y.std()
vw=vw/rms(vw)*.10; gw=gw/rms(gw)*.10
C=pb
voice=C.Pedalboard([C.HighpassFilter(95),C.HighpassFilter(95),C.PeakFilter(260,-2.5,.9),C.PeakFilter(900,-1.5,1.),C.PeakFilter(3100,3.5,.8),C.HighShelfFilter(8000,4.5),C.Compressor(-22,3.,8,110),C.Compressor(-14,2.,2,60),C.Gain(3)])(vw[None].astype('f4'),sr)[0]
h=sosfiltfilt(butter(4,[5200,9500],'band',fs=sr,output='sos'),voice); e=np.sqrt(np.maximum(uniform_filter1d(h*h,int(.006*sr)),0)); th=np.percentile(e,93); voice=voice-h*(1-np.minimum(1,(th/np.maximum(e,1e-9))**.7))   # de-ess
gw=sosfiltfilt(butter(4,plan['guitar_low'],'high',fs=sr,output='sos'),gw)      # steep: rumble goes, the lowest string stays
hp=sosfiltfilt(butter(2,1100,'high',fs=sr,output='sos'),gw); spark=np.tanh(hp/ (hp.std()+1e-9)*.9)*hp.std(); spark=sosfiltfilt(butter(2,2600,'high',fs=sr,output='sos'),spark)
guitar=C.Pedalboard([C.PeakFilter(330,-2.,1.),C.PeakFilter(1500,-2.,1.2),C.HighShelfFilter(2600,6.),C.Compressor(-20,2.2,18,160),C.Gain(1)])((gw+.35*spark)[None].astype('f4'),sr)[0]
def room(x,size,damp,pre): y=np.pad(x,(int(pre*sr),0))[:len(x)]; return C.Pedalboard([C.HighpassFilter(220),C.Reverb(room_size=size,damping=damp,wet_level=1,dry_level=0,width=1.),C.LowpassFilter(7500)])(np.stack([y,y]).astype('f4'),sr)
M=plan['mix']; db=lambda q:10**(q/20)
mix=np.stack([voice,voice])*db(M['voice'])+np.stack([guitar,guitar])*db(M['guitar'])+room(voice,.55,.45,.028)*db(M['voice_room'])+room(guitar,.4,.55,.012)*db(M['guitar_room'])
t=np.arange(mix.shape[1])/sr; mix*=np.clip(t/.05,0,1)*np.clip((t[-1]-t)/plan['fade'],0,1)**1.5
mix=C.Pedalboard([C.Compressor(-16,1.6,25,180)])(mix.astype('f4'),sr); sf.write(out,mix.T*.5/np.abs(mix).max(),sr,subtype='FLOAT')
print('length',round(mix.shape[1]/sr,3),'voice shift range',np.round([d.min(),d.max()]),'speed range',fac.min().round(3),fac.max().round(3))
