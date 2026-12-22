import numpy as np, soundfile as sf, librosa, os
from scipy.signal import butter,sosfiltfilt,sosfilt
S=__import__('os').environ.get('WORK','./work/'); OUT='./public/audio/'; os.makedirs(OUT,exist_ok=True); SR=48000
def load(p):
    y,_=librosa.load(p,sr=SR,mono=False); y=np.atleast_2d(y); return np.vstack([y,y]) if y.shape[0]==1 else y[:2]
def filt(y,lo=None,hi=None,o=2):
    if lo: y=sosfiltfilt(butter(o,lo,'hp',fs=SR,output='sos'),y)
    if hi: y=sosfiltfilt(butter(o,hi,'lp',fs=SR,output='sos'),y)
    return y
def fade(y,i=.002,o=.05):
    n=y.shape[1]; a,b=int(i*SR),int(min(o,n/SR*.8)*SR); y=y.copy(); y[:,:a]*=np.linspace(0,1,a); y[:,n-b:]*=np.cos(np.linspace(0,np.pi/2,b))**2; return y
def out(n,y,pk=.7): 
    if pk: y=y/np.abs(y).max()*pk
    sf.write(OUT+n+'.wav',y.T.astype(np.float32),SR,subtype='PCM_16'); print(n,round(y.shape[1]/SR,2),end=' | ')
# (file, start, length, fade in, fade out, hp, lp) -- `lead` in AudioTimeline = seconds from file start to the hit
C={'slide':(.42,.62,.03,.16,120,None),'drop':(.09,.7,.004,.3,None,None),'stamp':(0,.22,.001,.05,70,None),'thud':(.03,.75,.004,.35,None,3500),'sub':(0,1.3,.002,.8,None,180),
'flip':(0,.62,.004,.12,180,None),'silk':(.2,.95,.06,.35,200,None),'silk2':(1.9,.95,.08,.35,200,None),'send':(.15,.6,.003,.2,None,None),'recv':(0,.6,.001,.25,None,None),'typing':(.17,.9,.003,.12,250,None),
'chime':(0,2.05,.002,.8,None,None),'crease':(.06,.9,.003,.3,100,None),'creak':(.55,1.15,.03,.35,90,None),'ghungroo':(.2,2.6,.004,1.4,250,None),'whoosh':(.94,1.1,.05,.4,90,None),
'chimesup':(.3,2.6,.01,1.2,None,None),'sitar_a':(.2,3.2,.004,1.8,90,None),'sitar_b':(.6,3.4,.01,1.8,90,None),'latch':(.12,.5,.002,.2,None,None),'click':(0,.12,.001,.04,None,None)}
for n,(s,l,fi,fo,hp,lp) in C.items():
    y=load(S+'sfx/'+('silk' if n=='silk2' else n)+'.mp3'); y=y[:,int(s*SR):int((s+l)*SR)]; y=filt(y,hp,lp); y=fade(y,fi,fo); out(n,y)
    pk=np.abs(y).max(0); print('peak@',round(pk.argmax()/SR,3))
# VO phrases, cut in the measured silences, gentle EQ + compression
v=load(S+'aud/vocals.flac'); v=filt(v,75); pres=filt(v,2600,7000); v=v+.22*pres
env=np.sqrt(sosfilt(butter(1,18,'lp',fs=SR,output='sos'),(v**2).mean(0)).clip(1e-9)); lv=20*np.log10(env+1e-6); th=np.percentile(lv[lv>-45],55); g=10**(-(np.clip(lv-th,0,None)*(1-1/2.6))/20); v=v*g
P={'p1':(0,1.147),'p2':(1.147,2.41),'p3':(2.41,3.761),'p4a':(3.761,4.654),'p4b':(4.654,5.50),'p5':(5.55,7.12),'p6':(7.96,10.0),'p7':(10.0,12.95),'p8a':(13.45,15.08),'p8b':(15.08,16.223),'p9':(16.223,18.05)}
pk=np.abs(v).max()
for n,(a,b) in P.items(): out('vo_'+n,fade(v[:,int(a*SR):int(b*SR)]/pk*.8,.006,.02),None)
m=load(S+'aud/mus_1218.mp3'); out('bed',m[:,int(1.017*SR):int((1.017+18.6)*SR)],.8)
