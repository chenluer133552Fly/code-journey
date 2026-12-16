in vec2 screen;
out vec4 result;
uniform sampler2D frame;
vec3 readMip(vec2 uv,float level){
    vec2 v=exp2(level)*.46/size;
    return (textureLod(frame,uv+v,level).rgb+textureLod(frame,uv-v,level).rgb+
     textureLod(frame,uv+vec2(-v.x,v.y),level).rgb+textureLod(frame,uv+vec2(v.x,-v.y),level).rgb)*.25;
}
void main(){
    vec2 q=(screen-.5)*vec2(.75,1.);
    float d=q.y-horizon()-wave(q);
    vec2 uv=screen;
    uv.x+=(noise(q*vec2(7.,41.)+T*1.3)-.5)*.025*exp(-22.*abs(d));
    vec3 c=textureLod(frame,uv,0.).rgb;
    c+=.085*readMip(uv,2.)+.093*readMip(uv,3.)+.096*readMip(uv,4.)
      +.112*readMip(uv,5.)+.115*readMip(uv,6.);
    c+=vec3(.23,.61,.97)*exp(-sq(d/.014))*(.36+.86*noise(q*61.+T));
    c+=vec3(.26,.48,.61)*exp(-sq((T-9.96)*4.4))*exp(-length(q)*3.55);
    c*=1.17-.62*dot(q,q)*2.;
    c*=.84+.16*smoothstep(0.,1.55,T);
    vec2 end=q-vec2(.056,.209);
    c+=smoothstep(28.55,30.,T)*exp(-length(end)*23.)*vec3(1.44,.75,.28);
    c*=1.-.23*smoothstep(29.3,30.,T);
    c=max(vec3(0.),c);
    c=pow(c/(.83+c),vec3(.546,.535,.504));
    c+=.013*(hash32(gl_FragCoord.xy+fract(T)*140.).r-.5);
    result=vec4(c,1.);
}
