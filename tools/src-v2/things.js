/* Everything solid. A razor, a brush, a can, a comb and shears, a sink, and what turned up in the beard. Drawn here part by part
   the way each is really put together; none of it is a copy of a product that is sold. One unit is a centimetre, roughly. */
import * as T from 'three'
import {toCreasedNormals,mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {C,V,dress,chrome,satin,brass,plastic,skinMat} from './mats.js'
import {R,COWFN} from './hair.js'
const PI=Math.PI,cos=Math.cos,sin=Math.sin,ab=Math.abs,sg=Math.sign,mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)}
const M=(g,m,p)=>{const o=new T.Mesh(g,m);if(p)o.position.set(...p);o.castShadow=o.receiveShadow=true;return o}

/* ---------- ways of making a shape ---------- */
/* a sheet of points f(u,v); wrap joins the v ends */
export function sheet(nu,nv,f,wrap=false,flip=false){const P=[],I=[],n=wrap?nv:nv+1;for(let i=0;i<=nu;i++)for(let j=0;j<n;j++)P.push(...f(i/nu,j/nv));
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n;flip?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
/* a turned profile: [r,y,fillet]. straight runs get holding points, so flats stay flat and edges stay small and crisp */
export function turn(pts,seg=72){const o=[],A=pts.map(p=>new T.Vector2(p[0],p[1]));A.forEach((p,i)=>{const r=pts[i][2]||0;if(!r||!i||i==A.length-1){o.push(p.clone());return}
   const a=A[i-1].clone().sub(p),b=A[i+1].clone().sub(p),la=a.length(),lb=b.length();a.divideScalar(la);b.divideScalar(lb);const k=Math.min(r,la*.49,lb*.49),p0=p.clone().addScaledVector(a,k),p1=p.clone().addScaledVector(b,k);o.push(p.clone().addScaledVector(a,Math.min(k*1.5,la*.5)));for(let j=0;j<=6;j++){const t=j/6,u=1-t;o.push(new T.Vector2(p0.x*u*u+2*p.x*u*t+p1.x*t*t,p0.y*u*u+2*p.y*u*t+p1.y*t*t))}o.push(p.clone().addScaledVector(b,Math.min(k*1.5,lb*.5)))})
  /* wind it so the outside is outside, whichever way it was written */let A2=0;o.forEach((p,i)=>{const q=o[(i+1)%o.length];A2+=p.x*q.y-q.x*p.y});if(A2<0)o.reverse();return new T.LatheGeometry(o,seg)}
export const rr=(w,h,r)=>{const s=new T.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,PI/2,PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,PI,PI*1.5);return s}
export const cut=(s,d,b=.03,seg=3,cs=14)=>{const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:seg,curveSegments:cs});g.translate(0,0,-d/2+b);const o=toCreasedNormals(g,.6),P=o.attributes.position,N=o.attributes.normal;/* the flat faces stay truly flat */for(let i=0;i<P.count;i+=3)for(const s of[1,-1])if([0,1,2].every(k=>ab(P.getZ(i+k)-s*d/2)<1e-4))for(let k=0;k<3;k++)N.setXYZ(i+k,0,0,s);return o}
/* a section pulled along a path. pts [x,y,z,half width,half depth], pow 2 is round, bigger is squarer */
export function loft(pts,pow=2,n=28,sub=8,up=V(1,0,0)){const cv=new T.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],p[2]))),w=new T.CatmullRomCurve3(pts.map(p=>V(p[3],p[4],0))),m=(pts.length-1)*sub,t=V(),a=V(),b=V(),c=V(),d=V()
  const g=sheet(m,n,(u,v)=>{cv.getPoint(u,c);cv.getTangent(u,t);w.getPoint(u,d);a.copy(up).addScaledVector(t,-up.dot(t)).normalize();b.crossVectors(t,a).normalize();const q=v*2*PI,x=cos(q),y=sin(q),X=sg(x)*Math.pow(ab(x),2/pow)*Math.max(d.x,0),Y=sg(y)*Math.pow(ab(y),2/pow)*Math.max(d.y,0);return[c.x+a.x*X+b.x*Y,c.y+a.y*X+b.y*Y,c.z+a.z*X+b.z*Y]},true);return g}
const canvas=(w,h,f,srgb=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;t.draw=()=>{f(c.getContext('2d',{willReadFrequently:true}),w,h);t.needsUpdate=true};t.draw();return t}

/* ---------- the razor ----------
   double edge, three pieces: a domed cap, the blade it bends, an open comb under it, then a knurled handle.
   The handle runs down -y, the cap faces +y, the blade edges are at z = +-1.17 */
