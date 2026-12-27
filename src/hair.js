/* Hair. One instance is a lock: a narrow card carrying a few fine strands, each with its own length, thickness and shade.
   Locks bend, curl, gather towards their neighbours at the tip, lean out of the way of a hand, and fly off when a razor goes over
   them. All of it runs in the shaders from a handful of numbers. Edges are anti-aliased through alpha to coverage. */
import * as T from 'three'
import GL from './glyphs.json'
import {ROOM} from './mats.js'
export const glyph=GL
let seed=11;export const R=(a=1,b=0)=>{seed=(seed*16807)%2147483647;return b+(a-b)*seed/2147483647}
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x

/* shared by every head of hair on the page */
export const HU={now:{value:0},vel:{value:0},ptr:{value:new T.Vector4(0,0,1,0)},flat_:{value:new T.Color('#888')},px:{value:.01},smap:{value:null},smat:{value:new T.Matrix4()},sun:ROOM.sun}

/* black patches on a white cow */
export const COWFN=`float cowSpot(vec2 w){w+=.30*vec2(sin(w.y*1.9+.6),sin(w.x*1.7+2.));float p=sin(w.x*1.35+.3+sin(w.y*1.15)*1.2)*sin(w.y*1.05+1.9+sin(w.x*.75+1.)*1.3)+.35*sin(w.x*.8-w.y*1.3+1.2)+.05*sin(w.x*9.+w.y*7.);return smoothstep(.0,.05,p-.06);}`
const VERT=`
attribute vec3 root,dir;attribute vec4 rn;attribute vec4 mk;attribute vec3 cl; // mk: mask xy, group, zone. cl: the way to the middle of the clump
uniform mat4 M[8],smat;uniform vec4 gr0,gr1;uniform float len,wid,curl,freq,droop,now,vel,wall,sh,px,flyK,stag,clump,lie,sway;uniform vec4 ptr;uniform vec3 comb;uniform vec4 S[3],SP[3];uniform vec2 zl,lr;uniform vec3 swirl;uniform float mkOn,buzz,wild,ns,keep;uniform vec3 xt;
varying float s_,t_,r_,id_,L_;varying vec3 tg;varying vec2 rp;varying vec4 sc;varying float ct,hz;
vec3 r0,dn,n1,n2,cw;float L;
vec3 P(float t){float ph0=rn.w*6.283,a=curl*L*t,ph=ph0+t*freq*(.6+.8*rn.x)*(rn.z>.5?1.:-1.);vec3 p=r0+dn*L*t+comb*L*t*t;p.z-=lie*dn.z*L*t*t;p.y-=droop*L*L*t*t;p+=(n1*(cos(ph)-cos(ph0))+n2*(sin(ph)-sin(ph0)))*a;p+=cw*clump*t*sqrt(t);
 float w=sway*(sin(now*1.7+r0.x*1.3+rn.x*2.)*.05+vel*.1);p.x+=w*L*t*t;p.y+=vel*.16*sway*L*t*t;return p;}
mat3 rot(vec3 a,float t){float c=cos(t),s=sin(t),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.x*a.z-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.x*a.z+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}
void main(){
 int g=int(mk.z+.5);mat4 m=M[g];float G=g<4?gr0[g]:gr1[g-4];s_=position.x;t_=position.y;r_=rn.x;id_=rn.w*61.+rn.z*17.;
 r0=(m*vec4(root,1.)).xyz;dn=normalize(mat3(m)*dir);cw=mat3(m)*cl;vec2 k=mkOn>.5?mk.xy:r0.xy;rp=k;
 float zone=smoothstep(.05,-.05,mk.w);float grow=clamp(G*(1.+stag)-rn.y*stag,0.,1.);grow=grow*grow*(3.-2.*grow);
 L=len*(mix(lr.x,lr.y,rn.x)+wild*pow(rn.x,14.))*grow*mix(zl.x,zl.y,zone);L_=L;
 float tau=0.;vec2 fd=vec2(0.,1.);
 for(int i=0;i<3;i++){vec4 p=SP[i];if(p.w<.5)continue;vec2 d=k-S[i].xy;float al=dot(d,S[i].zw),ac=abs(d.x*S[i].w-d.y*S[i].z);if(ac<p.x&&al>-p.z&&al<p.y&&(p.w<1.5||zone>.5)){float q=(p.y-al)*flyK+.0001+(i==0?xt.x:i==1?xt.y:xt.z);if(q>tau){tau=q;fd=S[i].zw;}}}
 if(mk.w>50.){tau=max(tau,(now-(mk.w-100.))*2.2);fd=vec2(sin(rn.x*40.),.6);} // shaved by hand at that time
 if(L<.002||rn.y>keep||tau>2.6||buzz>.5&&zone>.5){gl_Position=vec4(9.,9.,9.,1.);return;}
 n1=normalize(cross(dn,vec3(.31,.87,.37)));n2=cross(dn,n1);
 vec2 pd=r0.xy-ptr.xy;float pf=ptr.w*exp(-dot(pd,pd)/(ptr.z*ptr.z));dn=normalize(dn+vec3(normalize(pd+.0001),0.)*pf*1.8);
 float t=position.y;vec3 c=P(t),c2=P(t+.04);vec3 tn=normalize(c2-c+vec3(0.,0.,1e-5));
 if(tau>0.){vec3 mid=P(.5);mat3 Q=rot(normalize(vec3(rn.x-.5,rn.y-.5,rn.z-.5)+.001),tau*(3.+rn.w*7.));vec3 v=vec3(fd*(2.+3.5*rn.y)+vec2((rn.z-.5)*7.,rn.w*3.),2.+rn.x*4.);c=Q*(c-mid)+mid+v*tau*.9-vec3(0.,5.2,0.)*tau*tau;tn=Q*tn;}
 if(swirl.z>0.){vec2 d=c.xy-swirl.xy;float r=length(d),u=swirl.z,rr=max(r-u*(1.1+1.2*rn.x*.4)*u*4.2,.0),a=u*u*(9./(rr+1.)+2.);float cs=cos(a),sn=sin(a);d=mat2(cs,-sn,sn,cs)*d/max(r,.001)*rr;c.xy=swirl.xy+d;c.z-=smoothstep(1.6,.4,rr)*2.*u;tn.xy=mat2(cs,-sn,sn,cs)*tn.xy;if(rr<.25){gl_Position=vec4(9.,9.,9.,1.);return;}}
 float w=wid*(tau>0.?mix(1.,.45,min(1.,tau*6.)):1.)*(.75+.5*rn.z)*(ns>1.5?1.-.55*t:1.)*min(1.,.45+L*2.2);w=max(w,px*(ns>1.5?1.:.62));
 vec3 sd=vec3(tn.y,-tn.x,0.);float sl=length(sd);sd=sl>.02?sd/sl:vec3(1.,0.,0.);
 c+=sd*w*position.x;sc=smat*vec4(c+vec3(0.,0.,.03),1.);
 if(sh>.5){float h=c.z-wall;c.xy+=vec2(.53,-.71)*h;c.z=wall+.012;}
 vec2 cc=floor((root.xy+cl.xy)*97.+.5);ct=fract(sin(dot(cc,vec2(12.9898,78.233)))*43758.5453);hz=(c.z-r0.z)/max(len,.01);
 tg=tn;gl_Position=projectionMatrix*viewMatrix*vec4(c,1.);
}`
const FRAG=`precision highp sampler2DShadow;uniform sampler2DShadow smap;uniform vec3 flat_,hi,ink,tip,sun;uniform float sh,patchy,ps,ns,ao,band,sharp_,hero;varying float s_,t_,r_,id_,L_;varying vec3 tg;varying vec2 rp;varying vec4 sc;varying float ct,hz;
${COWFN}
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){
 float x=(s_*.5+.5)*ns,id=floor(min(x,ns-.001)),k0=id_+id*7.31,a1=h1(k0),a2=h1(k0+3.7);
 float e=mix(1.,.62+.38*a1,step(1.5,ns)),u=t_/e;float f=fract(x)-.5+(ns>1.5?(a2-.5)*.45*sin(t_*5.+a1*6.):0.);
 float hw=(ns>1.5?.26+.18*a2:.5)*(1.-pow(min(u,1.),sharp_))*(ns>1.5?1.:.55+.45*smoothstep(0.,.05,t_)),fw=max(fwidth(x)*1.1,1e-4);
 float a=clamp((hw-abs(f))/fw+.5,0.,1.)*min(1.,hw*2./fw+.12);if(u>1.||a<.04)discard;
 if(sh>.5){gl_FragColor=linearToOutputTexel(vec4(flat_,a));return;}
 vec3 Tn=normalize(tg),V=vec3(0.,0.,1.),H=normalize(sun+V);float side=clamp(f/max(hw,.01),-1.,1.);
 vec3 N=normalize(V-Tn*Tn.z+1e-4);vec3 B=cross(Tn,N);N=normalize(N+B*side*.75);
 if(hero>.5){ // one hair, huge: a round dark shaft, one long shine down it, the edges of its scales only just there
  float z=sqrt(max(0.,1.-side*side));vec3 Bn=normalize(cross(Tn,vec3(0.,0.,1.))),Fn=normalize(cross(Bn,Tn));
  float v=t_*L_*22.+.9*sin(side*3.+t_*31.)+1.3*side*side,sc_=fract(v),lip=smoothstep(0.,.10,sc_);
  vec3 M=normalize(Bn*side+Fn*(z+.05)+Tn*.10*(sc_-.5));float nl=max(0.,dot(M,sun)),nh=max(0.,dot(normalize(M-Tn*dot(M,Tn)*.8),normalize(H-Tn*dot(H,Tn))));
  vec3 c=mix(ink,tip,smoothstep(.15,1.,t_))*mix(.80,1.,lip);
  vec3 o=c*(.16+1.05*nl)+c*vec3(1.3,.9,.7)*.5*pow(1.-z,3.)+hi*.13*pow(nh,7.)*mix(.8,1.,lip)+vec3(1.,.86,.70)*.30*pow(nh,110.)*mix(.55,1.,lip);gl_FragColor=linearToOutputTexel(vec4(min(o,1.),a));return;}
 float lit=1.;vec3 q=sc.xyz/sc.w;if(q.z<1.&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float g=.0011;lit=(texture(smap,vec3(q.xy,q.z-.0012))*2.+texture(smap,vec3(q.xy+vec2(g,g),q.z-.0012))+texture(smap,vec3(q.xy-vec2(g,g),q.z-.0012))+texture(smap,vec3(q.xy+vec2(-g,g),q.z-.0012))+texture(smap,vec3(q.xy+vec2(g,-g),q.z-.0012)))/6.;}
 float occ=mix(1.,mix(ao,1.,smoothstep(0.,.75,t_)),smoothstep(.03,.4,L_));
 occ*=mix(1.,mix(max(.35,ao),1.,smoothstep(-.02,.30,hz)),smoothstep(.2,.8,L_));
 vec3 c0=ink,c1=tip,hh=hi;
 if(patchy>0.){float k=smoothstep(.2,.8,patchy)*(1.-cowSpot(rp*ps));if(k>.5){c0=vec3(.62,.58,.52);c1=vec3(.98,.96,.92);hh=vec3(.35);}}
 vec3 c=mix(c0,c1,smoothstep(.1,1.,t_)*(.35+.65*a1));
 if(band>.5){c=mix(vec3(.74,.62,.44),vec3(.035,.022,.015),smoothstep(.40,.50,t_+a1*.05)*smoothstep(.86,.76,t_+a1*.05));c=mix(c,vec3(.90,.84,.72),smoothstep(.78,.88,t_+a1*.05));}
 c*=(.55+.6*h1(id_+1.3)*(.6+.5*a2))*mix(1.,.45+1.1*ct,smoothstep(.15,.6,L_));
 float tl=dot(Tn,sun),df=sqrt(max(0.,1.-tl*tl))*(.55+.45*max(0.,dot(N,sun)));
 vec3 T1=normalize(Tn+N*(-.10+.10*(a1-.5))),T2=normalize(Tn+N*(.14+.18*(a2-.5)));float d1=dot(T1,H),d2=dot(T2,H);
 float s1=pow(sqrt(max(0.,1.-d1*d1)),120.),s2=pow(sqrt(max(0.,1.-d2*d2)),20.);
 float shd=mix(.38,1.,lit);
 vec3 o=c*(.30+1.0*df*shd)*occ+(vec3(1.,.96,.90)*s1*.26*a2*a2*(.4+ct)+hh*s2*.26*(.5+ct))*occ*mix(.12,1.,lit)*smoothstep(0.,.2,t_);
 gl_FragColor=linearToOutputTexel(vec4(min(o,1.),a));}`

