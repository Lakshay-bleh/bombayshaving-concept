/* Shaving foam. First pass: a height field over the whole screen, from a distance picture of some words (squirted), a wiping
   path, straight razor lanes, and whatever a hand has smeared about. Second pass: light on it, with real shadows and the dirt-dark
   of deep folds read back from the first. Small bubbles come from a tile baked at start-up. */
import * as T from 'three'
import {bake,quad,ROOM} from './mats.js'
import {HU} from './hair.js'
const FS='varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}'
const cam=new T.Camera()
/* whipped body: soft heaps with creases where they fold over each other. height r, slope gb */
export const lumps=gl=>bake(gl,512,`
  float puff(vec2 u,float n){vec2 p=u*n,i=floor(p),f=p-i;float s=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y);vec3 r=h3(mod(i+o,n)+n*7.);vec2 d=o+r.xy-f;float R=.75+.45*r.z;float k=max(0.,1.-dot(d,d)/(R*R));s+=exp(7.*k*sqrt(k));}return log(s)/7.;}
  float H(vec2 u){vec2 w=u+.05*(vec2(vn(u,5.),vn(u+.4,5.))-.5)+.018*(vec2(vn(u,13.),vn(u+.4,13.))-.5);return puff(w,4.)*.65+puff(w+.3,9.)*.29+puff(w+.7,21.)*.06;}
  void main(){float e=.003,h=H(q);gl_FragColor=vec4(h,(H(q+vec2(e,0.))-h)/e,(H(q+vec2(0.,e))-h)/e,1.);}`)
/* the skin of it: thousands of tiny bubbles, a few bigger ones that burst. r height, gb slope */
export const bubbles=gl=>bake(gl,1024,`
  float H(vec2 u){vec3 a=cells(u,120.,1.),b=cells(u+.3,64.,1.),c=cells(u+.6,24.,1.);float h=.10*vn(u,60.);h-=.40*smoothstep(.42,.05,a.x)*a.z;h-=.55*smoothstep(.26,.08,b.x)*step(.82,b.z);float r=.10+.14*fract(c.z*9.);r*=.7;h-=1.0*sqrt(max(0.,1.-c.x*c.x/(r*r)))*step(.95,c.z);return h;}
  void main(){float e=1./1024.,h=H(q);gl_FragColor=vec4(h,(H(q+vec2(e,0.))-h)/e/200.,(H(q+vec2(0.,e))-h)/e/200.,1.);}`)
export const BUB={value:null}
/* n: normal, h: height, lit: 0 in shadow, ao: 0 in a deep fold */
export const SHADE=`uniform sampler2DShadow smap;uniform mat4 smat;uniform vec3 sun;
 float sunAt(vec3 w){vec4 s=smat*vec4(w,1.);vec3 q=s.xyz/s.w;if(q.z>1.||q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 1.;float o=0.;for(int i=0;i<8;i++){float a=float(i)*2.4,r=.0032*sqrt((float(i)+.5)/8.);o+=texture(smap,vec3(q.xy+r*vec2(cos(a),sin(a)),q.z-.002));}return o/8.;}
 vec3 foamCol(vec3 n,float h,vec3 bounce,float lit,float ao){float nl=dot(n,sun);float k=smoothstep(-.75,1.,nl);
  /* light goes in and comes out again: shadows stay pale and a little blue, folds pick up the wall */
  vec3 sky=mix(mix(vec3(.70,.74,.82),bounce,.16),vec3(.86,.90,.97),n.y*.5+.5);
  vec3 c=sky*mix(vec3(.40,.43,.50),vec3(1.),ao)*.66+vec3(1.,.975,.94)*k*k*mix(.22,1.,lit)*.42;c+=vec3(.05,.035,.03)*(1.-abs(lit*2.-1.));
  vec3 H_=normalize(sun+vec3(0.,0.,1.));float nh=max(0.,dot(n,H_));c+=.035*pow(nh,24.)*lit;return c*vec3(.965,.965,.965);}`

