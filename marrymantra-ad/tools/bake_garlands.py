import cv2, numpy as np
S=__import__('os').environ.get('WORK','./work/'); OUT='./public/baked/'
im=cv2.imread(S+'plates/g09.png'); fl=[]
for (x0,y0,x1,y1) in ((1200,2402,1264,2458),(1287,2539,1348,2598),(104,2630,168,2692),(886,2630,948,2692),(296,2546,358,2610)):
    c=cv2.resize(im[y0:y1,x0:x1],(300,300),interpolation=cv2.INTER_LANCZOS4); hsv=cv2.cvtColor(c,cv2.COLOR_BGR2HSV)
    m=((hsv[...,1]>120)&(hsv[...,2]>70)&(hsv[...,0]>5)&(hsv[...,0]<40)).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((25,25),np.uint8)); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((31,31),np.uint8))
    n,l,st,_=cv2.connectedComponentsWithStats(m); k=1+np.argmax(st[1:,4]); m=(l==k).astype(np.float32); x,y,w,h=st[k][:4]
    a=cv2.GaussianBlur(m,(0,0),3)[y:y+h,x:x+w]; Y,X=np.mgrid[0:300,0:300]; c=c*(1.28-.5*np.hypot(X-x-w*.4,Y-y-h*.34)/max(w,h))[...,None]+10; fl.append(cv2.resize(np.dstack([c[y:y+h,x:x+w].astype(np.float32),a*255]),(170,170)))
r=np.random.default_rng(3)
def strand(name,n,blur,seed):
    H,W=n*112+160,320; o=np.zeros((H,W,4),np.float32)
    for i in range(n):
        f=fl[4] if i%5==4 else fl[int(r.integers(0,4))]; M=cv2.getRotationMatrix2D((85,85),r.uniform(0,360),r.uniform(.86,1.0)); f=cv2.warpAffine(f,M,(170,170))
        x,y=75+int(r.uniform(-7,7)),20+i*112; a=f[...,3:]/255; sh=1-.35*np.linspace(1,0,170)[:,None,None]**2 if i else 1; R=o[y:y+170,x:x+170]
        R[...,:3]=R[...,:3]*(1-a)+f[...,:3]*sh*a; R[...,3:]=R[...,3:]*(1-a)+255*a
    al=o[...,3:]/255; p=cv2.GaussianBlur(np.dstack([o[...,:3]*al,al*255]),(0,0),blur); al=p[...,3:]/255
    cv2.imwrite(OUT+name,np.dstack([p[...,:3]/np.maximum(al,1e-3)*1.05,p[...,3]]).clip(0,255).astype(np.uint8))
strand('strand0.png',12,11,1); strand('strand1.png',9,17,2)
b=np.zeros((1600,700,3),np.float32)+90
for i,f in enumerate(('strand0.png','strand1.png')):
    q=cv2.imread(OUT+f,-1).astype(np.float32); h=min(1600,q.shape[0]); a=q[:h,:,3:]/255; b[:h,i*350:i*350+320]=b[:h,i*350:i*350+320]*(1-a)+q[:h,:,:3]*a
cv2.imwrite(S+'strand.jpg',cv2.resize(b,None,fx=.4,fy=.4))
