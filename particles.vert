// Particle systems share time, world-space positions and depth with the animal.
in vec4 seed;
in float kind;
out vec3 tint;
out vec3 data;
flat out int group;
uniform sampler2D wake;
uniform vec3 guard;
uniform float beat;
void main(){
    int k=int(kind+.5);
    group=k;
    vec4 s=seed;
    vec3 p=vec3(0.);
    float r=.001,angle=0.,stretch=1.,phase=s.x*35.;
    float fade=1.;
    vec3 pearl=vec3(.46,.87,1.2);
    if(k<=1){
        float near=pow(s.z,3.);
        p=vec3((s.x-.5)*.97,fract(s.y-(.029+.091*near)*T-.035*max(T-4.,0.)) * 1.28-.64,near*.73-.42);
        p.x+=.011*sin(phase+T*.6+p.y*7.)-.009*T;
        float gleam=.59+.41*sin(T*1.77+130.*s.y);
        r=.00048+.0022*near*sq(s.w);
        tint=pearl*(.016+.73*pow(s.w,5.))*(.24+.76*gleam);
        if(k==1){
            p.y=fract(s.y+(.047+.095*near)*T+.015*sin(T*1.4+phase))*1.3-.65;
            p.x+=.007*sin(phase+3.*T)+.005*sin(T*2.+s.w*50.);
            r=.0014+near*.0067;
            tint=pearl*(.15+.58*s.w);
        }
        fade*=1.-smoothstep(9.45,10.94,T);
        fade*=1.-above(p.xy);
    }else if(k==2){
        // A small school crosses behind the whale in the opening.
        float f=step(.72,s.x);
        float x=fract(s.x*7.);
        p.x=mix(-.505,.441,f)+(1.-2.*f)*(.138*T+.244*x)+.01*sin(phase+T);
        p.y=mix(.202,-.079,f)-.048*T+.035*sin(x*4.2+T*1.6)
          +.125*(s.z+s.y-1.)*(1.-.54*x)+.01*sin(T*2.+phase);
        p.y+=.082;
        p.z=-.42;
        r=.005+.014*s.w;
        angle=.11+.27*cos(T*1.6+x*4.2)+f*3.142;
        tint=vec3(.002,.012,.026);
        fade*=1.-smoothstep(6.,8.,T);
    }else if(k==3){
        // Outward wave, followed by gravity acting on the spray.
        float start=9.49+1.046*s.x;
        float age=T-start;
        float signx=s.y<.5?-1.:1.;
        float arc=fract(2.*s.y);
        float x=(.5-s.x)*.233+signx*(.018+.064*sin(s.x*3.14));
        float vx=signx*(.046+.35*arc);
        float vy=.145+.635*s.z+.05*sin(phase);
        float t=max(age,0.);
        p=vec3(x+vx*t+.025*sin(s.z*97.),horizon()+.005+vy*t-.73*t*t,.44*sin(s.w*241.));
        p.y+=.021*sin(52.*s.z+46.*s.x);
        r=.00043+.00264*pow(s.w,5.)+.008*exp(-t*23.)*s.w;
        angle=atan(vy-1.46*t,vx);
        stretch=1.+2.1*exp(-t*3.);
        tint=mix(vec3(.154,.66,1.),vec3(.98,1.4,1.64),s.w)*(.65+2.1*pow(s.z,6.));
        fade=smoothstep(0.,.046,age)*(1.-smoothstep(.37,1.1,age));
    }else if(k==4){
        // Each particle starts at the actual position of a fluke or a pectoral tip.
        float life=1.1+2.1*s.w;
        float t=fract(T/life+s.x)*life;
        float birth=T-t;
        vec3 origin=textureLod(wake,vec2((birth*120.+.5)/3601.,(.5+floor(s.y*4.))*.25),0.).xyz;
        float side=mod(floor(s.y*4.),2.)==0.?1.:-1.;
        float u=t/life;
        p=origin;
        p.xy+=t*mix(vec2(-.025,-.16),vec2(-.095,-.067),smoothstep(10.,13.2,birth));
        p.x+=.018*t*sin(T*2.2+s.z*4.)+.022*t*side;
        p.y-=.038*t*t;
        p+=vec3(s.z-.5,fract(71.*s.z)-.5,sin(38.*s.x))*(.005+t*.053);
        r=.00075+.00214*pow(fract(s.x*452.),6.);
        r*=1.-.33*smoothstep(25.,30.,T);
        float pulse=.54+.46*cos(T*4.2+453.*s.w);
        tint=mix(vec3(.056,.83,1.43),vec3(1.3,.69,.23),smoothstep(.49,.88,s.z))*
          (.35+3.*pow(s.w,4.))*pulse;
        fade=smoothstep(9.68,10.52,birth)*smoothstep(0.,.049,t)*(1.-smoothstep(.03,1.,u));
        if(s.y>.5) fade*=.43;
    }else if(k==6){
        // The camera moves into a column of dust, from the faint far plane to the lens.
        float fly=smoothstep(12.,26.,T);
        float z=1.-fract(s.x+.067*T+.49*fly);
        vec2 a=rot(6.28318*s.y+.064*T)*vec2(.065+.69*s.z,0.);
        vec2 focus=vec2(.062,.185);
        vec2 pos=focus+a/(.24+3.5*z);
        p=vec3(pos,.58-z*1.12);
        angle=atan(a.y,a.x);
        stretch=1.+(1.4+3.9*fly)*pow(1.-z,4.);
        r=(.00032+.0012*pow(s.w,3.))*(1.57-z);
        tint=mix(vec3(.084,.61,1.5),vec3(1.75,.76,.26),s.w)*(.18+1.55*pow(s.w,5.));
        fade=smoothstep(11.,16.,T)*(1.-smoothstep(.25,.96,z))*smoothstep(.0,.12,z);
    }else{
        // Soft foreground bokeh.
        p=vec3(fract(s.x-.012*T)-.5,fract(s.y-.041*T)-.5,.5);
        r=.004+.021*pow(s.z,3.);
        tint=mix(vec3(.14,.57,.92),vec3(.95,.46,.24),s.w)*(.009+.024*s.z);
        fade=.65+.35*sin(s.z*52.+T*2.);
    }
    float head=distance(p.xy,guard.xy);
    if(k!=3) fade*=smoothstep(guard.z,guard.z+.048,head);
    else fade*=.13+.87*smoothstep(.051,.12,head);
    tint*=fade;
    data=vec3(angle,stretch,phase);
    gl_PointSize=max(1.,r*size.y*2.*stretch);
    gl_Position=vec4(p.x*2./.75,p.y*2.,-p.z,1.);
    if(fade<.001) gl_Position.x=5.;
}
