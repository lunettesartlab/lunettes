import sys,os;sys.path[:0]=['.',os.path.dirname(os.path.abspath(__file__))]
import re
from scenes import S
from render import dur,F
ts=lambda x:f'{int(x//3600):02}:{int(x//60%60):02}:{int(x%60):02},{int(x*1000%1000):03}'
t=0;c=1;o=[]
for i,s in enumerate(S):
    p=[]
    for q in re.split(r'(?<=[.?!])\s+',s[5]):
        while len(q)>84:
            k=q.rfind(',',20,84);k=k+1 if k>0 else q.rfind(' ',0,84);p.append(q[:k]);q=q[k:].strip()
        p.append(q)
    L=dur(i)/F-1.2-(2.4 if i==len(S)-1 else 0);x=t+.45;tot=sum(map(len,p))
    for q in p:
        d=L*len(q)/tot;o.append(f'{c}\n{ts(x)} --> {ts(x+d-.03)}\n{q}\n');c+=1;x+=d
    t+=dur(i)/F
open('captions.srt','w').write('\n'.join(o));open('list.txt','w').write(''.join(f"file 'out/{s[0]}.mp4'\n" for s in S));print(t)
