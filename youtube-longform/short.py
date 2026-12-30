# 세로 쇼츠(1080x1920). 작업 폴더의 short_episode.py, img/, smp3/, music.mp3 로 short.mp4 를 만든다. 'still' 은 미리보기만.
import sys,os;sys.path[:0]=['.',os.path.dirname(os.path.abspath(__file__))]
import subprocess,textwrap,numpy as np,cv2,soundfile as sf
from PIL import Image,ImageDraw
from short_episode import TITLE,S,CTA
os.makedirs('swav',exist_ok=True);sr=48000;F=25;TEMPO=.95;LEAD,TAIL=.2,.35
W,H,CY,CH=1080,1920,190,608  # 유튜브 쇼츠는 y 1425 아래를 계정 이름과 제목으로 덮는다(2026-12-30 아이폰 캡처로 잰 값). 글자와 로고는 y 1405 위에만 둔다
def load(k):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'smp3/{k}.mp3','-ac','1','-ar',str(sr),'-af',f'atempo={TEMPO},loudnorm=I=-17:TP=-2:LRA=9','ts.wav'],check=True)
    a,_=sf.read('ts.wav',dtype='float32');h=480;e=np.array([np.sqrt((a[i:i+h]**2).mean()) for i in range(0,len(a)-h,h)]);v=np.where(e>.006)[0]
    return a[max(0,v[0]*h-2400):v[-1]*h+h+4800]
A=[load(s[0]) for s in S]
PAPER=(253,241,221);INK=(62,72,96)  # 눈이 편한 크림 종이색 바탕, 부드러운 남색 글자
from render import chip,logo,pf,la,NAVY,CREAM,GOLD,ease
D=[round((len(a)/sr+LEAD+TAIL)*F) for a in A];D[-1]+=round(1.8*F)
def put(d,y,t,c,f,k=1.5):
    # 글자 사이를 k px 넓혀 가운데에 쓴다
    w=[d.textlength(t[i:i+2],f,features=['-liga'])-(d.textlength(t[i+1],f) if i+1<len(t) else 0)+k for i in range(len(t))]
    x=(W-sum(w)+k)/2
    if x<70:raise SystemExit('글자가 화면 폭을 넘는다: '+t)
    for h,q in zip(t,w):d.text((x,y),h,c,f);x+=q
def wrap(d,t,f,w):
    # 줄 길이를 고르게 나눠 한 단어만 남는 줄이 없게 한다
    def go(w):
        o=[];c=''
        for x in t.split():
            if d.textlength((c+' '+x).strip(),f)>w:o.append(c);c=x
            else:c=(c+' '+x).strip()
        return o+[c]
    n=len(go(w))
    while w>200 and len(go(w-10))==n:w-=10
    return go(w)
def page(text,last=False):
    im=Image.new('RGB',(W,H),PAPER);d=ImageDraw.Draw(im);g=Image.fromarray(chip(88));im.paste(g,((W-g.width)//2,1275))
    if last:
        put(d,862,CTA[0],NAVY,pf(68));y=1006
        for l in CTA[1:]:put(d,y,l,INK,la(48,1));y+=80
        return np.asarray(im)
    f=pf(58);y=818
    for l in TITLE.split('\n'):put(d,y,l,NAVY,f);y+=78
    d.rectangle((W/2-45,994,W/2+45,998),fill=GOLD)
    f=la(47,1);y=1040
    for l in wrap(d,text,f,660):put(d,y,l,INK,f);y+=66
    return np.asarray(im)
IM={}
def crop(name,cx,z,cy=.5):
    if name not in IM:IM[name]=np.asarray(Image.open(f'img/{name}.jpg').convert('RGB'))
    a=IM[name];h,w=a.shape[:2];hh=h/z;ww=hh*W/CH
    if ww>w:ww=w;hh=ww*CH/W
    x=min(max(cx*w-ww/2,0),w-ww);y=min(max(cy*h-hh/2,0),h-hh);k=ww/W
    return cv2.warpAffine(a,np.float32([[k,0,x],[0,k,y]]),(W,CH),flags=cv2.INTER_AREA|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
C={}
def chunks(t):
    # 한 화면에 세 줄까지. 넘으면 문장이나 쉼표에서 나눈다
    f=la(47,1);d=ImageDraw.Draw(Image.new('RGB',(9,9)))
    if len(wrap(d,t,f,660))<=3:return [t]
    x=t.split();c=[' '.join(x[:i]) for i in range(1,len(x))]
    i=min(c,key=lambda l:abs(len(l)*2-len(t))-(60 if l[-1] in '.?!' else 24 if l[-1]==',' else 0))
    return chunks(i)+chunks(t[len(i)+1:])
def frame(i,j):
    t=j/F;T=D[i]/F
    text,ims=S[i][1:3];ch=[text] if i==len(S)-1 else chunks(text);n=[len(x) for x in ch];u=t/T*sum(n);q=0
    while q<len(ch)-1 and u>sum(n[:q+1]):q+=1
    k=(i,q)
    if k not in C:C[k]=page(ch[q],i==len(S)-1)
    f=C[k].copy();m=min(int(t/T*len(ims)),len(ims)-1);g=ims[m]
    p=(t/T*len(ims)-m);c=crop(g[0],g[1],g[2]*(1+.07*p),g[3] if len(g)>3 else .5)
    f[CY:CY+CH]=c;return f
if __name__=='__main__':
    if sys.argv[1:]==['still']:
        o=[Image.fromarray(frame(i,int(D[i]*.9))).resize((360,640)) for i in range(len(D))];b=Image.new('RGB',(365*len(o),640))
        for i,x in enumerate(o):b.paste(x,(365*i,0))
        b.save('short.jpg');print(sum(D)/F);sys.exit()
    N=[]
    for a,d in zip(A,D):
        b=np.zeros(round(d/F*sr),np.float32);o=int(LEAD*sr);b[o:o+len(a)]=a[:len(b)-o];N.append(b)
    sf.write('snarr.wav',np.concatenate(N),sr);T=sum(D)/F
    fc=f"[1]loudnorm=I=-16:TP=-2:LRA=9,aresample=48000,aformat=channel_layouts=stereo[n];[2]loudnorm=I=-24:TP=-6,volume=-4dB,aresample=48000,aformat=channel_layouts=stereo,atrim=0:{T},afade=t=out:st={T-3}:d=3[m];[n][m]amix=inputs=2:normalize=0:duration=first[a]"
    p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(F),'-i','-','-i','snarr.wav','-i','music.mp3','-filter_complex',fc,'-map','0:v','-map','[a]','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','short.mp4'],stdin=subprocess.PIPE)
    last=None
    for i,d in enumerate(D):
        for j in range(d):
            f=frame(i,j)
            if last is not None and j<8:f=(last*(1-(j+1)/9)+f*((j+1)/9)).astype(np.uint8)
            p.stdin.write(f.tobytes())
        last=f.astype(np.float32)
    p.stdin.close();p.wait();print(T)
