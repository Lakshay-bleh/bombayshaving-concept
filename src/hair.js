/* Hair. Every strand is one bent ribbon with its own root, so it can grow, curl, lean out of the way of a hand,
   and fly off when a razor goes over it. All of it runs in the vertex shader from a handful of numbers. */
import * as T from 'three'
import GL from './glyphs.json'
export const glyph=GL
let seed=11;export const R=(a=1,b=0)=>{seed=(seed*16807)%2147483647;return b+(a-b)*seed/2147483647}
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x

/* shared by every head of hair on the page */
export const HU={now:{value:0},vel:{value:0},ptr:{value:new T.Vector4(0,0,1,0)},flat_:{value:new T.Color('#888')},wall:{value:-.6},hi:{value:new T.Color('#5a49d8')},px:{value:.01}}

const VERT=`
attribute vec3 root,dir;attribute vec4 rn;attribute vec4 mk; // mk: mask xy, group, zone
uniform mat4 M[8];uniform vec4 gr0,gr1;uniform float len,wid,curl,freq,droop,now,vel,wall,sh,px,flyK,stag;uniform vec4 ptr;uniform vec3 comb;uniform vec4 S[3],SP[3];uniform vec2 zl;uniform vec3 swirl;uniform float mkOn,buzz,wild;uniform vec3 xt;
varying float s_,t_,r_,lit;varying vec3 tg;varying vec2 wp;
vec3 r0,dn,n1,n2;float L;
vec3 P(float t){float a=curl*L*t,ph=rn.w*6.283+t*freq*(.6+.8*rn.x)*(rn.z>.5?1.:-1.);vec3 p=r0+dn*L*t+comb*L*t*t;p.y-=droop*L*L*t*t;p+=(n1*(cos(ph)-cos(rn.w*6.283))+n2*(sin(ph)-sin(rn.w*6.283)))*a;
 float w=sin(now*1.7+r0.x*1.3+rn.x*3.)*.05+vel*.1;p.x+=w*L*t*t;p.y+=vel*.16*L*t*t;return p;}
mat3 rot(vec3 a,float t){float c=cos(t),s=sin(t),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.x*a.z-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.x*a.z+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}
void main(){
 int g=int(mk.z+.5);mat4 m=M[g];float G=g<4?gr0[g]:gr1[g-4];s_=position.x;t_=position.y;r_=rn.x;
 r0=(m*vec4(root,1.)).xyz;dn=normalize(mat3(m)*dir);vec2 k=mkOn>.5?mk.xy:r0.xy;
 float zone=smoothstep(.05,-.05,mk.w);float grow=clamp(G*(1.+stag)-rn.y*stag,0.,1.);grow=grow*grow*(3.-2.*grow);
 L=len*(.55+.75*rn.x+wild*pow(rn.x,14.))*grow*mix(zl.x,zl.y,zone);
 float tau=0.;vec2 fd=vec2(0.,1.);
 for(int i=0;i<3;i++){vec4 p=SP[i];if(p.w<.5)continue;vec2 d=k-S[i].xy;float al=dot(d,S[i].zw),ac=abs(d.x*S[i].w-d.y*S[i].z);if(ac<p.x&&al>-p.z&&al<p.y&&(p.w<1.5||zone>.5)){float q=(p.y-al)*flyK+.0001+(i==0?xt.x:i==1?xt.y:xt.z);if(q>tau){tau=q;fd=S[i].zw;}}}
 if(mk.w>50.){tau=max(tau,(now-(mk.w-100.))*2.2);fd=vec2(sin(rn.x*40.),.6);} // shaved by hand at that time
 if(L<.002||tau>2.6||buzz>.5&&zone>.5){gl_Position=vec4(9.,9.,9.,1.);return;}
 n1=normalize(cross(dn,vec3(.31,.87,.37)));n2=cross(dn,n1);
 vec2 pd=r0.xy-ptr.xy;float pf=ptr.w*exp(-dot(pd,pd)/(ptr.z*ptr.z));dn=normalize(dn+vec3(normalize(pd+.0001),0.)*pf*2.4);r0.xy+=normalize(pd+.0001)*pf*.12;
 float t=position.y;vec3 c=P(t),c2=P(t+.04);vec3 tn=normalize(c2-c+vec3(0.,0.,1e-5));
 if(tau>0.){vec3 mid=P(.5);mat3 Q=rot(normalize(vec3(rn.x-.5,rn.y-.5,rn.z-.5)+.001),tau*(3.+rn.w*7.));vec3 v=vec3(fd*(2.+3.5*rn.y)+vec2((rn.z-.5)*7.,rn.w*3.),2.+rn.x*4.);c=Q*(c-mid)+mid+v*tau*.9-vec3(0.,5.2,0.)*tau*tau;tn=Q*tn;}
 if(swirl.z>0.){vec2 d=c.xy-swirl.xy;float r=length(d),u=swirl.z,rr=max(r-u*(1.1+1.2*rn.x*.4)*u*4.2,.0),a=u*u*(9./(rr+1.)+2.);float cs=cos(a),sn=sin(a);d=mat2(cs,-sn,sn,cs)*d/max(r,.001)*rr;c.xy=swirl.xy+d;c.z-=smoothstep(1.6,.4,rr)*2.*u;tn.xy=mat2(cs,-sn,sn,cs)*tn.xy;if(rr<.25){gl_Position=vec4(9.,9.,9.,1.);return;}}
 float w=wid*(.7+.6*rn.z)*(1.-pow(t,2.6)*.93)*min(1.,.35+L*2.2);w=max(w,px*.55);
 vec3 sd=vec3(tn.y,-tn.x,0.);float sl=length(sd);sd=sl>.02?sd/sl:vec3(1.,0.,0.);
 c+=sd*w*position.x;
 if(sh>.5){float h=c.z-wall;c.xy+=vec2(.62,-.72)*h;c.z=wall+.012;}
 tg=tn;wp=c.xy;lit=(1.-exp(-L*3.))*clamp(dot(dn,vec3(-.4,.6,.7))*.5+.5,0.,1.);
 gl_Position=projectionMatrix*viewMatrix*vec4(c,1.);
}`
const FRAG=`uniform vec3 flat_,hi,ink;uniform float sh,patchy,ps;varying float s_,t_,r_,lit;varying vec3 tg;varying vec2 wp;
void main(){if(sh>.5){gl_FragColor=linearToOutputTexel(vec4(flat_,1.));return;}
 float n=sqrt(max(0.,1.-s_*s_));vec3 c=ink*(.35+.65*t_)*(.6+.9*r_*r_);c+=hi*.16*step(.8,r_)*t_;
 float k=1.-abs(dot(normalize(tg),normalize(vec3(-.35,.75,.55))));float sp=smoothstep(.55,1.,k)*smoothstep(.75,.1,abs(s_+.32))*smoothstep(.05,.4,t_)*(1.-.6*t_);
 vec3 pc=c;if(patchy>0.){float p=sin(wp.x*1.35*ps+1.2+sin(wp.y*1.1*ps)*1.3)*sin(wp.y*1.5*ps+.4+sin(wp.x*.9*ps))-.42;if(p<patchy*1.5-1.5+.12)c=mix(vec3(.72,.69,.66),vec3(1.),t_)*(.7+.35*r_)*(.6+.4*n);}
 c+=hi*sp*lit*.85*(c.r>.4?.12:1.);c*=.72+.28*n;gl_FragColor=linearToOutputTexel(vec4(c,1.));}`

