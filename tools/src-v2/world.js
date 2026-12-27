/* the flat colours behind everything, skin when it is skin, the basin, a chin the size of a hill, and the last pass that pulls the page down a plughole */
import * as T from 'three'
import {SHADE,BUB} from './foam.js'
import {NOISE,SKIN,ROOM,SKINFN,skinMat} from './mats.js'
import {HU} from './hair.js'
const N=`float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`
/* a glazed basin with water going round in it. d is measured from the plughole, imp is where the tap lands */
const WT=`
float wh(vec2 d){float r=length(d),an=atan(d.y,d.x);vec2 w=d+.35*vec2(sin(d.y*1.3+now*.6),sin(d.x*1.1-now*.5));float s=an*2.+5.2*log(r+.5)-now*2.6,v=sin(w.x*1.7+now*.4)+sin(w.y*2.1-now*.5);float o=.50*sin(s+v*.7)+.24*sin(an*5.+9.*log(r+.5)-now*4.+v)+.16*sin(w.x*4.3+w.y*2.2+now*1.3+v)+.12*sin(w.y*6.1-w.x*3.1-now*1.7);o*=smoothstep(8.5,3.,r)*.8+.2;
 float q=length(d-imp);o+=.9*sin(q*7.-now*13.)*exp(-q*1.0);return o;}
float pane(vec3 R,vec3 c,vec2 s){vec3 z=normalize(c),x=normalize(cross(vec3(0.,1.,0.),z)),y=cross(z,x);float k=dot(R,z);vec2 u=vec2(dot(R,x),dot(R,y))/max(k,.01);vec2 g=s-abs(u);float o=smoothstep(0.,.02,min(g.x,g.y))*step(0.,k);vec2 b=abs(fract((u/s*.5+.5)*vec2(2.,2.)+.5)-.5);return o*smoothstep(.03,.05,min(b.x,b.y));}
vec3 water(vec2 d,vec3 a,vec3 b){float r=length(d);vec2 u=d/max(r,.001);float sl=.10+.045*r+.5*exp(-pow((r-3.0)*1.8,2.))*0.;vec3 nb=normalize(vec3(-u*sl,1.));
 float ed=7.2+1.1*sin(atan(d.y,d.x)*3.+1.)+.5*sin(d.y*.9+1.)+.06*sin(now*3.+atan(d.y,d.x)*9.);float wet=smoothstep(.0,.05,ed-r),e=.03,h=wh(d);vec2 g=vec2(wh(d+vec2(e,0.))-h,wh(d+vec2(0.,e))-h)/e*wet;
 float men=exp(-pow((ed-r)*16.,2.));vec2 q=d-g*.05*wet;float rq=length(q);vec3 nq=normalize(vec3(-q/max(rq,.001)*(.10+.045*rq),1.));
 vec3 c=a*(.50+.62*max(0.,dot(nq,sun)));c*=.94+.08*vn(d*.35);c*=mix(.5,1.,smoothstep(2.6,5.0,r));
 float cau=pow(clamp(1.-abs(wh(q*1.02+.05)*.8+.1),0.,1.),7.);c=mix(c,c*vec3(.70,.90,.94)+a*vec3(.10,.24,.22)*cau+vec3(.10,.12,.11)*cau,wet);
 c*=1.-.35*men*step(r,ed+.3);vec3 V=vec3(0.,0.,1.);vec3 Rb=reflect(-V,nb),Rw=reflect(-V,normalize(vec3(-g*.13-u*.05,1.)));
 vec3 L=vec3(-.42,.62,.80);float dry=pane(normalize(Rb+vec3(d*.045,0.)),L,vec2(.20,.26));c+=vec3(1.,.98,.95)*dry*.62*(1.-wet);
 float gls=pane(normalize(Rw+vec3(d*.045,0.)),L,vec2(.20,.26));c+=vec3(1.,.99,.96)*gls*.75*wet;c+=vec3(.9,1.,1.)*smoothstep(.93,.99,dot(Rw,normalize(vec3(-.30,.42,.86))))*.55*wet;c+=.22*men;
 float qi=length(d-imp);c=mix(c,vec3(.92,.97,.97),smoothstep(.75,.2,qi+.12*sin(d.x*11.+now*9.)*sin(d.y*13.-now*11.))*.6);return c;}`
