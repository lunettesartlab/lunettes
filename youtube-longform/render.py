import sys,os;sys.path.insert(0,'.');HERE=os.path.dirname(os.path.abspath(__file__))
import numpy as np,cv2,subprocess,soundfile as sf
from PIL import Image,ImageDraw,ImageFont
from scenes import S
cv2.setNumThreads(1)
W,H,F=1920,1080,25;LEAD,TAIL,X=.45,.75,.8
NAVY=(27,42,73);RUST=(190,78,48);GOLD=(201,150,50);SKIN=(246,205,168);CREAM=(253,234,205)
LOGOBLUE=(28,55,82);PAPER=(253,241,221);INK=(62,72,96)  # 눈이 편한 크림 종이색 바탕, 부드러운 남색 글자
def pf(s):
    f=ImageFont.truetype(HERE+'/fonts/pf.ttf',s);f.set_variation_by_axes([600]);return f
def la(s,b=0):return ImageFont.truetype(HERE+'/fonts/latob.ttf' if b else HERE+'/fonts/lato.ttf',s)
def dur(i):
    n=sf.info(f'wav/{S[i][0]}.wav').duration+LEAD+TAIL+(2.4 if i==len(S)-1 else 0);return round(n*F)
def base(name):
    im=Image.open(f'img/{name}.jpg').convert('RGB');w,h=im.size
    r=W/H
    if w/h>r: c=int(h*r);im=im.crop(((w-c)//2,0,(w-c)//2+c,h))
    else: c=int(w/r);t=int((h-c)*.5);im=im.crop((0,t,w,t+c))
    return np.asarray(im.resize((2304,1296),Image.LANCZOS))
LG=Image.open(HERE+'/logo.png')
def logo(h):return LG.resize((round(LG.width*h/LG.height),h),Image.LANCZOS)
def chip(h=76):
    # 공식 로고 그대로: 파란 상자(LOGOBLUE)에 금색 글자
    g=logo(h);m=round(h*.29);n=round(h*.22);o=Image.new('RGB',(g.width+2*m,g.height+2*n),LOGOBLUE);o.paste(g,(m,n),g);return np.asarray(o)
def tw(d,t,f,k):return sum(d.textlength(t[i:i+2],f,features=['-liga'])-(d.textlength(t[i+1],f) if i+1<len(t) else 0)+k for i in range(len(t)))
def put(d,x,y,t,f,c,k,lh):
    # 글자 사이 k px, 줄 사이 lh px
    for l in t.split('\n'):
        u=x
        for i,h in enumerate(l):d.text((u,y),h,c,f);u+=tw(d,l[i:i+2],f,k)-(tw(d,l[i+1],f,k) if i+1<len(l) else 0)
        y+=lh
    return y
CHIP=chip()
def ease(t):t=min(max(t,0),1);return t*t*(3-2*t)
def label(l):
    if not l:return None
    kind,h,s=l;o=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(o)
    if kind=='box':
        fh,fs=pf(58),la(42,1);w=max(tw(d,h,fh,1.5),tw(d,s,fs,1))+110
        d.rounded_rectangle((90,776,90+w,990),18,fill=PAPER+(248,))
        put(d,142,794,h,fh,NAVY,1.5,80);put(d,142,910,s,fs,INK,1,60);return np.asarray(o)
    if kind=='cta':
        o.paste(Image.fromarray(chip(150)),(110,150));y=put(d,110,405,h,pf(72),NAVY,1.5,104)
        d.rectangle((113,y+18,203,y+23),fill=GOLD+(255,));put(d,110,y+66,s,la(48,1),INK,1,72);return np.asarray(o)
    x={'side':1080,'left':110,'top':110,'topr':900}[kind];fh,fs=pf(76),la(46,1)
    if kind in('top','topr'):y=80
    else:
        n=h.count('\n')+1;m=(s.count('\n')+1)if s else 0;y=int(540-(n*108+m*68+(80 if s else 0))/2)
    y=put(d,x,y,h,fh,NAVY,1.5,108);d.rectangle((x+3,y+18,x+93,y+23),fill=GOLD+(255,))
    if s:put(d,x,y+66,s,fs,INK,1,68)
    return np.asarray(o)
C={}
def cut(o):
    # 글자가 있는 부분만 섞어서 빨리 그린다
    y,x=np.nonzero(o[...,3]);r=np.s_[y.min():y.max()+1,x.min():x.max()+1];o=o[r];return o[...,:3].astype(np.float32),o[...,3:].astype(np.float32)/255,r
def frame(i,j):
    s=S[i];n=dur(i);t=j/F
    if s[1] not in C:C[s[1]]=base(s[1])
    b=C[s[1]];u=ease(j/n)*.5+j/n*.5;p,q=s[2],s[3];cx,cy,z=[p[m]+(q[m]-p[m])*u for m in range(3)]
    hh=.5/z;cx=min(max(cx,hh),1-hh);cy=min(max(cy,hh),1-hh);k=2304/(W*z)
    M=np.float32([[k,0,(cx-hh)*2304],[0,k,(cy-hh)*1296]])
    f=cv2.warpAffine(b,M,(W,H),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    key=('L',i)
    if key not in C:
        o=label(s[4]);C[key]=None if o is None else cut(o)
    if C[key]:
        a=ease((t-.5)/.7)
        if a>0:o,m,r=C[key];g=f[r];f[r]=(g*(1-m*a)+o*m*a).astype(np.uint8)
    return f
def full(i,j):
    f=mix(i,j)
    if i<len(S)-1:
        h,w=CHIP.shape[:2];f=f.copy();f[H-40-h:H-40,W-40-w:W-40]=CHIP
    return f
def mix(i,j):
    f=frame(i,j)
    if j<X*F and i>0:
        if('prev',i)not in C:C['prev',i]=frame(i-1,dur(i-1)-1).astype(np.float32)
        a=ease((j+1)/(X*F+1));f=(C['prev',i]*(1-a)+f*a).astype(np.uint8)
    if i==0 and j<12:f=(f*((j+1)/12)).astype(np.uint8)
    n=dur(i)
    if i==len(S)-1 and n-j<18:f=(f*((n-j)/18)).astype(np.uint8)
    return f
if __name__=='__main__':
    if sys.argv[1]=='still':
        for i in range(len(S)):Image.fromarray(full(i,int(dur(i)*.93))).resize((640,360)).save(f'out/s{S[i][0]}.png')
    else:
        for a in sys.argv[1:]:
            i=int(a);p=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r {F} -i - -c:v libx264 -threads 1 -preset veryfast -crf 20 -pix_fmt yuv420p out/{S[i][0]}.mp4'.split(),stdin=subprocess.PIPE)
            for j in range(dur(i)):p.stdin.write(full(i,j).tobytes())
            p.stdin.close();p.wait()
