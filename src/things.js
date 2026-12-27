/* everything solid: a razor, a can, what was lost in the beard, a man, a drain, a cow. All drawn here, none of it is a copy of a real product */
import * as T from 'three'
export const C=c=>new T.Color(c),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const PI=Math.PI,sg=Math.sign,ab=Math.abs
export const plastic=(c,r=.38,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:r,metalness:0,clearcoat:.5,clearcoatRoughness:.25,envMapIntensity:.75,...o})
export const steel=(c='#dfe6f5',r=.2)=>new T.MeshStandardMaterial({color:c,metalness:1,roughness:r,envMapIntensity:1.7})
export const flat=c=>new T.MeshBasicMaterial({color:c})
/* honed: bright edge, dark hollow, a couple of glints */
let HT;const honed=()=>{if(HT)return HT;const c=document.createElement('canvas');c.width=512;c.height=64;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,64);[[0,'#ffffff'],[.14,'#f4f7ff'],[.3,'#a9b6da'],[.62,'#d3dcf3'],[.86,'#eef2ff'],[1,'#7f8bb5']].forEach(a=>g.addColorStop(...a));x.fillStyle=g;x.fillRect(0,0,512,64);x.fillStyle='rgba(255,255,255,.75)';for(const[a,b]of[[60,46],[122,12],[330,70],[416,16]]){x.beginPath();x.moveTo(a,0);x.lineTo(a+b,0);x.lineTo(a+b-40,64);x.lineTo(a-40,64);x.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return HT=new T.MeshBasicMaterial({map:t})}
const M=(g,m,p)=>{const o=new T.Mesh(g,m);if(p)o.position.set(...p);o.castShadow=o.receiveShadow=true;return o}
export const rr=(w,h,r)=>{const s=new T.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,PI/2,PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,PI,PI*1.5);return s}
export const ext=(s,d,b=.05,seg=3)=>{const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:seg,curveSegments:10});g.translate(0,0,-d/2);return g}
/* a skin pulled over a spine: pts [x,y,z,halfwidth,halfdepth] */
export function loft(pts,pow=2.6,n=26,sub=6){const cv=new T.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],p[2]))),m=(pts.length-1)*sub,P=[],I=[];const w=new T.CatmullRomCurve3(pts.map(p=>V(p[3],p[4],0)));const X=V(1,0,0),t=V(),a=V(),b=V(),c=V(),d=V()
  for(let i=0;i<=m;i++){const u=i/m;cv.getPoint(u,c);cv.getTangent(u,t);w.getPoint(u,d);a.copy(X).addScaledVector(t,-X.dot(t)).normalize();b.crossVectors(t,a).normalize();for(let j=0;j<n;j++){const q=j/n*2*PI,x=Math.cos(q),y=Math.sin(q),X_=sg(x)*Math.pow(ab(x),2/pow)*d.x,Y_=sg(y)*Math.pow(ab(y),2/pow)*d.y;P.push(c.x+a.x*X_+b.x*Y_,c.y+a.y*X_+b.y*Y_,c.z+a.z*X_+b.z*Y_)}}
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){const k=(j+1)%n,A=i*n+j,B=i*n+k,D=A+n,E=B+n;I.push(A,B,E,A,E,D)}
  for(const e of[0,m]){const o=P.length/3;cv.getPoint(e/m,c);P.push(c.x,c.y,c.z);for(let j=0;j<n;j++){const k=(j+1)%n;e?I.push(o,e*n+j,e*n+k):I.push(o,k,j)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}

/* the razor: 4.2 wide, ploughs towards +y, handle runs off down and out of the screen */
export function razor(o={}){const g=new T.Group(),sh=o.short,body=plastic(o.body||'#1f35ff',.3),grip=plastic(o.grip||'#c9ff1c',.5),st=steel(),dk=plastic('#120a26',.6)
  g.add(M(ext(rr(4.2,1.62,.3),.42,.09),body),M(ext(rr(3.8,1.02,.1),.1,.02),dk,[0,-.02,.29]))
  for(let i=0;i<5;i++){const b=M(new T.BoxGeometry(3.72,.14,.05),honed(),[0,.32-i*.17,.37]);b.rotation.x=-.55;g.add(b)}
  g.add(M(ext(rr(3.8,.2,.08),.12,.04),grip,[0,.64,.3]));for(let i=0;i<3;i++)g.add(M(ext(rr(3.7,.06,.03),.12,.02),grip,[0,-.58-i*.1,.3]))
  for(const x of[-1.98,1.98])g.add(M(ext(rr(.2,1.5,.1),.5,.06),st,[x,0,.05]))
  g.add(M(loft([[0,-.2,-.25,1.25,.18],[0,-1.0,-.1,.75,.24],[0,-1.7,.2,.42,.32],[0,-2.5,.5,.5,.42]]),st))
  g.add(sh?M(loft([[0,-2.2,.42,.46,.4],[0,-3.0,.62,.7,.5],[0,-4.4,.8,.86,.6],[0,-6.0,.9,.7,.5],[0,-6.7,.9,.45,.3]]),body):M(loft([[0,-2.2,.42,.46,.4],[0,-3.0,.72,.62,.5],[0,-4.6,1.2,.74,.58],[0,-6.6,1.6,.66,.56],[0,-9,1.9,.78,.6],[0,-13,2.2,.9,.66],[0,-22,2.4,.95,.7]]),body))
  for(let i=0;i<9;i++){const y=-3.3-i*.36,z=sh?.66+i*.03:.72+(i*.36+.3)*.29;g.add(M(new T.CapsuleGeometry(.085,.74,5,10).rotateZ(PI/2),grip,[0,y,z+.5+Math.sin(i/8*PI)*.05]))}
  g.traverse(m=>{if(m.isMesh){m.material.transparent=true;m.renderOrder=20}});return g}

/* foam can, stripes like the pole outside a barber's. the tip of the spout is at 0,0,0 */
export function can(){const g=new T.Group(),c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d'),K=['#ff2238','#fff','#1f35ff','#fff'];for(let i=-8;i<16;i++){x.fillStyle=K[((i%4)+4)%4];x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64+64,0);x.lineTo(i*64+64+256,512);x.lineTo(i*64+256,512);x.fill()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,1.4);t.anisotropy=4
  const L=(p,m)=>M(new T.LatheGeometry(p.map(a=>new T.Vector2(a[0],a[1])),56),m)
  g.add(L([[0,0],[.2,0],[.3,.05],[.34,.5],[.5,1.1],[.55,1.2]],plastic('#ffd400',.35)),L([[.5,1.0],[1.0,1.15],[1.35,1.5],[1.42,1.9],[1.42,2.3],[1.3,2.4]],plastic('#ffd400',.35)),L([[1.3,2.3],[1.75,2.55],[1.85,2.62],[1.85,2.8],[1.7,2.9]],steel()),L([[1.6,2.8],[2.0,3.15],[2.1,3.5],[2.1,16]],plastic('#fff',.25,{map:t})))
  g.traverse(m=>{if(m.isMesh){m.material.transparent=true;m.renderOrder=20;m.material.side=T.DoubleSide}});g.tex=t;return g}

export function comb(c='#ff2a7a'){const s=new T.Shape();s.moveTo(-2.4,.1);s.lineTo(-2.4,.55);s.quadraticCurveTo(-2.4,.8,-2.1,.8);s.lineTo(2.1,.8);s.quadraticCurveTo(2.4,.8,2.4,.55);s.lineTo(2.4,.1);const n=17,w=4.8/n,gone=[4,5,11];for(let i=n-1;i>=0;i--){const x=-2.4+i*w,l=gone.includes(i)?-.02:-1.3;s.lineTo(x+w*.82,.06);s.lineTo(x+w*.68,l);s.lineTo(x+w*.3,l);s.lineTo(x+w*.16,.06)}return M(ext(s,.16,.035,2),plastic(c,.25))}

const E=(r,s,m,p)=>{const o=M(new T.SphereGeometry(r,36,26),m,p);o.scale.set(...s);return o}
export function eye(r=.5,iris='#1f35ff'){const g=new T.Group(),w=E(r,[1,1,.8],plastic('#fff',.12)),p=new T.Group();const i=M(new T.CircleGeometry(r*.56,36),flat(iris),[0,0,r*.82]),k=M(new T.CircleGeometry(r*.36,32),flat('#120a26'),[0,0,r*.835]),h=M(new T.CircleGeometry(r*.12,20),flat('#fff'),[-r*.14,r*.16,r*.85]);for(const q of[i,k,h])q.castShadow=q.receiveShadow=false;p.add(i,k,h);g.add(w,p);g.look=(x,y)=>{const l=Math.hypot(x,y),m=l>1?1/l:1;x*=m;y*=m;p.position.set(x*r*.3,y*r*.3,-(x*x+y*y)*r*.03);p.rotation.set(-y*.42,x*.42,0)};g.r=r;return g}

/* it lives there now */
export function pigeon(){const g=new T.Group(),gy=plastic('#8fa0c9',.6),dk=plastic('#5a6896',.6),gn=plastic('#00b38a',.3),vi=plastic('#a03bff',.3),be=plastic('#ffb000',.4)
  g.add(E(1.15,[1.35,.95,.9],gy,[0,-.35,0]));const w=E(.9,[1.25,.62,.5],dk,[.55,-.3,.72]);w.rotation.z=.25;g.add(w);const tl=E(.7,[1.5,.32,.6],dk,[1.9,.0,0]);tl.rotation.z=.35;g.add(tl)
  const h=g.head=new T.Group();h.position.set(-1.05,.55,.15);h.add(E(.62,[.95,1.15,.95],gn,[.12,-.25,0]),E(.5,[1.05,.5,1.05],vi,[.18,-.62,0]),E(.56,[1.05,1,1],gy,[0,.42,0]));const b=M(new T.ConeGeometry(.17,.6,20).rotateZ(PI/2),be,[-.78,.36,.1]);h.add(b,E(.16,[1,.8,1],plastic('#fff',.4),[-.55,.5,.1]));const e=eye(.24,'#ff5a00');e.position.set(-.14,.52,.46);h.add(e);g.add(h);return g}

/* ---------- the man. he does not exist ---------- */
export function face(){const g=new T.Group(),A=3.35,B=4.15,D=2.5,p=2.5,skin=plastic('#ffab1f',.55,{clearcoat:.15}),pink=plastic('#ff4f6d',.45,{clearcoat:.2})
  const f=(x,y,z,o=V())=>{const l=Math.pow(Math.pow(ab(x/A),p)+Math.pow(ab(y/B),p)+Math.pow(ab(z/D),p),-1/p);x*=l;y*=l;z*=l;const j=T.MathUtils.smoothstep(-y,.6,4);return o.set(x*(1-.3*j),y,z)}
  const s=new T.SphereGeometry(1,96,72),P=s.attributes.position,v=V();for(let i=0;i<P.count;i++){f(P.getX(i),P.getY(i)*1.2,P.getZ(i),v);P.setXYZ(i,v.x,v.y,v.z)}s.computeVertexNormals();g.add(M(s,skin));g.f=f
  for(const q of[-1,1]){const e=E(.8,[.62,1,.5],skin,[q*3.35,.35,-.2]);e.rotation.z=-q*.15;const i=E(.45,[.55,1,.5],pink,[q*3.42,.35,.13]);g.add(e,i)}
  g.nose=E(.95,[.92,1.12,1.05],pink,[0,-.05,3.0]);g.add(g.nose,E(.42,[1,.85,.9],pink,[-.68,-.52,2.85]),E(.42,[1,.85,.9],pink,[.68,-.52,2.85]))
  g.eyes=[-1,1].map(q=>{const e=eye(.82,'#00a35c');e.position.set(q*1.22,1.05,2.05);e.lid=E(.88,[1,1,.84],skin);e.lid.geometry=new T.SphereGeometry(.88,36,18,0,PI*2,0,PI/2);e.lid.scale.set(1,1,.85);e.lid.rotation.x=-.25;e.low=e.lid.clone();e.low.rotation.x=PI+.1;e.add(e.lid,e.low);g.add(e);return e})
  g.mouth=new T.Group();g.mouth.position.set(0,-1.72,2.36);g.lip=M(new T.TubeGeometry(new T.LineCurve3(V(-1,0,0),V(1,0,0)),4,.1,8),plastic('#c4123f',.3));g.mouth.add(g.lip);g.add(g.mouth)
  g.sad=9;g.setSad=k=>{if(ab(k-g.sad)<.02)return;g.sad=k;const pt=[];for(let i=0;i<=12;i++){const x=i/6-1;pt.push(V(x*(1.02-.25*ab(k)),(x*x-.5)*(.62-1.15*k)*.75+Math.sin(x*9)*.05*Math.max(0,k),-.24*x*x))}g.lip.geometry.dispose();g.lip.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(pt),40,.13,10)}
  g.setSad(0)
  /* under the beard */
  const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');g.draw=()=>{x.clearRect(0,0,512,256);x.fillStyle='#1f35ff';x.font='150px Slab';x.textAlign='center';x.fillText('MUM',256,180);t.needsUpdate=true};const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
  const dg=new T.PlaneGeometry(1.9,.95,14,8),dp=dg.attributes.position;for(let i=0;i<dp.count;i++){const X=dp.getX(i),Y=dp.getY(i)-2.95;let z=2.4;for(let k=0;k<24;k++){f(X*1.12,Y,z,v);z+=(Math.max(.1,z)*0+v.z-z)*.5}dp.setXYZ(i,X,Y,z+.05)}g.add(new T.Mesh(dg,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6})))
  return g}