export class Foam{
  constructor(gl,scene,lump){this.gl=gl;const N=[320,180];this.rt=[0,1].map(()=>new T.WebGLRenderTarget(...N,{type:T.HalfFloatType,depthBuffer:false}));this.i=0
    this.su={t:{value:null},a:{value:new T.Vector2()},b:{value:new T.Vector2()},r:{value:.8},on:{value:0},asp:{value:1},dt:{value:0},heal:{value:.05}}
    this.sim=quad(new T.ShaderMaterial({uniforms:this.su,depthTest:false,depthWrite:false,blending:T.NoBlending,vertexShader:FS,fragmentShader:`varying vec2 q;uniform sampler2D t;uniform vec2 a,b;uniform float r,on,asp,dt,heal;
     void main(){vec2 p=(q-.5)*vec2(asp*10.,10.);vec2 ab=b-a;float l=length(ab);float k=clamp(dot(p-a,ab)/max(l*l,1e-5),0.,1.);float d=length(p-a-ab*k)/r;float br=on*smoothstep(1.,.62,d);vec2 mv=ab*br*.75;vec4 v=texture2D(t,q-mv/vec2(asp*10.,10.));
      vec2 dir=l>1e-4?ab/l:vec2(0.);float side=on*exp(-pow((d-1.12)*3.6,2.))*(.35+.65*max(0.,dot(normalize(p-b+1e-4),dir)));
      v.x=max(v.x*(1.-dt*heal)-dt*heal*.1,br);v.y=clamp(v.y*(1.-dt*heal*1.5)+side*min(l*1.6,.5),0.,1.);v.y*=1.-br;v.zw=(v.zw+mv)*(1.-dt*heal);gl_FragColor=max(v,vec4(0.,0.,-9.,-9.));}`}))
    const blank=new T.DataTexture(new Uint8Array([255,255,0,255]),1,1);blank.needsUpdate=true
    this.ht=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,format:T.RGFormat,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter})
    this.u={sm:{value:null},lp:{value:lump},wd:{value:blank},wp:{value:blank},hasW:{value:0},hasP:{value:0},asp:{value:1},swell:{value:-1},nx:{value:99},base:{value:0},prog:{value:0},plen:{value:1},hw:{value:.8},yl:{value:-99},xl:{value:-99},lanes:{value:0},X:{value:new Array(7).fill(-99)},wall:{value:new T.Color('#fff')},shc:{value:new T.Color('#fff')},now:{value:0},off:{value:new T.Vector2()},shd:{value:.5},
      ht:{value:this.ht.texture},bub:BUB,px:{value:new T.Vector2(1,1)},smap:HU.smap,smat:HU.smat,sun:ROOM.sun}
    this.hp=quad(new T.ShaderMaterial({uniforms:this.u,depthTest:false,depthWrite:false,blending:T.NoBlending,vertexShader:FS,fragmentShader:`varying vec2 q;uniform sampler2D sm,lp,wd,wp;uniform float hasW,hasP,asp,swell,nx,base,prog,plen,hw,yl,lanes,X[7],xl;uniform vec2 off;
     void main(){vec2 p=(q-.5)*vec2(asp*10.,10.);vec4 s=texture2D(sm,q);vec2 l=(p+off-s.zw)*.062;float a=texture2D(lp,l).r,b=texture2D(lp,l*2.7+.4).r;float bump=a*.84+b*.16;
      float d=base;if(hasW>.5){float w=swell-texture2D(wd,q).r;w=min(w,(nx-p.x)*.9+.2);d=max(d,w);}
      float pile=s.y*.75;d=mix(d,-1.,smoothstep(.25,.95,s.x));
      if(hasP>.5){vec3 v=texture2D(wp,q).rgb;v.g+=(a-.5)*.34*hw+(b-.5)*.12*hw;float g=(prog-v.r)*plen;float r=smoothstep(-.35,.25,g)*smoothstep(1.02,.7,v.g/hw)*smoothstep(.02,.34,v.b+(b-.5)*.25);d=mix(d,-1.,r);pile+=smoothstep(.0,.4,v.b)*(.0+.55*exp(-pow((g+.45)*2.2,2.))*smoothstep(1.2,.6,v.g/hw));}
      if(yl>-50.){float g=p.y-yl;d=min(d,g);pile+=.8*exp(-pow((g-.6)*1.3,2.));}
      if(lanes>.5){float y=(5.-p.y)/10.*lanes;int i=int(clamp(floor(y),0.,6.));float x=0.;for(int j=0;j<7;j++)if(j==i)x=X[j];float g=p.x-x;d=min(d,g);pile+=.55*exp(-pow((g-.5)*1.6,2.));float e=(.5-abs(fract(y)-.5))*10./lanes;if(x>-50.)d=max(d,(.03+.13*(a-.5))-e);}
      if(xl>-50.){float g=p.x-xl;d=min(d,g*1.4);}d+=(bump-.62)*.62*step(-.6,d)+pile*.4;float k=clamp(d/1.05,0.,1.);
      float h=d<=0.?0.:sqrt(1.-(1.-k)*(1.-k))*.74+(bump-.5)*(2.1*k+.12)+pile*.75;gl_FragColor=vec4(h,d,0.,1.);}`}))
    this.m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:this.u,transparent:true,depthTest:false,depthWrite:false,vertexShader:FS,fragmentShader:`precision highp sampler2DShadow;varying vec2 q;uniform sampler2D ht,bub;uniform float asp,shd;uniform vec3 wall,shc;uniform vec2 px;
     ${SHADE}
     float shade(vec2 u,float h){vec2 dir=normalize(sun.xy);float sl=sun.z/length(sun.xy),o=0.;float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=0;i<11;i++){float s=(float(i)+.35+j)*(.03+.0085*float(i));float H=textureLod(ht,u+dir*s/vec2(asp*10.,10.),1.).r;o=max(o,smoothstep(0.,.10+s*.34,H-h-s*sl));}return 1.-o;}
     void main(){vec2 p=(q-.5)*vec2(asp*10.,10.);vec2 v=texture2D(ht,q).rg;float h=v.r,d=v.g,a=smoothstep(-.008,.02,d);
      if(a<.002){float s=1.-shade(q,0.);if(s<.02)discard;gl_FragColor=linearToOutputTexel(vec4(shc,1.));gl_FragColor.a=s*shd;return;}
      vec2 e=px*1.2;float hx=texture2D(ht,q+vec2(e.x,0.)).r-texture2D(ht,q-vec2(e.x,0.)).r,hy=texture2D(ht,q+vec2(0.,e.y)).r-texture2D(ht,q-vec2(0.,e.y)).r;vec2 g=vec2(hx/(e.x*asp*20.),hy/(e.y*20.));
      vec4 b=texture2D(bub,p*.30),b2=texture2D(bub,p*.13+.4);float thin=smoothstep(.02,.35,h);vec3 n=normalize(vec3(-g*1.05-(b.gb*.26+b2.gb*.15+texture2D(bub,p*.71+.2).gb*.16)*thin,1.));
      float ao=clamp(1.-(textureLod(ht,q,4.).r-h)*1.5,0.,1.)*clamp(1.-(textureLod(ht,q,6.).r-h)*.7,0.,1.);ao*=.93+.07*smoothstep(-1.4,.1,b.r+b2.r*.6);
      vec3 c=foamCol(n,h,wall,min(shade(q,h+.015),sunAt(vec3(p,h-.4))),ao);gl_FragColor=linearToOutputTexel(vec4(c,1.));gl_FragColor.a=a*(.86+.14*thin);}`}))
    this.m.frustumCulled=false;this.m.renderOrder=10;this.m.visible=false;scene.add(this.m);this.clear()}
  size(w,h){this.ht.setSize(w,h);this.u.px.value.set(1/w,1/h)}
  clear(){for(const r of this.rt){this.gl.setRenderTarget(r);this.gl.setClearColor(0,0);this.gl.clear()}this.gl.setRenderTarget(null);this.dirty=0}
  smear(a,b,r,dt,heal=.05,on=1){const u=this.su;u.t.value=this.rt[this.i].texture;u.a.value.copy(a);u.b.value.copy(b);u.r.value=r;u.on.value=on;u.dt.value=dt;u.heal.value=heal;u.asp.value=this.u.asp.value;this.i^=1;this.gl.setRenderTarget(this.rt[this.i]);this.gl.render(this.sim,cam);this.gl.setRenderTarget(null);this.dirty=1}
  use(){this.u.sm.value=this.rt[this.i].texture;if(this.m.visible){this.gl.setRenderTarget(this.ht);this.gl.render(this.hp,cam);this.gl.setRenderTarget(null)}}
}
/* where a big hand wipes: for each spot, how far along the wipe reaches it, and how far off centre it is */
export function wipeMap(pts,W,H,hw){const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const L=cum.at(-1),w=Math.ceil(W*9),h=Math.ceil(H*9),o=new Uint16Array(w*h*4),F=T.DataUtils.toHalfFloat
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=(x+.5)/w*W-W/2,Y=(y+.5)/h*H-H/2;let bd=9,bv=1,br=0;const ro=[9,9,9,9,9,9];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,k=Math.max(0,Math.min(1,((X-a[0])*dx+(Y-a[1])*dy)/l)),d=Math.hypot(X-a[0]-dx*k,Y-a[1]-dy*k);const rw=(i-1)/11|0;ro[rw]=Math.min(ro[rw],d);if(d<bd-.02){br=rw;bd=d;bv=(cum[i-1]+k*Math.sqrt(l))/L}}const j=(y*w+x)*4;o[j]=F(bv);o[j+1]=F(bd);o[j+2]=F(Math.min(8,...ro.filter((v,i)=>i!=br))-bd);o[j+3]=F(1)}
  const t=new T.DataTexture(o,w,h,T.RGBAFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return{t,L}}
