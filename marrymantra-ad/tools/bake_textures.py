import cv2, numpy as np, os
S=__import__('os').environ.get('WORK','./work/'); OUT='./public/baked/'; os.makedirs(OUT,exist_ok=True)
rng=np.random.default_rng(7)
def png(n,a): cv2.imwrite(OUT+n,a.clip(0,255).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,6])
def noise(h,w,s,r=rng): 
    n=r.standard_normal((h,w)).astype(np.float32); 
    if s>0: n=cv2.GaussianBlur(n,(0,0),s)
    return n/n.std()
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def rgba(rgb,a): return np.dstack([rgb,a*255 if a.max()<=1.001 else a])
# ---------- petals
v=cv2.imread(S+'plates/g06.png'); clean=v.copy()
boxes=[(1172,132,1332,268),(1242,240,1384,392),(150,2354,286,2512),(206,2446,356,2586)]
sheet=[]
for i,(x0,y0,x1,y1) in enumerate(boxes):
    c=cv2.resize(v[y0:y1,x0:x1],None,fx=3,fy=3,interpolation=cv2.INTER_LANCZOS4); h,w=c.shape[:2]
    hsv=cv2.cvtColor(c,cv2.COLOR_BGR2HSV); L=cv2.cvtColor(c,cv2.COLOR_BGR2LAB).astype(int)
    sure=((L[...,1]>158)&(hsv[...,2]>85)); pale=(L[...,2]>146)&(hsv[...,2]>105)
    gm=np.full((h,w),cv2.GC_PR_BGD,np.uint8); gm[sure|pale]=cv2.GC_PR_FGD
    core=cv2.erode((sure).astype(np.uint8),np.ones((13,13),np.uint8)); gm[core>0]=cv2.GC_FGD; b=9; gm[:b]=gm[-b:]=0; gm[:,:b]=gm[:,-b:]=0
    cv2.grabCut(c,gm,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
    m=((gm==1)|(gm==3)).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9),np.uint8))
    n,l,st,ce=cv2.connectedComponentsWithStats(m); 
    k=min(range(1,n),key=lambda j:np.hypot(ce[j][0]-w/2,ce[j][1]-h/2)-st[j,4]**.5); m=(l==k).astype(np.uint8)
    if i==2: # separate the overlapped neighbour
        q=cv2.erode(m,np.ones((25,25),np.uint8)); n,l,st,ce=cv2.connectedComponentsWithStats(q); k=1+np.argmax(st[1:,4]); m=m&cv2.dilate((l==k).astype(np.uint8),np.ones((29,29),np.uint8))
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
    a=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.5)
    f=c.astype(np.float32)*1.22+6; H=max(h,w)+20
    F=np.zeros((H,H,4),np.float32); oy,ox=(H-h)//2,(H-w)//2; F[oy:oy+h,ox:ox+w]=rgba(f,a)
    F[...,:3][F[...,3]==0]=(40,20,150); F=cv2.resize(F,(420,420),interpolation=cv2.INTER_AREA)
    png(f'petal{i}.png',F)
    B=F[:,::-1].copy(); g=B[...,:3].mean(2,keepdims=True); B[...,:3]=B[...,:3]*.62+g*.18+np.array([70,58,120])*.42; png(f'petal{i}b.png',B)
    for r,nm in ((14,'m'),(46,'x')):
        P=np.zeros((720,720,4),np.float32); P[150:570,150:570]=F; al=P[...,3:]/255; pm=np.dstack([P[...,:3]*al,al*255])
        pm=cv2.GaussianBlur(pm,(0,0),r); al=pm[...,3:]/255; P=np.dstack([pm[...,:3]/np.maximum(al,1e-3),pm[...,3]]); png(f'petal{i}{nm}.png',P)
    sheet.append(F)
