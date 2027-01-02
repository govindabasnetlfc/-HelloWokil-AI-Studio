"""Split a one-mic recording into voice and the rest with Demucs (free, runs here; nothing is uploaded).
usage: separate.py <mix 44.1 kHz stereo.wav> <folder with the model files> <work dir>   -> v.wav, g.wav
Models: dl.fbaipublicfiles.com/demucs/hybrid_transformer/ 04573f0d-f3cf25b2.th and 955717e8-8726e21a.th"""
import sys,torch,soundfile as sf
from demucs.states import load_model
from demucs.apply import apply_model
mix,M,W=sys.argv[1:]; x,sr=sf.read(mix,dtype='float32'); assert sr==44100; x=torch.from_numpy(x.T.copy()); ref=x.mean(0); mu,sd=ref.mean(),ref.std(); z=((x-mu)/sd)[None]; v=0
for f,shifts in(('04573f0d-f3cf25b2.th',2),('955717e8-8726e21a.th',1)):
    m=load_model(torch.load(f'{M}/{f}',map_location='cpu',weights_only=False)); m.eval(); torch.manual_seed(1)
    with torch.no_grad(): y=apply_model(m,z,shifts=shifts,split=True,overlap=.25,device='cpu')[0]
    v=v+(y[m.sources.index('vocals')]*sd+mu/4).mean(0).numpy()/2
sf.write(f'{W}/v.wav',v,sr,subtype='FLOAT'); sf.write(f'{W}/g.wav',x.mean(0).numpy()-v,sr,subtype='FLOAT')