const bend=z=>-.16*(z/1.1)**2
export function razor(o={}){const g=new T.Group(),lo=o.lo,uE={value:null},uK={value:0},ch=chrome(),st=satin({roughness:.2})
  const capM=dress(new T.MeshStandardMaterial({color:'#e9edf0',metalness:1,roughness:.05,envMapIntensity:1.15,side:T.DoubleSide}),{u:{uE,uK},vary:'uniform sampler2D uE;uniform float uK;float eng(vec3 q){return q.y>.0?texture2D(uE,vec2(q.x/4.2+.5,.5-q.z/2.1)).r*uK:0.;}',
    rough:'roughnessFactor+=.05*smoothstep(.45,.75,fb(q*1.7+3.));float k=eng(q);roughnessFactor=mix(roughnessFactor,.5,k);',metal:'metalnessFactor*=1.-eng(q);',col:'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012),eng(q));',h:'-eng(q)',amp:.03,e:.012})
  if(o.engrave){const t=uE.value=canvas(2048,1024,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='300px Slab,serif';x.textAlign='center';x.textBaseline='middle';x.letterSpacing='14px';x.fillText(o.engrave,w/2,h*.53)},0);g.draw=t.draw;uK.value=1}else uE.value=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1),uE.value.needsUpdate=true
  /* cap */
  const cr=.2,capX=2.1;g.add(M(sheet(lo?30:80,lo?28:56,(u,v)=>{const s=u*2-1,x=capX*sg(s)*(1-Math.pow(1-ab(s),1.8)),e=cl((ab(x)-capX+cr)/cr),k=Math.sqrt(Math.max(0,1-e*e)),hz=1.1-.16*(1-k),q=v*2;let z,y;if(q<1){z=mix(-hz,hz,q);y=bend(z)+(.055+.44*(1-(z/hz)**2)**.92)*Math.max(k,.0)}else{z=mix(hz,-hz,q-1);y=bend(z)+.004}return[x,y,z]},true),capM))
  /* blade: thin steel, ground bright along both edges, its two ends showing past the cap */
  const edge=dress(new T.MeshStandardMaterial({color:'#dfe5ea',metalness:1,roughness:.16,side:T.DoubleSide,envMapIntensity:1.3}),{col:'diffuseColor.rgb*=mix(.62,1.25,smoothstep(1.115,1.125,abs(q.z)));',rough:'roughnessFactor=mix(.34,.1,smoothstep(1.115,1.125,abs(q.z)))+.1*n3(q*vec3(160.,1.,4.));'})
  for(const s of[-1,1])g.add(M(sheet(2,8,(u,v)=>{const z=s*mix(.8,1.175,v);return[mix(-1.93,1.93,u),bend(z)-.004,z]}),edge),M(sheet(2,6,(u,v)=>{const z=mix(-.62,.62,v);return[s*mix(1.8,2.2,u),bend(z)-.004,z]}),edge))
  /* comb: every tooth is its own small rounded bar, rolled down at the tip */
  const N=lo?15:15,tooth=sheet(lo?8:16,lo?10:20,(u,v)=>{const z=u<.35?mix(.4,1.24,u/.35):1.24+.12*sin((u-.35)/.65*PI/2),k=Math.sqrt(Math.max(0,1-cl((z-1.24)/.12)**2)),a=v*2*PI,c=cos(a),s=sin(a),w=.088*k,h=.075*k;return[sg(c)*Math.pow(ab(c),.6)*w,-.17+bend(z)*1.15-.05*ss(.8,1.36,z)+sg(s)*Math.pow(ab(s),.6)*h,z]},true),T_=[];for(let i=0;i<N;i++)for(const s of[1,-1]){const q=tooth.clone();if(s<0)q.rotateY(PI);q.translate(-1.96+i*3.92/(N-1),0,0);T_.push(q)}g.add(M(mergeGeometries(T_),ch))
  g.add(M(cut(rr(4.12,1.16,.1),.2,.045).rotateX(PI/2),st,[0,-.21,0]))
  /* the boss under it, square turning into round */
  g.add(M(sheet(22,56,(u,v)=>{const a=v*2*PI,c=cos(a),s=sin(a),k=ss(0,1,u),p=mix(3.4,2,k),l=Math.pow(Math.pow(ab(c),p)+Math.pow(ab(s),p),-1/p);return[c*l*mix(1.25,.36,Math.pow(k,.55)),-.27-u*.5,s*l*mix(.62,.36,Math.pow(k,.55))]},true,true),ch))
  const knurl=dress(new T.MeshStandardMaterial({color:'#e4e8ec',metalness:1,roughness:.12,envMapIntensity:1.15}),{vary:'float kn(vec3 q){float a=atan(q.z,q.x)*34./6.2831853,y=q.y*7.;return min(abs(fract(a+y)-.5),abs(fract(a-y)-.5));}',h:'kn(q)*2.*smoothstep(.55,.2,fwidth(vQ.y)*14.)',amp:.034,e:.004,col:'float k=smoothstep(.0,.16,kn(q));k=mix(.72,k,smoothstep(.55,.2,fwidth(vQ.y)*14.));diffuseColor.rgb*=mix(.22,1.,k);',rough:'roughnessFactor+=.35*smoothstep(.15,.5,fwidth(vQ.y)*14.);'})
  const sgm=lo?40:96;g.add(M(turn([[.36,-.72],[.345,-.86,.05],[.4,-1.06,.08],[.56,-1.16,.05],[.60,-1.24,.03],[.60,-1.44,.03],[.5,-1.47,.015],[.5,-1.56,.015],[.585,-1.585,.02],[.585,-1.68]],sgm),ch),M(new T.CylinderGeometry(.585,.585,4.82,sgm,1,true).translate(0,-4.09,0),knurl),M(turn([[.585,-6.5],[.585,-6.6,.02],[.5,-6.625,.015],[.5,-6.72,.015],[.61,-6.75,.03],[.61,-6.93,.03],[.5,-6.96,.015],[.5,-7.04,.015],[.61,-7.07,.03],[.635,-7.7,.1],[.52,-8.0,.16],[0,-8.1]],sgm),ch))
  /* one thin brass ring, so you know whose it is */
  g.add(M(new T.TorusGeometry(.505,.045,10,sgm).rotateX(PI/2),brass({roughness:.1}),[0,-1.515,0]),M(new T.TorusGeometry(.505,.045,10,sgm).rotateX(PI/2),brass({roughness:.1}),[0,-6.672,0]))
  return g}

