in vec3 P,N,rest;
in vec2 param;
flat in int part;
out vec4 result;
uniform mat3 turn;

float spot(float k){return exp(-k*k);}
void main(){
    vec3 n=normalize(N);
    vec3 eye=normalize(vec3(0.,0.,2.08)-P);
    if(dot(n,eye)<0.) n=-n;
    float u=param.x;
    float s=rest.x;
    float y=rest.y;
    vec2 q=P.xy/(1.-.48*P.z);
    float air=above(q);
    float cosmos=smoothstep(9.5,13.7,T);
    vec3 sun=normalize(vec3(mix(.34,-.45,cosmos),.97,-.38));
    vec3 moon=normalize(vec3(.81,.21,.22));
    vec2 st=rest.xy+rest.z*vec2(.14,.87);
    float flank=smoothstep(.126,.295,s);
    float clouds=mix(.48,fbm(st*31.),.23+.77*flank);
    float flakes=noise(st*530.);
    float pat=noise(st*204.+clouds*1.5);
    float white=0.,groove=1.,seam=0.,eyeline=0.;
    float freckle=flank*smoothstep(.67,.91,pat*.57+flakes*.17+clouds*.26);
    if(part==0){
        float phi=param.y*6.283185;
        float jaw=.019-.038*smoothstep(.065,.237,s)+.016*smoothstep(.231,.271,s);
        seam=smoothstep(.015,.064,s)*spot((y-jaw)/.0022)*(1.-smoothstep(.228,.254,s));
        float throat=(1.-smoothstep(-.004,.012,y-jaw+.01*smoothstep(.22,.38,s)))*(1.-smoothstep(.40,.68,s));
        float theta=acos(clamp(-cos(phi),-1.,1.));
        float ribs=(theta+.25*smoothstep(.02,.33,s)-.55*smoothstep(.27,.61,s))*42.;
        float h=fwidth(ribs);
        groove=1.-throat*(.34*pow(.5+.5*cos(ribs),3.)-.13*sin(ribs))*(1.-smoothstep(1.2,4.6,h));
        float bib=.48+.52*smoothstep(.08,.48,s);
        white=throat*bib*(.57+.4*smoothstep(.28,.69,clouds+.28*pat));
        white+=.73*smoothstep(.54,.65,-cos(phi)+.32*clouds+.11*pat-.22)*smoothstep(.31,.42,s);
        eyeline=spot((s-.249)/.022)*spot((y+.011)/.012);
    }else if(part<5){
        float edge=cos(param.y*6.28318);
        if(part<3){
            white=.08+.92*smoothstep(.51,.65,u*.54+edge*.18+clouds*.46+pat*.16);
        }else{
            white=.07+.71*smoothstep(.58,.78,clouds*.53-edge*.23+pat*.25+.2*u);
        }
    }
    white=clamp(white+freckle*.73,0.,1.);
    vec3 dark=vec3(.024,.088,.173)*(.39+.7*clouds+.12*flakes+.18*pat);
    vec3 pale=vec3(.57,.78,.81)*(.78+.38*clouds);
    vec3 base=mix(dark,pale,white);
    base*=groove*(1.-.93*seam)*(1.-.47*eyeline);
    float dots=flank*smoothstep(.87,.98,noise(st*420.))*smoothstep(.58,.74,clouds);
    float facing=max(0.,dot(n,eye));
    float rim=pow(1.-facing,3.);
    float diffuse=max(0.,dot(n,sun));
    float spec=pow(max(0.,dot(n,normalize(sun+eye))),28.);
    float side=max(0.,dot(n,moon));
    vec3 bounce=mix(vec3(.04,.34,.62),vec3(.29,.24,.53),air);
    vec3 key=mix(vec3(.36,1.,1.1),vec3(1.32,.88,.75),air);
    vec3 color=base*(.6*bounce+key*diffuse*.98+vec3(.12,.31,.54)*side);
    float rays=(.29+.71*flank)*caustic((P.xy+P.z*vec2(.76,.35))*5.+.02*T);
    color+=base*(.19+.8*diffuse)*rays*vec3(.5,1.9,2.)*(1.-air);
    color+=spec*(.12+.23*pat)*key;
    color+=key*rim*(.04+2.1*diffuse);
    color+=vec3(.1,.58,1.24)*pow(1.-facing,2.)*(.13+.64*side);
    color+=vec3(.4,.94,1.)*dots*(.53+2.9*cosmos);
    float vein=flank*smoothstep(.68,.81,clouds*.6+pat*.4);
    color+=vec3(.08,.65,.94)*vein*.72*cosmos;
    color+=vec3(.02,.205,.45)*pow(1.-facing,3.)*cosmos;
    color+=vec3(.15,.61,.9)*freckle*freckle*(.1+cosmos*.25);
    if(part>=6) color=vec3(.003,.008,.015)+vec3(.58,1.,1.25)*pow(max(dot(n,normalize(sun+eye)),0.),16.)*2.+.05*rim;
    float haze=clamp(.07-P.z*.6+.14*(1.-smoothstep(0.,3.8,T)),0.,1.);
    color+=vec3(.004,.078,.15)*haze*(1.-air);
    color+=vec3(.004,.012,.079)*smoothstep(23.,30.,T);
    result=vec4(color,1.);
}