F=cv2.imread(OUT+'petal1.png',-1).astype(np.float32); F=cv2.resize(F,(900,900),interpolation=cv2.INTER_CUBIC); P=np.zeros((1300,1300,4),np.float32); P[200:1100,200:1100]=F
al=P[...,3:]/255; pm=cv2.GaussianBlur(np.dstack([P[...,:3]*al,al*255]),(0,0),26); al=pm[...,3:]/255; png('lens.png',np.dstack([pm[...,:3]/np.maximum(al,1e-3)*np.array([.62,.55,.66]),pm[...,3]]))
# ---------- velvet, dark + lit
vv=cv2.resize(v,(1188,2112),interpolation=cv2.INTER_AREA).astype(np.float32)
Hv,Wv=vv.shape[:2]; YV,XV=np.mgrid[0:Hv,0:Wv].astype(np.float32)
fm=ss(1.12,.80,np.sqrt(((XV-655)/420)**2+((YV-905)/520)**2)); low=cv2.GaussianBlur(vv,(0,0),12)
acc=np.zeros_like(vv); ww=np.zeros((Hv,Wv),np.float32); keep=(1-fm).astype(np.float32)
for sg,wt in ((60,1),(130,.35),(240,.12)):
    acc+=wt*cv2.GaussianBlur(low*keep[...,None],(0,0),sg); ww+=wt*cv2.GaussianBlur(keep,(0,0),sg)
vv=vv*(1-fm[...,None])+(vv-low+acc/np.maximum(ww,1e-4)[...,None])*fm[...,None]
cv2.imwrite(OUT+'velvet.jpg',(vv*.98).clip(0,255).astype(np.uint8),[1,94])
lit=255*(1-(1-vv/255)**1.55); lit=lit*np.array([.93,1.02,1.10]); cv2.imwrite(OUT+'velvet_lit.jpg',lit.clip(0,255).astype(np.uint8),[1,94])
# ---------- paper slips
def relief(h,strength): 
    gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8; gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8
    return (-(gx*.55+gy*.83))*-strength
