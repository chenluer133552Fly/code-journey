in vec2 screen;
out vec4 result;
const vec3 water=vec3(.008,.64,1.14);
uniform sampler2D farReef;
uniform sampler2D nearReef;
vec3 underwater(vec2 q,vec3 c,float shafts){
    // View down a submerged ravine. Its walls and sediment move at different depths.
    float climb=.013*T+.0059*T*T;
    vec2 p=q+vec2(.022*T,climb);
    float wall=abs(p.x-.025-.035*sin(8.*p.y));
    float fog=fbm(p*vec2(9.,4.));
    float skyline=-.16+.24*pow(wall*2.7,2.)+.25*(fog-.47);
    float ramp=p.y-skyline;
    float edge=1.-smoothstep(-.02,.015,ramp);
    c=mix(c,vec3(.003,.039,.093)*(.48+.78*fog+.32*shafts),edge*.79);
    float bed=max(.016,.024-p.y);
    vec2 sand=vec2(p.x*.89,.86)/(.13+bed);
    float sandgrain=fbm(sand*7.);
    float ridge=sin(42.*sand.y+11.*sandgrain+5.*sin(4.*sand.x));
    float fleck=caustic(sand*3.+.11*T);
    float beam=exp(-3.1*abs(p.x+.04));
    vec3 floorLight=vec3(.012,.186,.223)*(.29+.49*sandgrain+.079*ridge+1.68*fleck);
    floorLight*=beam*(.83+1.28*shafts);
    float floorMask=(1.-smoothstep(-.33,-.085,p.y+.076*(fog-.5)));
    c=mix(c,floorLight,floorMask);
    vec2 uv=vec2(q.x*.89+.497+.018*T,q.y+.52+climb*1.12);
    vec4 reef=texture(farReef,uv);
    c=mix(c,reef.rgb*vec3(.153,.269,.281)*(.48+1.25*shafts+.19*ridge)+vec3(.001,.018,.04),reef.a);
    uv=vec2(q.x*.91+.5+.026*T,q.y+.493+climb*1.7);
    uv.x+=.006*sin(uv.y*32.+T*1.49)*smoothstep(.0,.55,uv.y);
    vec4 coral=texture(nearReef,uv);
    vec3 hue=mix(vec3(.006,.044,.064),coral.rgb*coral.rgb*vec3(.65,.59,.66),.91);
    hue*=.61+.97*shafts+.32*noise(p*62.)+1.3*caustic(p*4.3);
    c=mix(c,hue,coral.a);
    return c+vec3(.007,.108,.195)*shafts*(.58+fog);
}
vec3 depths(vec2 q){
    float climb=smoothstep(1.2,10.,T);
    float height=q.y+.5, h=max(.001,height);
    vec2 light=vec2(.12+.058*sin(T*.67),.558);
    float along=(q.x-light.x)/(.83-q.y);
    float fan=fbm(vec2(along*15.+T*.41,T*.26));
    float fan2=fbm(vec2(along*28.-T*.32,T*.24+87.));
    float shafts=pow(fan,3.)+.53*pow(fan2,4.);
    float dim=.26+.91*climb;
    float depth=fbm(q*3.5+vec2(4.,T*.43));
    float source=exp(-3.8*length((q-light)*vec2(1.,.79)));
    vec3 color=vec3(.0015,.009,.035)+vec3(.006,.067,.15)*h*h;
    color+=vec3(.0015,.125,.25)*source*(1.+depth);
    color+=water*shafts*source*(2.15+climb)*(.56+depth);
    color+=vec3(.033,.55,.70)*pow(source,3.1)*(.71+climb);
    // Rippling underside, viewed in strong perspective.
    float cloudbase=.41-.23*climb;
    float z=max(.036,q.y-cloudbase+.17);
    vec2 uv=vec2((q.x-.13)*1.58,1.5)/z;
    uv+=.31*vec2(noise(uv*3.2+T*.33),noise(uv*2.1-T*.51));
    float ripples=fbm(uv*2.7+vec2(-T*.32,T*.5));
    float wh=caustic(uv*1.56);
    float blend=smoothstep(cloudbase-.12,cloudbase+.156,q.y+(ripples-.5)*.18);
    color+=vec3(.22,.85,1.)*blend*(pow(ripples,5.)*2.7+wh*.67)*source*2.1;
    color+=vec3(.34,.88,1.)*(pow(source,6.)*3.1+pow(source,1.6)*shafts*.11);
    color*=dim;
    if(T<8.3) color=mix(color,underwater(q,color,shafts),1.-smoothstep(5.1,8.3,T));
    float closeup=exp(-abs(horizon()-q.y)*6.);
    color+=vec3(.12,.71,1.)*closeup*(.33+depth+shafts);
    return color;
}
vec3 stars(vec2 x,float count,float threshold,float lens,float scale){
    vec2 grid=x*count;
    vec3 seed=hash32(floor(grid));
    vec2 p=(fract(grid)-.14-.72*seed.xy)/count;
    float d=length(p);
    float lum=smoothstep(threshold,1.,seed.z);
    float sz=max(.53/size.y,(.00032+.00068*pow(lum,4.))*scale);
    float glint=exp(-sq(d/sz))*1.71+.061*exp(-d/(sz*4.));
    vec2 f=abs(p)/sz;
    glint+=lens*(exp(-f.x*1.6-f.y*.135)+exp(-f.y*1.6-f.x*.28))*.46;
    vec3 tint=mix(vec3(.29,.68,1.),vec3(1.1,.72,.45),seed.x);
    tint=mix(tint,vec3(.96,.99,1.),seed.y);
    return glint*lum*tint*(.78+.22*sin(T*(2.+2.8*seed.y)+seed.x*42.));
}
vec3 galaxy(vec2 q){
    float fly=smoothstep(10.,30.,T);
    
    float inside=smoothstep(17.,22.,T)*(1.-smoothstep(23.6,29.7,T));
    vec2 center=mix(vec2(.158,.352),vec2(.022,.244),smoothstep(10.,15.5,T));
    center=mix(center,vec2(.056,.209),smoothstep(25.5,30.,T));
    center+=inside*vec2(-.318,.115);
    float zoom=1.+inside*1.42+.23*fly;
    float h=q.y-horizon();
    vec2 pt=(q-center)/zoom;
    vec2 a=rot(.57-.51*fly+inside*.26)*pt;
    a.y*=mix(2.11,1.55,smoothstep(10.,16.,T))+inside*.61;
    float r=length(a)+.0001;
    float phi=atan(a.y,a.x);
    float winding=phi+3.78*log(.049+r)-.069*T;
    float grain=fbm(a*29.);
    vec2 flow=vec2(cos(winding+.44*(grain-.5)),sin(winding+.44*(grain-.5)))*r;
    float cloud=fbm(11.6*flow+grain*.51);
    float knots=fbm(66.*flow+vec2(4.2,7.3));
    float stardust=fbm(a*125.+2.*knots);
    float phase=2.*winding+1.65*(cloud-.5)+.75*(grain-.5);
    float arm=pow(sat(.5+.5*cos(phase)),5.);
    float branches=pow(sat(.5+.5*cos(phase*2.+knots*2.3)),7.);
    float dust=pow(sat(.5+.5*cos(phase+.89+grain*.29)),11.);
    float disc=exp(-r*4.5)*(1.-smoothstep(.385,.71,r));
    float clusters=exp(4.3*(.49*cloud+.28*knots+.23*grain-.5)+1.3*(stardust-.5));
    float shadow=1.-.89*dust*smoothstep(.026,.134,r)*smoothstep(.22,.72,knots);
    vec3 light=mix(vec3(.066,.39,1.92),vec3(1.21,.28,.71),smoothstep(.3,.73,cloud));
    light=mix(light,vec3(2.16,.89,.191),exp(-r*7.1));
    float density=disc*(.16+1.82*arm+.35*branches)*clusters*shadow;
    vec3 ink=vec3(.001,.002,.014);
    ink+=light*density;
    ink+=vec3(.85,.33,.10)*exp(-r*12.)*(.79+knots)*shadow;
    ink+=vec3(1.12,.53,.17)*exp(-r*32.)*(4.+2.3*grain);
    ink+=vec3(1.42,1.12,.91)*exp(-r*94.)*7.8;
    // Two dust curtains slide at different rates as the view crosses a spiral arm.
    vec2 v=rot(-.66+.31*fly)*(q+vec2(.059*T,.19*fly));
    float veil=fbm(v*vec2(2.15,5.8)+grain*.34);
    float mist=fbm(v*vec2(4.6,14.)+1.4*veil);
    float dustCloud=fbm(v*vec2(11.,41.)+mist*1.41);
    float streak=exp(-sq((q.y+.28*q.x+.38+.055*(T-15.)-.15*sin(5.*q.x+veil))/.127));
    float stream=exp(-sq((q.y+.51*q.x-.50+.164*(T-17.)+.32*(mist-.5))/.21));
    vec3 gas=mix(vec3(.011,.22,.56),vec3(.52,.045,.31),smoothstep(.4,.63,veil));
    float haze=pow(max(0.,.49*mist+.32*dustCloud+.19*veil),4.);
    ink+=gas*haze*(.86+streak*2.1+stream*9.5+1.77*inside);
    ink*=1.-.44*inside*smoothstep(.53,.72,dustCloud)*smoothstep(.32,.57,mist);
    ink+=vec3(.015,.049,.28)*disc;
    ink+=stars(pt,382.,.46,0.,.60)*(.027+density*2.);
    ink+=stars(pt+32.2,186.,.6,0.,.87)*(.09+density*1.42);
    ink+=stars((q-center*.26)/(1.+.33*fly),84.,.68,0.,1.22)*(.45+.78*density);
    ink+=stars(v-7.,29.,.71,.28,1.49)*1.46;
    ink+=stars(v+3.72,10.,.74,1.,2.04)*3.4;
    ink*=1.-.27*inside;
    // A last ribbon of sunset at the receding horizon.
    float fade=exp(-3.75*max(0.,h));
    vec3 dusk=mix(vec3(.276,.164,.37),vec3(1.35,.525,.25),exp(-7.*abs(q.x-.09)));
    float wisp=fbm(vec2(q.x*3.1,h*21.3)+.082*T);
    ink=mix(ink,vec3(.066,.088,.32)+dusk*fade*(.67+.7*wisp),fade);
    return ink;
}
vec3 waterline(vec2 q, float d){
    float x=q.x;
    float z=abs(d);
    float angle=1./(.075+z);
    vec2 uv=vec2(x,1.)*angle*vec2(1.5,1.9);
    float c=fbm(uv+T*.72);
    float w=fbm(uv*4.+c*1.74-vec2(.51,.71)*T);
    float glints=smoothstep(.57,.73,w)*5.*exp(-abs(x-.07)*9.);
    vec3 col=mix(vec3(.012,.081,.205),vec3(.19,.78,.91),sq(c));
    col+=vec3(.67,.82,1.)*(.28+glints)*pow(w,2.);
    col+=vec3(.96,.87,.7)*exp(-78.*z)*(.5+glints);
    return col;
}
void main(){
    vec2 q=(screen-.5)*vec2(.75,1.);
    float d=q.y-horizon()-wave(q);
    vec3 col=vec3(0.);
    if(d<.012) col=depths(q);
    if(d>-.012) col=mix(col,galaxy(q),smoothstep(-.012,.012,d));
    if(abs(d)<.35){
        float band=(1.-smoothstep(.001,.03,d))*smoothstep(-.34,-.033,d);
        col=mix(col,waterline(q,d),band);
    }
    result=vec4(col,1.);
}
