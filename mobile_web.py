"""Generate the fast mobile player and a 3:4 MP4 with startup metadata first."""
import os, sys, subprocess, base64, io
from pathlib import Path
sys.path.insert(0, os.environ.get('RENDERLIB', '.renderlib'))
from PIL import Image
import imageio_ffmpeg as ff

site=Path('whale-site')
m=site/'m'
m.mkdir(exist_ok=True,parents=True)
src=Path('鲸跃星河.mp4')
movie=m/'lite.mp4'
tmp=m/'new.tmp.mp4'
if not movie.exists() or movie.stat().st_mtime<src.stat().st_mtime:
    subprocess.run([ff.get_ffmpeg_exe(),'-v','error','-y','-i',str(src),
        '-vf','scale=540:720:flags=lanczos','-pix_fmt','yuv420p','-c:v','libx264','-profile:v','high',
        '-preset','medium','-g','45','-crf','22','-maxrate','930k','-bufsize','1150k',
        '-movflags','+faststart','-c:a','aac','-b:a','96k',str(tmp)],check=True)
    tmp.replace(movie)
d=movie.read_bytes()
assert 0<d.index(b'moov')<d.index(b'mdat')
im=Image.open(site/'cover.jpg')
buf=io.BytesIO()
im.crop((880,0,2500,1440)).resize((810,720), Image.Resampling.LANCZOS).save(buf,'WEBP',quality=76,method=6)
embedded='url(data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()+')'
for origin,out in [('home',site/'index.html'),('phone',m/'index.html')]:
    page=Path('templates',origin+'.html').read_text(encoding='utf-8')
    page=page.replace('</style>',':root{--image:'+embedded+'}</style>')
    out.write_text(page,encoding='utf-8',newline='\n')
    print(out,out.stat().st_size)
print('lite.mp4',len(d),'bytes',flush=True)