/* ---------- foam can. monobloc aluminium, crimped cup, white nozzle. the tip of the spout is at 0,0,0 and the can stands above it ---------- */
export function can(){const g=new T.Group()
  const lab=canvas(2048,2048,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.save();x.translate(0,h);x.scale(1,-1);x.fillStyle='#f00';x.fillRect(0,h*.14,w,h*.5);x.fillStyle='#000';for(let k=0;k<2;k++){x.save();x.translate(w*(.25+k*.5),h*.39);x.rotate(PI);x.font='330px Slab,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('FOAM',0,-150);x.fillRect(-440,52,880,12);x.font='800 74px Bric,sans-serif';x.fillText('FOR ONE VERY LARGE CHIN',0,130);x.font='800 50px Bric,sans-serif';x.fillText('SHAKE. HOLD UPSIDE DOWN. STAND BACK.',0,226);x.restore()}x.restore()},0);lab.wrapS=T.RepeatWrapping;g.tex=lab
  const al=dress(new T.MeshStandardMaterial({color:'#d3d6d8',metalness:1,roughness:.3,envMapIntensity:1.1}),{u:{lab:{value:lab}},vary:'uniform sampler2D lab;float pr(vec3 q){float y=(q.y-3.2)/12.;return y<0.||y>1.?0.:texture2D(lab,vec2(.5-atan(q.x,q.z)/6.2831853,y)).r;}',
    col:'float k=pr(q);diffuseColor.rgb=mix(diffuseColor.rgb*(.9+.2*n3(vec3(1.,q.y*60.,1.))),vec3(.62,.03,.02),k);',metal:'metalnessFactor=mix(1.,0.,pr(q));',rough:'roughnessFactor=mix(.24+.16*n3(vec3(q.x,q.y*150.,q.z)),.3,pr(q));',h:'n3(vec3(q.x*1.,q.y*130.,q.z*1.))*.6*(1.-pr(q))+pr(q)*2.',amp:.0011,e:.006})
  g.add(M(turn([[1.0,2.36],[1.12,2.36,.03],[1.12,2.5,.04],[1.24,2.62,.06],[1.62,2.78,.3],[2.04,3.25,.42],[2.1,3.75,.2],[2.1,15.6,.12],[1.95,15.8,.1],[0,15.75]],120),al))
  /* the valve cup, rolled over the neck */
  g.add(M(turn([[.6,2.2,.02],[.95,2.2,.04],[1.1,2.14,.05],[1.24,2.2,.07],[1.26,2.36,.06],[1.16,2.46,.04],[1.08,2.42]],96),chrome({side:T.DoubleSide})))
  /* the nozzle: one moulding, a skirt, a shoulder to press on, a flared spout with a real hole in it */
  const w=plastic('#efeee9',.42,{side:T.DoubleSide});g.add(M(turn([[.98,2.3],[1.0,2.26,.02],[1.02,1.72,.05],[.92,1.56,.06],[.56,1.46,.08],[.44,1.3,.1],[.36,.8,.2],[.37,.3,.1],[.44,.03,.03],[.42,0,.015],[.33,0,.015],[.27,.35,.05],[.25,1.1]],96),w))
  for(let i=0;i<28;i++){const a=i/28*2*PI,q=M(new T.BoxGeometry(.045,.42,.05),w,[sin(a)*1.02,1.98,cos(a)*1.02]);q.rotation.y=a;q.castShadow=false;g.add(q)}
  return g}

/* ---------- shaving brush. turned rosewood, brass collar; the hair is real hair, see brushHair ---------- */
export function brush(){const g=new T.Group()
  const wood=dress(new T.MeshPhysicalMaterial({color:'#5a2a16',roughness:.34,clearcoat:1,clearcoatRoughness:.07,envMapIntensity:.9}),{col:`vec3 p=q*vec3(1.,.55,1.);float w=n3(p*1.1)*1.3,rg=sin((length(p.xz+vec2(2.6,.8))+w*.5+q.y*.06)*17.)*.5+.5;float fi=n3(q*vec3(34.,1.6,34.)),po=smoothstep(.72,.86,n3(q*vec3(60.,3.,60.)));
    diffuseColor.rgb=mix(vec3(.055,.016,.008),vec3(.36,.125,.045),clamp(rg*.62+fi*.42-.05,0.,1.));diffuseColor.rgb*=1.-.55*po;`})
  g.add(M(turn([[0,-5.2],[1.32,-5.2,.14],[1.5,-4.95,.2],[1.46,-4.5,.3],[1.0,-3.95,.4],[.74,-3.3,.4],[.86,-2.55,.4],[1.24,-1.75,.4],[1.36,-1.0,.3],[1.3,-.5,.06],[1.2,-.42]],110),wood))
  g.add(M(turn([[1.24,-.52],[1.31,-.5,.03],[1.33,-.42,.03],[1.33,-.08,.03],[1.27,0,.03],[1.05,.02]],96),brass({roughness:.1})),M(new T.TorusGeometry(1.33,.03,10,90).rotateX(PI/2),brass({roughness:.1}),[0,-.25,0]));
  g.add(M(turn([[1.02,0],[1.26,1.2,.6],[1.62,3.0,.5],[1.72,3.75,.4],[1.42,4.2,.4],[.8,4.4,.3],[0,4.45]],64),dress(new T.MeshStandardMaterial({roughness:.8}),{col:'float a=n3(vec3(atan(q.x,q.z)*30.,q.y*.6,2.)),t=length(q)/5.+a*.03;vec3 c=mix(vec3(.45,.36,.24),vec3(.03,.018,.012),smoothstep(.42,.52,t)*smoothstep(.84,.76,t));c=mix(c,vec3(.6,.55,.45),smoothstep(.78,.86,t));diffuseColor.rgb=c*(.5+.6*a);'})));return g}
/* the knot: bristles packed in a disc, fanning out, cut to a dome */
export function brushHair(H){H.reset();for(let i=0;i<H.max;i++){const r=Math.sqrt((i+.5)/H.max),a=i*2.399963,x=cos(a)*r,z=sin(a)*r;const tx=x*1.95,tz=z*1.95,ty=3.5+1.15*Math.sqrt(Math.max(0,1-r*r*.86));const rx=x*1.08,rz=z*1.08,l=Math.hypot(tx-rx,ty,tz-rz);H.add(rx,.0,rz,(tx-rx)/l+R(.05,-.05),ty/l,(tz-rz)/l+R(.05,-.05));H.a.rn.array[i*4]=l/6*R(1.03,.95)}H.done();const u=H.u;u.lr.value.set(0,1);u.band.value=1;u.lie.value=0;u.curl.value=.012;u.freq.value=5;u.clump.value=0;u.sway.value=0;u.grow;H.grow([1])}

/* ---------- steel comb: half fine, half coarse ---------- */
export function comb(){const s=new T.Shape(),x0=-6,x1=6;s.moveTo(x0,.0);s.lineTo(x0,.62);s.quadraticCurveTo(x0,1.0,x0+.42,1.02);s.bezierCurveTo(-2,1.2,2,1.2,x1-.42,1.02);s.quadraticCurveTo(x1,1.0,x1,.62);s.lineTo(x1,-1.75);s.quadraticCurveTo(x1-.02,-1.98,x1-.15,-2);s.quadraticCurveTo(x1-.3,-1.98,x1-.34,-1.7);s.lineTo(x1-.38,0)
  const T_=[];let x=x1-.38;while(x>x0+.55){const p=x>0?.30:.165,l=-2.0;T_.push([x-p,p*.56]);x-=p}for(const[a,w]of T_){s.lineTo(a+w+.012,.04);s.lineTo(a+w*.74,-1.86);s.quadraticCurveTo(a+w*.5,-2.02,a+w*.26,-1.86);s.lineTo(a-.012,.04)}
  s.lineTo(x0+.38,0);s.lineTo(x0+.34,-1.7);s.quadraticCurveTo(x0+.3,-1.98,x0+.15,-2);s.quadraticCurveTo(x0+.02,-1.98,x0,-1.75);s.lineTo(x0,0)
  const h=new T.Path();h.absarc(x1-.62,.58,.17,0,PI*2,true);s.holes.push(h)
  const g=cut(s,.17,.035,2,10),P=g.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i);P.setZ(i,P.getZ(i)*(y<0?mix(1,.5,-y/2):1))}
  const m=dress(new T.MeshStandardMaterial({color:'#d9dde0',metalness:1,roughness:.18,envMapIntensity:1.15}),{rough:'roughnessFactor+=.16*(n3(q*vec3(2.5,130.,3.))-.35)+.1*smoothstep(.5,.75,fb(q*1.2));',h:'n3(q*vec3(1.5,110.,2.))+.8*smoothstep(.02,.0,abs(abs(q.y-.56)-.26)-.0)*step(abs(q.x),5.)',amp:.0012,e:.005})
  return M(g,m)}