const strips={}
function strip(n){if(strips[n])return strips[n];const p=[],ix=[];for(let i=0;i<=n;i++){p.push(-1,i/n,0,1,i/n,0);if(i<n){const a=i*2;ix.push(a,a+1,a+3,a,a+3,a+2)}}return strips[n]=[new T.Float32BufferAttribute(p,3),ix]}

export class Hair{
  constructor(scene,max,o={}){
    this.max=max;const g=this.g=new T.InstancedBufferGeometry(),[p,ix]=strip(o.seg||6);g.setAttribute('position',p);g.setIndex(ix)
    this.a={};for(const[k,n]of[['root',3],['dir',3],['rn',4],['mk',4]]){this.a[k]=new T.InstancedBufferAttribute(new Float32Array(max*n),n);g.setAttribute(k,this.a[k])}
    const rn=this.a.rn.array;for(let i=0;i<rn.length;i++)rn[i]=R()
    const u=this.u={...HU,sh:{value:0},M:{value:Array.from({length:8},()=>new T.Matrix4())},gr0:{value:new T.Vector4()},gr1:{value:new T.Vector4()},len:{value:1},wid:{value:.045},curl:{value:0},freq:{value:6},droop:{value:0},comb:{value:new T.Vector3()},flyK:{value:.35},stag:{value:.8},zl:{value:new T.Vector2(1,1)},swirl:{value:new T.Vector3()},xt:{value:new T.Vector3()},mkOn:{value:0},wild:{value:0},ps:{value:1},buzz:{value:0},patchy:{value:0},ink:{value:new T.Color(o.ink||'#130a26')},
      S:{value:[0,1,2].map(()=>new T.Vector4(0,0,0,1))},SP:{value:[0,1,2].map(()=>new T.Vector4())}}
    const mat=(sh)=>new T.ShaderMaterial({uniforms:{...u,sh:{value:sh}},vertexShader:VERT,fragmentShader:FRAG,side:T.DoubleSide})
    this.m=new T.Mesh(g,mat(0));this.s=new T.Mesh(g,mat(1));this.m.frustumCulled=this.s.frustumCulled=false;this.s.renderOrder=-4;this.m.renderOrder=2;this.s.visible=o.shadow!==false;this.sh=o.shadow!==false
    this.n=0;scene.add(this.m,this.s);this.show(false)}
  reset(){this.n=0}
  add(x,y,z,dx,dy,dz,g=0,zone=9,mx=x,my=y){const i=this.n;if(i>=this.max)return;this.n++;const a=this.a;a.root.array.set([x,y,z],i*3);a.dir.array.set([dx,dy,dz],i*3);a.mk.array.set([mx,my,g,zone],i*4)}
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
  tex(){for(let k=0;k<3;k++){const b=this.d.slice(),w=this.w;for(let y=1;y<this.h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;this.d[i]=(b[i]*4+(b[i-1]+b[i+1]+b[i-w]+b[i+w])*2+b[i-w-1]+b[i-w+1]+b[i+w-1]+b[i+w+1])/16}}const h=new Uint16Array(this.w*this.h);for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)h[(this.h-1-y)*this.w+x]=T.DataUtils.toHalfFloat(clamp(this.d[y*this.w+x],-8,8));const t=new T.DataTexture(h,this.w,this.h,T.RedFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
}

/* roots on the face of one letter (cap height 1): x, y, and a direction that leans outwards near the edge */
const fz={}
export function fuzz(ch,er=.006){const key=ch+er;if(fz[key])return fz[key];const w=GL[ch].w,D=new Dist([{c:ch,x:-w/2,y:-.5,F:1,st:1}],w+.2,1.4,90),o=[];let tr=0;const e=.02;while(o.length<5200*1&&tr++<90000){const x=R(w/2+.02,-w/2-.02),y=R(.72,-.72),d=D.at(x,y);if(d>-er)continue;let gx=D.at(x+e,y)-D.at(x-e,y),gy=D.at(x,y+e)-D.at(x,y-e);const l=Math.hypot(gx,gy)||1,k=Math.exp((d+er)*11);o.push([x+w/2,y+.5,gx/l*k,gy/l*k])}
  let inside=0;for(let i=0;i<4000;i++)if(D.at(R(w/2,-w/2),R(.5,-.5))<-er)inside++;o.area=inside/4000*w;return fz[key]=o}

/* a word made of nothing but hair: one group per letter */
export function hairWord(H,chars,per,opt={}){H.reset();[...chars].forEach((c,g)=>{const f=fuzz(c,c=='O'&&opt.er>.04?opt.er-.018:opt.er),n=Math.min(f.length,Math.round(per*f.area));for(let i=0;i<n;i++){const[x,y,a,b]=f[i],j=.35;const ou=opt.out??1.25;let dx=a*ou+R(j,-j),dy=b*ou+R(j,-j)+.12,dz=.75+R(.3);const l=Math.hypot(dx,dy,dz);H.add(x,y,0,dx/l,dy/l,dz/l,opt.group?opt.group[g]:g)}});H.done()}
const m4=new T.Matrix4(),eu=new T.Euler(),qu=new T.Quaternion(),v1=new T.Vector3(),v2=new T.Vector3(),m5=new T.Matrix4()
/* put letter l (from place) into matrix m, turned about its own middle */
export function home(H,L){const r=H.a.root.array,k=H.a.mk.array;for(let i=0;i<H.n;i++){const l=L[k[i*4+2]];if(!l)continue;k[i*4]=l.x+r[i*3]*l.F;k[i*4+1]=l.y+r[i*3+1]*l.F*l.st}H.a.mk.needsUpdate=true;H.u.mkOn.value=1}
export function pose(m,l,z=0,o={}){const cx=l.w/2,cy=l.h/2,k=o.k??1;m.compose(v1.set(l.x+cx+(o.x||0),l.y+cy+(o.y||0),z),qu.setFromEuler(eu.set(o.rx||0,o.ry||0,o.r||0)),v2.set(l.F*k,l.F*l.st*k,l.F*k));return m.multiply(m4.makeTranslation(-l.w/2/l.F,-.5,0))}

const shapes={}
export function letterGeo(c,depth=.16,bevel=.02){const key=c+depth+bevel;if(shapes[key])return shapes[key];const mk=p=>{const a=[];for(let i=0;i<p.length;i+=2)a.push(new T.Vector2(p[i],p[i+1]));return a},P=GL[c].p.map(mk),area=T.ShapeUtils.area,inside=(p,q)=>{let r=false;for(let i=0,j=q.length-1;i<q.length;j=i++)if((q[i].y>p.y)!=(q[j].y>p.y)&&p.x<(q[j].x-q[i].x)*(p.y-q[i].y)/(q[j].y-q[i].y)+q[i].x)r=!r;return r},S=[];P.sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)));for(const p of P){const h=S.find(s=>inside(p[0],s.pts));if(h)h.holes.push(new T.Path(p));else{const s=new T.Shape(p);s.pts=p;S.push(s)}}
  const g=new T.ExtrudeGeometry(S,{depth,bevelEnabled:bevel>0,bevelSize:bevel*.6,bevelThickness:bevel,bevelOffset:-bevel*.6,bevelSegments:3,curveSegments:6});g.translate(0,0,-depth-bevel);return shapes[key]=g}
