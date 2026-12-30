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
def ease(t):t=min(max(t,0),1);return t*t*(3-2*t)
def label(l):
    if not l:return None
    kind,h,s=l;o=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(o)
    if kind=='box':
        fh,fs=pf(58),la(36);w=max(d.textlength(h,fh),d.textlength(s,fs))+110
        d.rectangle((90,800,90+w,985),fill=CREAM+(245,));d.rectangle((90,800,98,985),fill=GOLD+(255,))
        d.text((140,820),h,NAVY,fh);d.text((140,912),s,NAVY,fs);return np.asarray(o)
    x={'side':1080,'left':110,'top':110,'topr':900}[kind];fh,fs=pf(76),la(42)
    if kind in('top','topr'):y=80
    else:
        n=h.count('\n')+1;m=(s.count('\n')+1)if s else 0;y=int(540-(n*98+m*58+(50 if s else 0))/2)
    d.multiline_text((x,y),h,NAVY,fh,spacing=16);b=d.multiline_textbbox((x,y),h,fh,spacing=16)[3]
    d.rectangle((x+3,b+28,x+93,b+33),fill=GOLD+(255,))
    if s:d.multiline_text((x,b+56),s,NAVY,fs,spacing=14)
    return np.asarray(o)
_c=np.array([251.0, 223.0, 186.0],np.float32)
_g=np.random.default_rng(5);_w=cv2.GaussianBlur(cv2.resize(_g.normal(0,1,(27,48)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC),(0,0),40)
_f=cv2.GaussianBlur(_g.normal(0,1,(H,W)).astype(np.float32),(0,0),1.1)
_p=_c+(_w/_w.std()*2.2+_f/_f.std()*2.0)[...,None]
_r=np.random.default_rng(3).normal(0,1,(H//3,W//3)).astype(np.float32)
_n=cv2.GaussianBlur(cv2.resize(_r,(W,H)),(0,0),sigmaX=7,sigmaY=1.2);_n=(_n/_n.std()*4.5)[...,None]
def hw(y):
    L=340 if y<650 else 230;v=1-((y-650)/L)**2;return 215*max(v,0)**.5
def diagram(kind,t,D):
    k=2;im=Image.new('RGBA',(1040*k,H*k),(0,0,0,0));d=ImageDraw.Draw(im);cx=560
    P=lambda pts:[(x*k,y*k)for x,y in pts]
    def ell(x,y,rx,ry,c):d.ellipse(((x-rx)*k,(y-ry)*k,(x+rx)*k,(y+ry)*k),fill=c)
    dy=-40
    if kind=='O':a=ease((t-.6)/1.6);dy=0
    else:a=0;dy=0
    for s in(-1,1):ell(cx+s*228,650+dy,32,48,(238,184,145))
    ell(cx,316,30,44,(240,190,152))
    ys=np.linspace(310.5,879.5,140);d.polygon(P([(cx-hw(y),y)for y in ys]+[(cx+hw(y),y)for y in ys[::-1]]),fill=SKIN)
    # hair
    yh=np.linspace(400,879.5,120);top=[(cx+(hw(400)+6)*u,400+58*(1-u*u)**.5) for u in np.linspace(1,-1,60)]
    d.polygon(P([(cx-hw(y)-6,y)for y in yh]+[(cx+hw(y)+6,y)for y in yh[::-1]]+top),fill=(150,146,150))
    for j in range(-6,7):
        for m,(q0,q1) in enumerate([(.10,.42),(.36,.70),(.62,.93)]):
            q0+=.03*((j*7+m*3)%5-2);q0=max(q0,.17);q1+=.02*((j*5+m)%5-2);pts=[]
            for q in np.linspace(q0,q1,24):
                y=430+q*430;pts.append((cx+j/7*hw(y)*.98,y))
            d.line(P(pts),fill=(196,190,186)if(j+m)%2 else(120,118,128),width=7 if(j+m)%3 else 11,joint='curve')
    # glasses
    def stroke(pts,w):
        pts=np.array(pts,float);sg=np.hypot(*np.diff(pts,axis=0).T);L=np.r_[0,np.cumsum(sg)];q=np.linspace(0,L[-1],int(L[-1]/1.5)+2)
        for x,y in zip(np.interp(q,L,pts[:,0]),np.interp(q,L,pts[:,1])):ell(x,y,w/2,w/2,fc)
    sl=-46*ease((t-D*.62)/2.0) if kind=='S' else -46*(1-a)
    fw=165+a*50;y0=278+sl;fc=(150,86,34)
    for s in(-1,1):
        yy=np.linspace(y0,700+sl,90);line=lambda y:fw+(6+a*12)*(y-y0)/(420)
        pts=[(cx+s*max(line(y),hw(y)+9),y)for y in yy]
        stroke(pts,14)
        stroke([(cx+s*(18+(fw-18)*q),y0-6-16*np.sin(np.pi*q)+6*q) for q in np.linspace(0,1,40)],17)
        pass
    stroke([(cx-24,y0-6),(cx,y0-12),(cx+24,y0-6)],12)
    g=Image.new('RGBA',im.size,(0,0,0,0));gd=ImageDraw.Draw(g)
    def spot(x,y,c,al,r):gd.ellipse(((x-r)*k,(y-r)*k,(x+r)*k,(y+r)*k),outline=c+(int(255*al),),width=7*k)
    if kind=='S':
        al=ease((t-D*.42)/.6);pu=1+.10*np.sin(t*5)
        for s in(-1,1):
            spot(cx+s*(hw(470)+9),470,RUST,al,34*pu)
            q=al;x=cx+s*(hw(470)+150-28*np.sin(t*2.5)**2)
            gd.line(P([(x,470),(x-s*62,470)]),fill=RUST+(int(255*q),),width=10*k)
            gd.polygon(P([(x-s*88,470),(x-s*56,450),(x-s*56,490)]),fill=RUST+(int(255*q),))
        q=ease((t-D*.70)/.6);y=y0-38
        gd.line(P([(cx,y),(cx,y-62)]),fill=RUST+(int(255*q),),width=10*k);gd.polygon(P([(cx,y-92),(cx-22,y-58),(cx+22,y-58)]),fill=RUST+(int(255*q),))
    else:
        for (pts,st) in(([(cx,292)],.66),([(cx-222,520),(cx+222,520)],.75),([(cx-229,668),(cx+229,668)],.87)):
            for p in pts:spot(*p,GOLD,ease((t-D*st)/.5),32)
    im=Image.alpha_composite(im,g).resize((1040,H),Image.LANCZOS)
    A=np.asarray(im).astype(np.float32);out=_p.copy();al=A[...,3:]/255
    out[:,:1040]=out[:,:1040]*(1-al)+(A[...,:3]+_n[:,:1040])*al
    return np.clip(out,0,255).astype(np.uint8)
C={}
def frame(i,j):
    s=S[i];n=dur(i);t=j/F
    if s[1].startswith('DIAG'):f=diagram('S'if'SQ'in s[1]else'O',t,n/F)
    else:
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