/* ---------- barber's shears: two forged halves, screw, finger rest ---------- */
export function shears(){const g=new T.Group(),m=chrome({roughness:.09}),sat=satin({roughness:.24})
  const half=s=>{const h=new T.Group()
    /* blade: thick spine, hollow face, one straight cutting edge */
    h.add(M(sheet(40,24,(u,v)=>{const y=u*7.2,w=mix(.52,.045,Math.pow(u,1.25)),t=mix(.13,.03,u),a=v*4;let x,z;if(a<1){x=mix(-w,w,a);z=t*(1-.5*(a)**2)}else if(a<2){x=w;z=mix(t*.5,-.004,a-1)}else if(a<3){x=mix(w,-w,a-2);z=0}else{x=-w;z=mix(0,t,a-3)}return[x*s+s*.1*(1-u),y,z*1]},true,s<0),m))
    /* shank */
    h.add(M(loft([[s*.05,.9,.08,.5,.1],[s*.0,.2,.08,.52,.12],[-s*.25,-.8,.08,.34,.13],[-s*.52,-2.0,.06,.2,.14],[-s*.78,-3.4,.04,.17,.15],[-s*.98,-4.5,.02,.17,.15],[-s*1.0,-5.0,.02,.15,.14]],2.4,26,8),m))
    /* ring, flattened where the finger sits */
    const cx=-s*1.38,cy=-6.0,A=s>0?.92:.84,B=s>0?1.2:1.06;h.add(M(sheet(72,18,(u,v)=>{const a=u*2*PI,b=v*2*PI,k=.17+.03*sin(a),r=cos(b)*k*.82,z=sin(b)*k*1.15;return[cx+cos(a)*(A+r),cy+sin(a)*(B+r),.02+z]},true),m))
    if(s>0)h.add(M(loft([[cx-A*.5,cy-B*.9,.02,.16,.13],[cx-A*.62,cy-B*1.3,.03,.14,.11],[cx-A*.95,cy-B*1.72,.06,.12,.1],[cx-A*1.35,cy-B*1.95,.1,.1,.09],[cx-A*1.6,cy-B*2.0,.12,.02,.02]],2,18,8),m));return h}
  const a=half(1),b=half(-1);b.position.z=-.14;a.rotation.z=.17;b.rotation.z=-.17;g.add(a,b)
  g.add(M(turn([[0,.17],[.26,.17,.03],[.32,.12,.03],[.32,-.0]],48).rotateX(PI/2),brass({roughness:.12}),[0,0,.15]));const sl=M(new T.BoxGeometry(.5,.055,.03),new T.MeshStandardMaterial({color:'#120d08',roughness:.8}),[0,0,.322]);sl.rotation.z=.6;g.add(sl);g.a=a;g.b=b;return g}

/* ---------- a pencil somebody put down in there. hexagonal, sharpened by hand, bitten end ---------- */
export function pencil(){const g=new T.Group(),A=.36,hx=t=>{const m=PI/3,k=((t+m/2)%m+m)%m-m/2;return Math.min(A/cos(k),A*1.115)},cone=y=>.012+.23*y
  const wood='float rg=sin((length(q.xz+vec2(1.7,.6))+n3(vec3(q.x*2.,q.y*.4,q.z*2.))*.2)*40.)*.5+.5;float fi=n3(q*vec3(40.,1.6,40.));vec3 wd=mix(vec3(.62,.36,.18),vec3(.88,.62,.36),clamp(rg*.5+fi*.5,0.,1.));'
  const body=dress(new T.MeshPhysicalMaterial({color:'#e8a800',roughness:.36,clearcoat:.7,clearcoatRoughness:.2}),{vary:'float cr(vec3 q){float th=atan(q.z,q.x);return .012+.23*q.y+(n3(vec3(cos(th)*4.,q.y*3.,sin(th)*4.))-.5)*.035;}',
    col:`float th=atan(q.z,q.x),k=mod(th+.5235988,1.0471976)-.5235988,hr=min(${A}/cos(k),${(A*1.115).toFixed(4)});${wood}float cut=smoothstep(.004,-.004,cr(q)-hr);float lead=smoothstep(.115,.108,length(q.xz))*cut;
     vec3 pt=vec3(.80,.47,.015);pt=mix(pt,vec3(.02),step(8.0,q.y)*step(q.y,8.5));float bite=smoothstep(.52,.6,n3(q*vec3(5.,6.,5.)))*smoothstep(8.2,8.8,q.y);pt=mix(pt,wd*.8,bite);diffuseColor.rgb=mix(pt,wd,cut);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.03,.035),lead);`,
    rough:'float hr=.38;float cut=step(cr(q),length(q.xz)+.012)*step(q.y,1.8);roughnessFactor=mix(roughnessFactor,.75,cut);',h:'n3(q*vec3(30.,2.,30.))*step(q.y,1.7)-2.5*smoothstep(.5,.62,n3(q*vec3(5.,6.,5.)))*smoothstep(8.2,8.8,q.y)',amp:.012,e:.01})
  const ys=[];for(let i=0;i<=50;i++)ys.push(i/50*2);ys.push(4,6,8,8.4,8.8,9.2,9.4);const n=96;
  g.add(M(toCreasedNormals(sheet(ys.length-1,n,(u,v)=>{const y=ys[Math.round(u*(ys.length-1))],t=v*2*PI,r=Math.min(hx(t),cone(y));return[cos(t)*r,y,sin(t)*r]},true,true),.35),body),M(new T.CircleGeometry(A*1.05,40).rotateX(-PI/2),dress(new T.MeshStandardMaterial({color:'#b98350',roughness:.8}),{col:`vec3 p=q;q=q.xzy;diffuseColor.rgb=mix(vec3(.03),vec3(.7,.45,.25),smoothstep(.10,.115,length(p.xz)));`}),[0,9.4,0]));return g}

