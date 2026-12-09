# Remove the HelloWokil app's own "name · email · date" watermark layer from launch captures
# (opacity .055, fixed, z 9998; it shows on मस्यौदा, मुद्दा and अनुसन्धान pages). The layer is rendered
# exactly with scripts/tools/watermark-mask.cjs, then its blend is inverted with a locally fitted
# strength, so areas under a modal are left as they are. New captures strip the email at source
# (hellowokil-app.cjs), so this is only for captures made before 9 Dec 2026.
#   python3 scripts/tools/strip-watermark.py mask.png in.png out.png [in2.png out2.png ...]
import numpy as np, sys
from PIL import Image

m=1-np.asarray(Image.open(sys.argv[1]).convert('L'),dtype=np.float32)/255
def box(x, r):
    k=2*r+1
    p=np.pad(x,((r+1,r),(r+1,r)),mode='edge').astype(np.float64)
    c=p.cumsum(0).cumsum(1)
    return ((c[k:,k:]-c[:-k,k:]-c[k:,:-k]+c[:-k,:-k])/(k*k)).astype(np.float32)
def nconv(arr, w, r):
    return box(arr*w,r)/np.maximum(box(w,r),1e-3)
c=np.array([9,9,7],dtype=np.float32)
w=(m<0.02).astype(np.float32)
for src,dst in zip(sys.argv[2::2],sys.argv[3::2]):
    rgb=np.asarray(Image.open(src).convert('RGB'),dtype=np.float32)
    g=rgb.mean(2)
    bg=nconv(g,w,5); v=nconv((g-bg)**2,w,5)
    sel=((m>0.15)&(v<3)).astype(np.float32)
    d=bg-g; q=m*(bg-8)
    num=box(d*q*sel,90); den=box(q*q*sel,90); cnt=box(sel,90)
    Ag=float((d*q*sel).sum()/max((q*q*sel).sum(),1e-6))
    A=np.where(cnt>0.004, num/np.maximum(den,1e-6), Ag)
    A=np.clip(box(A.astype(np.float32),40),0,0.056)
    am=(A*m)[...,None]
    out=(rgb-c*am)/(1-am)
    Image.fromarray(np.clip(out+0.5,0,255).astype(np.uint8)).save(dst)
    print(f"{Ag:.4f} {src.split('launch-capture/')[-1]}")
