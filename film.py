"""Whale Crossing | procedural short film. Python 3.12, OpenGL 3.3."""
from pathlib import Path
import argparse, math, os, subprocess, sys, time
BASE = Path(__file__).resolve().parent
os.chdir(BASE)
RENDERLIB = Path(os.environ.get('RENDERLIB', str(BASE/'.renderlib')))
sys.path.insert(0, str(RENDERLIB))
import moderngl as gl
import numpy as np
from PIL import Image
import imageio_ffmpeg

DURATION, FPS = 30, 30
# seconds, horizontal & vertical framing, size, pitch, roll, yaw
KEYS = np.array([
    [0.,  -.182,-.098, .896,12,  7,-14],
    [2.,  -.037,-.060, .794,19, 18, -7],
    [4.1,  .021,-.028, .708,34, 31,  1],
    [6.1,  .041,-.031, .624,53, 55, 14],
    [7.0, -.219,-.058,1.080,61, 47, 13],
    [7.5, -.159,-.171,1.150,64, 39, 10],
    [8.1,  .048, .002, .651,68, 29,  8],
    [10.,  .001, .014, .712,73, -5,  3],
    [11.8, .019,-.007, .746,58,-43,-11],
    [13.6,-.174,-.058,1.050,36,-25, -8],
    [14.5,-.101,-.122,1.120,30,-10,  1],
    [15.8, .021,-.125, .600,29, 15, 18],
    [17.9,-.018,-.086, .538,48, 52, 28],
    [19.6,-.062,-.011, .573,71, 60, 39],
    [20.2, .061, .312,1.000,77, 53, 37],
    [21.5,-.051, .005, .645,84, 28, 27],
    [23.4, .012, .012, .715,63,-25, 13],
    [24.0,-.121,-.118,1.080,54,-34,  9],
    [25.2, .049,-.041, .628,37,-38,  5],
    [26.8, .012,-.064, .555,35, 10, 24],
    [28.3,-.011, .021, .394,49, 48, 43],
    [30.25,.042, .166, .154,60, 63, 54],
])
def track(t):
    i = min(len(KEYS)-2, max(0, np.searchsorted(KEYS[:,0],t)-1))
    a,b,c,d = KEYS[max(0,i-1)],KEYS[i],KEYS[i+1],KEYS[min(i+2,len(KEYS)-1)]
    span = c[0]-b[0]
    f = (t-b[0])/span
    A = span*(c-a)/(c[0]-a[0])
    B = span*(d-b)/(d[0]-b[0])
    values = b+f*(A+f*(3*(c-b)-2*A-B+f*(A+B+2*(b-c))))
    beat = t*1.86+1.02+1.48*math.tanh((t-8.6)*.96)-.82*math.tanh((t-16.)*.82)
    pitch,roll,yaw = np.radians(values[4:])
    pitch+=.028*math.sin(beat-1.55)
    yaw+=.033*math.sin(beat*.59)
    def rotation(idx,x):
        R=np.eye(3)
        i,j=(idx+1)%3,(idx+2)%3
        R[i,i]=R[j,j]=math.cos(x)
        R[i,j],R[j,i]=-math.sin(x),math.sin(x)
        return R
    matrix=rotation(2,pitch)@rotation(1,yaw)@rotation(0,roll)
    return values[1:4], matrix, beat

def mesh(ctx,program):
    verts,indices=[],[]
    offset=0
    for part,(u,v) in enumerate([(322,132)]+[(123,30)]*2+[(102,32)]*2+[(32,20)]*3):
        a,b=np.meshgrid(np.linspace(0,1,u+1),np.linspace(0,1,v+1))
        verts.append(np.stack([a,b,np.full_like(a,part)],axis=-1).reshape(-1,3))
        ix=np.arange(a.size).reshape(a.shape)[:-1,:-1].ravel()
        indices.append(offset+ix[:,None]+np.array([0,1,u+1,1,u+2,u+1]))
        offset+=a.size
    vs=ctx.buffer(np.concatenate(verts).astype('f4'))
    ids=ctx.buffer(np.concatenate(indices).astype('i4'))
    return ctx.vertex_array(program, [(vs,'2f 1f','uv','piece')],ids)

