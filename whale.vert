// The animal faces +X. Parameter s measures distance aft from the rostrum.
// All appendages share the moving frame of the spine.
in vec2 uv;
in float piece;
out vec3 P,N,rest;
out vec2 param;
flat out int part;
uniform mat3 turn;
uniform vec3 pose;
uniform float beat;
const float PI=3.14159265;

float lift(float s){
    float a=max(0.,s-.255);
    return .019*sin(beat-2.6*s)+.315*a*a*sin(beat-5.55*a+.6);
}
mat3 spine(float s){
    float m=(lift(s+.001)-lift(s-.001))*500.;
    vec2 v=normalize(vec2(1,-m));
    return mat3(v.x,v.y,0.,-v.y,v.x,0.,0.,0.,1.);
}
vec3 bone(float s){
    float shorten=.04*pow(max(s-.3,0.)/.7,3.)*pow(sin(beat-2.4),2.);
    return vec3(.42-s+shorten, lift(s), .009*sin(beat*.55-5.*s));
}
float bell(float x){return exp(-x*x);}
float breadth(float s){
    return .109*sqrt(max(0.,1.-pow(max(0.,1.-s/.29),2.)))*
      (1.-.877*smoothstep(.27,.854,s))*(1.-smoothstep(.843,.884,s));
}
float heightAt(float s){
    return .102*sqrt(max(0.,1.-pow(max(0.,1.-s/.293),1.48)))*
       (1.-.77*smoothstep(.32,.881,s))*(1.-smoothstep(.84,.884,s));
}
float mid(float s){
    return .021*bell(s/.15)-.009*bell((s-.27)/.16)+.014*bell((s-.68)/.22);
}
vec3 shape(vec2 coord, int id, out vec3 tex){
    float u=coord.x, v=coord.y*2.*PI;
    float c=cos(v), d=sin(v);
    float s=u;
    vec3 p;
    if(id==0){
        s*=.884;
        float h=heightAt(s), w=breadth(s);
        float jaw=.019-.038*smoothstep(.065,.237,s)+.016*smoothstep(.231,.271,s);
        float y=mid(s)+h*c;
        float lip=smoothstep(.03,.135,s)*bell((y-jaw)/.004)*(1.-smoothstep(.222,.267,s));
        float z=w*d*(1.-.026*lip);
        // A continuous rounded silhouette from jaw to crown.
        y+=.009*bell((s-.592)/.043)*pow(max(0.,c),8.);
        p=vec3(0,y,z);
        tex=vec3(s,y,z);
    } else if(id==1 || id==2) {
        // Long scalloped pectoral fins. The tip follows the shoulder.
        float side=id==1?1.:-1.;
        s=.303;
        float a=.44+.245*sin(beat*.73-1.55*u+side*.48)+.17*sin(T*.82+side)*u;
        float sweep=.157*u+.073*u*u+.012*sin(beat-2.*u)*u;
        float width=(.023+.023*bell((u-.337)/.32)) *sqrt(max(0.,1.-u*u));
        width+=.0038*pow(.5+.5*cos(65.*u+sin(13.*u)),2.)*smoothstep(.07,.15,u)*(1.-smoothstep(.78,1.,u))*max(0.,c);
        float thick=.016*(1.-u)*d;
        float reach=.077+.236*u+.55*width*c*u;
        p=vec3(-sweep+width*c,-.03-(reach-.077)*sin(a)+thick+.01*sin(5.*u)+.009*u*c*(1.-u),side*reach*cos(a*.64));
        tex=vec3(.303-p.x,p.y,p.z);
    } else if(id==3 || id==4){
        float side=id==3?1.:-1.;
        float span=u*.178;
        float width=(.042+.009*sin(PI*u))*pow(max(0.,1.-u*u),.70);
        float notch=.026*exp(-u*17.);
        float dx=-.031-.09*pow(u,2.23)+width*c+notch*(1.-c)*.5;
        s=.843;
        float dy=.016*sin(3.7*u)+.021*u*u*sin(beat-3.42)+.014*d*(1.-u*u);
        p=vec3(dx,dy+.24*dx*cos(beat-3.6),side*span);
        tex=vec3(s-dx,p.y,p.z);
    } else if(id==5){
        s=.603;
        p=vec3(.019-.075*u+(.052-.047*u)*c,.052+.058*u-.008*u*u,.013*d*(1.-u))*sqrt(1.-.008*u);
        tex=vec3(s-p.x,p.y,p.z);
    } else {
        float side=id==6?1.:-1.;
        s=.249;
        float a=PI*u;
        p=vec3(.007*sin(a)*c,-.011+.0049*cos(a),side*(breadth(s)-.001+.004*sin(a)*d));
        tex=vec3(s-p.x,p.y,p.z);
    }
    return bone(s)+spine(s)*p;
}
void main(){
    int id=int(piece+.5);
    vec3 dummy;
    vec3 model=shape(uv,id,rest);
    vec2 e=vec2(.00039,0.);
    vec2 a=vec2(clamp(uv.x,.0005,.9995),uv.y);
    vec3 dx=shape(a+e,id,dummy)-shape(a-e,id,dummy);
    vec3 dy=shape(a+e.yx,id,dummy)-shape(a-e.yx,id,dummy);
    N=turn*normalize(cross(dx,dy));
    P=turn*model*pose.z;
    P.xy+=pose.xy;
    param=uv;
    part=id;
    float w=1.-P.z*.48;
    gl_Position=vec4(P.x*2./.75,P.y*2.,-P.z,w);
}
