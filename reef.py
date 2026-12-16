"""Seeded reef silhouettes for the two underwater depth planes."""
import math, random
from PIL import Image,ImageDraw

def make_reefs(ctx):
    rng=random.Random(2579)
    U=rng.uniform
    W=1800
    textures=[]
    for near in (False,True):
        im=Image.new('RGBA',(W,W))
        draw=ImageDraw.Draw(im)
        def xy(x,y):
            return round(W*x),round(W*y)
        def rock(x):
            return (.088 if near else .174)+(.361 if near else .33)*(min(1.,abs(x-.52)*2.28)**2.6)+.022*math.cos(x*25)+.016*math.sin(x*53)
        def coral(x,y,a,length,wide,depth,col):
            bx=x+length*math.sin(a)
            by=y+length*math.cos(a)
            draw.line([xy(x,y),xy(bx,by)],fill=col,width=max(1,int(wide*W)))
            if depth:
                coral(bx,by,.78*a+U(-.14,.14),length*U(.71,.95),wide*.81,depth-1,col)
                coral(bx,by,a+rng.choice([-1,1])*U(.36,.77),length*U(.5,.93),wide*.71,depth-1,col)
            elif near and U(0,1)>.47:
                draw.ellipse([xy(bx-.00085,by-.00085),xy(bx+.00085,by+.00085)],fill=(182,246,240))
        for _ in range(97):
            x=U(.03,.97)
            if abs(x-.52)<.16 and U(0,1)<.88: continue
            y=rock(x)-.013
            color=rng.choice([(39,182,190),(66,198,186),(101,191,211),(212,111,143),(242,139,88)])
            size=U(.018,.051) if near else U(.009,.03)
            coral(x,y,U(-.31,.31),size,.11*size,6,color)
        for _ in range(63):
            x=U(.02,.98)
            if abs(x-.52)<.212:continue
            y=rock(x)-.021
            height=U(.033,.18)
            a=U(-.28,.28)
            for b in range(6):
                shape=[]
                q=a+U(-.36,.36)
                for side,indices in [(1,range(15)),(-1,reversed(range(15)))]:
                    for k in indices:
                        u=k/14
                        wave=.009*math.sin(9*u+.41*b)*u
                        shape.append(xy(x+u*q*height+wave+side*.0044*math.sin(u*math.pi)**.77,y+height*u*(1.-.042*b)))
                draw.polygon(shape,fill=(21,64+19*b,82+14*b))
        border=[xy(x/1100,rock(x/1100)+U(-.009,.009)) for x in range(1101)]
        draw.polygon([(0,0)]+border+[(W,0)],fill=(10,33,52))
        for _ in range(2700):
            x=U(.01,.99)
            y=rock(x)-U(0,.126)
            r=U(.002,.019)
            g=int(U(17,71))
            draw.ellipse([xy(x-r,y-r*.83),xy(x+r,y+r*.62)],fill=(9,g,g+20))
        tex=ctx.texture(im.size,4,im.tobytes())
        tex.repeat_x=tex.repeat_y=False
        tex.build_mipmaps()
        textures.append(tex)
    return textures
