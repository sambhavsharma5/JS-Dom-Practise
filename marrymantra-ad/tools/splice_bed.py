import numpy as np, soundfile as sf, librosa
S=__import__('os').environ.get('WORK','./work/'); OUT='./public/audio/'; SR=48000; OFF=1.017
y,_=librosa.load(S+'aud/mus_1218.mp3',sr=SR,mono=False); mo=y.mean(0)
env=librosa.onset.onset_strength(y=librosa.resample(mo,orig_sr=SR,target_sr=22050),sr=22050,hop_length=128); fr=22050/128
cut=12.77+OFF; bar=4*60/117.45
rms=lambda a,b:20*np.log10(np.sqrt((mo[int(a*SR):int(b*SR)]**2).mean()))
print('current reveal',round(rms(cut,cut+2.2),1),'body',round(rms(3,11),1))
best=[]
for lag in np.arange(3.8,20,1/fr):
    e=cut+lag+5.4
    if e>len(mo)/SR-.3: break
    a=env[int((cut-6)*fr):int((cut-.1)*fr)]; b=env[int((cut-6+lag)*fr):int((cut-6+lag)*fr)+len(a)]
    best.append((np.corrcoef(a,b)[0,1],lag,rms(cut+lag,cut+lag+2.2),rms(cut+lag+2.2,e)))
ok=[b for b in best if b[2]>rms(3,11)-1.5 and b[3]>rms(3,11)-3]; ok.sort(reverse=True)
for b in ok[:6]: print([round(float(v),3) for v in b],'bars',round(b[1]/bar,2))
lag=ok[0][1]
# sample-accurate refine on low band transients
w=int(.35*SR); A=mo[int((cut-.05)*SR):int((cut-.05)*SR)+w]; 
n=int((18.6-12.77)*SR); xf=int(.018*SR); a=y[:,int(OFF*SR):int(cut*SR)+xf]; b=y[:,int((cut+lag)*SR):int((cut+lag)*SR)+n].copy(); 
if b.shape[1]<n: b=np.pad(b,((0,0),(0,n-b.shape[1])))
r=np.linspace(0,np.pi/2,xf); o=np.concatenate([a[:,:-xf],a[:,-xf:]*np.cos(r)+b[:,:xf]*np.sin(r),b[:,xf:]],1); o=o/np.abs(o).max()*.8
sf.write(OUT+'bed.wav',o.T.astype(np.float32),SR,subtype='PCM_16'); q=o.mean(0)
print('new bed rms/half s',[round(20*np.log10(np.sqrt((q[int(i*SR/2):int((i+1)*SR/2)]**2).mean())),1) for i in range(36)])