export const LANE=['#17100c','#17100c','#f5ad00','#17100c','#f5ad00','#17100c','#f5ad00']
const blank=new T.DataTexture(new Uint8Array([255,255,0,255]),1,1);blank.needsUpdate=true
/* 0 flat a | 1 b above line k | 2 b inside circle | 3 b left of a leaning line | 4 basin | 5 b outside a shrinking box | 6 lanes. p is in world units.
   sk: is a / is b skin. beard: how dark it is under the hair; sv: words shaved out of it as far as x */
export const BG={a:{value:new T.Color()},b:{value:new T.Color()},mode:{value:0},k:{value:0},lean:{value:0},c:{value:new T.Vector2()},asp:{value:1},now:{value:0},L:{value:LANE.map(c=>new T.Color(c))},hole:{value:new T.Vector3(0,0,0)},sk:{value:new T.Vector2()},skc:{value:new T.Color('#a8745a')},beard:{value:0},sv:{value:new T.Vector2(0,-99)},wd:{value:blank},tS:SKIN.t,sun:ROOM.sun,imp:{value:new T.Vector2(0,2)}}
export function backdrop(){const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:BG,depthTest:false,depthWrite:false,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:`uniform vec3 a,b,L[7],hole,skc,sun;uniform vec2 c,sk,sv,imp;uniform float k,asp,lean,now,beard;uniform int mode;uniform sampler2D tS,wd;varying vec2 q;${N}${NOISE}${SKINFN}
 ${WT}
 vec3 tone(vec3 c){float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<.76)return c;float n=1.-.0576/(p+.24-.76);c*=n/p;return mix(c,vec3(n),1.-1./(.15*(p-n)+1.));}
 vec3 skin(vec2 p){vec4 t=texture2D(tS,p*.40);vec2 g=t.gb*.40*60.*.016;g+=.10*vec2(cos(p.x*.63+sin(p.y*.41+1.)*1.3),cos(p.y*.71+sin(p.x*.37)*1.4+2.))+.035*vec2(sin(p.x*2.1+p.y*1.3),sin(p.y*2.4-p.x*1.1+1.));vec3 n=normalize(vec3(-g,1.));float nl=dot(n,sun);
  vec3 o=skinAlb(skc,t,vec3(p,-.6),0.)*(vec3(.36,.35,.36)+vec3(1.18,1.10,1.02)*max(0.,nl));vec3 H=normalize(sun+vec3(0.,0.,1.));o+=.10*pow(max(0.,dot(n,H)),26.);o=tone(o);
  float un=beard;if(sv.x<-.5){float d=texture2D(wd,p/vec2(asp*10.,10.)+.5).r;un=beard*smoothstep(.06,-.10,d);}if(sv.x>.5){vec2 u=p/vec2(asp*10.,10.)+.5;float d=texture2D(wd,u).r,s=smoothstep(.04,-.04,d)*step(p.x,sv.y);float d2=texture2D(wd,u+vec2(-.20,.27)/vec2(asp*10.,10.)).r;float sh=smoothstep(-.02,.14,d2)*.55+.25*smoothstep(-.35,.0,d);o*=1.-sh*s;un*=1.-s;}
  return mix(o,vec3(.008,.005,.004),un);}
 void main(){vec2 p=vec2(q.x*asp,q.y)*5.;float m=0.;
  if(mode==1)m=step(k,p.y);
  if(mode==2)m=step(length(p-c),k);
  if(mode==3)m=step(p.x+p.y*lean,k);
  if(mode==5){vec2 d=abs(p)-vec2(asp*5.,5.)*k+vn(p*1.3)*.8;m=step(0.,length(max(d,0.))+min(max(d.x,d.y),0.));}
  vec3 A=a;if(mode==6){m=step(p.x,k);int i=int(clamp(floor((5.-p.y)*.7),0.,6.));for(int j=0;j<7;j++)if(j==i)A=L[j];}
  vec3 o=m>.5?b:A;if(m>.5?sk.y>.5:sk.x>.5)o=skin(p);
  if(mode==4)o=water(p-c,a,b);
  if(hole.z>0.)o=mix(o,vec3(.006,.004,.003),step(length(p-hole.xy),hole.z));
  gl_FragColor=linearToOutputTexel(vec4(o,1.));gl_FragColor.rgb+=(h2(gl_FragCoord.xy)-.5)/120.;}`}))
 m.frustumCulled=false;m.renderOrder=-20;return m}

