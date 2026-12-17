"""Decode the exported film, inspect the audio, and extract the cover."""
from pathlib import Path
import sys, os, subprocess
os.chdir(Path(__file__).resolve().parent)
sys.path.insert(0, os.environ.get('RENDERLIB', '.renderlib'))
import imageio_ffmpeg as ff
from PIL import Image
import numpy as np
movie='鲸跃星河.mp4'
Path('frames').mkdir(exist_ok=True)
def decode(*args):
    return subprocess.check_output([ff.get_ffmpeg_exe(),'-v','error','-xerror','-i',movie,*args])
pcm=np.frombuffer(decode('-vn','-f','f32le','-acodec','pcm_f32le','-'),dtype='<f4').reshape(-1,2)
assert abs(len(pcm)/48000-30)<.04
print('Audio',len(pcm)/48000, 's   peak', round(float(np.abs(pcm).max()),3))
assert .01 < np.max(abs(pcm)) < 1.
steps=np.mean(pcm[:1440000].reshape(300,-1)**2,axis=1)
print('Peak near surfacing at',9+np.argmax(steps[90:111])/10)
stream=ff.read_frames(movie,pix_fmt='rgb24',output_params=['-vf','scale=240:320:flags=area'])
info=next(stream)
print(info)
assert info['source_size']==(1080,1440) and info['fps']==30 and abs(info['duration']-30)<.01
out=Image.new('RGB',(1200,1280))
samples=[0,66,119,166,211,249,277,294,307,324,358,397,455,500,551,616,680,756,820,899]
deltas=[]
prev=None
for i,b in enumerate(stream):
    shot=Image.frombytes('RGB',(240,320),b)
    if i in samples:
        n=samples.index(i)
        out.paste(shot,(n%5*240,n//5*320))
    now=np.asarray(shot.resize((72,96)),dtype=np.float32)
    if prev is not None: deltas.append(np.mean(abs(now-prev)))
    prev=now
assert i==899
print(i+1,'video frames. Mean absolute change min/max:',round(min(deltas),3),round(max(deltas),3),'at frame',1+int(np.argmax(deltas)))
out.save('frames/export.jpg',quality=95)
decode('-ss','17.32','-frames:v','1','-q:v','1','-y','封面.jpg')
