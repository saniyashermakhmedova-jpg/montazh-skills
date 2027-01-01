# «нашид»: мужской хор без инструментов — гул-бурдон + редкая протяжная распевка
import numpy as np,wave
from scipy.signal import lfilter
R=48000;D=44.2;N=int(R*D);rng=np.random.default_rng(7);hz=lambda m:440*2**((m-69)/12)
def sing(f,n,vow,nv):
    """f — массив высоты; nv голосов с разным вибрато, источник пила, форманты гласной"""
    o=np.zeros((n,2));t=np.arange(n)/R
    for v in range(nv):
        k=np.interp(t,np.arange(0,n/R+.5,.25),rng.standard_normal(int((n/R+.5)/.25)+1)[:len(np.arange(0,n/R+.5,.25))])
        dt=rng.normal(0,.0035)+.0022*k+.0055*np.clip(t/1.2,0,1)*np.sin(2*np.pi*(4.7+.5*rng.random())*t+6.3*rng.random())
        ph=2*np.pi*np.cumsum(f*(1+dt))/R+6.3*rng.random();x=np.zeros(n);fm=f.max()
        for h in range(1,int(min(40,3600/fm))+1):x+=np.sin(h*ph)/h**1.25
        x+=rng.standard_normal(n)*.012;y=0
        for F,B,G in vow:
            F*=1+rng.normal(0,.03);r=np.exp(-np.pi*B/R);a=[1,-2*r*np.cos(2*np.pi*F/R),r*r];b=(1-r)*np.sqrt(1-2*r*np.cos(4*np.pi*F/R)+r*r)
            y=y+G*lfilter([b],a,x)
        p=.5+.38*(v/(max(nv-1,1))*2-1);o[:,0]+=y*np.sqrt(1-p);o[:,1]+=y*np.sqrt(p)
    return o/nv**.5
U=[(340,70,1),(760,90,.35),(2300,160,.05)];O=[(430,80,1),(820,90,.5),(2500,160,.07)];A=[(600,90,1),(1020,110,.55),(2550,170,.10)]
out=np.zeros((N,2))
def put(s,L,notes,vow,g,nv,a=.5,r=.9,glide=.16):
    """notes: [(смещение, midi)] на одном дыхании"""
    n=int(L*R);t=np.arange(n)/R;m=np.zeros(n);
    for i,(d,q) in enumerate(notes):
        if i==0:m[:]=q
        else:
            k=np.clip((t-d)/glide,0,1);m+=(q-notes[i-1][1])*k*k*(3-2*k)
    e=np.clip(t/a,0,1)*np.clip((L-t)/r,0,1);e=e*e*(3-2*e);i0=int(s*R);y=sing(hz(m),n,vow,nv)*e[:,None]*g;k=min(n,N-i0);out[i0:i0+k]+=y[:k]
# бурдон: ре минор, дыхание каждые ~7.4 с
B=[(38,45,50),(38,45,53),(36,43,48),(34,46,50),(38,45,50),(38,45,50)]
for i,c in enumerate(B):
    for j,m in enumerate(c):put(max(0,i*7.4-.5),8.4,[(0,m)],U if j<2 else O,[.34,.30,.2][j],5,1.3,1.4)
# распевка: фраза — пауза (речь остаётся главной)
M=[(.4,3.1,[(0,57),(1.0,60),(1.9,62)]),(8.2,4.2,[(0,62),(.9,65),(1.7,64),(2.6,62)]),(15.9,3.6,[(0,60),(.9,62),(1.9,57)]),
(19.9,4.4,[(0,57),(.8,62),(1.9,64),(2.8,65)]),(25.9,4.4,[(0,65),(.9,67),(1.7,65),(2.6,62)]),(30.3,2.6,[(0,60),(1.0,62)]),
(33.2,4.2,[(0,62),(.9,65),(1.9,64),(2.7,60)]),(39.2,4.8,[(0,57),(1.0,60),(2.0,62)])]
for s,L,q in M:put(s,L,q,A,.30,4,.35,1.1);put(s,L,[(d,m-12) for d,m in q],O,.24,4,.4,1.1)
t=np.arange(N)/R;ir=int(R*3.2);e=np.exp(-np.arange(ir)/R*2.0);K=1<<int(np.ceil(np.log2(N+ir)))
for c in(0,1):
    n=rng.standard_normal(ir)*e;n=np.convolve(n,np.ones(9)/9,'same');n/=np.sqrt((n**2).sum())
    out[:,c]=.6*out[:,c]+.6*np.fft.irfft(np.fft.rfft(out[:,c],K)*np.fft.rfft(n,K),K)[:N]
out*=(np.clip(t/.6,0,1)*np.clip((D-t)/1.4,0,1))[:,None];out/=abs(out).max()*1.15
w=wave.open('media/choir.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((out*32767).astype('<i2').tobytes())
