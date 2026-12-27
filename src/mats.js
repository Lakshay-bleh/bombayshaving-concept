/* What things are made of: chrome, brass, brushed aluminium, varnished wood, glazed clay, skin. All of it is worked out in
   the shader or baked here at start-up; there is no picture of anything real in this folder. */
import * as T from 'three'
export const C=c=>new T.Color(c),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
/* the colour of the room behind, so metal and skin pick it up; the direction of the sun */
export const ROOM={wall:{value:C('#888')},sun:{value:V(-9,12,17).normalize()}}
export const NOISE=/*glsl*/`
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1+7.)*.3+n3(p*4.3+3.)*.15;}
`
/* q is the point on the object. col edits diffuseColor.rgb; rough / metal edit those numbers; h is a height, amp its size, e the step */
export function dress(m,{col='',rough='',metal='',h='',amp=.02,e=.01,vary='',u={},sss=0,end=''}={}){
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u,{uWall:ROOM.wall,uSun:ROOM.sun})
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ,vNo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;vNo=normal;')
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vQ,vNo;uniform vec3 uWall,uSun;uniform mat3 normalMatrix;${NOISE}${vary}\n${h?`float hh(vec3 q){return ${h};}`:''}`)
     .replace('#include <color_fragment>',`#include <color_fragment>\n{vec3 q=vQ;${col}}`)
     .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\n{vec3 q=vQ;${rough}}`)
     .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>\n{vec3 q=vQ;${metal}}`)
     .replace('#include <normal_fragment_maps>',h?`#include <normal_fragment_maps>\n{vec3 q=vQ;float e=${e.toFixed(5)},h0=hh(q);vec3 g=vec3(hh(q+vec3(e,0.,0.))-h0,hh(q+vec3(0.,e,0.))-h0,hh(q+vec3(0.,0.,e))-h0)*${(amp/e).toFixed(4)};g=normalMatrix*g/length(normalMatrix[0]);g-=normal*dot(g,normal);normal=normalize(normal-g);}`:'#include <normal_fragment_maps>')
     .replace('#include <envmap_physical_pars_fragment>',T.ShaderChunk.envmap_physical_pars_fragment
       .replace('return PI * envMapColor.rgb * envMapIntensity;','return PI * mix(envMapColor.rgb,uWall*.8,smoothstep(.5,-1.,worldNormal.z)*.7) * envMapIntensity;')
       .replace('return envMapColor.rgb * envMapIntensity;','return mix(envMapColor.rgb*envMapIntensity,uWall*(.36+.42*smoothstep(-.9,.9,reflectVec.y)+.12*smoothstep(-.2,.0,reflectVec.z)),smoothstep(.06,-.5,reflectVec.z)*.52);'))
     .replace('#include <opaque_fragment>',`${sss?`{float nl=dot(normal,normalize((viewMatrix*vec4(uSun,0.)).xyz));outgoingLight+=diffuseColor.rgb*vec3(.85,.20,.11)*(smoothstep(-.45,.45,nl)-smoothstep(-.02,.75,nl))*${sss.toFixed(2)};}`:''}${end}\n#include <opaque_fragment>`)}
  const key=[col,rough,metal,h,amp,e,vary,sss,end].join('|');m.customProgramCacheKey=()=>key;return m}

/* fine lines and wipe marks, so polished metal is not a mirror from a computer */
const WEAR='float sm=fb(q*1.7+3.);roughnessFactor+=.05*smoothstep(.45,.75,sm)+.03*n3(q*vec3(3.,60.,60.));'
const std=(o,d)=>dress(new T.MeshStandardMaterial(o),d)
export const chrome=(o={})=>std({color:'#e9edf0',metalness:1,roughness:.055,envMapIntensity:1.15,...o},{rough:WEAR})
export const satin=(o={})=>std({color:'#cfd3d6',metalness:1,roughness:.27,envMapIntensity:1.1,...o},{rough:'roughnessFactor+=.12*(n3(q*vec3(2.,90.,90.))-.5);',h:'n3(q*vec3(1.5,120.,120.))',amp:.0007,e:.004})
export const brass=(o={})=>std({color:'#cfa050',metalness:1,roughness:.16,envMapIntensity:1.15,...o},{rough:'float sm=fb(q*2.3);roughnessFactor+=.22*smoothstep(.42,.72,sm);',col:'float t=fb(q*3.1+4.);diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.5,.42),smoothstep(.5,.78,t)*.75);',h:'fb(q*5.)',amp:.006,e:.02})
export const plastic=(c,r=.38,o={})=>dress(new T.MeshPhysicalMaterial({color:c,roughness:r,envMapIntensity:.9,...o}),{h:'n3(q*38.)',amp:.0012,e:.01})

