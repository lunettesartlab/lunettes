import sys,os;sys.path[:0]=['.',os.path.dirname(os.path.abspath(__file__))]
import numpy as np,soundfile as sf
from scenes import S
from render import dur,F,LEAD
A=[]
for i,s in enumerate(S):
    b=np.zeros(round(dur(i)/F*48000),np.float32);a,_=sf.read(f'wav/{s[0]}.wav',dtype='float32');o=int(LEAD*48000);b[o:o+len(a)]=a;A.append(b)
sf.write('narr.wav',np.concatenate(A),48000);print(sum(map(len,A))/48000)
