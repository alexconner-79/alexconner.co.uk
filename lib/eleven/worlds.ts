import type { ProjectId } from '@/content/lab';

/**
 * The six places you fall through, one per project. Each is a fragment shader with a world(uv) that returns a colour.
 *
 * T how far you've travelled   K seconds since you arrived   B the beat, 1 falling to 0
 * M where you're looking       Z how hard you're accelerating
 */
const shared = `
precision highp float;
uniform vec2 R,M,HO;uniform float T,B,K,HR,HA,Z,FA;uniform sampler2D N;uniform float NA;
#define PI 3.14159265
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float hash1(float n){return fract(sin(n)*43758.5453);}
`;

const worlds: Record<ProjectId, string> = {
  /** Falling through amber crystals, folded like a kaleidoscope. */
  xtal: `
  float gem(vec3 p,float s){
    p=abs(p);
    float m=p.x+p.y*.72+p.z-s;
    return m*.6;
  }
  vec3 id;
  float map(vec3 p){
    p.xy*=rot(p.z*.07+T*.02);
    id=floor(p/4.);
    vec3 q=mod(p,4.)-2.;
    float h=hash(id.xy+id.z*7.1);
    q.xz*=rot(T*.25+h*6.);
    q.xy*=rot(T*.18+h*4.);
    return gem(q,1.05+h*.55+B*.16);
  }
  vec3 world(vec2 uv){
    float a=atan(uv.y,uv.x),r=length(uv),n=PI/3.;
    a+=.25*sin(T*.1)+K*.06;
    a=abs(mod(a,n)-n*.5);
    vec2 k=mix(uv,vec2(cos(a),sin(a))*r,.999);
    vec3 ro=vec3(M*.6,T*1.6),rd=normalize(vec3(k+M*.25,1.05-Z*.45));
    float t=0.,g=0.,i0=0.,hitx=0.;
    for(int i=0;i<64;i++){
      float d=map(ro+rd*t);
      if(d<.004*t){
        hitx=1.;
        break;
      }
      if(t>34.)break;
      t+=d*.85;
      g+=.012/(.06+d);
      i0+=1.;
    }
    vec3 bg=mix(vec3(.17,.05,.0),vec3(1.,.74,.36),pow(clamp(1.-r*.75,0.,1.),3.));
    vec3 c=bg;
    if(hitx>.5){
      vec3 p=ro+rd*t;
      vec3 me=id;
      vec2 e=vec2(.004,0.);
      vec3 nn=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));
      float l=dot(nn,normalize(vec3(.4,.8,-.6)))*.5+.5;
      float h=hash(me.xy+me.z*3.3);
      vec3 lo=vec3(.42,.17,.0),mi=vec3(.93,.52,.02),hi=vec3(1.,.8,.45);
      c=l<.42?mix(lo,mi,l/.42):mix(mi,hi,(l-.42)/.58);
      if(h>.86)c=mix(vec3(.36,.12,.0),vec3(1.),step(.5,l));
      c+=pow(max(dot(reflect(rd,nn),normalize(vec3(.3,.7,-.7))),0.),24.)*.9;
      c=mix(c,bg,clamp(t/34.,0.,1.));
    }
    return c+vec3(1.,.55,.15)*g*.035;
  }
  `,

  /** A well of comment pins, all turning to point at you. */
  resolver: `
  float pin(vec2 p){
    p*=rot(PI*.25*0.);
    float d=length(p)-1.;
    vec2 q=abs(p-vec2(-.5,-.5))-.5;
    float b=max(q.x,q.y);
    return min(d,b);
  }
  vec3 world(vec2 uv){
    uv+=M*.22;
    float r=length(uv),a=atan(uv.y,uv.x);
    vec3 c=vec3(.01,.1,.075);
    float w=.6+Z*.8;
    for(int i=0;i<22;i++){
      float fi=float(i),z=fi-fract(T*.9);
      float dz=21.-z;
      if(dz<.25)continue;
      float s=1.9/dz;
      float lay=fi+floor(T*.9);
      vec2 off=vec2(sin((T*.9+dz)*.31),cos((T*.9+dz)*.23))*w*.42*(1.-s*.12)-M*.05*dz*.12;
      vec2 q=(uv-off)/s;
      float ang=atan(q.y,q.x)+lay*.21+sin(T*.15+lay*.4)*.8,n=9.,sec=2.*PI/n;
      float id=floor(ang/sec);
      ang=mod(ang,sec)-sec*.5;
      float rr=length(q);
      float sz=.3*(1.+.35*B*step(.5,hash1(mod(id,n)+lay)));
      vec2 u=vec2(cos(ang),sin(ang))*rr-vec2(1.55,0.);
      u*=rot(sin(T*.4+lay)*1.2);
      u/=sz;
      float d=pin(u),aa=1.3/(R.y*s*sz);
      float m=smoothstep(aa,-aa,d);
      float ring=smoothstep(aa,-aa,abs(length(u)-.47)-.12);
      float fog=clamp(1.-dz/21.,0.,1.);
      float pick=hash1(mod(id,n)*1.7+lay*3.1);
      vec3 g=pick<.45?vec3(.06,.42,.32):pick<.8?vec3(.18,.78,.6):pick<.92?vec3(.72,1.,0.):vec3(.96);
      vec3 rc=pick<.8?vec3(1.):vec3(.02,.16,.12);
      float sh=smoothstep(.5,-.15,pin(u+vec2(-.14,.2)));
      c*=1.-.6*sh*fog;
      c=mix(c,mix(c,mix(g,rc,ring),.12+.88*fog),m);
    }
    return c;
  }
  `,

  /** Down the throat of something that will not stop talking. */
  ill: `
  float map(vec3 p,out float m){
    float z=p.z;
    p.x+=sin(z*.16)*1.5;
    p.y+=cos(z*.13)*1.1;
    float open=1.+.28*sin(z*.35+T*.7)+B*.13;
    float a=atan(p.y,p.x);
    p.y*=1.+.18*sin(z*.35);
    float r=length(p.xy);
    float wall=2.3*open-r+.13*sin(z*3.)+.05*sin(a*9.+z);
    m=0.;
    float cz=mod(z,5.)-2.5,row=floor(z/5.);
    float side=sign(p.y);
    float ta=a*side;
    float n=13.;
    float ti=floor(ta/PI*n);
    float tw=(fract(ta/PI*n)-.5);
    float bite=.45+.3*sin(T*1.1+row*1.7)+B*.15;
    float tr=2.3*open-bite-.12*cos(ti*2.);
    vec3 q=vec3(tw*r*PI/n,r-tr-.55,cz);
    vec3 b=abs(q)-vec3(.19,.55,.2);
    float tooth=length(max(b,0.))+min(max(b.x,max(b.y,b.z)),0.)-.075;
    if(sin(ta)<.33)tooth=1.;
    if(tooth<wall){
      m=1.;
    }
    float d=min(tooth,wall);
    vec3 l=vec3(p.x*.62,p.y+1.75*open-.3*sin(z*1.1-T*1.8),0.);
    float tong=length(l.xy)-.62;
    if(tong<d){
      d=tong;
      m=2.;
    }
    return d;
  }
  vec3 world(vec2 uv){
    float z=T*2.1;
    vec3 ro=vec3(-sin(z*.16)*1.5+M.x*.5,-cos(z*.13)*1.1+M.y*.4,z);
    vec3 rd=normalize(vec3(uv+M*.35-vec2(cos(z*.16)*.24,-sin(z*.13)*.14),.95-Z*.4));
    rd.xy*=rot(sin(K*.3)*.35);
    float t=0.,m=0.;
    for(int i=0;i<80;i++){
      float d=map(ro+rd*t,m);
      if(d<.004||t>30.)break;
      t+=d*.6;
    }
    vec3 p=ro+rd*t;
    float x;
    vec2 e=vec2(.01,0.);
    vec3 n=normalize(vec3(map(p+e.xyy,x)-map(p-e.xyy,x),map(p+e.yxy,x)-map(p-e.yxy,x),map(p+e.yyx,x)-map(p-e.yyx,x)));
    float l=clamp(dot(n,normalize(vec3(.2,.7,-.8)))*.5+.5,0.,1.),s=pow(max(dot(reflect(rd,n),normalize(vec3(.1,.5,-1.))),0.),30.);
    vec3 c=m<.5?mix(vec3(.3,.01,.03),vec3(.9,.2,.12),l*l+.15*sin(p.z*3.)):m<1.5?mix(vec3(.75,.55,.5),vec3(1.,.99,.95),smoothstep(.2,.7,l)):mix(vec3(.6,.06,.16),vec3(1.,.42,.44),l);
    c+=s*.6;
    return mix(vec3(.05,0.,.01),c,exp(-t*.085));
  }
  `,

  /** Every eye is on you. */
  check: `
  vec3 world(vec2 uv){
    float r=length(uv);
    uv*=rot(.25*sin(T*.12)+r*.25*sin(T*.2));
    vec3 c=vec3(.03,.07,.32);
    for(int l=0;l<4;l++){
      float fl=float(l),f=fract(T*.055+fl*.25),s=mix(9.,.7,f)*(1.-Z*.25);
      float al=smoothstep(0.,.25,f)*smoothstep(1.,.86,f);
      vec2 p=uv*s+vec2(fl*3.7,fl*1.9)+vec2(sin(T*.2+fl),cos(T*.16+fl))*.6;
      p+=.22*sin(p.yx*1.3+T*.5);
      p.y*=1.1547;
      float row=floor(p.y);
      p.x+=.5*mod(row,2.);
      vec2 id=floor(p),q=fract(p)-.5;
      q.y/=1.1547;
      float h=hash(id+fl*17.);
      float R0=.37*(1.+.14*B*step(.5,h));
      float bl=fract(T*.05+h*7.);
      float lid=1.-smoothstep(0.,.012,bl)*smoothstep(.035,.02,bl);
      vec2 cen=(id+.5-vec2(.5*mod(row,2.),0.));
      cen.y/=1.1547;
      vec2 look=(M*vec2(1.,1.)*s*.9+vec2(fl*3.7,fl*1.9)/vec2(1.,1.)-cen);
      look=look/(length(look)+.7);
      float aa=.0035*s;
      vec2 e=vec2(q.x,q.y/max(lid,.06));
      float d=length(e)-R0;
      float halo=smoothstep(.62,.36,length(q));
      c=mix(c,mix(vec3(.05,.1,.45),vec3(.14,.28,.85),h),halo*al);
      vec2 ip=e-look*R0*.45;
      float iris=length(ip)-R0*.56,pu=length(ip-look*R0*.08)-R0*(.27+.12*B),gl=length(ip-vec2(-.05,.06))-R0*.11;
      vec3 ic=h<.62?vec3(.18,.35,.95):h<.8?vec3(.95,.55,.05):h<.92?vec3(.85,.2,.12):vec3(.6,.9,0.);
      ic*=.75+.35*sin(atan(ip.y,ip.x)*24.);
      vec3 eye=mix(vec3(.72,.78,.95),vec3(1.),smoothstep(R0,.1,length(e-vec2(-.06,.08))));
      eye=mix(eye,ic,smoothstep(aa,-aa,iris));
      eye=mix(eye,vec3(.01,.02,.08),smoothstep(aa,-aa,pu));
      eye=mix(eye,vec3(1.),smoothstep(aa,-aa,gl));
      c=mix(c,eye,smoothstep(aa,-aa,d)*al);
    }
    return c;
  }
  `,

  /** Op-art dunes and a sun that will not set. */
  plains: `
  float hgt(vec2 p){
    return sin(p.x*.32+sin(p.y*.21)*1.6)*1.15+sin(p.y*.27+p.x*.13)*1.05+sin(length(p-vec2(0.,T*3.+14.))*.6-T*1.2)*.32*(1.+B);
  }
  vec3 world(vec2 uv){
    uv*=rot(sin(K*.23)*.22-M.x*.25);
    vec3 ro=vec3(M.x*4.,0.,T*3.);
    ro.y=3.1+hgt(ro.xz)*.55+M.y*1.4;
    vec3 rd=normalize(vec3(uv.x+M.x*.35,uv.y-.12+M.y*.15,.9-Z*.4));
    vec2 su=uv-vec2(-M.x*.25,.2+M.y*-.1);
    float sr=length(su);
    float px=1.6/R.y;
    vec3 c;
    float a=atan(su.y,su.x);
    float ray=sin(a*14.+T*.35+sin(sr*7.-T*1.1)*1.1);
    c=vec3(smoothstep(-.12,.12,ray));
    float disc=.31+B*.018;
    float rg=sin((sr)*85.-T*2.2);
    if(sr<disc)c=mix(vec3(.72,1.,0.),vec3(.07),smoothstep(-.18,.18,rg-.55));
    c=mix(c,vec3(.07),smoothstep(px*2.,0.,abs(sr-disc)-.008));
    float t=.4,ok=0.;
    for(int i=0;i<90;i++){
      vec3 p=ro+rd*t;
      float d=p.y-hgt(p.xz);
      if(d<.004*t){
        ok=1.;
        break;
      }
      t+=max(d*.42,.01);
      if(t>62.)break;
    }
    if(ok>.5){
      vec3 p=ro+rd*t;
      float h=hgt(p.xz);
      float v=p.x*.85+h*1.9+sin(p.z*.22)*1.3;
      float w=clamp(t*t*.0022,.06,2.4);
      float st=sin(v*3.);
      float k=smoothstep(-w,w,st);
      c=vec3(mix(.07,1.,k));
      c=mix(c,vec3(.5),smoothstep(30.,60.,t)*.9);
    }
    return c;
  }
  `,

  /** A rolled-up level, bouncing like an equaliser. */
  claudio: `
  float hg(vec2 i){
    i.x=mod(i.x,20.);
    float h=hash(i);
    return .2+1.5*h*h+(.35+.9*B)*step(.72,hash(i+3.3))*(.6+.4*sin(T*1.5+i.y));
  }
  vec3 world(vec2 uv){
    float z=T*4.;
    uv*=rot(K*.16);
    vec3 ro=vec3(M*1.5,z),rd=normalize(vec3(uv+M*.3,.85-Z*.4));
    float RR=5.;
    float n=20.;
    float t=.3,hit=0.;
    vec2 id=vec2(0.);
    float top=0.,lh=0.;
    vec3 p=ro;
    for(int i=0;i<125;i++){
      p=ro+rd*t;
      p.xy+=vec2(sin(p.z*.09)-sin(z*.09),cos(p.z*.07)-cos(z*.07))*1.6;
      float r=length(p.xy),a=atan(p.y,p.x)/(2.*PI)*n+T*.12;
      vec2 c=vec2(a,p.z/1.4);
      id=floor(c);
      vec2 f=abs(fract(c)-.5);
      float h=hg(id);
      float d=(RR-h)-r;
      float side=min((.5-f.x)*2.*PI/n*r,(.5-f.y)*1.4);
      if(d<.012){
        hit=1.;
        top=step(d,-.06);
        lh=h;
        p.z=p.z;
        break;
      }
      t+=max(min(d*.8,side+.09),.02);
      if(t>44.)break;
    }
    vec3 c=vec3(.06,.02,.16);
    if(hit>.5){
      float r=length(p.xy),a=atan(p.y,p.x)/(2.*PI)*n+T*.12;
      vec2 f=fract(vec2(a,p.z/1.4));
      float h=hash(vec2(mod(id.x,20.),id.y)+9.1);
      vec3 col=h<.55?vec3(.42,.25,.83):h<.78?vec3(.56,.4,.96):h<.88?vec3(.95,.42,.1):h<.95?vec3(.96,.7,.24):vec3(1.);
      vec2 g=floor(f*8.);
      float edge=step(.5,g.x)*step(g.x,6.5)*step(.5,g.y)*step(g.y,6.5);
      col*=top>.5?.45+.12*mod(floor(r*5.),2.):mix(.68,1.12,edge);
      if(top<.5&&h>.78&&h<.88){
        vec2 u=g;
        float eye=step(2.5,u.y)*step(u.y,4.5)*(step(abs(u.x-2.),.5)+step(abs(u.x-5.),.5));
        col=mix(col,vec3(.08),eye);
      }
      if(top<.5&&h>.88&&h<.95){
        float cr=step(length(f-.5),.3);
        col=mix(vec3(.3,.16,.62),vec3(1.,.78,.25),cr);
      }
      c=mix(c,col,exp(-t*.055));
    }
    return c;
  }
  `,
};