/* ---------- a glucose biscuit with an opinion. docked, embossed, one bite gone ---------- */
export function biscuit(){const W=5.4,H=3.5,nx=300,ny=200
  const c=document.createElement('canvas');c.width=1080;c.height=700;const x=c.getContext('2d',{willReadFrequently:true}),tex=new T.DataTexture(new Uint8Array(1080*700*4),1080,700);tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;const g=new T.BufferGeometry(),P=new Float32Array((nx+1)*(ny+1)*3),I=[]
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;I.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}g.setIndex(I);g.setAttribute('position',new T.BufferAttribute(P,3))
  const hs=(a,b)=>{const v=sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)}
  g.draw=()=>{x.filter='none';x.fillStyle='#808080';x.fillRect(0,0,1080,700);x.strokeStyle='#fff';x.lineWidth=16;x.beginPath();x.roundRect(78,78,924,544,34);x.stroke();x.lineWidth=7;x.beginPath();x.roundRect(112,112,856,476,22);x.stroke();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='172px Slab,serif';x.fillText('NOT',540,262);x.fillText('MINE',540,446);x.fillStyle='#000';for(const[u,v]of[[165,165],[165,350],[165,535],[915,165],[915,350],[915,535],[352,165],[728,165],[352,540],[728,540],[540,540],[540,158]]){x.beginPath();x.arc(u,v,13,0,7);x.fill()}
    const im=document.createElement('canvas');im.width=1080;im.height=700;const y=im.getContext('2d',{willReadFrequently:true});y.filter='blur(3px)';y.drawImage(c,0,0);const D=y.getImageData(0,0,1080,700);for(let j=0;j<700;j++)tex.image.data.set(D.data.subarray((699-j)*4320,(700-j)*4320),j*4320);tex.needsUpdate=true
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const k=(j*(nx+1)+i)*3;let X=(i/nx-.5)*W,Y=(j/ny-.5)*H;const u=Math.min(1079,Math.round(i/nx*1079)),v=Math.min(699,Math.round((1-j/ny)*699)),e=(D.data[(v*1080+u)*4]-128)/128
      const ed=Math.min(W/2-ab(X),H/2-ab(Y));let z=.42*Math.pow(cl(ed/.16),.5)-.05+.07*e+.012*(hs(i,j)-.5)-.05*(1-(X/W*2)**2);
      const sc=.05*ab(sin((ab(X)>W/2-.3?Y:X)*PI*2.6));if(ed<.3){X-=sg(X)*(ab(X)>W/2-.3?sc*(1-ed/.3):0);Y-=sg(Y)*(ab(Y)>H/2-.3?sc*(1-ed/.3):0)}
      P[k]=X;P[k+1]=Y;P[k+2]=z}
    g.attributes.position.needsUpdate=true;g.computeVertexNormals()}
  g.draw()
  const bite='float bt(vec2 p){float d=1e3;p-=vec2(2.55,1.55);d=min(length(p)-1.05,length(p+vec2(.95,-.12))-.55);d=min(d,length(p+vec2(.1,1.0))-.52);return d+(n3(vec3(p*9.,1.))-.5)*.12+(n3(vec3(p*26.,4.))-.5)*.05;}'
  const m=dress(new T.MeshStandardMaterial({roughness:.82,side:T.DoubleSide}),{u:{bm:{value:tex}},vary:bite+'uniform sampler2D bm;',col:`if(bt(q.xy)<0.)discard;float e=texture2D(bm,q.xy/vec2(${W},${H})+.5).r;float b=fb(q*2.2),ed=min(${W/2}-abs(q.x),${H/2}-abs(q.y));vec3 cc=mix(vec3(.52,.24,.075),vec3(.80,.50,.21),smoothstep(.25,.75,b));cc=mix(cc,vec3(.40,.15,.04),smoothstep(.5,.0,ed)*.6);cc=mix(cc,cc*vec3(.80,.62,.5),smoothstep(.55,.9,e)*.55);cc*=mix(.28,1.,smoothstep(.08,.4,e));cc*=.86+.3*n3(q*40.);cc=mix(cc,vec3(.86,.62,.34),smoothstep(.05,.0,bt(q.xy)));diffuseColor.rgb=cc;`,h:'fb(q*9.)+.7*n3(q*38.)',amp:.02,e:.01})
  const o=new T.Group(),top=M(g,m);o.add(top)
  /* the broken wall where the bite is */
  const wall=[],Q=[];let st=null;const B=(X,Y)=>{const p=[X-2.55,Y-1.55];return Math.min(Math.hypot(p[0],p[1])-1.05,Math.hypot(p[0]+.95,p[1]-.12)-.55,Math.hypot(p[0]+.1,p[1]+1)-.52)};for(let a=0;a<=160;a++){const t=PI*.93+a/160*PI*.75;let r=2.6;while(r>0&&B(2.55+cos(t)*r,1.55+sin(t)*r)>0.0)r-=.01;Q.push([2.55+cos(t)*r,1.55+sin(t)*r])}
  const wg=sheet(160,10,(u,v)=>{const[a,b]=Q[Math.round(u*160)];const inn=ab(a)<W/2-.02&&ab(b)<H/2-.02?1:0;const j=(hs(u*160|0,v*10|0)-.5)*.08*(v>0&&v<1?1:0);return[a+j-.02,b+j-.02,mix(.31*inn,-.0,v)]});o.add(M(wg,dress(new T.MeshStandardMaterial({color:'#e2b271',roughness:.95,side:T.DoubleSide}),{col:'diffuseColor.rgb*=.55+.7*fb(q*12.);',h:'fb(q*14.)',amp:.08,e:.01})))
  o.draw=()=>{g.draw()};return o}