const strips={}
function strip(n){if(strips[n])return strips[n];const p=[],ix=[];for(let i=0;i<=n;i++){p.push(-1,i/n,0,1,i/n,0);if(i<n){const a=i*2;ix.push(a,a+1,a+3,a,a+3,a+2)}}return strips[n]=[new T.Float32BufferAttribute(p,3),ix]}
/* the middle of the nearest clump, for a root at x,y; s is how wide a clump is */
const h2=(i,j)=>{const x=Math.sin(i*127.1+j*311.7)*43758.5453;return x-Math.floor(x)}
export function clumpAt(x,y,s){const X=x/s,Y=y/s,i=Math.floor(X),j=Math.floor(Y);let b=9,bx=0,by=0;for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++){const cx=i+p+h2(i+p,j+q),cy=j+q+h2(j+q+31,i+p+7),d=(cx-X)**2+(cy-Y)**2;if(d<b){b=d;bx=cx-X;by=cy-Y}}return[bx*s,by*s]}

export class Hair{
  constructor(scene,max,o={}){
    this.max=max;const g=this.g=new T.InstancedBufferGeometry(),[p,ix]=strip(o.seg||6);g.setAttribute('position',p);g.setIndex(ix)
    this.a={};for(const[k,n]of[['root',3],['dir',3],['rn',4],['mk',4],['cl',3]]){this.a[k]=new T.InstancedBufferAttribute(new Float32Array(max*n),n);g.setAttribute(k,this.a[k])}
    const rn=this.a.rn.array;for(let i=0;i<rn.length;i++)rn[i]=R()
    const u=this.u={...HU,sh:{value:0},wall:{value:o.wall??-.6},M:{value:Array.from({length:8},()=>new T.Matrix4())},gr0:{value:new T.Vector4()},gr1:{value:new T.Vector4()},len:{value:1},lr:{value:new T.Vector2(.55,1.3)},wid:{value:.045},ns:{value:o.ns||1},clump:{value:o.clump??.6},lie:{value:o.lie??.35},sway:{value:o.sway??1},ao:{value:o.ao??.22},band:{value:0},hero:{value:o.hero||0},sharp_:{value:o.sharp||2.4},curl:{value:0},freq:{value:6},droop:{value:0},comb:{value:new T.Vector3()},flyK:{value:.35},stag:{value:.8},zl:{value:new T.Vector2(1,1)},swirl:{value:new T.Vector3()},xt:{value:new T.Vector3()},mkOn:{value:0},wild:{value:0},keep:{value:2},ps:{value:1},buzz:{value:0},patchy:{value:0},ink:{value:new T.Color(o.ink||'#140c08')},tip:{value:new T.Color(o.tip||'#3c2314')},hi:{value:new T.Color(o.hi||'#94582f')},
      S:{value:[0,1,2].map(()=>new T.Vector4(0,0,0,1))},SP:{value:[0,1,2].map(()=>new T.Vector4())}}
    const mat=(sh,f)=>new T.ShaderMaterial({uniforms:{...u,sh:{value:sh},...f},vertexShader:VERT,fragmentShader:FRAG,side:T.DoubleSide,alphaToCoverage:true,...(o.top?{transparent:true,blending:T.NoBlending}:{})})
    this.m=new T.Mesh(g,mat(0));this.s=new T.Mesh(g,mat(1,o.flat?{flat_:o.flat}:{}));this.m.frustumCulled=this.s.frustumCulled=false;this.s.renderOrder=-4;this.m.renderOrder=o.top?20:2;this.s.visible=o.shadow!==false;this.sh=o.shadow!==false
    this.n=0;scene.add(this.m,this.s);this.show(false)}
  reset(){this.n=0}
  add(x,y,z,dx,dy,dz,g=0,zone=9,mx=x,my=y,cx=0,cy=0,cz=0){const i=this.n;if(i>=this.max)return;this.n++;const a=this.a;a.root.array.set([x,y,z],i*3);a.dir.array.set([dx,dy,dz],i*3);a.cl.array.set([cx,cy,cz],i*3);a.mk.array.set([mx,my,g,zone],i*4)}
  done(){this.g.instanceCount=this.n;for(const k in this.a)this.a[k].needsUpdate=true}
  show(v){this.m.visible=v;this.s.visible=v&&this.sh}
  grow(g){this.u.gr0.value.set(g[0]??g,g[1]??g[0]??g,g[2]??g[0]??g,g[3]??g[0]??g);this.u.gr1.value.set(g[4]??g[0]??g,g[5]??g[0]??g,g[6]??g[0]??g,g[7]??g[0]??g)}
  /* stroke i: from x,y along (dx,dy); half width; how far it has got */
  cut(i,x,y,dx,dy,half,go,on=1,back=99,ex=0){this.u.xt.value.setComponent(i,ex);this.u.S.value[i].set(x,y,dx,dy);this.u.SP.value[i].set(half,go,back,on)}
}

