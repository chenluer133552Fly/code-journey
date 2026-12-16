uniform float T;
uniform vec2 size;
uniform sampler2D texNoise;
float sat(float v){return clamp(v,0.,1.);}
float sq(float v){return v*v;}
float noise(vec2 x){return textureLod(texNoise,(x+.5)/512.,0.).r;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float fbm(vec2 p){
    float f=0., amp=.505;
    for(int i=0;i<7;i++){
        f+=noise(p)*amp;
        amp*=.506;
        p=mat2(1.67,1.21,-1.21,1.67)*p+14.4;
    }
    return f;
}
float caustic(vec2 x){
    vec2 z=x+vec2(.21,-.16)*T;
    float k=noise(z*2.34)+.54*noise(z*4.9+T*.56)+.26*noise(z*9.4);
    return .13*exp(-12.*abs(k-.84))+.7*exp(-43.*abs(k-.91));
}
float horizon(){return .622*(10.-T);}
float wave(vec2 q){
    float u=q.x*9.;
    return sin(1.95*u+T*3.)*.007+sin(5.31*u-4.1*T)*.002
          +.031*(fbm(vec2(1.42*u,1.1*T))-.5);
}
float above(vec2 q){
    return smoothstep(-.007,.007,q.y-horizon()-wave(q));
}
vec3 hash32(vec2 p){
    vec3 h=fract(p.xyx*vec3(.1031,.11369,.13787));
    h+=dot(h,h.yxz+19.19);
    return fract((h.xxy+h.yzz)*h.zyx);
}
