# 세로 쇼츠(1080x1920). 작업 폴더의 short_episode.py, img/, smp3/, music.mp3 로 short.mp4 를 만든다. 'still' 은 미리보기만.
import sys,os;sys.path[:0]=['.',os.path.dirname(os.path.abspath(__file__))]
import subprocess,textwrap,numpy as np,cv2,soundfile as sf
from PIL import Image,ImageDraw
from short_episode import TITLE,S,END
os.makedirs('swav',exist_ok=True);sr=48000;F=25;TEMPO=.95;LEAD,TAIL=.2,.35
W,H,CY,CH=1080,1920,430,1010
def load(k):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'smp3/{k}.mp3','-ac','1','-ar',str(sr),'-af',f'atempo={TEMPO},loudnorm=I=-17:TP=-2:LRA=9','t.wav'],check=True)
    a,_=sf.read('t.wav',dtype='float32');h=480;e=np.array([np.sqrt((a[i:i+h]**2).mean()) for i in range(0,len(a)-h,h)]);v=np.where(e>.006)[0]
    return a[max(0,v[0]*h-2400):v[-1]*h+h+4800]
A=[load(s[0]) for s in S]
import render as Rr
from render import pf,la,NAVY,CREAM,GOLD,ease,diagram
D=[round((len(a)/sr+LEAD+TAIL)*F) for a in A]+[round(END[3]*F)]
def wrap(d,t,f,w):
    o=[];c=''
    for x in t.split():
        if d.textlength((c+' '+x).strip(),f)>w:o.append(c);c=x
        else:c=(c+' '+x).strip()
    return o+[c]
def page(text,sub=None):
    im=Image.new('RGB',(W,H),NAVY);d=ImageDraw.Draw(im);f=pf(84);y=150
    for l in TITLE.split('\n'):d.text((70,y),l,CREAM,f);y+=104
    d.rectangle((73,y+18,173,y+24),fill=GOLD)
    f=la(54,1);y=CY+CH+45
    for l in wrap(d,text,f,900):d.text((70,y),l,CREAM,f);y+=70
    if sub:d.text((70,y+8),sub,GOLD,la(50,1))
    return np.asarray(im)
def crop(name,cx,z,cy=.5):
    a=np.asarray(Image.open(f'img/{name}.jpg').convert('RGB'));h,w=a.shape[:2];hh=h/z;ww=hh*W/CH
    if ww>w:ww=w;hh=ww*CH/W
    x=min(max(cx*w-ww/2,0),w-ww);y=min(max(cy*h-hh/2,0),h-hh);k=ww/W
    return cv2.warpAffine(a,np.float32([[k,0,x],[0,k,y]]),(W,CH),flags=cv2.INTER_AREA|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
C={}
def chunks(t):
    f=la(54,1);d=ImageDraw.Draw(Image.new('RGB',(9,9)));L=wrap(d,t,f,900);return [' '.join(L[i:i+3]) for i in range(0,len(L),3)]
def frame(i,j):
    t=j/F;T=D[i]/F
    if i==len(S):text,sub,ims=END[0],END[1],[END[2]]
    else:text,sub,ims=S[i][1],None,S[i][2]
    ch=chunks(text);n=[len(x) for x in ch];u=t/T*sum(n);q=0
    while q<len(ch)-1 and u>sum(n[:q+1]):q+=1
    k=(i,q)
    if k not in C:C[k]=page(ch[q],sub)
    f=C[k].copy();m=min(int(t/T*len(ims)),len(ims)-1);g=ims[m]
    if isinstance(g,str):c=diagram(g,t,T)[40:1050,20:1040];c=cv2.resize(c,(W,round(1010*W/1020)))[:CH]
    else:
        p=(t/T*len(ims)-m);c=crop(g[0],g[1],g[2]*(1+.07*p),g[3] if len(g)>3 else .5)
    f[CY:CY+CH]=c;return f
if __name__=='__main__':
    if sys.argv[1:]==['still']:
        o=[Image.fromarray(frame(i,int(D[i]*.9))).resize((360,640)) for i in range(len(D))];b=Image.new('RGB',(365*len(o),640))
        for i,x in enumerate(o):b.paste(x,(365*i,0))
        b.save('short.jpg');print(sum(D)/F);sys.exit()
    N=[]
    for a,d in zip(A+[np.zeros(1,np.float32)],D):
        b=np.zeros(round(d/F*sr),np.float32);o=int(LEAD*sr);b[o:o+len(a)]=a[:len(b)-o];N.append(b)
    sf.write('snarr.wav',np.concatenate(N),sr);T=sum(D)/F
    fc=f"[1]loudnorm=I=-16:TP=-2:LRA=9,aresample=48000,aformat=channel_layouts=stereo[n];[2]loudnorm=I=-24:TP=-6,volume=-12dB,aresample=48000,aformat=channel_layouts=stereo,atrim=0:{T},afade=t=out:st={T-3}:d=3[m];[n][m]amix=inputs=2:normalize=0:duration=first[a]"
    p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(F),'-i','-','-i','snarr.wav','-i','music.mp3','-filter_complex',fc,'-map','0:v','-map','[a]','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','short.mp4'],stdin=subprocess.PIPE)
    last=None
    for i,d in enumerate(D):
        for j in range(d):
            f=frame(i,j)
            if last is not None and j<8:f=(last*(1-(j+1)/9)+f*((j+1)/9)).astype(np.uint8)
            p.stdin.write(f.tobytes())
        last=f.astype(np.float32)
    p.stdin.close();p.wait();print(T)