def shader(path):
    return '#version 330\n'+Path('common.glsl').read_text(encoding='utf8')+Path(path).read_text(encoding='utf8')

def wakes(ctx):
    # Mirror the rig at the four emitter attachment points.
    from math import cos,sin,hypot
    positions=np.empty((4,3601,3),'f4')
    for idx in range(3601):
        t=idx/120
        pose,turn,beat=track(t)
        def y(s):
            a=max(0,s-.255)
            return .019*sin(beat-2.6*s)+.315*a*a*sin(beat-5.55*a+.6)
        for j in range(4):
            side=1 if j%2==0 else -1
            if j<2:
                s=.843
                x=-.121
                dy=.016*sin(3.7)+.021*sin(beat-3.42)+.24*x*cos(beat-3.6)
                z=side*.178
            else:
                s=.303
                a=.44+.245*sin(beat*.73-1.55+side*.48)+.17*sin(t*.82+side)
                x=-.230-.012*sin(beat-2.)
                dy=-.03-.236*sin(a)+.01*sin(5.)
                z=side*.313*cos(a*.64)
            slope=(y(s+.001)-y(s-.001))*500
            mag=hypot(1,slope)
            cut=.04*((s-.3)/.7)**3*sin(beat-2.4)**2
            rest=np.array([.42-s+cut+(x+dy*slope)/mag,
                           y(s)+(dy-x*slope)/mag,z+.009*sin(beat*.55-5*s)])
            p=(turn@rest)*pose[2]
            p[:2]+=pose[:2]
            positions[j,idx]=p/(1-.48*p[2])
    tex=ctx.texture((3601,4),3,positions.tobytes(),dtype='f4')
    tex.repeat_x=tex.repeat_y=False
    return tex

def particles(c,p):
    count=[1160,101,94,6800,14900,53,1550]
    buf=np.random.default_rng(24).random((sum(count),5),dtype='f4')
    buf[:,4]=np.repeat(np.arange(len(count)),count)
    return c.vertex_array(p,[(c.buffer(buf),'4f 1f','seed','kind')])

