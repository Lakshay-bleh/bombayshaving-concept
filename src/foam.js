/* Shaving foam: a height field over the whole screen. Thickness comes from a distance picture of some words (squirted),
   a wiping path, straight razor lanes, and whatever a hand has smeared about; the light does the rest. */
import * as T from 'three'
const FS='varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}'
const quad=m=>{const s=new T.Scene(),o=new T.Mesh(new T.PlaneGeometry(2,2),m);o.frustumCulled=false;s.add(o);return s}
const cam=new T.Camera()

/* a tile of whipped bumps: height in r, slope in gb */
export function lumps(gl,N=512){const rt=new T.WebGLRenderTarget(N,N,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:4})
  const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:FS,fragmentShader:`varying vec2 q;
  vec3 h3(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yxz+33.33);return fract((a.xxy+a.yzz)*a.zyx);}
  float puff(vec2 u,float n){vec2 p=u*n,i=floor(p),f=p-i;float s=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y);vec3 r=h3(mod(i+o,n)+n*7.);vec2 d=o+r.xy*.9+.05-f;float R=.52+.46*r.z;float k=max(0.,1.-dot(d,d)/(R*R));s+=exp(9.*sqrt(k));}return log(s)/9.;}
  float H(vec2 u){return puff(u,4.)*.62+puff(u+.3,9.)*.28+puff(u+.7,21.)*.08+puff(u+.1,53.)*.018;}
  void main(){float e=.004,h=H(q);gl_FragColor=vec4(h,(H(q+vec2(e,0.))-h)/e,(H(q+vec2(0.,e))-h)/e,1.);}`})
  const s=quad(m);gl.setRenderTarget(rt);gl.render(s,cam);gl.setRenderTarget(null);return rt.texture}

export const SHADE=`vec3 foamCol(vec3 n,float h,vec3 bounce,vec2 uv){float key=dot(n,normalize(vec3(-.52,.62,.55)));float up=n.y*.5+.5;
 vec3 sh=mix(vec3(.42,.47,.9),bounce,.25);vec3 c=mix(sh,vec3(1.),smoothstep(-.55,.86,key));c=mix(c,vec3(1.,.97,.93),smoothstep(.55,1.,key)*.6);c*=mix(.74,1.,smoothstep(.0,.55,h));return c;}`

