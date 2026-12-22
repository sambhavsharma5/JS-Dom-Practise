import cv2, numpy as np, sys, os
from multiprocessing import Pool
S=__import__('os').environ.get('WORK','./work/')
im=cv2.imread(S+'plates/g07.png').astype(np.float32); H,W=im.shape[:2]
dep=np.load(S+'depth.npy').clip(0,1); lm=np.load(S+'lm.npy')
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# --- layers
m=(dep>.33).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(m); k=1+np.argmax(st[1:,4]); m=(l==k).astype(np.uint8)
alpha=cv2.GaussianBlur(cv2.dilate(m,np.ones((7,7),np.uint8)).astype(np.float32),(0,0),2.2)
# frozen mid-air petals in the plate -> painted out of the background
hsv=cv2.cvtColor(im.astype(np.uint8),cv2.COLOR_BGR2HSV); hh,sa,va=cv2.split(hsv)
pet=((hh>158)&(hh<177)&(sa>90)&(va>90)&(cv2.dilate(m,np.ones((15,15),np.uint8))==0)).astype(np.uint8)
red=((hh>168)|(hh<6))&(sa>150)&(va>90); red[:, :]&=(xx<120)&(yy>1000)&(cv2.dilate(m,np.ones((15,15),np.uint8))==0)
pet=cv2.dilate(pet|red.astype(np.uint8),np.ones((13,13),np.uint8))
base=cv2.inpaint(im.astype(np.uint8),pet,7,cv2.INPAINT_TELEA)
hole=cv2.dilate(m,np.ones((19,19),np.uint8))
def pushpull(img,h):
    out=img.astype(np.float32).copy(); w=(1-h).astype(np.float32); acc=out*w[...,None]; f=None
    res=np.zeros_like(out); done=np.zeros((H,W),np.float32)
    for s in (6,14,32,80,200,420):
        a=cv2.GaussianBlur(acc,(0,0),s); b=cv2.GaussianBlur(w,(0,0),s)
        c=np.clip(b*12,0,1)*(1-done); res+=a/np.maximum(b,1e-4)[...,None]*c[...,None]; done+=c
    res/=np.maximum(done,1e-4)[...,None]
    hs=cv2.GaussianBlur(h.astype(np.float32),(0,0),3)[...,None]; hs=np.maximum(hs,h[...,None])
    return out*(1-hs)+res*hs