class Renderer:
    def __init__(self,width):
        self.dim=width,width*4//3
        self.ctx=c=gl.create_standalone_context(require=330)
        print(c.info['GL_RENDERER'],self.dim,flush=True)
        self.noise=c.texture((512,512),1,np.random.default_rng(875).bytes(512**2))
        self.noise.filter=(gl.LINEAR,gl.LINEAR)
        self.texture=c.texture(self.dim,4,dtype='f2')
        self.texture.repeat_x=self.texture.repeat_y=False
        self.scene=c.framebuffer([self.texture],c.depth_renderbuffer(self.dim))
        self.output=c.simple_framebuffer(self.dim,components=4)
        self.accum=c.framebuffer([c.texture(self.dim,4,dtype='f2')])
        self.copy=c.program(vertex_shader=shader("quad.vert"),
            fragment_shader="""#version 330
in vec2 screen;
uniform sampler2D buf;
uniform float weight;
out vec4 rgb;
void main(){rgb=vec4(texture(buf,screen).rgb*weight,1.);}
""")
        self.copy['buf'].value=3
        self.blit=c.vertex_array(self.copy,[])
        from reef import make_reefs
        self.reefs = make_reefs(c)
        self.shaders={}
        self.wake=wakes(c)
        for name in ['world','whale','particles','finish']:
            vert=name+'.vert' if name in ('whale','particles') else 'quad.vert'
            p=c.program(vertex_shader=shader(vert),fragment_shader=shader(name+'.frag'))
            vao={'whale':mesh,'particles':particles}.get(name,lambda c,p:c.vertex_array(p,[]))(c,p)
            self.shaders[name]=(p,vao)
            for k,v in {'size':self.dim,'texNoise':0,'frame':1,'wake':2,'farReef':4,'nearReef':5}.items():
                if k in p: p[k].value=v

    def sample(self,t):
        c=self.ctx
        self.noise.use(0)
        self.reefs[0].use(4)
        self.reefs[1].use(5)
        self.scene.use()
        self.scene.clear(depth=1.)
        for name,(p,vao) in self.shaders.items():
            p['T'].value=t
            if name=='whale':
                c.enable_only(gl.DEPTH_TEST)
                pose,turn,beat=track(t)
                p['pose'].value=tuple(pose)
                p['turn'].write(turn.T.astype('f4').tobytes())
                p['beat'].value=beat
                vao.render()
            elif name=='particles':
                self.wake.use(2)
                p['guard'].value=tuple(pose[:2]+turn[:2,0]*pose[2]*.285)+(float(pose[2])*.175,)
                c.enable_only(gl.BLEND|gl.PROGRAM_POINT_SIZE|gl.DEPTH_TEST)
                self.scene.depth_mask=False
                c.blend_func=gl.ONE,gl.ONE_MINUS_SRC_ALPHA
                vao.render(mode=gl.POINTS)
                self.scene.depth_mask=True
            else:
                c.enable_only(0)
                if name=='finish':
                    self.accum.use()
                    c.enable_only(gl.BLEND)
                    c.blend_func=gl.ONE,gl.ONE
                    self.texture.build_mipmaps(max_level=6)
                    self.texture.use(1)
                vao.render(vertices=3)
    def frame(self,t,samples=1):
        self.accum.use()
        self.accum.clear()
        for i in range(samples):
            self.sample(t+((i+.5)/samples-.5)*.58/FPS)
        self.ctx.enable_only(0)
        self.output.use()
        self.accum.color_attachments[0].use(3)
        self.copy['weight'].value=1/samples
        self.blit.render(vertices=3)
        return self.output.read(components=3,alignment=1)

    def image(self,t):
        return Image.frombytes('RGB',self.dim,self.frame(t)).transpose(Image.Transpose.FLIP_TOP_BOTTOM)

    def preview(self):
        frames=[.3,2.5,4.8,7.1,9.,10.,10.7,12.3,14.1,16.4,18.7,20.9,22.9,24.8,27.4,29.94]
        out=Image.new('RGB',(1200,1600))
        Path('frames').mkdir(exist_ok=True)
        for k,t in enumerate(frames):
            shot=self.image(t)
            shot.save('frames/%02d.png'%k)
            out.paste(shot.resize((300,400),Image.Resampling.LANCZOS), (300*(k%4),400*(k//4)))
        out.save('frames/board.jpg',quality=95)

    def encode(self):
        movie='鲸跃星河.mp4'
        temp='whale.tmp.mp4'
        cmd=[imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-y','-f','rawvideo','-pix_fmt','rgb24',
             '-s','%dx%d'%self.dim,'-framerate',str(FPS),'-i','pipe:0','-i','score.wav',
             '-vf','vflip,scale=1080:1440:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p',
             '-c:v','libx264','-preset','medium','-crf','15','-colorspace','bt709',
             '-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k',
             '-movflags','+faststart','-metadata','title=鲸跃星河',temp]
        started=time.perf_counter()
        with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
            for k in range(FPS*DURATION):
                n=4 if 9.05*FPS < k < 11.22*FPS else 2
                proc.stdin.write(self.frame((k+.5)/FPS,n))
                if (k+1)%60==0:
                    print(k+1,'frames in',round(time.perf_counter()-started,2),'seconds',flush=True)
        if proc.returncode: raise RuntimeError('FFmpeg failed')
        os.replace(temp,movie)
        print('Wrote',Path(movie).stat().st_size,'bytes',flush=True)

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--preview',action='store_true')
    ap.add_argument('--width',type=int)
    args=ap.parse_args()
    render=Renderer(args.width or (600 if args.preview else 1440))
    if args.preview: render.preview()
    else: render.encode()