export function flag(txt='#fff',col='#ff2238'){const g=new T.Group();g.add(M(new T.CylinderGeometry(.035,.035,1.5,8),steel(),[0,.75,0]));const s=new T.Shape();s.moveTo(0,1.5);s.lineTo(.95,1.2);s.lineTo(0,.9);g.cloth=M(ext(s,.03,.01,1),plastic(col));g.add(g.cloth);return g}

/* the chrome mouth of the sink: a plate with holes in it, like every sink you have ever cleaned */
export function drain(){const g=new T.Group(),st=steel('#eef3ff',.16),dk=flat('#0a0518');g.add(M(new T.TorusGeometry(2.4,.4,28,90),st));const h=M(new T.CircleGeometry(2.35,64),dk,[0,0,.02]);h.castShadow=false;g.add(h);g.bars=new T.Group();
  const s=new T.Shape();s.absarc(0,0,2.1,0,PI*2);for(const[n,r,q]of[[6,.78,.27],[11,1.5,.27]])for(let i=0;i<n;i++){const a=i/n*PI*2+(n>6?.2:0),p=new T.Path();p.absarc(Math.cos(a)*r,Math.sin(a)*r,q,0,PI*2,true);s.holes.push(p)}
  g.bars.add(M(ext(s,.12,.05,3),st,[0,0,.2]));const w=M(new T.SphereGeometry(.27,24,16),st,[0,0,.26]);w.scale.z=.5;g.bars.add(w,M(new T.BoxGeometry(.4,.07,.06),dk,[0,0,.39]));g.add(g.bars);return g}
