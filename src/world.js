/* the flat colours behind everything, the chin the size of a mountain, and the last pass that pulls the page down a plughole */
import * as T from 'three'
import {SHADE} from './foam.js'
const N=`float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`
const WT=`vec3 water(vec2 d,vec3 a,vec3 b){float r=length(d),an=atan(d.y,d.x);float s=an+4.2*log(r+.6)-now*2.4;float n=sin(s*3.+sin(r*1.7-now)*.6)*.5+.5;float f=smoothstep(.80,.84,n);float sh=smoothstep(.62,.66,n)*(1.-f);vec3 o=mix(a,b,.22*smoothstep(.2,.24,sin(s*2.+1.)*.5+.5));o=mix(o,a*.62,sh);o=mix(o,vec3(1.),f);return mix(o,a*.45,smoothstep(5.4,2.6,r)*.75*(1.-f*.7));}`
export const LANE=['#120a26','#ff2238','#ffd000','#00b35f','#1f35ff','#ff6a00','#ff5fb0']
/* 0 flat a | 1 b above line k | 2 b inside circle | 3 b left of a leaning line | 4 water | 5 b outside a shrinking box | 6 lanes. p is in world units */
export const BG={a:{value:new T.Color()},b:{value:new T.Color()},mode:{value:0},k:{value:0},lean:{value:0},c:{value:new T.Vector2()},asp:{value:1},now:{value:0},L:{value:LANE.map(c=>new T.Color(c))},hole:{value:new T.Vector3(0,0,0)}}
export function backdrop(){const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:BG,depthTest:false,depthWrite:false,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:`uniform vec3 a,b,L[7],hole;uniform vec2 c;uniform float k,asp,lean,now;uniform int mode;varying vec2 q;${N}
 ${WT}
 void main(){vec2 p=vec2(q.x*asp,q.y)*5.;vec3 o=a;
  if(mode==1)o=mix(a,b,step(k,p.y));
  if(mode==2)o=mix(a,b,step(length(p-c),k));
  if(mode==3)o=mix(a,b,step(p.x+p.y*lean,k));
  if(mode==5){vec2 d=abs(p)-vec2(asp*5.,5.)*k+vn(p*1.3)*.8;o=mix(a,b,step(0.,length(max(d,0.))+min(max(d.x,d.y),0.)));}
  if(mode==6){int i=int(clamp(floor((5.-p.y)*.7),0.,6.));for(int j=0;j<7;j++)if(j==i)o=L[j];o=mix(o,b,step(p.x,k));}
  if(mode==4)o=water(p-c,a,b);
  if(hole.z>0.)o=mix(o,vec3(.005,.002,.012),step(length(p-hole.xy),hole.z));
  gl_FragColor=linearToOutputTexel(vec4(o,1.));gl_FragColor.rgb+=(h2(gl_FragCoord.xy)-.5)/120.;}`}))
 m.frustumCulled=false;m.renderOrder=-20;return m}

/* final copy; tw>0 twists the page and drags it into c, showing the water that was underneath */
export function pager(tex){const U={t:{value:tex},asp:BG.asp,c:{value:new T.Vector2()},tw:{value:0},now:BG.now,wa:{value:new T.Color('#19c8ff')},wb:{value:new T.Color('#0a7dff')}}
  const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`uniform sampler2D t;uniform float asp,tw,now;uniform vec2 c;uniform vec3 wa,wb;varying vec2 q;${N}${WT}
   void main(){if(tw<=0.){gl_FragColor=vec4(texture2D(t,q*.5+.5).rgb,1.);return;}
    vec2 p=vec2(q.x*asp,q.y)*5.,d=p-c;float r=length(d);float an=tw*tw*(26./(r*.6+1.)+7.);float cs=cos(an),sn=sin(an);vec2 e=mat2(cs,-sn,sn,cs)*d;float R=r+tw*tw*(2.+r*1.7)/(1.02-tw);e*=R/max(r,1e-3);vec2 w=c+e;vec2 u=vec2(w.x/asp,w.y)/10.+.5;vec2 g=abs(u-.5);
    float ed=max(g.x,g.y)-.5;vec3 o=ed>0.?linearToOutputTexel(vec4(water(d,wa,wb),1.)).rgb*(1.-.5*exp(-ed*16.)):texture2D(t,u).rgb*(1.-.35*tw*exp(-r*.25));
    float hr=2.3*smoothstep(.1,.55,tw);o=mix(o,vec3(.04,.02,.09),smoothstep(hr,hr-.12,r));o=mix(o,vec3(.92,.95,1.)*(.62+.38*sin(atan(d.y,d.x)*3.+1.)),smoothstep(.36,.3,abs(r-hr))*step(.2,hr));
    gl_FragColor=vec4(o,1.);}`}));m.frustumCulled=false;const s=new T.Scene();s.add(m);return{s,U}}

