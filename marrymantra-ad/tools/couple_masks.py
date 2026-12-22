import cv2, numpy as np, mediapipe as mp, onnxruntime as ort
from mediapipe.tasks import python as P
from mediapipe.tasks.python import vision as V
S=__import__('os').environ.get('WORK','./work/')
im=cv2.cvtColor(cv2.imread(S+'plates/g07.png'),cv2.COLOR_BGR2RGB); H,W=im.shape[:2]
fl=V.FaceLandmarker.create_from_options(V.FaceLandmarkerOptions(base_options=P.BaseOptions(model_asset_path=S+'models/face.task'),num_faces=2,min_face_detection_confidence=.2))
r=[];off=[]
for (x0,y0,x1,y1) in ((250,480,620,980),(520,480,960,980)):
    c=im[y0:y1,x0:x1].copy(); q=fl.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=c))
    print('faces',len(q.face_landmarks))
    if q.face_landmarks: r.append(np.array([[l.x*(x1-x0)+x0,l.y*(y1-y0)+y0] for l in q.face_landmarks[0]]))
np.save(S+'lm.npy',np.array(r))
sg=V.ImageSegmenter.create_from_options(V.ImageSegmenterOptions(base_options=P.BaseOptions(model_asset_path=S+'models/seg.tflite'),output_confidence_masks=True))
m=sg.segment(mp.Image(image_format=mp.ImageFormat.SRGB,data=im)).confidence_masks
bg=m[0].numpy_view().squeeze(); cv2.imwrite(S+'m_person.png',(255*(1-bg)).astype(np.uint8))
s=ort.InferenceSession(S+'models/depth.onnx'); n=s.get_inputs()[0].name
h,w=518*2//14*14, 518*2*W//H//14*14
x=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA)/255.; x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)
d=s.run(None,{n:x})[0].squeeze(); d=(d-d.min())/(d.max()-d.min()); d=cv2.resize(d.astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC); np.save(S+'depth.npy',d)
vis=im.copy()
for q in r:
    for i in (33,133,159,145,362,263,386,374,13,14): cv2.circle(vis,tuple(q[i].astype(int)),3,(0,255,0),-1)
o=np.hstack([vis,cv2.cvtColor((255*(1-bg)).astype(np.uint8),cv2.COLOR_GRAY2RGB),cv2.cvtColor((d*255).clip(0,255).astype(np.uint8),cv2.COLOR_GRAY2RGB)])
cv2.imwrite(S+'masks.jpg',cv2.cvtColor(cv2.resize(o,None,fx=.42,fy=.42),cv2.COLOR_RGB2BGR))
