import sys,os;sys.path.insert(0,'.');HERE=os.path.dirname(os.path.abspath(__file__))
import numpy as np,cv2,subprocess,soundfile as sf
from PIL import Image,ImageDraw,ImageFont
from scenes import S
cv2.setNumThreads(1)
W,H,F=1920,1080,25;LEAD,TAIL,X=.45,.75,.8
NAVY=(27,42,73);RUST=(190,78,48);GOLD=(201,150,50);SKIN=(246,205,168);CREAM=(253,234,205)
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
def chip():
    g=logo(76);o=Image.new('RGB',(g.width+44,g.height+34),NAVY);o.paste(g,(22,17),g);return np.asarray(o)
CHIP=chip()
def ease(t):t=min(max(t,0),1);return t*t*(3-2*t)
def label(l):
    if not l:return None
    kind,h,s=l;o=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(o)
    if kind=='box':
        fh,fs=pf(58),la(36);w=max(d.textlength(h,fh),d.textlength(s,fs))+110
        d.rectangle((90,800,90+w,985),fill=CREAM+(245,));d.rectangle((90,800,98,985),fill=GOLD+(255,))
        d.text((140,820),h,NAVY,fh);d.text((140,912),s,NAVY,fs);return np.asarray(o)
    if kind=='cta':
        g=logo(150);d.rectangle((110,150,110+g.width+80,150+g.height+60),fill=NAVY+(255,));o.paste(g,(150,180),g)
        d.multiline_text((110,415),h,NAVY,pf(84),spacing=16);d.rectangle((113,650,203,655),fill=GOLD+(255,));d.multiline_text((110,685),s,NAVY,la(46),spacing=16);return np.asarray(o)
    x={'side':1080,'left':110,'top':110,'topr':900}[kind];fh,fs=pf(76),la(42)
    if kind in('top','topr'):y=80
    else:
        n=h.count('\n')+1;m=(s.count('\n')+1)if s else 0;y=int(540-(n*98+m*58+(50 if s else 0))/2)
    d.multiline_text((x,y),h,NAVY,fh,spacing=16);b=d.multiline_textbbox((x,y),h,fh,spacing=16)[3]
    d.rectangle((x+3,b+28,x+93,b+33),fill=GOLD+(255,))
    if s:d.multiline_text((x,b+56),s,NAVY,fs,spacing=14)
    return np.asarray(o)
C={}
def frame(i,j):
    s=S[i];n=dur(i);t=j/F
    if s[1] not in C:C[s[1]]=base(s[1])
    b=C[s[1]];u=ease(j/n)*.5+j/n*.5;p,q=s[2],s[3];cx,cy,z=[p[m]+(q[m]-p[m])*u for m in range(3)]
    hh=.5/z;cx=min(max(cx,hh),1-hh);cy=min(max(cy,hh),1-hh);k=2304/(W*z)
    M=np.float32([[k,0,(cx-hh)*2304],[0,k,(cy-hh)*1296]])
    f=cv2.warpAffine(b,M,(W,H),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    key=('L',i)
    if key not in C:
        o=label(s[4]);C[key]=None if o is None else(o[...,:3].astype(np.float32),o[...,3:].astype(np.float32)/255)
    if C[key]:
        a=ease((t-.5)/.7)
        if a>0:o,m=C[key];f=(f*(1-m*a)+o*m*a).astype(np.uint8)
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
            i=int(a);p=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r {F} -i - -c:v libx264 -threads 1 -preset veryfast -crf 17 -pix_fmt yuv420p out/{S[i][0]}.mp4'.split(),stdin=subprocess.PIPE)
            for j in range(dur(i)):p.stdin.write(full(i,j).tobytes())
            p.stdin.close();p.wait()
