in vec3 tint;
in vec3 data;
flat in int group;
out vec4 result;
void main(){
    vec2 v=gl_PointCoord*2.-1.;
    v.y*=-1.;
    v=rot(-data.x)*v;
    v.y*=data.y;
    float d=length(v);
    if(d>1.)discard;
    float k=exp(-d*d*5.2);
    if(group==1){
        k=.082+exp(-sq((d-.79)*10.))*(.24+.21*v.y)
            +exp(-42.*dot(v-vec2(-.32,.54),v-vec2(-.32,.54)))*2.2;
    }else if(group==2){
        float tail=cos(13.*T+data.z);
        float body=length(vec2(v.x-.14,v.y*4.45));
        float fin=abs(v.y)-.81*(-.524-v.x)*abs(tail);
        if(body>.74 && fin>0.)discard;
        result=vec4(tint+vec3(.12,.31,.5)*smoothstep(.12,.23,v.y),.79);
        return;
    }else if(group==3){
        k=.52*exp(-sq((d-.67)*5.))+1.15*k;
    }else if(group==4){
        k+=.16*(exp(-abs(v.x)*12.)+exp(-abs(v.y)*12.))*(1.-d);
    }
    result=vec4(tint*k,0.);
}
