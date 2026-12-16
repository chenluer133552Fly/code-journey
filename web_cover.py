"""Reframe the film's original shaders for a landscape one-sheet."""
from pathlib import Path
import film
from PIL import Image
base_shader = film.shader
base_track = film.track

def wide_shader(name):
    src = base_shader(name)
    if name in ('world.frag','finish.frag'):
        src=src.replace('(screen-.5)*vec2(.75,1.)','(screen-vec2(.696,.5))*vec2(1.78,1.)')
    if name=='whale.vert':
        src=src.replace('P.x*2./.75', 'P.x*2./1.78+.392*w')
    if name=='particles.vert':
        src=src.replace('p.x*2./.75','p.x*2./1.78+.392')
    if name=='finish.frag':
        src=src.replace('1.17-.62*dot(q,q)*2.','1.22-.53*dot(q,q)')
    return src

def pose(t):
    location,turn,beat=base_track(t)
    location[0]=-.012
    location[1]=-.087
    location[2]=.602
    return location,turn,beat

film.shader=wide_shader
film.track=pose
target=Path('whale-site')
target.mkdir(exist_ok=True)
# Use a square render buffer and correct the projection when resampling.
r=film.Renderer(2592)
im=r.image(17.32).resize((2560,1440),Image.Resampling.LANCZOS)
im.save(target/'cover.jpg',quality=92,subsampling=0,optimize=True)
im.thumbnail((960,540))
im.save('frames/web-cover.jpg',quality=90)