/* ---------- somebody's nest. straw, twigs and a good deal of beard, wound round and round; one egg ---------- */
export function nest(){const g=new T.Group(),Gs=[[],[],[]]
  const strand=(pts,r,k,sd=5)=>{const cv=new T.CatmullRomCurve3(pts),n=k==1?9:12;const q=new T.TubeGeometry(cv,n,r,sd,false);const P=q.attributes.position,co=new Float32Array(P.count*3),b=R(1.25,.55),w=R();for(let i=0;i<=n;i++){const t=i/n,s=1-.75*Math.pow(ab(t*2-1),4);cv.getPoint(t,vv);for(let j=0;j<=sd;j++){const m=i*(sd+1)+j;P.setXYZ(m,vv.x+(P.getX(m)-vv.x)*s,vv.y+(P.getY(m)-vv.y)*s,vv.z+(P.getZ(m)-vv.z)*s);co[m*3]=b;co[m*3+1]=b*mix(.94,1.02,w);co[m*3+2]=b*mix(.8,1.1,w)}}q.setAttribute('color',new T.BufferAttribute(co,3));Gs[k].push(q)},vv=V()
  /* the bowl: a ring with a hollow, wound from arcs that slip in and out of each other */
  const n=1500;for(let i=0;i<n;i++){const lay=Math.pow(i/n,.8),a0=R(PI*2),sp=R(1.7,.55)*(R()>.5?1:-1),ph=R(PI*1.02,-.18*PI),rr0=2.35+R(.18,-.18),tr=mix(.35,.86,lay)+R(.12,-.1),dph=R(.9,-.9),k=R()>.62?1:R()>.35?0:2,pts=[];const ex=R()>.93?R(1.1,.3):0;for(let j=0;j<=5;j++){const t=j/5,a=a0+sp*(t-.5),p=ph+dph*(t-.5),e=j==5||j==0?ex*.5:0,r=rr0+cos(p)*(tr+e)*1.02+R(.06,-.06);pts.push(V(cos(a)*r,sin(a)*r,sin(p)*tr*.92+(k==1?R(.05,-.05):R(.03,-.03))))}strand(pts,k==0?R(.045,.022):k==1?R(.03,.014):R(.018,.009),k,k==0?6:4)}
  /* the lining, finer, dished */
  for(let i=0;i<620;i++){const a0=R(PI*2),r0=Math.sqrt(R())*1.85,sp=R(1.5,.6)*(R()>.5?1:-1),pts=[],k=R()>.5?2:1;for(let j=0;j<=4;j++){const a=a0+sp*(j/4-.5),r=r0+R(.12,-.12);pts.push(V(cos(a)*r,sin(a)*r,-.72+.24*r*r*.62+R(.06,-.06)))}strand(pts,k==1?R(.02,.012):R(.014,.008),k,4)}
  const ms=[dress(new T.MeshStandardMaterial({color:'#6b4a30',roughness:.85,vertexColors:true}),{h:'n3(q*vec3(26.,26.,26.))',amp:.02,e:.01}),new T.MeshStandardMaterial({color:'#c29a5a',roughness:.6,vertexColors:true}),new T.MeshStandardMaterial({color:'#2a1a12',roughness:.45,vertexColors:true})];Gs.forEach((q,k)=>g.add(M(mergeGeometries(q),ms[k])));g.add(M(new T.SphereGeometry(2.3,40,20,0,PI*2,PI/2,PI/2).scale(1,.42,1).rotateX(PI/2),new T.MeshStandardMaterial({color:'#1c110a',roughness:1,side:T.DoubleSide}),[0,0,-.1]))
  g.add(g.egg=egg());g.egg.position.set(.12,-.1,.12);g.egg.rotation.set(.35,.3,-.62);return g}
export function egg(){const pts=[];for(let i=0;i<=60;i++){const t=i/60*PI,y=-cos(t),x=sin(t)*(1-.17*y)*(1+.02*sin(t*2));pts.push(new T.Vector2(Math.max(0,x*.78),y*1.06))}
  return M(new T.LatheGeometry(pts,72),dress(new T.MeshPhysicalMaterial({color:'#9fd0cb',roughness:.46,envMapIntensity:.7,specularIntensity:.6}),{sss:.35,h:'n3(q*46.)+.5*n3(q*90.)',amp:.0028,e:.008,
   col:'vec3 c=vec3(.46,.62,.60)*(.86+.14*fb(q*2.));float g=smoothstep(-.6,1.1,q.y);float a=n3(q*9.+2.),b=n3(q*17.+7.),d=n3(q*34.);c=mix(c,vec3(.32,.36,.38),smoothstep(.66,.74,n3(q*6.+11.))*.35);c=mix(c,vec3(.16,.075,.035),smoothstep(.80-.16*g,.84-.16*g,a)*.9);c=mix(c,vec3(.13,.06,.03),smoothstep(.82-.10*g,.86-.10*g,b));c=mix(c,vec3(.2,.1,.06),smoothstep(.87-.05*g,.9-.05*g,d)*.8);diffuseColor.rgb=c;'}))}

/* ---------- a brass cattle bell on a jute rope ---------- */
export function bell(){const g=new T.Group(),m=brass({side:T.DoubleSide})
  g.add(M(turn([[.0,.02],[.34,.0,.1],[.56,-.12,.1],[.66,-.36,.1],[.70,-.44,.02],[.735,-.46,.015],[.735,-.52,.015],[.70,-.54,.02],[.76,-1.1,.3],[.80,-1.16,.015],[.835,-1.18,.015],[.835,-1.25,.015],[.82,-1.27,.02],[1.0,-1.62,.25],[1.13,-1.74,.03],[1.13,-1.82,.03],[1.02,-1.82,.02],[.86,-1.5,.2],[.68,-1.0,.2],[.58,-.4,.1],[0,-.14]],90),m))
  g.add(M(new T.TorusGeometry(.2,.075,14,36),m,[0,.17,0]));g.cl=new T.Group();g.cl.position.y=-.4;g.cl.add(M(new T.CylinderGeometry(.045,.045,1.3,12),satin(),[0,-.6,0]),M(turn([[0,-1.62],[.17,-1.56,.08],[.25,-1.38,.1],[.17,-1.2,.08],[.05,-1.14]],40),brass({roughness:.3})));g.add(g.cl)
  g.add(rope([V(0,.2,0),V(-.1,.5,.06),V(-.16,1.0,.02),V(-.1,1.7,-.1)],.075),rope([V(0,.2,0),V(.12,.5,-.02),V(.12,1.0,.02),V(.0,1.7,-.1)],.075));return g}
