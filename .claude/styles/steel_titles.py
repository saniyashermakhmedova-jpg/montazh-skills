# reference type: big condensed caps in brushed steel + small light line above
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
W,H=1080,1920
def faces(nm,sz):return [ImageFont.truetype(f'fn/{nm}-{s}.ttf',sz) for s in('cyrillic','latin')]
def big(s,sz,y,nm='sofia8',maxw=960,x=None,tr=.012):
    """cap-height-centred on y; Kazakh Ә and Ү built from the face's own O and Y"""
    S=3
    while 1:
        C,L=faces(nm,sz*S);a=[]
        for c in s:
            if c=='Ә':g,f='О',C
            elif c=='Ү':g,f='Y',L
            elif c in'«»':g,f=c,L
            elif c=='Л':g,f='П',C
            else:g,f=c,C
            a.append((c,g,f,f.getlength(g)))
        tot=sum(q[3] for q in a)+tr*sz*S*(len(s)-1)
        if tot/S<=maxw:break
        sz-=2
    im=np.zeros((int(sz*S*1.6),int(tot)+40),'u1');base=int(sz*S*1.2);X=20.
    t,b=C.getbbox('Н',anchor='ls')[1::2]
    for c,g,f,w in a:
        l=Image.new('L',(im.shape[1],im.shape[0]));d=ImageDraw.Draw(l);d.text((X,base),g,font=f,fill=255,anchor='ls')
        if c=='Ә':
            x0,y0,x1,y1=d.textbbox((X,base),g,font=f,anchor='ls');h=y1-y0;st=int(h*.155);mid=y0+h*.50
            d.rectangle((x0+st*.6,mid-st*.42,x1-st*.6,mid+st*.42),fill=255)
            d.rectangle((x0-2,mid-st*.42-h*.15,x0+(x1-x0)*.47,mid-st*.42-1),fill=0)
        if c=='Л':
            x0,y0,x1,y1=d.textbbox((X,base),g,font=f,anchor='ls');h=y1-y0;v=h*.18;k=(x1-x0)*.13
            l=Image.new('L',l.size);d=ImageDraw.Draw(l);d.rectangle((x1-v,y0,x1,y1),fill=255);d.rectangle((x0+k,y0,x1,y0+h*.155),fill=255)
            p0=[(x0+k,y0),(x0+k-.01*h,y0+h*.55),(x0+k-.05*h,y0+h*.76),(x0-k*.5,y0+h*.845)];p1=[(x0-k*.5,y1),(x0+k*.9+.03*h,y1-.025*h),(x0+k+.13*h,y0+h*.86),(x0+k+.165*h,y0+h*.6),(x0+k+v,y0)]
            d.polygon(p0+p1,fill=255)
        im=np.maximum(im,np.asarray(l));X+=w+tr*sz*S
    im=cv2.resize(im,None,fx=1/S,fy=1/S,interpolation=cv2.INTER_AREA);o=np.zeros((H,W),'u1');cap=(b-t)/S
    yy=int(y+cap/2-base/S);xx=(W-im.shape[1])//2;o[yy:yy+im.shape[0],xx:xx+im.shape[1]]=im
    return o.astype('f4')[:,:,None]/255,(y-cap/2,y+cap/2)
IN='/root/.claude/skills/proxima-youtube-glow/template/a/fonts/Inter.ttf'
def small(words,sz,y,wt=560,st=1.07):
    """one mask per word so the line can build up word by word"""
    f=ImageFont.truetype(IN,sz);f.set_variation_by_axes([32,wt][-len(f.get_variation_axes()):]);full=' '.join(words);T=f.getlength(full);r=[];p=''
    for w in words:
        im=Image.new('L',(W,H));ImageDraw.Draw(im).text((W/2-T/2+f.getlength(p),y),w,font=f,fill=255,anchor='ls')
        M=np.float32([[st,0,W/2*(1-st)],[0,1,0]]);r.append(cv2.warpAffine(np.asarray(im),M,(W,H)).astype('f4')[:,:,None]/255);p+=w+' '
    return r
def steel(y0,y1):
    u=np.clip((np.arange(H)-y0)/(y1-y0),0,1);k=[0,.45,1];c=np.float32([[226,236,232],[200,212,227],[160,180,203]])
    return np.stack([np.interp(u,k,c[:,j]) for j in(2,1,0)],1)[:,None].astype('f4')

def ss(x):x=np.clip(x,0,1);return x*x*(3-2*x)
class Txt:
    """words build up, then the steel word fades in with a light sweep"""
    def __init__(s,words,bigw,sz,y,ssz=56,gap=34,src=None,maxw=960):
        s.B,(a,b)=big(bigw,sz,y,maxw=maxw);s.w=small(words,ssz,int(a-gap));s.c=steel(a,b);s.src=small([src],38,int(b+78),480)[0] if src else None
        s.edge=np.clip(cv2.dilate(s.B[:,:,0],np.ones((3,3)))[:,:,None]-s.B,0,1)
        g=lambda m:cv2.GaussianBlur(m[:,:,0],(0,0),20)[:,:,None]
        s.sw=g(np.maximum.reduce(s.w));s.sb=g(s.B);s.ss=g(s.src) if src else 0
        s.X=np.arange(W)[None,:,None]-np.arange(H)[:,None,None]*-.35
    def __call__(s,f,t,wt,bt,st=None,shade=.5):
        zb=ss((t-bt)/.16)
        f=f*(1-np.clip(s.sw*ss((t-wt[0])/.4)+s.sb*zb+(s.ss*ss((t-st)/.3) if st else 0),0,1)*shade)
        for m,w in zip(s.w,wt):z=m*ss((t-w)/.14);f=f*(1-z)+np.float32([240,236,232])*z
        if zb>0:
            c=s.c+np.exp(-((s.X-(-300+(t-bt)/.75*1900))/110.)**2)*55
            f=f*(1-s.edge*zb*.45);f=f*(1-s.B*zb*.96)+np.clip(c,0,255)*s.B*zb*.96
        if s.src is not None:z=s.src*ss((t-st)/.3);f=f*(1-z)+np.float32([232,226,220])*z
        return f