/* final copy; tw>0 twists the page and drags it into c, showing the water that was underneath */
export function pager(tex){const U={t:{value:tex},asp:BG.asp,c:{value:new T.Vector2()},tw:{value:0},now:BG.now,wa:{value:new T.Color('#3fb5c4')},wb:{value:new T.Color('#3fb5c4')},sun:ROOM.sun,imp:BG.imp}
  const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`uniform sampler2D t;uniform float asp,tw,now;uniform vec2 c,imp;uniform vec3 wa,wb,sun;varying vec2 q;${N}${WT}
   void main(){if(tw<=0.){gl_FragColor=vec4(texture2D(t,q*.5+.5).rgb,1.);return;}
    vec2 p=vec2(q.x*asp,q.y)*5.,d=p-c;float r=length(d);float an=tw*tw*(26./(r*.6+1.)+7.);float cs=cos(an),sn=sin(an);vec2 e=mat2(cs,-sn,sn,cs)*d;float R=r+tw*tw*(2.+r*1.7)/(1.02-tw);e*=R/max(r,1e-3);vec2 w=c+e;vec2 u=vec2(w.x/asp,w.y)/10.+.5;vec2 g=abs(u-.5);
    float ed=max(g.x,g.y)-.5;vec3 o=ed>0.?linearToOutputTexel(vec4(water(d,wa,wb),1.)).rgb*(1.-.5*exp(-ed*16.)):texture2D(t,u).rgb*(1.-.35*tw*exp(-r*.25));
    float hr=2.3*smoothstep(.1,.55,tw);o=mix(o,vec3(.03,.02,.02),smoothstep(hr,hr-.12,r));
    gl_FragColor=vec4(o,1.);}`}));m.frustumCulled=false;const s=new T.Scene();s.add(m);return{s,U}}

/* ---------- the chin ---------- */
export const CH={W:17.8,k:.045,H:13,D:7.5,T:2.4,cl:1.25,top(x){return this.T-this.k*x*x-1.05*Math.exp(-((x/this.cl)**2))},
  at(x,w,o){return o.set(x,this.top(x)-this.H*w*w,this.D*w)},
  nor(x,w,o){const e=.02,a=this.top(x+e)-this.top(x-e);/* dx=(2e,a,0) dw=(0,-2Hw,D) */const nx=a*this.D*-1,ny=2*e*this.D,nz=2*e*2*this.H*w;return o.set(nx,ny,nz).normalize()},
  fit(tall,W){this.W=W;this.k=tall?.24:.045*(17.8/W)**2;this.cl=tall?.5:1.2*W/17.8;this.T=tall?1.5:1.35}}