export function rope(pts,r){const cv=new T.CatmullRomCurve3(pts),g=new T.Group(),mt=dress(new T.MeshStandardMaterial({color:'#b98d52',roughness:.95}),{col:'diffuseColor.rgb*=.55+.8*n3(q*vec3(40.,14.,40.));',h:'n3(q*vec3(50.,18.,50.))',amp:.02,e:.008}),L=cv.getLength();for(let k=0;k<3;k++){const p=[];for(let i=0;i<=90;i++){const t=i/90,c=cv.getPoint(t),tn=cv.getTangent(t),a=V(0,0,1).addScaledVector(tn,-tn.z).normalize(),b=V().crossVectors(tn,a),q=t*L/r*1.1+k*PI*2/3;p.push(c.addScaledVector(a,cos(q)*r*.56).addScaledVector(b,sin(q)*r*.56))}g.add(M(new T.TubeGeometry(new T.CatmullRomCurve3(p),180,r*.56,9),mt))}return g}

/* ---------- the plughole: a rolled brass flange, a strainer sunk in it, one screw ---------- */
export function drain(){const g=new T.Group(),m=brass({roughness:.14,side:T.DoubleSide}),dk=new T.MeshBasicMaterial({color:'#050303'})
  g.add(M(turn([[2.02,-.6],[2.04,.02,.06],[2.12,.1,.05],[2.3,.13,.1],[2.62,.09,.12],[2.86,.0,.06],[2.9,-.05]],140).rotateX(PI/2),m));const h=M(new T.CircleGeometry(2.05,64),dk,[0,0,-.42]);h.castShadow=false;g.add(h);g.bars=new T.Group()
  const s=new T.Shape();s.absarc(0,0,2.0,0,PI*2);for(const[n,r,q,o]of[[6,.72,.2,0],[12,1.3,.215,.13],[18,1.74,.13,0]])for(let i=0;i<n;i++){const a=i/n*PI*2+o,p=new T.Path();p.absarc(cos(a)*r,sin(a)*r,q,0,PI*2,true);s.holes.push(p)}
  const pl=cut(s,.16,.035,4,40)
  g.bars.add(M(pl,brass({roughness:.2}),[0,0,-.02]),M(turn([[0,.16],[.22,.15,.05],[.3,.08,.03],[.31,-.05]],48).rotateX(PI/2),brass({roughness:.1}),[0,0,.04]));const sl=M(new T.BoxGeometry(.46,.06,.05),dk,[0,0,.185]);sl.rotation.z=.4;sl.castShadow=false;g.bars.add(sl);g.add(g.bars);return g}

/* ---------- the tap, seen from above: body on the rim, a swan of brass pipe, a cross handle with a china button ---------- */
export function tap(){const g=new T.Group(),m=brass({roughness:.1})
  g.add(M(new T.TubeGeometry(new T.CatmullRomCurve3([V(0,7.5,.6),V(0,5.5,1.0),V(0,3.6,2.0),V(0,2.0,2.7),V(0,.8,2.65),V(0,.15,2.1),V(0,0,1.5)]),110,.5,36),m),M(turn([[.5,.0],[.6,.0,.03],[.64,-.06,.04],[.64,-.42,.04],[.58,-.5,.04],[.42,-.5,.02],[.4,-.3]],60).rotateX(PI/2),m,[0,-.02,1.55]))
  const k=new T.Group();k.position.set(-2.6,5.4,1.2);k.add(M(turn([[.9,-1.4],[.9,-1.2,.06],[.55,-1.0,.15],[.42,-.4,.2],[.5,0,.08],[.5,.3,.08],[0,.36]],60).rotateX(PI/2),m));for(let i=0;i<4;i++){const a=i*PI/2+.35,q=M(turn([[.0,0],[.2,0,.02],[.15,.35,.15],[.13,.8,.1],[.25,1.15,.12],[.25,1.42,.12],[0,1.55]],32),m,[cos(a)*.3,sin(a)*.3,.12]);q.rotation.z=a-PI/2;k.add(q)}
  k.add(M(turn([[.42,.3],[.42,.42,.04],[.36,.46,.03],[.34,.46]],48).rotateX(PI/2),m));const bt=M(new T.SphereGeometry(.36,40,16,0,PI*2,0,PI/2).scale(1,.35,1).rotateX(PI/2),new T.MeshPhysicalMaterial({color:'#f2efe6',roughness:.12,clearcoat:1}),[0,0,.43]);k.add(bt);g.add(k);g.knob=k
  return g}

/* water leaving the tap: a glassy arc that lands short of the drain */
export function jet(){const u={now:{value:0},sun:{value:V(-.42,.62,.66).normalize()}},cv=new T.CatmullRomCurve3([V(0,0,0),V(0,-.08,-.5),V(0,-.3,-1.2),V(0,-.62,-1.95)]);const g=new T.Mesh(new T.TubeGeometry(cv,40,.36,28,false),new T.ShaderMaterial({uniforms:u,transparent:true,vertexShader:'uniform float now;varying vec3 n,w;varying vec2 q;void main(){q=uv;vec3 p=position+normal*(.035*sin(uv.x*22.-now*24.)+.02*sin(uv.x*47.-now*31.+uv.y*12.))*smoothstep(0.,.3,uv.x)-normal*.07*uv.x;n=normalize(normalMatrix*normal);vec4 v=modelViewMatrix*vec4(p,1.);w=v.xyz;gl_Position=projectionMatrix*v;}',
  fragmentShader:'uniform float now;uniform vec3 sun;varying vec3 n,w;varying vec2 q;void main(){vec3 N=normalize(n+vec3(.25*sin(q.x*30.-now*24.+q.y*9.),.2*sin(q.x*21.-now*20.),0.)),V=normalize(-w);float f=pow(1.-max(0.,dot(N,V)),2.5);vec3 R=reflect(-V,N);float s=smoothstep(.80,.93,dot(R,sun));vec3 c=mix(vec3(.38,.68,.72),vec3(.90,.97,.98),f);c=mix(c,vec3(.07,.24,.27),smoothstep(.25,.6,f)*smoothstep(.95,.6,f)*.6);c+=s;gl_FragColor=linearToOutputTexel(vec4(c,mix(.42,.95,max(f,s))));}'}));g.u=u;return g}