def slip(name,w,h,tone,seed,gild=False,k=1.5):
    r=np.random.default_rng(seed); W,H=int(w*k),int(h*k); yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    pad=7*k
    dn=lambda s,a:cv2.resize(noise(H//2+1,W//2+1,s,r),(W,H))*a
    edge=dn(3,.65*k)+dn(11,.8*k)+dn(1.2,.38*k)
    d=np.minimum.reduce([W-pad-xx,yy-pad,H-pad-yy])+edge     # deckle on 3 sides
    # left side: torn perforation = half-moons + ragged bridges
    pitch=15*k; cy=(yy/pitch-np.floor(yy/pitch)-.5)*pitch; rad=4.6*k
    dl=xx-pad+dn(1.0,.7*k); hole=np.sqrt((xx-pad)**2+cy**2)-rad+dn(.8,.25*k)
    d=np.minimum(d,np.minimum(dl,hole))
    a=np.clip(d/1.4+.5,0,1)
    fib=np.zeros((H,W),np.float32)
    for _ in range(int(W*H/900)):
        x,y=r.uniform(0,W),r.uniform(0,H); t=r.uniform(0,np.pi); L=r.uniform(6,26)*k/1.5; cu=r.uniform(-.5,.5)
        p=np.array([[x+np.cos(t+cu*s)*L*(s-.5),y+np.sin(t+cu*s)*L*(s-.5)] for s in np.linspace(0,1,5)],np.int32); cv2.polylines(fib,[p],False,float(r.choice([-1,1])*r.uniform(.3,1)),1,cv2.LINE_AA)
    ht=noise(H,W,1.0,r)*.5+noise(H,W,2.4,r)*.9+noise(H,W,7,r)*.8+cv2.GaussianBlur(fib,(0,0),.7)*1.6
    sh=relief(ht,20)
    lip=np.exp(-np.clip(d,0,None)/(2.6*k)); gx=cv2.Sobel(cv2.GaussianBlur(np.clip(d,0,9*k),(0,0),1.5),cv2.CV_32F,1,0); gy=cv2.Sobel(cv2.GaussianBlur(np.clip(d,0,9*k),(0,0),1.5),cv2.CV_32F,0,1)
    rim=(gx*.5+gy*.85); rim=rim/np.abs(rim).max()
    lum=1+sh/255+lip*rim*.20 - lip*.03
    lum*=1+.045*(1-xx/W)-.07*(yy/H)**1.5 + noise(H,W,60,r)*.008
    # a gentle bow in the sheet
    lum*=1+.035*np.cos((xx/W-.36)*np.pi*2.0)
    col=np.array(tone[::-1],np.float32)*lum[...,None]+fib[...,None]*np.array([-5,-4,-2])*.6
    if gild:
        gm=ss(7.5*k,5.2*k,d)*ss(0,1,d)*(xx>pad+9*k); g=np.array([72,146,205],np.float32)*(1.02+.34*np.sin(xx/W*9+yy/H*2)+rim*.22+noise(H,W,1.2,r)*.06)[...,None]
        col=col*(1-gm[...,None])+g*gm[...,None]
    png(name+'.png',rgba(col,a))
    # shadow: contact AO + key cast, lifted at bottom-right corner (curl)
    P=int(90); sw,shh=w+2*P,h+2*P; al=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA); 
    def lay(dx,dy,blur,op,lift=0):
        q=np.zeros((shh,sw),np.float32); q[P:P+h,P:P+w]=al
        Y,X=np.mgrid[0:shh,0:sw].astype(np.float32); u=np.clip((X-P)/w,0,1);vv=np.clip((Y-P)/h,0,1); c=(u**3)*(vv**2)*lift
        q=cv2.remap(q,X-dx-c*.7,Y-dy-c,1); return cv2.GaussianBlur(q,(0,0),blur)*op
    s=1-(1-lay(1,2,2.2,.62))*(1-lay(4,9,9,.46,9))*(1-lay(10,26,26,.42,20)); png(name+'_sh.png',rgba(np.zeros((shh,sw,3),np.float32)+np.array([10,2,12]),s))
slip('slip1',840,196,(243,234,214),11); slip('slip2',840,196,(240,229,206),23); slip('slip3',864,220,(250,245,230),37,gild=True)
# ---------- stamp ink mask (white = ink)
h,w=300,760; n=noise(h,w,1.0)*.75+noise(h,w,4)*.5+noise(h,w,30)*.55
m=ss(-2.0,-1.0,n); sp=(noise(h,w,.9)>2.15); m=m*(1-cv2.GaussianBlur(sp.astype(np.float32),(0,0),.8)*1.2).clip(0,1); png('ink.png',rgba(np.full((h,w,3),255.),(m*.96).clip(0,1)))
# ---------- lotus mark alpha
lg=cv2.imread(S+'plates/logo.png').astype(np.float32); g=lg[...,1]; la=ss(np.percentile(g,55)+14,np.percentile(g,99)*.72,g); la[la<.06]=0
cv2.imwrite(S+'la.png',la*255); np.save(S+'la.npy',la)
mark=lg.copy(); mark=np.where(la[...,None]>.02,np.maximum(lg,np.array([70,140,190])),np.array([90,165,215])); png('mark.png',rgba(mark,la))
# ---------- foil lining 1080x1920
H,W=1920,1080; pat=np.zeros((H,W),np.float32); 
ys,xs=np.where(la>.3); y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max(); mk=la[y0:y1,x0:x1]; mk=cv2.resize(mk,(118,int(118*mk.shape[0]/mk.shape[1])),interpolation=cv2.INTER_AREA); mh,mw=mk.shape
px,py=180,240
for r_ in range(-1,10):
    for c_ in range(-1,8):
        cx=c_*px+(r_%2)*px//2+ px//4; cy=r_*py//1*1+py//2 
        for (ox,oy) in ((0,0),):
            X,Y=int(cx+ox-mw/2),int(cy+oy-mh/2)
            a0,b0=max(X,0),max(Y,0); a1,b1=min(X+mw,W),min(Y+mh,H)
            if a1>a0 and b1>b0: pat[b0:b1,a0:a1]=np.maximum(pat[b0:b1,a0:a1],mk[b0-Y:b1-Y,a0-X:a1-X])
YY,XX=np.mgrid[0:H,0:W].astype(np.float32)
def ogee(sgn): return np.abs(((XX-px/4+sgn*px/2*np.sin(2*np.pi*(YY-py/2)/(2*py)*1)**1*1.0)/px-np.round((XX-px/4+sgn*px/2*np.sin(2*np.pi*(YY-py/2)/(2*py)))/px)))*px
pat=np.maximum(pat,.8*np.maximum(ss(2.4,1.0,ogee(1)),ss(2.4,1.0,ogee(-1)))*(cv2.GaussianBlur((pat>.1).astype(np.float32),(0,0),6)<.05))
base=np.array([34,12,78],np.float32)*(1+noise(H,W,1)*.05+noise(H,W,3)*.05)[...,None]
foil=np.array([92,170,222],np.float32)*(1+.35*np.sin(XX/210+YY/330)+noise(H,W,1.5)*.05)[...,None]
cv2.imwrite(OUT+'lining.jpg',(base*(1-pat[...,None])+foil*pat[...,None]).clip(0,255).astype(np.uint8),[1,93])
# ---------- invite + foil mask
iv=cv2.resize(cv2.imread(S+'plates/g08.png'),(1080,1920),interpolation=cv2.INTER_AREA); cv2.imwrite(OUT+'invite.jpg',iv,[1,95])
hs=cv2.cvtColor(iv,cv2.COLOR_BGR2HSV).astype(int); gold=((hs[...,0]>14)&(hs[...,0]<27)&(hs[...,1]>70)&(hs[...,2]>110)&(hs[...,2]<235)).astype(np.float32); gold[1380:]*=((XX[1380:]<140)|(XX[1380:]>940)); 
png('foil.png',rgba(np.full((H,W,3),255.),cv2.GaussianBlur(gold,(0,0),.8)))
# ---------- grain tiles
for i in range(8):
    n=noise(540,540,.62)*.8+noise(540,540,1.3)*.45; png(f'grain{i}.png',128+n*52)
# ---------- volumetric rays from a vertical seam
H,W=960,1080; YY,XX=np.mgrid[0:H,0:W].astype(np.float32); dx=np.abs(XX-W/2)
def rays(seed):
    r=np.random.default_rng(seed); a=(YY-H/2)/(dx+260); t=np.interp(a.ravel(),np.linspace(-3,3,900),cv2.GaussianBlur(r.standard_normal((1,900)).astype(np.float32),(0,0),7).ravel()*3.4).reshape(H,W)
    e=np.exp(-dx/210)*.9+np.exp(-dx/40)*.6; return (ss(-.7,1.6,t)*.9+.25)*e*np.exp(-((YY-H/2)/(H*.42))**4)
for i in (0,1): png(f'rays{i}.png',rgba(np.zeros((H,W,3))+np.array([150,214,255]),(rays(50+i)).clip(0,1)))
b=np.zeros((96,96),np.float32); Y,X=np.mgrid[0:96,0:96]; d=np.hypot(X-47.5,Y-47.5); png('mote.png',rgba(np.zeros((96,96,3))+np.array([170,222,255]),np.exp(-(d/17)**2)*.9+np.exp(-(d/6)**2)*.1))
# contact sheet
bgc=np.zeros((900,1700,3),np.float32)+np.array([30,14,60])
def put(f,x,y,s=1):
    q=cv2.imread(OUT+f,-1).astype(np.float32); q=cv2.resize(q,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); h,w=q.shape[:2]; a=q[...,3:]/255 if q.shape[2]==4 else 1; bgc[y:y+h,x:x+w]=bgc[y:y+h,x:x+w]*(1-a)+q[...,:3]*a
for i in range(4): put(f'petal{i}.png',10+i*215,5,.5); put(f'petal{i}b.png',880+i*200,5,.45)
put('slip1_sh.png',0,150,1);put('slip1.png',90,240,1/1.5);put('slip3_sh.png',0,410,1);put('slip3.png',90,500,1/1.5)
put('ink.png',1000,230,.5);put('mark.png',1420,220,.4);put('lining.jpg',1000,450,.23);put('foil.png',1270,450,.23);put('rays0.png',0,690,.2);put('petal1m.png',250,690,.28);put('petal1x.png',470,690,.28)
cv2.imwrite(S+'bake.jpg',bgc.clip(0,255).astype(np.uint8),[1,92])