bg=pushpull(base,hole)
fgimg=im.copy(); fgimg=np.where((pet>0)[...,None],base,fgimg).astype(np.float32)
# --- weights
el=lambda cx,cy,rx,ry,a=.75,b=1.55:1-ss(a,b,np.sqrt(((xx-cx)/rx)**2+((yy-cy)/ry)**2))
wB=el(430,715,165,205)*(1-ss(548,580,xx+ (yy-700)*-.02)); wG=el(700,650,175,280)*ss(548,580,xx+(yy-700)*-.02)
torso=ss(620,860,yy)*(1-ss(1250,1650,yy)); upper=1-ss(1150,1650,yy)
chB=el(430,1080,190,220,.2,1.5); chG=el(800,1050,250,260,.2,1.5)
xb=np.interp(yy[:,0],[560,786,1143,1595,2048],[310,257,226,171,143])[:,None]
veil=ss(0,95,xb-xx)*np.clip((yy-640)/1000,0,1)**.8
xs=np.interp(yy[:,0],[740,857,1000,1190,1476,1810],[815,915,1020,1070,1096,1116])[:,None]
tail=ss(-6,60,xx-xs)*ss(740,1150,yy)
tass=el(290,1850,40,150,.7,1.5)*ss(1640,1900,yy); pallu=el(480,1650,120,360,.4,1.4)*ss(1350,1900,yy)
turra=el(745,460,105,95,.6,1.4)*ss(520,400,yy)
org=((hh>5)&(hh<24)&(sa>150)&(va>120)&(yy>300)&(yy<700)).astype(np.float32)
gar=np.clip(cv2.GaussianBlur(org,(0,0),16)*3.2,0,1)
dsm=cv2.GaussianBlur(dep,(0,0),9)
EY=[([33,246,161,160,159,158,157,173,133],[33,7,163,144,145,153,154,155,133]),([362,398,384,385,386,387,388,466,263],[362,382,381,380,374,373,390,249,263])]
def blink(mx,my,f,c):
    if c<=0: return mx,my
    for up,lo in EY:
        U=lm[f][up];L=lm[f][lo]; a=U[0];b=U[-1]; ax=(b-a)/np.linalg.norm(b-a); ay=np.array([-ax[1],ax[0]])
        x0,x1=int(min(a[0],b[0])-22),int(max(a[0],b[0])+22); y0,y1=int(U[:,1].min()-34),int(L[:,1].max()+24)
        sel=(mx>x0)&(mx<x1)&(my>y0)&(my<y1); px,py=mx[sel]-a[0],my[sel]-a[1]
        u=px*ax[0]+py*ax[1]; v=px*ay[0]+py*ay[1]
        P=lambda Q:((Q-a)@ax,(Q-a)@ay)
        uu,uv=P(U);lu,lv=P(L); vu=np.interp(u,uu,uv)+2.2; vl=np.interp(u,lu,lv)+2.2
        w=ss(-6,4,u)*(1-ss(uu[-1]-4,uu[-1]+6,u)); gap=np.maximum(vl-vu,0)
        ve=vu+c*w*(gap+1.0); T=vu-17
        s=np.where(v<ve,T+(v-T)*(vu-T)/np.maximum(ve-T,1e-3),v); s=np.where(v<T,v,s); dv=s-v
        mx=mx.copy();my=my.copy(); mx[sel]+=(dv*ay[0]).astype(np.float32); my[sel]+=(dv*ay[1]).astype(np.float32)
    return mx,my
PT=[]
for k in range(3):
    q=cv2.imread('./public/baked/petal%d.png'%k,-1).astype(np.float32); q=cv2.resize(q,(140,140),interpolation=cv2.INTER_AREA); q[...,:3]*=q[...,3:]/255; PT.append(q)
rp=np.random.default_rng(12); PP=[(rp.uniform(0,1080),rp.uniform(-300,1500),rp.uniform(16,34),rp.uniform(70,135),rp.uniform(0,6.28),rp.integers(0,3),rp.uniform(1.4,3.1)) for _ in range(17)]
def petals(B,t):
    for (x,y,sz,vy,ph,k,w) in PP:
        X=x-26*t+22*np.sin(w*t+ph); Y=y+vy*t; a=ph+1.3*w*t; fl=.28+.72*abs(np.cos(w*1.25*t+ph)); c=sz/140
        R=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]])@np.diag([c,c*fl]); M=np.hstack([R,(np.array([X,Y])-R@np.array([70,70]))[:,None]]).astype(np.float32)
        x0,x1,y0,y1=int(max(X-40,0)),int(min(X+40,1080)),int(max(Y-40,0)),int(min(Y+40,1920))
        if x1-x0<4 or y1-y0<4: continue
        M[:,2]-=(x0,y0); q=cv2.GaussianBlur(cv2.warpAffine(PT[k],M,(x1-x0,y1-y0),flags=cv2.INTER_AREA),(0,0),1.7); al=q[...,3:]/255*.92
        B[y0:y1,x0:x1]=B[y0:y1,x0:x1]*(1-al)+q[...,:3]*.92*(1.0+.25*np.sin(a))
    return B