/* ---------- the chin ---------- */
export const CH={W:17.8,k:.045,H:13,D:7.5,T:2.4,cl:1.25,top(x){return this.T-this.k*x*x-1.05*Math.exp(-((x/this.cl)**2))},
  at(x,w,o){return o.set(x,this.top(x)-this.H*w*w,this.D*w)},
  nor(x,w,o){const e=.02,a=this.top(x+e)-this.top(x-e);/* dx=(2e,a,0) dw=(0,-2Hw,D) */const nx=a*this.D*-1,ny=2*e*this.D,nz=2*e*2*this.H*w;return o.set(nx,ny,nz).normalize()},
  fit(tall,W){this.W=W;this.k=tall?.24:.045*(17.8/W)**2;this.cl=tall?.5:1.2*W/17.8;this.T=tall?1.5:1.35}}
export function chin(skin,lump){
  const nx=190,ny=130,P=[],I=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){P.push(i/nx*2-1,j/ny,0);if(i<nx&&j<ny){const a=j*(nx+1)+i,b=a+nx+1;I.push(a,b,a+1,a+1,b,b+1)}}
  const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute(P,3));fg.setIndex(I)
  const sg=fg.clone(),sk=new T.Mesh(sg,skin);sk.receiveShadow=sk.castShadow=true;sk.frustumCulled=false
  const U={lp:{value:lump},hw:{value:9},k:{value:.045},cl:{value:1.2},T_:{value:2.1},half_:{value:3},go:{value:-1},amt:{value:1},bounce:{value:new T.Color('#7a2bff')}}
  const fm=new T.Mesh(fg,new T.ShaderMaterial({uniforms:U,vertexShader:`uniform sampler2D lp;uniform float hw,k,cl,T_,half_,go,amt;varying vec3 vn_,vw;varying float vh;varying vec2 uv_;
   float top(float x){return T_-k*x*x-1.05*exp(-(x/cl)*(x/cl));}
   vec3 B(vec2 a){return vec3(a.x,top(a.x)-13.*a.y*a.y,7.5*a.y);}
   vec3 Nn(vec2 a){float e=.02;float d=(top(a.x+e)-top(a.x-e))/(2.*e);return normalize(vec3(-d*7.5,7.5,26.*a.y));}
   float h(vec2 a){vec2 t=vec2(a.x,a.y*11.)*.085;float l=textureLod(lp,t,1.5).r*.7+textureLod(lp,t*2.6+.3,1.).r*.3;float ax=abs(a.x),y=a.y*10.;
    float tr=smoothstep(half_+.12,half_-.05,ax)*smoothstep(.05,-.25,y-go);float m=1.-tr;float ed=.55*exp(-pow((ax-half_-.42)*1.9,2.))*smoothstep(.6,-.4,y-go)+.75*exp(-pow((y-go-.75)*1.2,2.))*smoothstep(half_+.5,half_-.3,ax);
    float sn=smoothstep(4.9,4.0,y+(l-.5)*3.+sin(a.x*2.3)*.35);return max(sn,ed*.9*step(-2.,go))*(m*(.1+1.0*l)+ed*(.3+.7*l))-.06*tr-.3*(1.-max(sn,step(.12,ed)));}
   vec3 S(vec2 a){return B(a)+Nn(a)*h(a);}
   void main(){vec2 a=vec2(position.x*hw,position.y);vec3 p=S(a);vec3 px=S(a+vec2(.05,0.)),py=S(a+vec2(0.,.005));vn_=normalize(cross(p-px,py-p))*1.;vh=h(a);uv_=vec2(a.x,a.y*11.)*.085;vec4 w=modelMatrix*vec4(p,1.);vw=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`uniform sampler2D lp;uniform vec3 bounce;varying vec3 vn_,vw;varying float vh;varying vec2 uv_;${SHADE}
   void main(){vec3 n=normalize(vn_);if(n.z<0.&&n.y<0.)n=-n;vec2 g=texture2D(lp,uv_*2.6+.3).gb*.03+texture2D(lp,uv_*5.).gb*.022;n=normalize(n-vec3(g*1.5,0.));n=normalize(vec3(n.x*1.35,n.y*.8-.12,n.z));gl_FragColor=linearToOutputTexel(vec4(foamCol(n,vh*1.2,bounce,uv_),1.));}`,side:T.DoubleSide}))
  fm.frustumCulled=false;const g=new T.Group();g.add(sk,fm);g.U=U
  g.fit=hw=>{U.hw.value=hw;U.k.value=CH.k;U.cl.value=CH.cl;U.T_.value=CH.T;const p=sg.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){CH.at(P[i*3]*hw,P[i*3+1],v);p.setXYZ(i,v.x,v.y,v.z)}p.needsUpdate=true;sg.computeVertexNormals()}
  return g}
