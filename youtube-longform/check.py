# 쇼츠 검수판: 장면마다 실제 화면에 휴대폰 버튼(오른쪽 어두운 칸), 유튜브 계정 이름과 제목(아래 분홍 칸), 인스타 4:5 자르는 선을 겹쳐 보여준다. 작업 폴더에서 실행
import sys,os;sys.path[:0]=['.',os.path.dirname(os.path.abspath(__file__))]
from PIL import Image,ImageDraw
from short import frame,S,chunks,D
o=[]
for i in range(len(S)):
    n=1 if i==len(S)-1 else len(chunks(S[i][1]))
    for q in range(n):
        c=[len(x) for x in chunks(S[i][1])];j=int(D[i]*.93) if n==1 else int(D[i]*(sum(c[:q])+c[q]*.6)/sum(c))
        im=Image.fromarray(frame(i,j)).convert('RGBA');v=Image.new('RGBA',im.size,(0,0,0,0));d=ImageDraw.Draw(v)
        d.rectangle((0,0,1080,285),fill=(255,0,0,70));d.rectangle((0,1635,1080,1920),fill=(255,0,0,70));d.rectangle((0,1425,1080,1635),fill=(255,0,0,70));d.rectangle((905,1010,1080,1425),fill=(0,0,0,50))
        o.append(Image.alpha_composite(im,v).convert('RGB').resize((400,711)))
r=-(-len(o)//5);b=Image.new('RGB',(2020,r*716))
for i,x in enumerate(o):b.paste(x,(i%5*404,i//5*716))
b.save('check.jpg',quality=88);print(len(o))
