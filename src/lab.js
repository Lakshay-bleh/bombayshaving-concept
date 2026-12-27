/* one object, large, alone: lab.html?o=razor&bg=e3a70a&rx=..&ry=..&s=.. (not part of the built page) */
import * as T from 'three'
import {ROOM,studio,skinTile,SKIN,skinMat,C} from './mats.js'
import * as th from './things.js'
import {Hair,HU,hairWord,R,clumpAt,flow,letterGeo,glyph} from './hair.js'
const q=new URLSearchParams(location.search),n=q.get('o')||'razor',f=(k,d)=>+(q.get(k)??d)
const gl=new T.WebGLRenderer({canvas:document.querySelector('#c'),antialias:false,preserveDrawingBuffer:true});gl.setPixelRatio(1);gl.setSize(innerWidth,innerHeight,false)
gl.shadowMap.enabled=true;gl.toneMapping=T.NeutralToneMapping
const sc=new T.Scene(),asp=innerWidth/innerHeight,cam=new T.PerspectiveCamera(24,asp,2,80),D=5/Math.tan(12*Math.PI/180);cam.position.z=D
sc.environment=studio(gl);sc.environmentIntensity=.8;SKIN.t.value=skinTile(gl)
const bg=C('#'+(q.get('bg')||'e3a70a'));sc.background=bg;ROOM.wall.value.copy(bg)
const sun=new T.DirectionalLight('#fff3e2',2.6);sun.position.set(-9,12,17);sun.castShadow=true;sun.shadow.mapSize.setScalar(2048);Object.assign(sun.shadow.camera,{left:-12,right:12,top:8,bottom:-8,near:5,far:45});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sun.shadow.radius=2;sc.add(sun)
const wall=new T.Mesh(new T.PlaneGeometry(60,30),new T.ShadowMaterial({color:bg.clone().multiplyScalar(.12),opacity:.55}));wall.position.z=f('w',-1.6);wall.receiveShadow=true;if(!q.has('nowall'))sc.add(wall)
await document.fonts.load('150px Slab');await document.fonts.load('800 50px Bric')
const g=new T.Group();sc.add(g);let H
const S={razor:()=>th.razor({engrave:q.get('e')}),cap:()=>th.razor({engrave:'CHIN UP.'}),can:th.can,comb:th.comb,shears:th.shears,pencil:th.pencil,biscuit:th.biscuit,nest:th.nest,egg:th.egg,bell:th.bell,drain:th.drain,tap:th.tap,head:th.head,
 brush(){const b=th.brush();H=new Hair(sc,5200,{seg:6,ns:5,shadow:false,sharp:5});th.brushHair(H);H.u.len.value=6*f('s',1);H.u.wid.value=.055*f('s',1);H.show(true);return b},
 skin(){const o=new T.Mesh(new T.PlaneGeometry(40,20),skinMat('#a8745a',f('k',.4)));o.receiveShadow=true;return o},
 beard(){const L=f('l',1.1);H=new Hair(sc,60000,{seg:7,ns:f('ns',5),wall:-.6});let i=0;for(;i<f('n',46000);i++){const x=R(9.6,-9.6),y=R(6.2,-5.4),a=flow(x*.35,y*.35),c=clumpAt(x,y,f('cs',.34));H.add(x,y,-.55,Math.cos(a)*.8+R(.12,-.12),Math.sin(a)*.8+R(.12,-.12),f('dz',.4)+R(.25),0,9,x,y,c[0],c[1])}H.done();H.grow([1]);H.u.len.value=L;H.u.wid.value=f('wd',.05);H.u.curl.value=f('cu',.07);H.u.freq.value=5;H.u.clump.value=f('cl',.75);H.show(true);const o=new T.Mesh(new T.PlaneGeometry(40,20),new T.MeshStandardMaterial({color:'#140c08'}));o.position.z=-.6;return o},
 stubble(){const o=new T.Mesh(new T.PlaneGeometry(40,20),skinMat('#a8745a',.4,{shade:{value:.45}}));o.position.z=-.6;o.receiveShadow=true;H=new Hair(sc,40000,{seg:5,ns:1,wall:-.6,sharp:3,flat:{value:C('#5a3322')}});for(let i=0;i<f('n',26000);i++){const x=R(9.6,-9.6),y=R(5.4,-5.4),a=flow(x*.2,y*.2);H.add(x,y,-.6,Math.cos(a)*.7+R(.25,-.25),Math.sin(a)*.7+R(.25,-.25),.6+R(.3))}H.done();H.grow([1]);H.u.len.value=f('l',.16);H.u.wid.value=f('wd',.011);H.u.curl.value=.1;H.u.clump.value=0;H.show(true);return o},
}
const o=S[n]();if(o.draw)o.draw();if(o.tex)o.tex.draw();g.add(o);g.position.set(f('x',0),f('y',0),f('z',0));g.scale.setScalar(f('s',1));g.rotation.set(f('rx',0),f('ry',0),f('rz',0));g.updateMatrixWorld();if(H&&n=='brush')H.u.M.value[0].copy(g.matrixWorld);HU.px.value=10/innerHeight
const buf=new T.WebGLRenderTarget(innerWidth,innerHeight,{samples:4,colorSpace:T.SRGBColorSpace,internalFormat:'RGBA8'});buf.isXRRenderTarget=true
const cp=new T.Scene();{const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{t:{value:buf.texture}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 q;void main(){gl_FragColor=vec4(texture2D(t,q).rgb,1.);}',toneMapped:false,depthTest:false}));m.frustumCulled=false;cp.add(m)}
let k=0;(function r(){gl.setRenderTarget(buf);gl.render(sc,cam);gl.setRenderTarget(null);gl.render(cp,cam);if(sun.shadow.map){HU.smap.value=sun.shadow.map.depthTexture;HU.smat.value.copy(sun.shadow.matrix)}if(++k<4)requestAnimationFrame(r);else window.done=1})()