/* what is under the hair of SMOOTH, and then under the hair of MOO */
export function cowMat(cow,ps){const at={value:new T.Vector4()},m=dress(new T.MeshStandardMaterial({color:'#0c0705',roughness:.9}),{u:{cow,ps,at},vary:'uniform float cow,ps;uniform vec4 at;'+COWFN,col:'float k=cowSpot((at.xy+q.xy*at.zw)*ps);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.50,.45,.40),vec3(.012,.009,.008),k),smoothstep(.2,.8,cow));'});m.at=at.value;m.clipShadows=true;return m}

/* ---------- a jaw, wrapped in a hot towel down to the lip, the way a barber leaves you. nobody's in particular ---------- */
const JY=[[4.2,3.0,2.3],[2.2,3.28,2.45],[1.0,3.24,2.5],[0,3.12,2.5],[-1.0,2.86,2.5],[-1.8,2.56,2.52],[-2.5,2.14,2.55],[-3.05,1.72,2.5],[-3.5,1.28,2.2],[-3.8,.8,1.65],[-3.95,0,.9]]
const jc=new T.CatmullRomCurve3(JY.map(p=>V(...p)),false,'centripetal'),jT=[];for(let i=0;i<=400;i++)jT.push(jc.getPoint(i/400))
const jw=y=>{y=cl(y,-3.949,4.19);let a=0,b=400;while(b-a>1){const m=(a+b)>>1;jT[m].x>y?a=m:b=m}const p=jT[a],q=jT[b],t=(p.x-y)/(p.x-q.x||1);return[mix(p.y,q.y,t),mix(p.z,q.z,t)]}
/* th runs across from ear to ear, y down. bump for the chin, a dip under the lip */
export const jaw=(th,y,o=V())=>{const[a,d]=jw(y),s=sin(th),c=cos(th),X=sg(s)*Math.pow(ab(s),.86)*a;let z=Math.pow(Math.max(0,c),.8)*d;const w=Math.exp(-((X/1.05)**2)*1.2);z+=w*(.42*Math.exp(-(((y+2.75)/.85)**2))-.22*Math.exp(-(((y+1.35)/.5)**2)))-.13*Math.exp(-((X/.17)**2))*Math.exp(-(((y+2.9)/.55)**2));return o.set(X,y,z)}
export function head(towelOnly){const g=new T.Group(),tat=canvas(1024,512,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.filter='blur(2.5px)';x.fillStyle='#fff';x.font='300px Slab,serif';x.textAlign='center';x.fillText('MUM',w/2,360);x.filter='none'},0);g.draw=tat.draw
  const sk=skinMat('#a8745a',.42,{u:{tat:{value:tat}},vary:'uniform sampler2D tat;',col:'if(q.z>0.){vec2 w=(q.xy-vec2(1.62,-1.35)-vec2(0.,-.18*q.x+.29))*vec2(.56,1.12)+.5;if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.){float k=texture2D(tat,w).r*(.72+.28*n3(q*22.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.075,.10),k*.86);}}'})
  g.add(M(sheet(110,130,(u,v)=>jaw(mix(-1.75,1.75,v),mix(4,-3.949,1-(1-u)**1.4)).toArray(),false,true),sk))
  g.add(M(sheet(30,70,(u,v)=>{const a=mix(-1.9,1.9,v),y=mix(-1.2,-9,u),r=2.15+.5*ss(-4.6,-9,y);return[sin(a)*r*1.06,y,cos(a)*r*.95-1.0+.12*Math.exp(-((sin(a)*r/.5)**2))*Math.exp(-(((y+5)/.8)**2))]},false,true),sk))
  /* a barber's cape, gathered at the neck */
  g.add(M(sheet(70,200,(u,v)=>{const a=mix(-2.2,2.2,v),r=2.42+.16*sin(u*9.)*ss(.12,0,u)+ss(.05,1,u)*8.5*Math.pow(u,.75),y=-4.75-ss(0,1,u)*4.2-.35*u+.18*cos(a)*(1-u),f=(.05+.55*u)*sin(a*13+1.4*sin(a*3.))*ss(.06,.4,u);return[sin(a)*(r+f),y+.10*sin(a*13.)*u,cos(a)*(r*.84+f)-.75]},false,true),dress(new T.MeshStandardMaterial({color:'#e9e4da',roughness:.8,envMapIntensity:.7,side:T.DoubleSide}),{h:'n3(q*vec3(60.,60.,60.))',amp:.006,e:.008,col:'float a=atan(q.x,q.z+.75);float st=smoothstep(.40,.44,abs(fract(a*7.)-.5));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.16,.10),st*step(q.y,-5.0));'})))
  /* cotton: folds first, then the loops of the terry */
  const cot=dress(new T.MeshStandardMaterial({color:'#e9e4da',roughness:1,envMapIntensity:.75,side:T.DoubleSide}),{vary:'float lp(vec3 q){vec3 p=q*11.;p.xy+=.35*vec2(n3(p*.7),n3(p*.7+5.))*1.6;vec3 i=floor(p),f=fract(p)-.5;return exp(-dot(f,f)*7.)*(.6+.7*h31(i));}',h:'lp(q)+.6*lp(q*1.73+3.)+.35*n3(q*3.)',amp:.028,e:.012,col:'float k=lp(q)*.6+.5*lp(q*1.73+3.);diffuseColor.rgb*=mix(.62,1.05,smoothstep(.05,.75,k))*(.92+.12*n3(q*1.4));',end:'outgoingLight+=diffuseColor.rgb*.10*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);'})
  const fold=(y0,y1,r0,tilt,w,k)=>M(sheet(60,150,(u,v)=>{const th=mix(-1.9,1.9,v),y=mix(y0,y1,u),yy=y+tilt*sin(th)+.10*sin(th*2.3+k)+.05*sin(th*5.+k*2.),c=Math.sqrt(1-(2*u-1)**6),q=jaw(th*.999,cl(yy,-3,4)),n=V(sin(th),0,cos(th)*.9),h=r0+w*c+.09*sin(yy*2.6+th*2.2+k*1.7)*c+.05*sin(yy*4.5-th*3.4+k)*sin(th*3.+k)*c;const top=ss(1.6,5.6,yy);return[(q.x+n.x*h)*(1-.12*top*top),yy,(q.z+n.z*h)*(1-.35*top*top)]}),cot)
  g.towel=new T.Group();g.towel.add(fold(.72,3.0,-.05,.22,.42,0),fold(1.75,4.4,.12,-.3,.42,2),fold(3.1,6.4,.2,.26,.4,4),fold(4.7,8.4,.1,-.2,.4,6));g.add(g.towel);
  return g}