/* a distance picture of some words: >0 outside, <0 inside, in world units. rows are fitted into a box */
export function fitRows(sets,mw,mh,gap=.14,sp=.07,maxSt=1.5){let best;for(const set of sets){const ws=set.map(r=>[...r].reduce((a,c)=>a+(c==' '?.4:GL[c].w)+sp,-sp)),F=Math.min(mw/Math.max(...ws),mh/(set.length+(set.length-1)*gap)),st=clamp(mh/(F*(set.length+(set.length-1)*gap)),1,maxSt),v=F*F*st;if(!best||v>best.v)best={set,ws,F,st,v}}return best}
/* where each letter of the fitted rows goes */
export function place(b,cx,cy,gap=.14,sp=.07,lift=()=>0){const{F,st,set,ws}=b,H=(set.length+(set.length-1)*gap)*F*st,o=[];set.forEach((r,ri)=>{let x=cx-ws[ri]*F/2;const y=cy+H/2-F*st*(1+ri*(1+gap));for(const c of r){if(c==' '){x+=(.4+sp)*F;continue}o.push({c,x,y:y+lift(o.length)*F,w:GL[c].w*F,h:F*st,F,st,row:ri,i:o.length});x+=(GL[c].w+sp)*F}});return o}
export class Dist{
  constructor(L,W,H,res=26){const w=this.w=Math.ceil(W*res),h=this.h=Math.ceil(H*res),c=document.createElement('canvas');this.W=W;this.H=H;this.res=res;c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff'
    for(const l of L){x.beginPath();for(const p of GL[l.c].p){for(let j=0;j<p.length;j+=2){const X=(l.x+p[j]*l.F+W/2)*res,Y=(H/2-l.y-p[j+1]*l.F*l.st)*res;j?x.lineTo(X,Y):x.moveTo(X,Y)}x.closePath()}x.fill('evenodd')}
    const d=x.getImageData(0,0,w,h).data,N=w*h,run=inv=>{const a=new Float32Array(N);for(let i=0;i<N;i++){const v=d[i*4+3]/255;a[i]=(inv?1-v:v)>.5?0:1e3}const S=Math.SQRT2;for(let y=1;y<h;y++)for(let X=1;X<w-1;X++){const i=y*w+X;a[i]=Math.min(a[i],a[i-1]+1,a[i-w]+1,a[i-w-1]+S,a[i-w+1]+S)}for(let y=h-2;y>=0;y--)for(let X=w-2;X>0;X--){const i=y*w+X;a[i]=Math.min(a[i],a[i+1]+1,a[i+w]+1,a[i+w+1]+S,a[i+w-1]+S)}return a}
    const o=run(false),n=run(true);this.d=new Float32Array(N);for(let i=0;i<N;i++)this.d[i]=clamp((o[i]-n[i])/res,-8,8);for(let y=0;y<h;y++){this.d[y*w]=this.d[y*w+1];this.d[y*w+w-1]=this.d[y*w+w-2]}this.d.copyWithin(0,w,w*2);this.d.copyWithin((h-1)*w,(h-2)*w,(h-1)*w)}
  at(x,y){const X=clamp(Math.round((x+this.W/2)*this.res),0,this.w-1),Y=clamp(Math.round((this.H/2-y)*this.res),0,this.h-1);return this.d[Y*this.w+X]}
  tex(n){for(let k=0;k<(n||3);k++){const b=this.d.slice(),w=this.w;for(let y=1;y<this.h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;this.d[i]=(b[i]*4+(b[i-1]+b[i+1]+b[i-w]+b[i+w])*2+b[i-w-1]+b[i-w+1]+b[i+w-1]+b[i+w+1])/16}}const h=new Uint16Array(this.w*this.h);for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)h[(this.h-1-y)*this.w+x]=T.DataUtils.toHalfFloat(clamp(this.d[y*this.w+x],-8,8));const t=new T.DataTexture(h,this.w,this.h,T.RedFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
}

/* roots on the face of one letter (cap height 1): x, y, the way out at the edge, and how far inside it is */
const fz={}
export function fuzz(ch,er=.006){const key=ch+er;if(fz[key])return fz[key];const w=GL[ch].w,D=new Dist([{c:ch,x:-w/2,y:-.5,F:1,st:1}],w+.2,1.4,90),o=[];let tr=0;const e=.02;while(o.length<9000&&tr++<160000){const x=R(w/2+.02,-w/2-.02),y=R(.72,-.72),d=D.at(x,y);if(d>-er)continue;let gx=D.at(x+e,y)-D.at(x-e,y),gy=D.at(x,y+e)-D.at(x,y-e);const l=Math.hypot(gx,gy)||1,k=Math.exp((d+er)*11);o.push([x+w/2,y+.5,gx/l*k,gy/l*k])}
  let inside=0;for(let i=0;i<4000;i++)if(D.at(R(w/2,-w/2),R(.5,-.5))<-er)inside++;o.area=inside/4000*w;return fz[key]=o}
/* which way a beard lies: down, with slow waves and the odd whorl */
export const flow=(x,y)=>-Math.PI/2+.75*Math.sin(x*1.9+1+Math.sin(y*1.7))+.5*Math.sin(y*2.6+x*.7)

/* a word made of nothing but hair: one group per letter. opt.k: flow waves per letter height, cs: clump size, z: how much it stands up */
export function hairWord(H,chars,per,opt={}){H.reset();[...chars].forEach((c,g)=>{const f=fuzz(c,c=='O'&&opt.er>.04?opt.er-.018:opt.er),n=Math.min(f.length,Math.round(per*f.area)),cs=opt.cs||.05,K=opt.k||2.2;for(let i=0;i<n;i++){const[x,y,a,b]=f[i],j=opt.j??.16,ou=opt.out??.7,w=flow(x*K+g*2.1,y*K),s=opt.fl??.75;let dx=Math.cos(w)*s+a*ou+R(j,-j),dy=Math.sin(w)*s+b*ou+R(j,-j),dz=(opt.z??.6)+R(.2);const l=Math.hypot(dx,dy,dz),q=clumpAt(x+g*3,y,cs);H.add(x,y,0,dx/l,dy/l,dz/l,opt.group?opt.group[g]:g,9,x,y,q[0],q[1])}});H.done()}
const m4=new T.Matrix4(),eu=new T.Euler(),qu=new T.Quaternion(),v1=new T.Vector3(),v2=new T.Vector3(),m5=new T.Matrix4()
/* put letter l (from place) into matrix m, turned about its own middle */
export function home(H,L){const r=H.a.root.array,k=H.a.mk.array;for(let i=0;i<H.n;i++){const l=L[k[i*4+2]];if(!l)continue;k[i*4]=l.x+r[i*3]*l.F;k[i*4+1]=l.y+r[i*3+1]*l.F*l.st}H.a.mk.needsUpdate=true;H.u.mkOn.value=1}
export function pose(m,l,z=0,o={}){const cx=l.w/2,cy=l.h/2,k=o.k??1;m.compose(v1.set(l.x+cx+(o.x||0),l.y+cy+(o.y||0),z),qu.setFromEuler(eu.set(o.rx||0,o.ry||0,o.r||0)),v2.set(l.F*k,l.F*l.st*k,l.F*k));return m.multiply(m4.makeTranslation(-l.w/2/l.F,-.5,0))}

const shapes={}
export function letterGeo(c,depth=.05,bevel=.006){const key=c+depth+bevel;if(shapes[key])return shapes[key];const mk=p=>{const a=[];for(let i=0;i<p.length;i+=2)a.push(new T.Vector2(p[i],p[i+1]));return a},P=GL[c].p.map(mk),area=T.ShapeUtils.area,inside=(p,q)=>{let r=false;for(let i=0,j=q.length-1;i<q.length;j=i++)if((q[i].y>p.y)!=(q[j].y>p.y)&&p.x<(q[j].x-q[i].x)*(p.y-q[i].y)/(q[j].y-q[i].y)+q[i].x)r=!r;return r},S=[];P.sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)));for(const p of P){const h=S.find(s=>inside(p[0],s.pts));if(h)h.holes.push(new T.Path(p));else{const s=new T.Shape(p);s.pts=p;S.push(s)}}
  const g=new T.ExtrudeGeometry(S,{depth,bevelEnabled:bevel>0,bevelSize:bevel*.6,bevelThickness:bevel,bevelOffset:-bevel*.6,bevelSegments:2,curveSegments:6});g.translate(0,0,-depth-bevel);return shapes[key]=g}
