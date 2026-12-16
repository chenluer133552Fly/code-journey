"""Encode a streamable 3:4 copy of the film and rebuild its poster."""
from film import Path, subprocess, imageio_ffmpeg, FPS, DURATION
import web_cover

ff=imageio_ffmpeg.get_ffmpeg_exe()
website=Path('whale-site')
temp=website/'render.tmp.mp4'
subprocess.run([ff,'-loglevel','error','-y','-i','鲸跃星河.mp4','-vf','scale=900:1200:flags=lanczos',
    '-c:v','libx264','-crf','19','-preset','medium','-pix_fmt','yuv420p','-g','60',
    '-maxrate','6200k','-bufsize','10000k','-movflags','+faststart','-c:a','copy',str(temp)],check=True)
source=imageio_ffmpeg.read_frames(str(temp),pix_fmt='rgb24',output_params=['-vf','scale=90:120'])
info=next(source)
count=sum(1 for _ in source)
assert count==DURATION*FPS and info['source_size']==(900,1200)
assert info['duration']==DURATION and info['audio_codec']=='aac'
data=temp.read_bytes()
assert 0<data.find(b'moov')<data.find(b'mdat')
temp.replace(website/'film.mp4')
print('Web version',count,'frames,',info['duration'],'seconds,',len(data),'bytes')