/** Cuts the dial-shaped hole, ripples the picture in, and lays the project's name over the top. */
const finish = (ink: string) => `
  void main(){
    vec2 fc=gl_FragCoord.xy,uv=(fc-.5*R)/R.y;
    if(HR<9.){
      vec2 h=(fc-HO)/R.y;
      float a=atan(h.y,h.x)+HA;
      float k=mod(a,PI/8.)/(PI/8.);
      float g=HR*(1.-.085*abs(k*2.-1.));
      float d=length(h)-g;
      if(d>0.)discard;
      if(d>-.012-HR*.02){
        gl_FragColor=vec4(vec3(.133),1.);
        return;
      }
    }
    float r=length(uv);
    float in0=exp(-K*2.2);
    uv*=1.+in0*.9*sin(r*9.-K*9.)*.35;
    vec3 c=world(uv);
    vec2 n=uv*vec2(R.y/min(R.x,R.y*1.5),R.y/min(R.x,R.y*1.5));
    float amp=.012+.35*exp(-K*1.8)+.5*(1.-NA)*step(1.,K);
    n+=amp*vec2(sin(n.y*11.+K*2.1),cos(n.x*8.+K*1.7));
    n*=1.-B*.035;
    n=n*vec2(1.,1.)+.5;
    if(NA>.001&&n.x>0.&&n.x<1.&&n.y>0.&&n.y<1.){
      float s=texture2D(N,vec2(n.x+.006,n.y+.009)).r;
      float w=texture2D(N,n).r;
      c=mix(c,vec3(.07),s*NA);
      c=mix(c,${ink},w*NA);
    }
    gl_FragColor=vec4(clamp(c,0.,1.),1.)*FA;
  }
`;

export const vertex = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }';
/** Names are white, except on High Plains Drifter's black and white. */
export const fragment = (id: ProjectId) => shared + worlds[id] + finish(id === 'plains' ? 'vec3(.84, .15, .08)' : 'vec3(1.)');