export class Foam{
  constructor(gl,scene,lump){this.gl=gl;const N=[320,180];this.rt=[0,1].map(()=>new T.WebGLRenderTarget(...N,{type:T.HalfFloatType,depthBuffer:false}));this.i=0
    this.su={t:{value:null},a:{value:new T.Vector2()},b:{value:new T.Vector2()},r:{value:.8},on:{value:0},asp:{value:1},dt:{value:0},heal:{value:.05}}
    this.sim=quad(new T.ShaderMaterial({uniforms:this.su,depthTest:false,depthWrite:false,blending:T.NoBlending,vertexShader:FS,fragmentShader:`varying vec2 q;uniform sampler2D t;uniform vec2 a,b;uniform float r,on,asp,dt,heal;
     void main(){vec2 p=(q-.5)*vec2(asp*10.,10.);vec2 ab=b-a;float l=length(ab);float k=clamp(dot(p-a,ab)/max(l*l,1e-5),0.,1.);float d=length(p-a-ab*k)/r;float br=on*smoothstep(1.,.62,d);vec2 mv=ab*br*.75;vec4 v=texture2D(t,q-mv/vec2(asp*10.,10.));
      vec2 dir=l>1e-4?ab/l:vec2(0.);float side=on*exp(-pow((d-1.12)*3.6,2.))*(.35+.65*max(0.,dot(normalize(p-b+1e-4),dir)));
      v.x=max(v.x*(1.-dt*heal)-dt*heal*.1,br);v.y=clamp(v.y*(1.-dt*heal*1.5)+side*min(l*1.6,.5),0.,1.);v.y*=1.-br;v.zw=(v.zw+mv)*(1.-dt*heal);gl_FragColor=max(v,vec4(0.,0.,-9.,-9.));}`}))
    const blank=new T.DataTexture(new Uint8Array([255,255,0,255]),1,1);blank.needsUpdate=true
    this.u={sm:{value:null},lp:{value:lump},wd:{value:blank},wp:{value:blank},hasW:{value:0},hasP:{value:0},asp:{value:1},swell:{value:-1},nx:{value:99},base:{value:0},prog:{value:0},plen:{value:1},hw:{value:.8},yl:{value:-99},xl:{value:-99},lanes:{value:0},X:{value:new Array(7).fill(-99)},wall:{value:new T.Color('#fff')},shc:{value:new T.Color('#fff')},now:{value:0},off:{value:new T.Vector2()},shd:{value:.4}}
    this.m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:this.u,transparent:true,depthTest:false,depthWrite:false,vertexShader:FS,fragmentShader:`varying vec2 q;uniform sampler2D sm,lp,wd,wp;uniform float hasW,hasP,asp,swell,nx,base,prog,plen,hw,yl,lanes,X[7],now,shd;uniform vec3 wall,shc;uniform vec2 off;uniform float xl;
     ${SHADE}
     float in_;
     float H(vec2 p){vec2 u=p/vec2(asp*10.,10.)+.5;vec4 s=texture2D(sm,u);vec2 l=(p+off-s.zw)*.105;float a=texture2D(lp,l).r,b=texture2D(lp,l*2.7+.4).r;float bump=a*.72+b*.28;
      float d=base;if(hasW>.5){float w=swell-texture2D(wd,u).r;w=min(w,(nx-p.x)*.9+.2);d=max(d,w);}
      float pile=s.y*.75;d=mix(d,-1.,smoothstep(.25,.95,s.x));
      if(hasP>.5){vec2 v=texture2D(wp,u).rg;float g=(prog-v.r)*plen;float r=smoothstep(-.35,.25,g)*smoothstep(1.02,.7,v.g/hw);d=mix(d,-1.,r);pile+=.5*smoothstep(-.6,.2,g)*exp(-pow((v.g/hw-1.12)*4.,2.))+.55*exp(-pow((g+.45)*2.2,2.))*smoothstep(1.2,.6,v.g/hw);}
      if(yl>-50.){float g=p.y-yl;d=min(d,g);pile+=.8*exp(-pow((g-.6)*1.3,2.));}
      if(lanes>.5){float y=(5.-p.y)/10.*lanes;int i=int(clamp(floor(y),0.,6.));float x=0.;for(int j=0;j<7;j++)if(j==i)x=X[j];float g=p.x-x;d=min(d,g);pile+=.55*exp(-pow((g-.5)*1.6,2.));float e=(.5-abs(fract(y)-.5))*10./lanes;if(x>-50.)d=max(d,(.02+.12*(a-.5))-e+.0*g);}
      if(xl>-50.){float g=p.x-xl;d=min(d,g*1.4);}d+=(bump-.62)*.75*step(-.6,d)+pile*.4;in_=d;float k=clamp(d/.9,0.,1.);return d<=0.?0.:sqrt(1.-(1.-k)*(1.-k))*.62+(bump-.5)*(.95*k+.12)+pile*.8;}
     void main(){vec2 p=(q-.5)*vec2(asp*10.,10.);float h=H(p),d=in_;float a=smoothstep(-.012,.025,d);
      if(a<.002){H(p+vec2(-.2,.24));float s=smoothstep(-.02,.12,in_);if(s<.01)discard;gl_FragColor=linearToOutputTexel(vec4(shc,1.));gl_FragColor.a=s*shd*2.;return;}
      float e=.035;vec3 n=normalize(vec3(h-H(p+vec2(e,0.)),h-H(p+vec2(0.,e)),e*1.05));vec3 c=foamCol(n,h,wall,p);gl_FragColor=linearToOutputTexel(vec4(c,1.));gl_FragColor.a=a;}`}))
    this.m.frustumCulled=false;this.m.renderOrder=10;this.m.visible=false;scene.add(this.m);this.clear()}
  clear(){for(const r of this.rt){this.gl.setRenderTarget(r);this.gl.setClearColor(0,0);this.gl.clear()}this.gl.setRenderTarget(null);this.dirty=0}
  smear(a,b,r,dt,heal=.05,on=1){const u=this.su;u.t.value=this.rt[this.i].texture;u.a.value.copy(a);u.b.value.copy(b);u.r.value=r;u.on.value=on;u.dt.value=dt;u.heal.value=heal;u.asp.value=this.u.asp.value;this.i^=1;this.gl.setRenderTarget(this.rt[this.i]);this.gl.render(this.sim,cam);this.gl.setRenderTarget(null);this.dirty=1}
  use(){this.u.sm.value=this.rt[this.i].texture}
}

/* where a big hand wipes: for each spot, how far along the wipe reaches it, and how far off centre it is */
export function wipeMap(pts,W,H,hw){const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const L=cum.at(-1),w=Math.ceil(W*9),h=Math.ceil(H*9),o=new Uint16Array(w*h*4),F=T.DataUtils.toHalfFloat
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=(x+.5)/w*W-W/2,Y=(y+.5)/h*H-H/2;let bd=9,bv=1;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,k=Math.max(0,Math.min(1,((X-a[0])*dx+(Y-a[1])*dy)/l)),d=Math.hypot(X-a[0]-dx*k,Y-a[1]-dy*k);if(d<bd-.02){bd=d;bv=(cum[i-1]+k*Math.sqrt(l))/L}}const j=(y*w+x)*4;o[j]=F(bv);o[j+1]=F(bd);o[j+3]=F(1)}
  const t=new T.DataTexture(o,w,h,T.RGBAFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return{t,L}}
