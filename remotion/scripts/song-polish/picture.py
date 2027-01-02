"""Move the picture with the same time map as the sound, so the lips stay on the words.
usage: picture.py <source video> <work dir> <plan.json> <sound.wav> <out.mp4>"""
import sys,json,subprocess as sp,numpy as np
V,W,P,A,O=sys.argv[1:]; plan=json.load(open(P)); tm=json.load(open(f'{W}/timemap.json')); w,h=1080,1920; fps=30
LOOK="zscale=p=bt709:t=arib-std-b67:m=bt709:r=tv,format=yuv420p,eq=saturation=0.95:contrast=1.08:gamma=0.98,fps=30"
L=plan['anchors'][-1][1]-plan['anchors'][0][1]+plan['tail']+plan['lead']; n=int(round(L*fps)); ss=max(0,plan['range'][0]-1)
want=[int(round((np.interp(k/fps-plan['lead'],tm['dst'],tm['src'])-ss)*fps)) for k in range(n)]
dec=sp.Popen(['ffmpeg','-v','error','-ss',str(ss),'-i',V,'-t',str(want[-1]/fps+1),'-an','-vf',LOOK,'-f','rawvideo','-pix_fmt','yuv420p','-'],stdout=sp.PIPE)
enc=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-s',f'{w}x{h}','-r',str(fps),'-i','-','-i',A,'-map','0:v','-map','1:a','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart','-t',f'{n/fps:.4f}',O],stdin=sp.PIPE)
size=w*h*3//2; i=-1; buf=b''
for k in want:
    while i<k:
        b=dec.stdout.read(size)
        if len(b)<size: break
        buf=b; i+=1
    enc.stdin.write(buf)
enc.stdin.close(); enc.wait(); dec.kill(); print('frames',n,'skipped',sum(max(0,b-a-1) for a,b in zip(want,want[1:])),'held',sum(a==b for a,b in zip(want,want[1:])))