OW,OH=1080,1920; N=int(os.environ.get('N',108)); FPS=30
gy,gx=np.mgrid[0:OH,0:OW].astype(np.float32)
bl=lambda f,f0:float(np.interp(f-f0,[0,1,2,3,4,5,6,7],[0,.55,1,1,.72,.4,.15,0]))
def frame(i):
    t=i/FPS; tau=2*np.pi*t
    br=np.sin(tau/3.3-.6); lau=np.exp(-((t-.75)/.6)**2)+.8*np.exp(-((t-2.35)/.5)**2); bob=lau*np.sin(tau*4.3)
    thB=np.radians(1.25*np.sin(tau/4.2-1.1)+.45*np.sin(tau/1.9)); thG=np.radians(-.95*np.sin(tau/4.6-.5)+.35*np.sin(tau/2.3+1))
    dx=np.zeros((H,W),np.float32); dy=np.zeros((H,W),np.float32)
    dx+=wB*(-thB)*(yy-905)+wG*(-thG)*(yy-890); dy+=wB*thB*(xx-440)+wG*thG*(xx-685)
    dy+=upper*(-1.9*br-1.7*bob); dy+=wB*(-1.0*bob)
    dy+=(chB*-2.2+chG*-2.4)*br; dx+=chB*(xx-430)/190*2.6*br+chG*(xx-800)/250*3.0*br
    dx+=veil*(11*np.sin(tau/2.5-yy/430)+4.5*np.sin(tau/1.35-yy/250+1)+3); dy+=veil*2.5*np.sin(tau/2.5-yy/430+1.2)
    dx+=tail*(9*np.sin(tau/2.2-yy/330+.7)+3.5*np.sin(tau/1.2-yy/200)+3)
    dx+=tass*8*np.sin(tau/1.45)+pallu*3.2*np.sin(tau/2.4+.8); dx+=turra*2.4*np.sin(tau/1.1)
    # camera: push + lateral dolly with depth parallax
    p=t/3.6; pe=p*p*(3-2*p); cam=-15+30*pe; z=1.045+.055*p
    dx+=(dsm-.7)*cam*.9
    def grid(zoom,sx,sy):
        k=(W/OW)/zoom; return (gx-OW/2)*k+W/2-sx,(gy-OH*.42)*k+H*.42-sy
    fx,fy=grid(z,cam*.55,0); bx,by=grid(1.02+.028*p,-cam*.35,0)
    sx=cv2.remap(dx,fx,fy,1,borderMode=cv2.BORDER_REPLICATE); sy=cv2.remap(dy,fx,fy,1,borderMode=cv2.BORDER_REPLICATE)
    fx,fy=fx-sx,fy-sy
    fx,fy=blink(fx,fy,0,bl(i,27)); fx,fy=blink(fx,fy,1,bl(i,52)); fx,fy=blink(fx,fy,0,bl(i,80))
    F=cv2.remap(fgimg,fx,fy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); A=cv2.remap(alpha,fx,fy,1,borderMode=cv2.BORDER_REPLICATE)[...,None]
    gdx=gar*(4.5*np.sin(tau/2.7+xx/210)+1.5*np.sin(tau/1.3+xx/90)); gdy=gar*1.6*np.sin(tau/2.1+xx/160)
    bx2=bx-cv2.remap(gdx,bx,by,1); by2=by-cv2.remap(gdy,bx,by,1)
    B=cv2.remap(bg,bx2,by2,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    B=petals(B,t)
    o=F*A+B*(1-A); o=o+(o-cv2.GaussianBlur(o,(0,0),1.1))*.45
    cv2.imwrite(S+f'cpl/{i:04d}.png',o.clip(0,255).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,1]); return i
if __name__=='__main__':
    os.makedirs(S+'cpl',exist_ok=True); cv2.setNumThreads(1)
    0 and cv2.imwrite(S+'bgplate.jpg',cv2.resize(np.hstack([bg,cv2.cvtColor(alpha*255,cv2.COLOR_GRAY2BGR)]),None,fx=.4,fy=.4))
    fr=[int(a) for a in sys.argv[1:]] or range(N)
    with Pool(4) as p: p.map(frame,fr,chunksize=1)