export function chin(lump){const skin=skinMat('#a8745a',.36,{shade:{value:.35}})
  const nx=300,ny=200,P=[],I=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){P.push(i/nx*2-1,j/ny,0);if(i<nx&&j<ny){const a=j*(nx+1)+i,b=a+nx+1;I.push(a,b,a+1,a+1,b,b+1)}}
  const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute(P,3));fg.setIndex(I)
  const sg=fg.clone(),sk=new T.Mesh(sg,skin);sk.receiveShadow=sk.castShadow=true;sk.frustumCulled=false
  const U={lp:{value:lump},hw:{value:9},k:{value:.045},cl:{value:1.2},T_:{value:2.1},half_:{value:3},go:{value:-1},amt:{value:1},bounce:{value:new T.Color('#1746d1')},bub:BUB,smap:HU.smap,smat:HU.smat,sun:ROOM.sun}
  const fm=new T.Mesh(fg,new T.ShaderMaterial({uniforms:U,vertexShader:`uniform sampler2D lp;uniform float hw,k,cl,T_,half_,go,amt;varying vec3 vn_,vw;varying float vh;varying vec2 uv_;
   float top(float x){return T_-k*x*x-1.05*exp(-(x/cl)*(x/cl));}
   vec3 B(vec2 a){return vec3(a.x,top(a.x)-13.*a.y*a.y,7.5*a.y);}
   vec3 Nn(vec2 a){float e=.02;float d=(top(a.x+e)-top(a.x-e))/(2.*e);return normalize(vec3(-d*7.5,7.5,26.*a.y));}
   float h(vec2 a){vec2 t=vec2(a.x,a.y*11.)*.085;float l=textureLod(lp,t,1.5).r*.7+textureLod(lp,t*2.6+.3,1.).r*.3;float ax=abs(a.x),y=a.y*10.;
    float tr=smoothstep(half_+.12,half_-.05,ax)*smoothstep(.05,-.25,y-go);float m=1.-tr;float ed=.55*exp(-pow((ax-half_-.42)*1.9,2.))*smoothstep(.6,-.4,y-go)+.75*exp(-pow((y-go-.75)*1.2,2.))*smoothstep(half_+.5,half_-.3,ax);
    float sn=smoothstep(4.9,4.0,y+(l-.5)*3.+sin(a.x*2.3)*.35);return max(sn,ed*.9*step(-2.,go))*(m*(.1+1.0*l)+ed*(.3+.7*l))-.06*tr-.3*(1.-max(sn,step(.12,ed)));}
   vec3 S(vec2 a){return B(a)+Nn(a)*h(a);}
   void main(){vec2 a=vec2(position.x*hw,position.y);vec3 p=S(a);vec3 px=S(a+vec2(.05,0.)),py=S(a+vec2(0.,.005));vn_=normalize(cross(p-px,py-p))*1.;vh=h(a);uv_=vec2(a.x,a.y*11.)*.085;vec4 w=modelMatrix*vec4(p,1.);vw=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`precision highp sampler2DShadow;uniform sampler2D lp,bub;uniform vec3 bounce;varying vec3 vn_,vw;varying float vh;varying vec2 uv_;${SHADE}
   void main(){vec3 n=normalize(vn_);if(n.z<0.&&n.y<0.)n=-n;vec4 b=texture2D(bub,uv_*3.3),b2=texture2D(bub,uv_*1.5+.4);vec2 g=texture2D(lp,uv_*2.6+.3).gb*.028;n=normalize(n-vec3(g+b.gb*.30+b2.gb*.20,0.));float ao=smoothstep(-.05,.75,vh)*(.94+.06*smoothstep(-1.2,.1,b.r));if(vh<-.03)discard;gl_FragColor=linearToOutputTexel(vec4(foamCol(n,vh,bounce,sunAt(vw+n*.12),ao),1.));}`,side:T.DoubleSide}))
  fm.frustumCulled=false;const g=new T.Group();g.add(sk,fm);g.U=U
  g.fit=hw=>{U.hw.value=hw;U.k.value=CH.k;U.cl.value=CH.cl;U.T_.value=CH.T;const p=sg.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){CH.at(P[i*3]*hw,P[i*3+1],v);p.setXYZ(i,v.x,v.y,v.z)}p.needsUpdate=true;sg.computeVertexNormals()}
  return g}