/* the light the metal sees: a big soft window up on the left, a strip on the right, black flags to draw its edges */
export function studio(gl){const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(40,48,32),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec3 d;void main(){float y=normalize(d).y;vec3 c=mix(vec3(.09,.085,.08),vec3(.42,.41,.40),smoothstep(-.95,-.4,y));c=mix(c,vec3(.035,.035,.04),smoothstep(-.4,-.03,y));c=mix(c,vec3(.62,.66,.72),smoothstep(.0,.35,y));c=mix(c,vec3(.95),smoothstep(.35,.95,y));gl_FragColor=vec4(c,1.);}'})))
  const q=(c,i,x,y,z,a,b)=>{const m=new T.Mesh(new T.PlaneGeometry(a,b),new T.MeshBasicMaterial({color:C(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
  q('#fff',9,-8,8,9,7,6);q('#fff',5,9,3,5,1.6,11);q('#fff',3.2,2,12,2,12,3);q('#fff3e0',3,-10,-2,3,1.4,8);q('#fff',2.2,1.5,2.2,14,9,1.1);q('#fff',1.6,-3,-6,10,9,1.4);q('#fff',1.1,7,-8,4,3,7);q('#000',1,-3.4,5.6,10,.8,9);q('#000',1,6,5,8,1.2,9);q('#000',1,0,-3,13,16,2.2)
  const pm=new T.PMREMGenerator(gl),t=pm.fromScene(s,0,.1,100,{size:512}).texture;pm.dispose();return t}

const FS='varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}'
const cam=new T.Camera()
export const quad=m=>{const s=new T.Scene(),o=new T.Mesh(new T.PlaneGeometry(2,2),m);o.frustumCulled=false;s.add(o);return s}
export function bake(gl,N,frag,o={}){const rt=new T.WebGLRenderTarget(N,N,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:8,...o})
  const s=quad(new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:FS,fragmentShader:'varying vec2 q;\n'+TILE+frag}));gl.setRenderTarget(rt);gl.render(s,cam);gl.setRenderTarget(null);return rt.texture}
/* noise that tiles */
const TILE=`vec3 h3(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yxz+33.33);return fract((a.xxy+a.yzz)*a.zyx);}
float vn(vec2 u,float n){vec2 p=u*n,i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(h3(mod(i,n)+n).x,h3(mod(i+vec2(1,0),n)+n).x,f.x),mix(h3(mod(i+vec2(0,1),n)+n).x,h3(mod(i+vec2(1,1),n)+n).x,f.x),f.y);}
/* nearest, second nearest, a number for the cell */
vec3 cells(vec2 u,float n,float j){vec2 p=u*n,i=floor(p),f=p-i;float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y);vec3 r=h3(mod(i+o,n)+n*3.);float d=length(o+.5+(r.xy-.5)*j-f);if(d<a){b=a;a=d;id=r.z;}else if(d<b)b=d;}return vec3(a,b,id);}
`
/* skin, close: a net of fine creases, pores where they meet. r height, gb slope, a pore */
export const skinTile=gl=>bake(gl,1024,`
 vec2 HP(vec2 u){vec2 w=u+.012*vec2(vn(u,9.),vn(u+.5,9.));vec3 a=cells(w,38.,1.),b=cells(w+.37,71.,1.);float h=(.30+.35*vn(u,7.))*smoothstep(0.,.5,a.y-a.x)+.26*smoothstep(0.,.5,b.y-b.x)+.14*vn(u,140.)+.5*vn(u,5.)+.2*vn(u,17.);
  vec3 p=cells(u+.11,23.,1.);float r=.05+.11*p.z*p.z,k=smoothstep(r*2.,r*.3,p.x)*step(.35,p.z);p=cells(u+.63,9.,1.);k=max(k,smoothstep(.13,.03,p.x)*step(.5,p.z));return vec2(h-k*.8,k);}
 void main(){float e=1./1024.;vec2 h=HP(q);gl_FragColor=vec4(h.x,(HP(q+vec2(e,0.)).x-h.x)/e/60.,(HP(q+vec2(0.,e)).x-h.x)/e/60.,h.y);}`)

/* skin over a shape: the tile is laid from the front. k = tiles per unit, tone, how much beard shadow is left */
export const SKIN={t:{value:null}}
export const SKINFN=`
vec3 skinAlb(vec3 base,vec4 t,vec3 q,float shade){float m=fb(q*1.3),r=fb(q*3.7+9.);vec3 c=base*(.86+.26*m);c=mix(c,c*vec3(1.06,.84,.80),smoothstep(.42,.78,r)*.5);c*=.90+.12*t.r;c*=1.-.30*t.a;return mix(c,c*vec3(.50,.52,.56),shade);}`
export function skinMat(base='#c4835c',k=.5,o={}){const m=new T.MeshPhysicalMaterial({color:base,roughness:.5,envMapIntensity:.55,specularIntensity:.7,...o.mat})
  const u={tS:SKIN.t,shade:o.shade||{value:0},...(o.u||{})}
  return dress(m,{u,sss:.65,vary:`uniform sampler2D tS;uniform float shade;${SKINFN}${o.vary||''}`,
    col:`vec4 t=texture2D(tS,(q.xy+q.z*vec2(.8,.55))*${k.toFixed(3)});diffuseColor.rgb=skinAlb(diffuseColor.rgb,t,q,shade);${o.col||''}`,
    rough:`vec4 t=texture2D(tS,(q.xy+q.z*vec2(.8,.55))*${k.toFixed(3)});roughnessFactor=mix(.62,.40,smoothstep(.4,1.2,t.r))+.12*t.a;`,
    h:`texture2D(tS,(q.xy+q.z*vec2(.8,.55))*${k.toFixed(3)}).r`,amp:o.amp||.016,e:o.e||.006})}