/* and the tap that keeps running */
export function tap(){const g=new T.Group(),st=steel('#f2f5ff',.14);g.add(M(new T.TubeGeometry(new T.CatmullRomCurve3([V(-9,3.4,.4),V(-5,3.4,.4),V(-2.4,3.4,.4),V(-.75,2.95,.4),V(-.06,1.7,.4),V(0,.7,.4)]),60,.95,32),st),M(new T.TorusGeometry(1.02,.16,14,40).rotateX(PI/2),st,[0,.72,.4]))
  const k=new T.Group();k.position.set(-3.4,4.7,.4);k.add(M(new T.CylinderGeometry(.42,.5,1.1,24),st));for(let i=0;i<2;i++){const b=M(new T.CapsuleGeometry(.24,2.3,6,16).rotateZ(PI/2),plastic('#ff2238',.25),[0,.65,0]);b.rotation.y=i*PI/2+.4;k.add(b)}g.add(k);g.knob=k
  const w=new T.ShaderMaterial({uniforms:{now:{value:0}},vertexShader:'varying vec2 q;varying vec3 n;void main(){q=uv;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float now;varying vec2 q;varying vec3 n;void main(){float x=n.x;vec3 c=mix(vec3(.02,.55,1.),vec3(.35,.9,1.),smoothstep(-.6,.5,-x));float s=sin(q.y*9.+now*26.+sin(q.x*25.)*2.);c=mix(c,vec3(1.),smoothstep(.75,.8,s*.5+.5-abs(x)*.25));c=mix(c,vec3(1.),smoothstep(.1,.0,abs(x+.55)));gl_FragColor=linearToOutputTexel(vec4(c,1.));}'})
  g.w=M(new T.CylinderGeometry(.72,.62,1,28,1,true).translate(0,-.5,0),w,[0,.8,.4]);g.wu=w.uniforms;g.add(g.w);return g}

export function horns(){const g=new T.Group(),h=plastic('#ffe9b8',.35);for(const q of[-1,1]){const a=loft([[0,0,0,.3,.3],[q*.45,.25,.1,.27,.27],[q*.75,.75,.2,.18,.18],[q*.7,1.25,.25,.03,.03]],2,18,5);const m=M(a,h,[q*.62,0,0]);g.add(m);const e=E(.42,[1.5,.62,.4],plastic('#120a26',.7),[q*1.5,-.35,.05]);e.rotation.z=-q*.35;const i=E(.3,[1.4,.55,.4],plastic('#ff7aa8',.5),[q*1.52,-.37,.17]);i.rotation.z=-q*.35;g.add(e,i)}return g}
export function bell(){const g=new T.Group(),m=plastic('#ffc400',.2,{metalness:.55});g.add(M(new T.LatheGeometry([[0,.1],[.28,.08],[.42,-.1],[.5,-.6],[.72,-1.0],[.74,-1.1],[.6,-1.1]].map(a=>new T.Vector2(...a)),40),Object.assign(m,{side:T.DoubleSide})),E(.2,[1,1,1],steel(),[0,-1.18,0]),M(new T.TorusGeometry(.2,.06,10,24),steel(),[0,.24,0]));return g}
