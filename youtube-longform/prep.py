# mp3/<id>.mp3 와 episode.py 로 wav/ 와 scenes.py 를 만든다
import re,subprocess,numpy as np,soundfile as sf
import sys;sys.path.insert(0,'.')
from episode import TEXT,LABEL,P,FAST
TEMPO,SLOW=.94,.88
import os
os.makedirs('wav',exist_ok=True)
S=[];sr=48000
for k,parts in P.items():
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'mp3/{k}.mp3','-ac','1','-ar',str(sr),'-af','loudnorm=I=-17:TP=-2:LRA=9','t.wav'],check=True)
    a,r=sf.read('t.wav',dtype='float32')
    if r!=sr:raise SystemExit(r)
    h=480;e=np.array([np.sqrt((a[i:i+h]**2).mean()) for i in range(0,len(a)-h,h)]);v=np.where(e>.006)[0]
    a=a[max(0,v[0]*h-2400):min(len(a),v[-1]*h+h+7200)];e=np.array([np.sqrt((a[i:i+h]**2).mean()) for i in range(0,len(a)-h,h)])
    T=TEXT[k]
    if len(parts)==1:seg=[(a,T)]
    else:
        n=T.index(parts[0][3])+len(parts[0][3]);x=n/len(T);runs=[];s=None
        for i,q in enumerate(np.r_[e,1]):
            if q<.008:s=i if s is None else s
            elif s is not None:
                if i-s>12:runs.append((s,i))
                s=None
        c=[r for r in runs if abs((r[0]+r[1])/2/len(e)-x)<.16];m=max(c,key=lambda r:r[1]-r[0]);print(k,'cut',round((m[0]+m[1])/2/len(e),2),'expected',round(x,2),'gap',(m[1]-m[0])/100,[(round((r[0]+r[1])/2/len(e),2),(r[1]-r[0])/100) for r in runs])
        seg=[(a[:m[0]*h+4800],T[:n]),(a[max(0,m[1]*h-2400):],T[n:].strip())]
    for j,((w,tx),p) in enumerate(zip(seg,parts)):
        id=k+('ab'[j] if len(parts)>1 else '');lab=LABEL.get(id)
        fd=min(len(w),480);w=w.copy();w[-fd:]*=np.linspace(1,0,fd)
        sf.write('t.wav',w,sr);subprocess.run(['ffmpeg','-v','error','-y','-i','t.wav','-af',f'atempo={SLOW if id in FAST else TEMPO}','-ar',str(sr),f'wav/{id}.wav'],check=True);S.append((id,p[0],p[1],p[2],lab,tx))
        print(id,p[0],round(len(w)/sr,1),'wpm',round(len(tx.split())/len(w)*sr*60),tx[:50])
open('scenes.py','w').write('S='+repr(S))
