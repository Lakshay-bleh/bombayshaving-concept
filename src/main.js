import './style.css'
import * as T from 'three'
import {Hair,HU,R,fitRows,place,Dist,hairWord,pose,home,letterGeo,flow,clumpAt} from './hair.js'
import {lumps,bubbles,BUB,Foam,wipeMap} from './foam.js'
import {C,V,ROOM,SKIN,studio,skinTile,skinMat} from './mats.js'
import {razor,can,brush,brushHair,comb,shears,pencil,biscuit,nest,bell,drain,tap,jet,head,jaw,cowMat} from './things.js'
import {BG,backdrop,pager,CH,chin} from './world.js'
import {audio} from './sound.js'
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],root=document.documentElement,PI=Math.PI
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,lin=(a,b,x)=>clamp((x-a)/(b-a)),ss=(a,b,x)=>{x=lin(a,b,x);return x*x*(3-2*x)}
const back=t=>{t=clamp(t);const c=2.2;return 1+(c+1)*(t-1)**3+c*(t-1)**2}
const still=matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]still/.test(location.search)
let gl;if(!still)try{gl=new T.WebGLRenderer({canvas:$('#gl'),antialias:false,depth:false,powerPreference:'high-performance'})}catch(e){gl=null}
if(gl){root.classList.add('live');start()}

function start(){
const END=16,coarse=matchMedia('(pointer: coarse)').matches,small=coarse||innerWidth<700
let dpr=Math.min(devicePixelRatio,1.5),w=1,h=1,asp=1,tall=false,W=10
const spacer=document.body.appendChild(document.createElement('div'));$('main').after(spacer)
/* our own multisampled buffer, so the finished page can be twisted down a drain */
const buf=new T.WebGLRenderTarget(4,4,{samples:4,colorSpace:T.SRGBColorSpace,internalFormat:'RGBA8'});buf.isXRRenderTarget=true
const pg=pager(buf.texture)
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.toneMapping=T.NeutralToneMapping;gl.localClippingEnabled=true
const scene=new T.Scene(),D=5/Math.tan(12*PI/180),cam=new T.PerspectiveCamera(24,1,2,80)
scene.environment=studio(gl);scene.environmentIntensity=.8;SKIN.t.value=BG.tS.value=skinTile(gl);BUB.value=bubbles(gl)
const sun=new T.DirectionalLight('#fff3e2',2.6);sun.castShadow=true;sun.shadow.mapSize.setScalar(small?1024:2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sun.shadow.radius=2;sun.position.set(-9,12,17);scene.add(sun,sun.target)
const bg=backdrop();scene.add(bg)
const shM=new T.ShadowMaterial({color:'#0d0705',opacity:.5,depthWrite:false}),wall=new T.Mesh(new T.PlaneGeometry(60,30),shM);wall.position.z=-.6;wall.receiveShadow=true;wall.renderOrder=-5;scene.add(wall)
const lump=lumps(gl),foam=new Foam(gl,scene,lump)

/* ---------- heads of hair ---------- */
const q=small?.5:1
const hDay=new Hair(scene,small?14000:33000,{seg:6,flat:{value:C('#000')}}),hEdge=new Hair(scene,small?4200:9500,{seg:7,ns:3}),hField=new Hair(scene,small?12000:27000,{seg:6,ns:3,shadow:false,clump:.8}),hTim=new Hair(scene,small?7000:15000,{seg:4,ns:3,shadow:false}),hChin=new Hair(scene,small?4200:11000,{seg:6,shadow:false,sharp:3,clump:.5}),hMoo=new Hair(scene,small?14000:34000,{seg:5,ns:3,clump:.8}),hMan=new Hair(scene,small?11000:24000,{seg:6,ns:3,shadow:false,clump:.8}),hGlug=new Hair(scene,small?9000:19000,{seg:6,ns:2}),hEnd=new Hair(scene,small?12000:30000,{seg:4,sharp:3}),hOne=new Hair(scene,1,{seg:48,sharp:3.2,hero:1,ink:'#1d1109',tip:'#5a3820',hi:'#ffcf9c'}),hBr=new Hair(scene,small?2600:4600,{seg:5,ns:4,sharp:5,shadow:false,top:1})
const ALL=[hDay,hEdge,hField,hTim,hChin,hMoo,hMan,hGlug,hEnd,hOne,hBr]
for(const x of ALL){x.u.wid.value*=small?1.25:1}

/* ---------- words ---------- */
const solid=(t,mat,z=0,d=.16)=>[...t].filter(c=>c!=' ').map(c=>{const m=new T.Mesh(letterGeo(c,d),mat);m.castShadow=m.receiveShadow=true;m.visible=false;m.matrixAutoUpdate=false;scene.add(m);return m})
const DAYS=['1','4','9','40'],dayShade={value:.1},dayMat=skinMat('#a8745a',2.7,{shade:dayShade,amp:.0026,e:.0012}),dayL=solid('DAY149'+'40',dayMat)
hairWord(hDay,'DAY14940',small?3000:7400,{group:[0,1,2,3,4,5,6,7],out:.25,cs:.07,k:1.5,z:.42})
const timMat=new T.MeshStandardMaterial({color:'#0e0805',roughness:1}),timL=solid('TIMBER',timMat);hairWord(hTim,'TIMBER',small?2000:4300,{er:.02,out:.7,cs:.09,z:.32});hTim.u.wid.value=small?.045:.04
hairWord(hMoo,'SMOOTH',small?3900:9600,{er:.03,out:.55,cs:.055,z:.28});hMoo.u.wid.value=small?.036:.032
/* the skin under SMOOTH, cut away with the hair */
const cowU={value:0},mooL=[...'SMOOTH'].map((c,i)=>{const m=new T.Mesh(letterGeo(c),cowMat(cowU,hMoo.u.ps));m.material.clippingPlanes=[new T.Plane(V(0,-1,0),99)];m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m);return m})
const helMat=new T.MeshStandardMaterial({color:'#17100c',roughness:.75,envMapIntensity:.5,clippingPlanes:[new T.Plane(V(0,1,0),99)]}),helL=solid('HELLO,HANDSOME.',helMat)

/* ---------- solid things ---------- */
const top=(o,r=20)=>{o.traverse(m=>{if(m.isMesh){m.material.transparent=true;m.renderOrder=r}});return o}
const RZ=top(razor(),21),RC=top(razor({engrave:'CHIN UP.'}),21),CAN=top(can()),BR=top(brush());scene.add(RZ,RC,CAN,BR);brushHair(hBr)
const CB=comb(),SH=shears(),PN=pencil(),BI=biscuit(),NE=nest();scene.add(CB,SH,PN,BI,NE)
const CN=chin(lump);scene.add(CN)
const FC=head();scene.add(FC)
const BL=bell(),DR=drain(),TP=tap(),JT=jet();scene.add(BL,DR,TP,JT)
/* things with writing on them wait for the letters */
document.fonts.load('150px Slab').then(()=>document.fonts.load('800 50px Bric')).then(()=>{FC.draw();RC.draw();CAN.tex.draw();BI.draw()})
const PO=new T.Mesh(new T.CircleGeometry(1,40),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;void main(){float r=length(q*vec2(1.,1.25));float a=smoothstep(1.,.1,r)*.8;vec3 c=mix(vec3(.10,.03,.015),vec3(.42,.16,.09),smoothstep(.1,.8,r));gl_FragColor=linearToOutputTexel(vec4(c,a));}'}));PO.renderOrder=-6;scene.add(PO)
const RS_=top(razor({lo:1}),21),minis=Array.from({length:6},()=>{const g=RS_.clone();scene.add(g);return g})
const solids=[RZ,RC,CAN,BR,CB,SH,PN,BI,NE,PO,CN,FC,BL,DR,TP,JT,...minis,...helL,...dayL,...timL,...mooL]

/* ---------- layout ---------- */
let helT=null,endT=null,unit=1,lw=0,S=0,now=0,last=0,vel=0,LD=[],LT=[],LM=[],LMO=[],LH=[],LG=[],wdT=null,FP={},DP=V(),wipe
const top5=()=>5-(tall?.95:1.05)*(tall?844/h:768/h)*1.0
function dayLayout(){LD=DAYS.map(d=>place(fitRows(tall?[['DAY',d]]:[['DAY'+d]],tall?W*.88:W*.84,tall?7.4:6.6,.12,.07,1.9),0,tall?-.1:-.35,.12))}
function fieldLayout(){const b=fitRows(tall?[['HE','LP.']]:[['HELP.']],W*.82,tall?6.4:6.2,.12,.1,1.7),L=place(b,0,-.2,.12,.1),d=new Dist(L,W,10,small?14:20);const n=Math.min(hField.max,Math.round((W+3)*11.8*(small?170:100)));hField.reset();const g=1.32471795724,rn=hField.a.rn.array,E=.06
  for(let i=0;i<n;i++){const x=(((i/g+.5)%1)-.5)*(W+3),y=(((i/(g*g)+.5)%1)-.5)*11.8+.6,a=flow(x*.36,y*.36),q=d.at(x,y);let dx=Math.cos(a)*.85+R(.14,-.14),dy=Math.sin(a)*.85+R(.14,-.14);
   /* hair at the edge of a shaved letter is combed away from it */
   if(q>0&&q<1.2){const gx=d.at(x+E,y)-d.at(x-E,y),gy=d.at(x,y+E)-d.at(x,y-E),l=Math.hypot(gx,gy)||1,k=1.5*Math.exp(-q*2.4);dx+=gx/l*k;dy+=gy/l*k}
   const dz=.42+R(.25),l=Math.hypot(dx,dy,dz),c=clumpAt(x,y,tall?.36:.6),same=(d.at(x+c[0],y+c[1])>0)==(q>0)?1:0;hField.add(x,y,-.56,dx/l,dy/l,dz/l,0,q,x,y,c[0]*same,c[1]*same);const e=1-Math.max(Math.abs(x)/(W/2+1.5),Math.abs(y-.5)/5.8);rn[i*4+1]=clamp(e*.95+R(.12,-.05))}
  hField.done();d.d.forEach((v,i,a)=>a[i]=v);helT?.dispose();BG.wd.value=helT=d.tex()}
function edgeLayout(){hEdge.reset();const P=(x,y,dx,dy,l)=>{const j=.38,w=flow(x*.5,y*.5),a=dx+R(j,-j)+Math.cos(w)*.35,b=dy+R(j,-j)+Math.sin(w)*.3,c=R(.6,.12),k=Math.hypot(a,b,c),q=clumpAt(x,y,.42);hEdge.add(x,y,-.52,a/k,b/k,c/k,0,l,x,y,q[0],q[1])}
  const n=Math.min(hEdge.max-(small?1500:3000),Math.round((W*2+20)*(small?80:110)));for(let i=0;i<n;i++){const u=R(W*2+20);if(u<W)P(u-W/2,4.62+R(.5),0,-1,9);else if(u<W*2)P(u-W*1.5,-5.1-R(.2),0,1,9);else if(u<W*2+10)P(-W/2-R(.2),u-W*2-5,1,0,9);else P(W/2+R(.2),u-W*2-15,-1,0,9)}
  /* even the buttons */
  const B=$$('.top a,.top button').map(e=>e.getBoundingClientRect()).filter(r=>r.width);const per=B.reduce((a,r)=>a+r.width+r.height,0);const m=small?1400:2900;for(const r of B){const k=Math.round(m*(r.width+r.height)/per),X0=(r.left/w-.5)*W,X1=(r.right/w-.5)*W,Y1=5-r.top/h*10,Y0=5-r.bottom/h*10;for(let i=0;i<k;i++){const u=R(r.width*2+r.height*2);if(u<r.width)P(R(X1,X0),Y1-.05,0,1,-1);else if(u<r.width*2)P(R(X1,X0),Y0+.05,0,-1,-1);else P(R()>.5?X0+.05:X1-.05,R(Y1,Y0),R()>.5?1:-1,0,-1)}}hEdge.done()}
function wordsLayout(){
  LT=tall?[...place(fitRows([['TIM']],W*.86,1.9,.1,.06,1.5),0,3.0),...place(fitRows([['BER']],W*.86,1.9,.1,.06,1.5),0,1.0)]:place(fitRows([['TIMBER']],W*.84,3.1,.1,.1,1.5),0,3.0)
  LM=place(fitRows(tall?[['SM','OO','TH']]:[['SMOOTH']],W*(tall?.9:.9),tall?7.5:6.0,.07,.1,2.1),0,-.2,.07,.1);home(hMoo,LM);LM.forEach((l,i)=>mooL[i].material.at.set(l.x,l.y,l.F,l.F*l.st))
  LMO=place(fitRows(tall?[['M','OO']]:[['MOO']],W*(tall?.84:.7),tall?5.6:5.4,.07,.14,1.5),0,tall?-.35:-.7,.07,.14)
  LH=place(fitRows(tall?[['HELLO,','HAND','SOME.']]:[['HELLO,','HANDSOME.']],W*.86,tall?6.2:7.0,.13,.07,1.5),0,tall?.1:-.3,.13)
  LG=place(fitRows(tall?[['GL','UG']]:[['GL','UG']],W*(tall?.84:.4),tall?4.0:7.2,.1,.08,1.3),tall?0:-W*.255,tall?1.75:-.4,.1,.08)
  const P=place(fitRows(tall?[["PSS","SST"]]:[["PSSSST"]],W*.88,tall?5.6:5.6,.2,.2,2),0,-.6,.2,.2),dd=new Dist(P,W,10,small?20:16);wdT?.dispose();foam.u.wd.value=wdT=dd.tex(7);wdT.L=P
  DP=tall?V(0,-2.95):V(W*.23,-1.0)
  /* the letters, then all the loose stuff going round with them */
  hairWord(hGlug,'GLUG',small?4200:7000,{er:.045,out:.6,cs:.07});for(let i=0,n=small?1500:3600;i<n;i++){const a=R(PI*2),r=2.2+Math.pow(R(),.7)*8.5,x=DP.x+Math.cos(a)*r,y=DP.y+Math.sin(a)*r;hGlug.add(x,y,-.45,-Math.sin(a)+R(.3,-.3),Math.cos(a)+R(.3,-.3),.12,4)}hGlug.done();hGlug.u.M.value[4].identity()
  LG.forEach((l,i)=>pose(hGlug.u.M.value[i],l,-.45,{r:[-.05,.06,.05,-.07][i]}))}
function endLayout(){const L=place(fitRows(tall?[['SEE','YOU','TOMO','RROW.']]:[['SEE YOU','TOMORROW.']],W*.88,tall?7.4:6.9,.13,.07,1.6),0,tall?.1:-.1,.13),d=new Dist(L,W,10,20);hEnd.reset();const n=hEnd.max;let i=0,t=0;while(i<n&&t++<n*9){const x=R(W/2+.3,-W/2-.3),y=R(5.2,-5.2),e=d.at(x,y),inn=e<-.012*L[0].F;if(!inn&&(e<.05*L[0].F||R()>.03))continue;const a=flow(x*.3,y*.3),k=.55;hEnd.add(x,y,-.6,Math.cos(a)*k+R(.25,-.25),Math.sin(a)*k+R(.25,-.25),.62+R(.3),0,e);hEnd.a.rn.array[i*4+1]=inn?clamp(.12+.8*((x/W+.5)*.6+(5-y)/10*.4)):R();i++}hEnd.done();hEnd.u.zl.value.set(.5,1);hEnd.L=L;endT?.dispose();endT=d.tex()}
function chinLayout(){CH.fit(tall,W);const hw=W/2+1.2;CN.fit(hw);CN.hw=hw;hChin.reset();const p=V(),n=V();for(let i=0;i<hChin.max;i++){const x=R(hw,-hw),v=.05+Math.sqrt(R(1.0,0))*.93;CH.at(x,v,p);CH.nor(x,v,n);const a=flow(x*.3,v*3),q=clumpAt(x,v*10,.5);hChin.add(p.x,p.y,p.z,n.x*.7+Math.cos(a)*.45+R(.16,-.16),n.y*.7+.1+Math.sin(a)*.25,n.z*.8+R(.16,-.16),0,9,x,v*10,q[0],0)}hChin.done();hChin.u.mkOn.value=1}
/* the jaw's hair: 0 one cheek, 1 the other, 2 the chin */
const ZN=new Uint8Array(hMan.max),cutAt=new Float32Array(hMan.max),tot=[0,0,0];let lft=[0,0,0]
{const p=V(),a=V(),b=V(),nn=V(),N=hMan.max;for(let i=0;i<N;i++){let th,y;do{th=R(1.45,-1.45);y=R(1.15,-3.93)}while(R()>(y<-2.4?.35+.65*(y+3.95)/1.55:1));let k;
   jaw(th,y,p);jaw(th+.02,y,a);jaw(th,y+.02,b);nn.crossVectors(a.sub(p),b.sub(p)).normalize();if(nn.z<0)nn.negate();k=Math.abs(p.x)<1.25&&y<-1.1?2:p.x<0?0:1;
   const w=flow(p.x*.5+3,y*.5)*.35-PI/2*.65,q=clumpAt(p.x,p.y,.34),dx=nn.x*.62+Math.cos(w)*.35+p.x*.05+R(.13,-.13),dy=nn.y*.5-.72+R(.13,-.13),dz=nn.z*.55+R(.18),l=Math.hypot(dx,dy,dz);hMan.add(p.x,p.y,p.z,dx/l,dy/l,dz/l,0,9,p.x,p.y,q[0],q[1]);if(k==2)hMan.a.rn.array[i*4]=.45+.55*hMan.a.rn.array[i*4]+.35*Math.exp(-(((p.y+3)/.9)**2));ZN[i]=k;tot[k]++}hMan.done();lft=[...tot]}
hOne.a.rn.array.set([.6,0,.6,.1]);hOne.add(0,0,0,.05,.86,.5);hOne.done()

function fit(){w=innerWidth;const H=$('#gl').clientHeight;if(coarse&&w==lw&&Math.abs(H-h)<130&&h>1)return;lw=w;h=H;asp=w/h;tall=asp<.8;W=10*asp;unit=Math.min(innerHeight,1000);window.__unit=unit;spacer.style.height=END*unit+innerHeight+'px'
  cam.aspect=asp;cam.updateProjectionMatrix();res();BG.asp.value=foam.u.asp.value=pg.U.asp.value=asp;HU.px.value=10/h;const r=Math.max(W/2,5)+2.5,c=sun.shadow.camera;Object.assign(c,{left:-r,right:r,top:7.5,bottom:-7.5,near:5,far:45});c.updateProjectionMatrix()
  dayLayout();fieldLayout();edgeLayout();wordsLayout();endLayout();chinLayout()
  FP=tall?{x:0,y:-.35,s:.56}:{x:W*.185,y:.75,s:.98}
  /* the wipe */
  {const p=[],hw=tall?1.2:(LH[0].y-LH[7].y)*.54,ys=tall?[3.0,1.05,-.9,-2.85]:[LH[0].y+LH[0].h/2+.1,LH[7].y+LH[7].h/2-.25],x=W/2+.6;ys.forEach((y,i)=>{const d=i%2?-1:1;for(let k=0;k<=10;k++)p.push([d*(k/10*2-1)*x,y+Math.sin(k*1.1+i)*.1])});wipe?.t.dispose();wipe=wipeMap(p,W,10,hw);wipe.p=p;foam.u.wp.value=wipe.t;foam.u.plen.value=wipe.L;foam.u.hw.value=hw}
  root.style.setProperty('--lh',h/7+'px');$$('.lanes a').forEach((a,i)=>{a.style.top=(i+1)*h/7+'px';a.style.height=h/7+'px'})}
function res(){gl.setPixelRatio(dpr);gl.setSize(w,h,false);buf.setSize(gl.domElement.width,gl.domElement.height);foam.size(Math.round(gl.domElement.width*.8),Math.round(gl.domElement.height*.8))}

/* ---------- hands ---------- */
const ptr={x:0,y:0,px:0,py:0,t:-9,on:false,down:false,sx:0,sy:0,k:0,moved:0}
const wx=x=>(x/w-.5)*W,wy=y=>(.5-y/h)*10
addEventListener('pointermove',e=>{ptr.x=wx(e.clientX);ptr.y=wy(e.clientY);ptr.t=now;ptr.on=true;if(!ptr.init){ptr.px=ptr.x;ptr.py=ptr.y;ptr.init=1}},{passive:true})
$('#gl').addEventListener('pointerdown',e=>{ptr.x=ptr.px=wx(e.clientX);ptr.y=ptr.py=wy(e.clientY);ptr.t=now;ptr.on=ptr.down=true;ptr.init=1;if(e.pointerType=='mouse')e.preventDefault();if(S>4.6&&S<5.9||S>10.2&&S<11.5)try{$('#gl').setPointerCapture(e.pointerId)}catch(x){}})
const up=()=>{ptr.down=false;if(coarse)ptr.on=false};addEventListener('pointerup',up);addEventListener('pointercancel',up);document.addEventListener('pointerleave',()=>ptr.on=false)
/* a finger on his face shaves; a finger anywhere else still scrolls */
$('#gl').addEventListener('touchstart',e=>{const t=e.touches[0],X=(wx(t.clientX)-FP.x)/FP.s,Y=(wy(t.clientY)-FP.y)/FP.s;if(S>10.3&&S<11.3&&Math.abs(X)<2.6&&Math.abs(Y)<3.6)e.preventDefault()},{passive:false})
$('#snd').onclick=e=>{const on=audio.toggle();e.target.textContent=on?'Mute':'Sound on';e.target.setAttribute('aria-pressed',on)}
let hop1=0;const goTo=s=>{hop1=1;scrollTo(0,s*unit)};$$('[data-s]').forEach(a=>a.onclick=e=>{e.preventDefault();goTo(+a.dataset.s)})
if(coarse){$('#wipe').textContent='Go on, wipe sideways.'}

/* ---------- colour ---------- */
const COL={yel:C('#f5ad00'),skn:C('#b07d62'),tur:C('#00897b'),vio:C('#1746d1'),red:C('#d3202b'),grn:C('#0b7a4b'),aqu:C('#3fb5c4'),wht:C('#e9e6df'),ink:C('#17100c')}
const slam=(a,b,mode=0,k=0,lean=0)=>{BG.a.value.copy(COL[a]);BG.b.value.copy(COL[b]);BG.mode.value=mode;BG.k.value=k;BG.lean.value=lean;BG.sk.value.set(a=='skn'?1:0,b=='skn'?1:0)}
let theme='',ink='';const paint=(c,i='#17100c')=>{const t='#'+c.getHexString();if(t!=theme)$('meta[name=theme-color]').content=theme=t;if(i!=ink)root.style.setProperty('--ink',ink=i)}
const yl=s=>lerp(-6.2,tall?11:17.5,lin(5.92,6.36,s))
function colours(s){const far=W/2+1.5;BG.hole.value.z=0
  if(s<2)slam('yel','skn',5,lerp(1.35,-.1,ss(1.4,1.76,s)));else if(s<4.62)slam('skn','skn');else if(s<6.35)slam('vio','tur',1,yl(s));else if(s<8.6)slam('vio','red',3,lerp(-far-1,far+1,ss(7.88,8.08,s)),.22)
  else if(s<11.8){slam('red','grn',2,lerp(0,W+9,lin(9.98,10.2,s)));BG.c.value.set(0,tall?-.4:-.5)}
  else if(s<13.36){slam('aqu','aqu',4);BG.c.value.set(DP.x,DP.y);BG.hole.value.set(DP.x,DP.y,ss(12.86,13.08,s)*(W+9))}
  else if(s<14.85)slam('wht','skn',6,lerp(-far,far,ss(14.42,14.66,s)));else slam('skn','skn')
  const c=s<1.45?COL.yel:s<4.6?COL.skn:s<6.1?COL.tur:s<8.0?COL.vio:s<10.08?COL.red:s<11.8?COL.grn:s<12.96?COL.aqu:s<13.26?COL.ink:s<14.5?COL.wht:COL.skn;paint(c,s>6.2&&s<11.8?'#fff':'#17100c')
  ROOM.wall.value.copy(c);tall?BG.imp.value.set(.85,1.25):BG.imp.value.set(0,3.1);HU.flat_.value.copy(c).multiplyScalar(s>14.4?.42:.5);foam.u.wall.value.copy(c);foam.u.shc.value.copy(s<4.66||s>13?COL.ink:c).multiplyScalar(.28);BG.wd.value=s>14.4?endT:helT;if(s>11.8&&s<12.96)ROOM.wall.value.set('#c9dedc');wall.visible=s<6.2||s>8.02;shM.opacity=.5}

/* ---------- 1. it grows ---------- */
let dayI=-1
function day(s,dt){const on=s<1.95;hDay.show(on);const k=s<.4?0:s<.72?1:s<1.02?2:3,L=LD[k],cv=ss(1.5,1.85,s),pop=[0,.4,.72,1.02][k];
  const g=[0,0,0,0,0,0,0,0],set=on?[0,1,2,...[[3],[4],[5],[6,7]][k]]:[],e=k?back(lin(pop,pop+.09,s)):1
  dayL.forEach((m,i)=>{const n=set.indexOf(i);m.visible=n>=0&&cv<1;if(n<0)return;const l=L[n],wob=Math.sin(now*2.1+n*1.7)*.012;pose(m.matrix,l,-cv*3-.1,{r:[-.03,.025,-.02,.03,-.03][n]+wob,k:n>2?.35+.65*e:1});hDay.u.M.value[i].copy(m.matrix);g[i]=1})
  if(!on)return;hDay.grow(g);const a=lin(-.1,1.25,s),u=hDay.u,F=L[0].F;u.ns.value=[1,1,2,3][k];u.wid.value=[.0135,.015,.03,.045][k]*(tall?.9:1);u.len.value=(.024+.022*lin(0,.4,s)+(k?.03+.17*Math.pow(lin(.4,1.25,s),1.1):0))*F;u.wild.value=1.6*lin(.5,1.3,s);u.curl.value=k?.05+.16*ss(.45,1.2,s):.03;u.freq.value=7;u.droop.value=.12*a;u.lie.value=k>1?.75:.35;u.clump.value=k?F*.09*k*.33+.25:0;u.stag.value=0;u.keep.value=k?2:.5;dayShade.value=.10+.8*ss(.35,1.1,s)
  if(k!=dayI){if(dayI>=0&&dt)audio.play('pop',.6,.8+k*.12);dayI=k}}
function edges(s){const a=s<2.4,on=a||s>15.1;hEdge.show(on&&(a||s>15.28));if(!on)return;const g=a?ss(.12,1.5,s)*.5:ss(15.25,15.9,s)*.24;hEdge.grow([1]);hEdge.u.stag.value=0;hEdge.u.len.value=.04+(a?3.0:1.1)*g;hEdge.u.zl.value.set(1,a?.3:.8);hEdge.u.curl.value=.2*g;hEdge.u.freq.value=8;hEdge.u.droop.value=.1*g;hEdge.u.wid.value=lerp(.016,small?.045:.052,ss(.02,.25,g));hEdge.u.ns.value=g>.04?3:1}

/* ---------- 2. it takes over ---------- */
let coo=0,peek=0
function field(s,dt){const on=s>1.35&&s<4.66;hField.show(on);CB.visible=on&&s>1.7;NE.visible=on&&s>2.8;SH.visible=PN.visible=BI.visible=on&&s>1.5&&s<2.2;const b=ss(1.84,2.44,s);BG.beard.value=on?ss(1.42,1.86,s)*.93:0;if(s<14)BG.sv.value.set(on?1:0,s>3.5?-99:-W/2-.5+lerp(-.1,W+4,b));if(!on)return
  hField.grow([ss(1.38,1.84,s)]);hField.u.stag.value=1.6;hField.u.len.value=lerp(tall?1.5:2.3,tall?.8:1.45,ss(1.8,2.1,s));hField.u.curl.value=.085;hField.u.freq.value=5;hField.u.wid.value=tall?.04:.052
  const rg=ss(3.3,3.55,s);hField.cut(0,-W/2-.5,0,1,0,20,lerp(-.1,W+4,b),rg>0?0:b>0?2:0);hField.u.zl.value.set(1,rg>0?rg:1);hField.u.flyK.value=.42
  /* things keep turning up in there */
  const up=i=>back(lin(1.52+i*.05,1.64+i*.05,s))*(1-ss(2.0+i*.02,2.1+i*.02,s)),k=tall?.62:1.12,put=(o,i,x,y,z,sc)=>{const u=up(i);o.position.set(x,y,lerp(-2.2,z,clamp(u,0,1.1)));o.scale.setScalar(sc)}
  put(PN,0,tall?-1.75:-W*.40,tall?-2.3:-2.6,.05,k*1.05);PN.position.z+=.22;PN.rotation.set(-.12,.4,-1.02+Math.sin(now*1.3)*.012);put(BI,1,tall?.75:W*.055,tall?1.15:-.95,.12,k*(tall?.92:1.0));BI.rotation.set(-.22,.18,.16+Math.sin(now*1.1+1)*.012);put(SH,2,tall?.5:W*.33,tall?-2.6:-1.9,.1,k*(tall?.62:.72));SH.rotation.set(-.12,-.1,(tall?-.5:-.22)+Math.sin(now*1.2+2)*.012);const sn=.17+.05*Math.sin(now*2.2);SH.a.rotation.z=sn;SH.b.rotation.z=-sn
  const pk=up(1);if(pk>.6&&peek<=.6&&dt)audio.play('pop',.7,.7);peek=pk
  const c=back(lin(1.72,1.9,s));CB.position.set(tall?-W*.2:-W*.32,(tall?3.7:3.1)+(1-c)*5,.3);CB.rotation.set(-.32,.12,(tall?.2:.30)+Math.sin(now*1.4)*.015+vel*.04);CB.scale.setScalar(tall?.44:.74)
  const p=back(lin(2.82,3.0,s));NE.position.set(tall?W*.34:W*.43,tall?-3.2:-3.0,lerp(-3.2,.28,p));NE.scale.setScalar(tall?.33:.6);NE.rotation.set(-.32,-.12,.2+(1-p)*.8);NE.egg.rotation.z=-.62+Math.sin(now*2.6)*.05*(Math.sin(now*.7)>.2?1:0);if(p>.9&&coo<.9&&dt)audio.play('boing',.4,1.5);coo=p}

/* ---------- 3. foam ---------- */
const v2=(x,y)=>new T.Vector2(x,y)
/* the brush goes first and does the wiping */
function brushAt(s,p){const inn=1-ss(4.6,4.74,s),out=ss(5.62,5.8,s),P=wipe.p,q=clamp(lerp(-.08,1.06,p))*wipe.L;let l=0,i=1;for(;i<P.length-1;i++){const d=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(l+d>q)break;l+=d}const a=P[i-1],b=P[i],k=clamp((q-l)/(Math.hypot(b[0]-a[0],b[1]-a[1])||1),0,1.3),x=lerp(a[0],b[0],k),y=lerp(a[1],b[1],k),dir=Math.sign(b[0]-a[0])||1,sc=tall?.46:.82;brushAt.d=lerp(brushAt.d||dir,dir,.12);const lean=brushAt.d;
  BR.visible=s>4.58&&s<5.82;hBr.show(BR.visible);if(!BR.visible)return;BR.scale.setScalar(sc);BR.rotation.order='ZYX';BR.rotation.set(-2.45,0,lean*-.5+Math.sin(q*3.)*.05);BR.updateMatrix();va.set(0,4.4*sc,0).applyEuler(BR.rotation);BR.position.set(x-va.x+lean*(inn+out)*0,y-va.y-(inn+out)*12,.35-va.z);BR.updateMatrixWorld();hBr.u.M.value[0].copy(BR.matrixWorld);hBr.u.len.value=6*sc;hBr.u.wid.value=.06*sc;hBr.u.comb.value.set(-lean*.16,0,0)}
function froth(s,dt){const F=foam.u,on=s>3.5&&s<6.4||s>13.18&&s<14.7;foam.m.visible=on;CAN.visible=s>3.42&&s<4.75;helL.forEach(m=>m.visible=s>4.6&&s<6.34);BR.visible=false;hBr.show(false);F.now.value=now;let hiss=0
  F.hasP.value=F.hasW.value=F.lanes.value=0;F.yl.value=F.xl.value=-99;F.base.value=-1
  if(s<4.66&&on){const u=lin(3.62,4.2,s),nx=lerp(-W/2-1.5,W/2+1.2,u),sw=ss(4.2,4.58,s);F.hasW.value=1;F.nx.value=nx;F.swell.value=.02+sw*sw*7.5;F.off.value.set(0,-sw*2.2);F.base.value=-1+ss(4.4,4.62,s)*4
    /* the spout runs along the word, squirting */
    let y=-.4;if(tall){const v=u*2;F.nx.value=99}const nr=wdT.L;const inn=1-back(lin(3.44,3.62,s)),out=ss(4.32,4.62,s);hiss=(s>3.6&&s<4.5)?1:0
    const X=tall?lerp(-W*.4,W*.4,(u*2)%1):clamp(nx,-W/2+.6,W/2-.9),Y=tall?(u<.5?1.5:-1.6):y;CAN.position.set(X+Math.sin(now*60)*.012*hiss,Y+.2+inn*11+out*13+Math.sin(u*38)*.55,1.5);CAN.scale.setScalar(tall?.56:.92);CAN.rotation.set(.36,.35+u*.5,-.40+Math.sin(u*19)*.10)
    if(tall)F.swell.value=lerp(-1.6,.03,u)+sw*sw*7.5}
  else if(s<6.4&&on){F.base.value=3;F.off.value.set(0,-2.2);const p=ss(4.74,5.62,s);F.hasP.value=1;F.prog.value=lerp(-.08,1.06,p);if(s>5.86)F.yl.value=yl(s);brushAt(s,p)}
  else if(on){F.lanes.value=7;F.off.value.set(0,0);F.base.value=lerp(-1,1.4,ss(13.2,13.36,s));F.xl.value=s>14.42?lerp(-W/2-1.5,W/2+1.5,ss(14.42,14.66,s)):-99;for(let i=0;i<7;i++)F.X.value[i]=i&&s>13.3?lane(i-1,s):-99}
  if(s>4.55&&s<6.35){helL.forEach((m,i)=>{const l=LH[i];pose(m.matrix,l,-.3)});helMat.clippingPlanes[0].constant=s>5.9?-yl(s):99}
  /* fingers */
  const act=ptr.on&&now-ptr.t<.12&&(!coarse||ptr.down)&&on,mv=Math.hypot(ptr.x-ptr.px,ptr.y-ptr.py);if(on&&dt&&(act||foam.dirty)){foam.smear(v2(ptr.px,ptr.py),v2(ptr.x,ptr.y),tall?.8:1.05,dt,s>13?.5:.045,act&&mv>.001&&mv<8?1:0);hiss=Math.max(hiss,act?clamp(mv*1.2,0,.35):0)}
  if(!on&&foam.dirty)foam.clear();foam.use();audio.hold('hiss',hiss*.5)}

/* ---------- the razor, wherever it is needed ---------- */
const eu=new T.Euler(),qa=new T.Quaternion(),va=V(),vb=V(),vc=V(),m4=new T.Matrix4();let scrape=0
/* the lower blade edge touches the page at x,y,z; the handle comes up off it at an angle and leads the way, as it should. ang 0: pulling down */
const bX=V(),bY=V(),bZ=V(),bH=V(),TH=.78
function edgeOn(o,p,n,f,sc,th=TH){bH.copy(f).multiplyScalar(Math.cos(th)).addScaledVector(n,Math.sin(th));bY.copy(bH).negate();bX.crossVectors(n,f).normalize();bZ.crossVectors(bX,bY).normalize();m4.makeBasis(bX,bY,bZ);o.visible=true;o.quaternion.setFromRotationMatrix(m4);o.position.copy(p).addScaledVector(bY,.16*sc).addScaledVector(bZ,1.17*sc);o.scale.setScalar(sc)}
function blade(x,y,z,ang,sc,o=RZ,th){edgeOn(o,va.set(x,y,z),vb.set(0,0,1),vc.set(Math.sin(ang),-Math.cos(ang),0),sc,th)}

/* ---------- 4. the chin ---------- */
function mountain(s,dt){const on=s>6.05&&s<8.35;CN.visible=on;hTim.show(on);hChin.show(on);timL.forEach(m=>m.visible=on);if(s>5.84&&s<6.42){const sc=(W+(tall?.35:1.7))/4.2;RC.visible=true;RC.rotation.set(1.28,0,0);RC.scale.setScalar(sc);RC.position.set(0,yl(s)-1.12*sc-.1,.6);scrape=1}if(!on)return
  const rise=(1-back(lin(6.3,6.5,s)))*9,drop=ss(7.84,8.08,s),gy=-rise-drop*drop*16-ss(6.9,7.8,s)*.35;CN.position.set(0,gy,-4);hChin.u.M.value[0].makeTranslation(0,gy,-4);CN.U.bounce.value.copy(COL.vio)
  const u=lin(6.95,7.72,s),half=tall?1.2:W*.165,go=lerp(-2.6,8.6,u*(.55+.45*u));CN.U.half_.value=half;CN.U.go.value=go;hChin.cut(0,0,-3,0,1,half,go+3.1,u>0?1:0);hChin.u.len.value=tall?.8:1.25;hChin.u.wid.value=tall?.011:.0155;hChin.u.curl.value=.045;hChin.u.freq.value=4;hChin.u.lie.value=.5;hChin.grow([lin(6.3,6.62,s)]);hChin.u.flyK.value=.75
  /* the letters are planted on the ridge until they are not */
  const hit=lin(6.86,7.02,s);hTim.grow([1]);hTim.u.lie.value=.7;hTim.u.len.value=.17*LT[0].F;hTim.u.curl.value=.12;hTim.u.stag.value=0
  timL.forEach((m,i)=>{const l=LT[i],n=tall?3:6,j=i%n,row=tall&&i>2?1:0,cx=l.x+l.w/2,gr=tall?(row?CH.top(0)-1.75:CH.T+.3):CH.top(cx)*.5+CH.T*.42+.5,base=gr-.45+gy;const sd=cx<0?-1:1,ds=Math.abs(cx)/(W/2),t0=6.9+ds*.16+row*.1,f=lin(t0,t0+.34,s),fall=f*f;const pop=back(lin(6.4+i*.02,6.54+i*.02,s));const r=-sd*fall*1.75*(1+.2*j)+Math.sin(now*3+i)*.008;m4.identity();pose(m.matrix,{...l,x:l.x,y:base},row?-.2:-3.2,{r,x:sd*fall*(1.8+j*.25),y:-(1-pop)*3-fall*fall*7*(row?1:.9)+Math.sin(f*PI)*1.2,rx:fall*1.2,k:1});hTim.u.M.value[i].copy(m.matrix)})
  if(u>0&&s<8.3){const v=clamp(go/10,-.3,1.2),q=Math.max(0,v),sc=half*2*1.04/4.2;CH.at(0,q,va);CH.nor(0,q,vb).clone();va.add(CN.position);if(go<0){va.y-=go*3;va.z-=go*1.2}va.y-=drop*26;vc.set(0,-2*CH.H*q-7,CH.D).normalize();vb.crossVectors(vc,bX.set(1,0,0)).normalize();if(vb.z<0&&vb.y<0)vb.negate();edgeOn(RZ,va,vb,vc,sc,.62);scrape=Math.max(scrape,clamp(Math.abs(vel)*.8))}
  if(hit>0&&hit<1&&dt&&vel>0&&!mountain.t){mountain.t=1;audio.play('thud',.9)}if(s<6.8)mountain.t=0}

/* ---------- 5. smooth ---------- */
let mooed=0
function moo(s,dt){const on=s>8.0&&s<10.25;hMoo.show(on);const cow=ss(9.32,9.5,s),pt=ss(9.42,9.62,s);BL.visible=on&&cow>0;mooL.forEach(m=>m.visible=on);if(!on)return;cowU.value=pt;const inn=lin(8.02,8.28,s),out=ss(9.98,10.2,s)
  const map=[-1,0,1,2,-1,-1];LM.forEach((l,i)=>{const t=map[i];let L=l;if(t>=0&&cow>0){const b=LMO[t];L={...l,x:lerp(l.x,b.x,cow),y:lerp(l.y,b.y,cow),w:lerp(l.w,b.w,cow),h:lerp(l.h,b.h,cow),F:lerp(l.F,b.F,cow)};L.st=L.h/L.F}const chew=t>=0?Math.sin(now*3.4+t*2)*.035*pt:0;pose(hMoo.u.M.value[i],L,-.4,{r:chew+Math.sin(i*2.1)*.02,y:out*-13*(1+i*.05)+Math.sin(now*3.4+i)*.05*pt});const G=back(lin(i*.05,i*.05+.7,inn));mooL[i].visible=G>.02&&(i&&i<4||cow<=0);mooL[i].matrix.copy(hMoo.u.M.value[i]);mooL[i].matrix.multiply(m4.makeScale(1,Math.max(.001,G),1))})
  hMoo.grow([0,1,2,3,4,5].map(i=>back(lin(i*.05,i*.05+.7,inn))));hMoo.u.len.value=lerp((tall?.15:.20)*LM[0].F,.075*LMO[0].F,cow);hMoo.u.wild.value=lerp(.8,.15,cow);hMoo.u.ps.value=tall?2.1:1.05;hMoo.u.curl.value=lerp(.12,.05,cow);hMoo.u.freq.value=6;hMoo.u.lie.value=.7;hMoo.u.droop.value=.06;hMoo.u.stag.value=.5;hMoo.u.patchy.value=pt;hMoo.u.flyK.value=.42
  /* two strokes, both too enthusiastic */
  const S0=LM[0],A=LM[4],B=LM[5],a=lin(8.74,8.96,s),b=lin(9.06,9.28,s),g=.05*S0.F,top=S0.y+S0.h+.7,len=S0.h+1.3
  hMoo.cut(0,S0.x+S0.w/2-g*.5,top,0,-1,S0.w/2+g*1.4,a*len,a>0?1:0,.2,Math.max(0,s-8.96)*8)
  const X1=B.x+B.w+.7,L2=X1-A.x+.3;if(tall)hMoo.cut(1,X1,A.y+A.h/2,-1,0,A.h/2+.12,b*L2,b>0?1:0,.2,Math.max(0,s-9.28)*8);else hMoo.cut(1,(A.x+B.x+B.w)/2,top,0,-1,(B.x+B.w-A.x)/2+g*1.4,b*len,b>0?1:0,.2,Math.max(0,s-9.28)*8)
  mooL[0].material.clippingPlanes[0].constant=a>0?top-a*len:99;for(const i of[4,5]){const P=mooL[i].material.clippingPlanes[0];if(tall)P.normal.set(-1,0,0);else P.normal.set(0,-1,0);P.constant=b>0?(tall?X1-b*L2:top-b*len):99}
  if(s>8.42&&s<9.5){const e0=1-ss(8.45,8.74,s),lf=ss(8.96,9.06,s),e1=ss(9.28,9.44,s),sc0=(S0.w+g*2.8)/3.9,sc1=tall?(A.h+.3)/3.9:(B.x+B.w-A.x+g*2.8)/3.9
    const p0=[S0.x+S0.w/2,top-a*len+e0*9],p1=tall?[X1-b*L2-e1*9,A.y+A.h/2]:[(A.x+B.x+B.w)/2,top-b*len-e1*16];const wob=a>0&&a<1||b>0&&b<1?Math.sin(now*50)*.006:0
    blade(lerp(p0[0],p1[0],lf),lerp(p0[1],p1[1],lf)+Math.sin(lf*PI)*2.4,-.35+Math.sin(lf*PI)*2,tall?lerp(0,-PI/2,lf)+wob:wob,lerp(sc0,sc1,lf));if(a>0&&a<1||b>0&&b<1)scrape=1}
  if(cow>0){const M=LMO[0],P=LMO[2],bo=back(lin(9.44,9.6,s)),dy=-out*13,j=Math.sin(now*3.4)*.05,k=tall?.62:.88;BL.position.set(M.x+M.w*(tall?.8:.79),M.y+(tall?.55:.75)+dy+j+(1-bo)*9,.35);BL.scale.setScalar(k);BL.rotation.set(0,0,Math.sin(now*3.4)*.16+vel*.2);BL.cl.rotation.z=Math.sin(now*3.4-.9)*.3}
  if(pt>.5&&!mooed&&dt)audio.play('moo',1);mooed=pt>.5}

/* ---------- 6. the man ---------- */
let own=0,auto=0,regrow=-9,said='',rz={x:0,y:0,a:0},lastCut=-9
const SAY=['Drag the razor. He trusts you.']
function say(){const f=lft.map((v,i)=>v/tot[i]),side=Math.min(f[0],f[1]),far=Math.max(f[0],f[1]);let t=SAY[0];if(own){if(far<.12&&f[2]<.12)t='An egg. You’ve made an egg.';else if(far<.2&&f[2]>.55)t='Someone’s uncle. Stop there.';else if(f[2]<.35&&side>.7)t='Bold. Nobody asks for that one.';else if(side<.5&&far>.55)t='Half a beard. He has a wedding at six.';else t='Lovely. Keep going.'}if(t!=said)$('#say').textContent=said=t}
$('#regrow').onclick=()=>{const a=hMan.a.mk.array;for(let i=0;i<hMan.n;i++){a[i*4+3]=9;cutAt[i]=0}hMan.a.mk.needsUpdate=true;lft=[...tot];regrow=now;own=0;auto=0;audio.play('boing',.5)}
$('#auto').onclick=()=>{auto=now||.001;autoK=(autoK+1)%5};let autoK=-1
function shaveAt(x,y,hw,hh){const X=(x-FP.x)/FP.s,Y=(y-FP.y)/FP.s,a=hMan.a.root.array,m=hMan.a.mk.array;let n=0;for(let i=0;i<hMan.n;i++){if(m[i*4+3]>50)continue;const dx=a[i*3]-X,dy=a[i*3+1]-Y;if(Math.abs(dx)<hw&&Math.abs(dy)<hh){m[i*4+3]=100+now;lft[ZN[i]]--;n++}}if(n){hMan.a.mk.needsUpdate=true;own=1;lastCut=now;if(n>3)audio.play('snip',.4)}return n}
/* where the jaw is, for a spot on the screen */
function jawAt(X,Y,o){Y=clamp(Y,-3.85,.9);let a=0,b=1.5;for(let i=0;i<14;i++){const m=(a+b)/2;jaw(m,Y,o);o.x<Math.abs(X)?a=m:b=m}return jaw(a*Math.sign(X||1),Y,o)}
const j0=V(),j1=V(),j2=V(),j3=V()
function man(s,dt){const on=s>10.0&&s<11.8;FC.visible=on;hMan.show(on);if(!on){if(own&&s<9.6)$('#regrow').onclick();return}
  const e=back(lin(10.04,10.32,s)),rg=clamp((now-regrow)/1.1);const jig=now-lastCut<.25?Math.sin(now*70)*.008:0;FC.position.set(FP.x+jig,FP.y-(1-e)*12,0);FC.scale.setScalar(FP.s);FC.rotation.set(0,0,Math.sin(now*.8)*.008);FC.updateMatrix();hMan.u.M.value[0].copy(FC.matrix)
  hMan.grow([rg]);hMan.u.stag.value=rg<1?.6:0;hMan.u.len.value=1.0*FP.s;hMan.u.curl.value=.10;hMan.u.freq.value=6;hMan.u.droop.value=.05;hMan.u.flyK.value=.5;hMan.u.wid.value=.036*(tall?.72:1);hMan.u.ao.value=.3
  /* scrolling takes the first stripe for you */
  const hw=tall?.85:.8,u=ss(10.42,10.62,s),sx=FP.x-1.55*FP.s,sy=FP.y+1.15*FP.s,sl=4.9*FP.s;hMan.u.mkOn.value=0;hMan.cut(0,sx,sy,0,-1,hw*FP.s,u*sl+Math.max(0,s-10.62)*30,u>0&&!regrowOn()?1:0,.1)
  const hand=ptr.on&&(ptr.down||!coarse&&now-ptr.t<4)&&s>10.55&&s<11.5&&ptr.x>(tall?-9:-W*.14);let tx,ty,press=0
  if(auto){const k=lin(0,1.1,now-auto);const P=[[0,1,-3.9],[1.5,1,-3.6],[-2.5,1,-3],[2.7,1,-3],[-1,1,-3.9]][autoK];tx=FP.x+P[0]*FP.s;ty=FP.y+lerp(P[1],P[2],k)*FP.s;press=1;if(k>=1)auto=0}
  else if(hand){tx=ptr.x;ty=ptr.y;press=ptr.down?1:0}else if(s<10.68&&u<1){tx=sx;ty=sy-u*sl+(1-ss(10.28,10.42,s))*8;press=0}else{tx=FP.x+(tall?1.9:3.8)*FP.s;ty=FP.y-(tall?3.4:.6)*FP.s}
  const ox=rz.x,oy=rz.y,f=1-Math.exp(-dt*(press||hand?30:9));if(s<10.68&&!hand&&!auto){rz.x=tx;rz.y=ty}else{rz.x=lerp(rz.x,tx,f);rz.y=lerp(rz.y,ty,f)}
  if(press&&dt){const n=Math.max(1,Math.ceil(Math.hypot(rz.x-ox,rz.y-oy)/.2));let c=0;for(let i=1;i<=n;i++)c+=shaveAt(lerp(ox,rz.x,i/n),lerp(oy,rz.y,i/n),hw,.3);if(c>2)scrape=.8}
  /* lay the edge on the jaw, tipped the way the jaw is */
  const sc=hw*2.12*FP.s/4.0,X=(rz.x-FP.x)/FP.s,Y=(rz.y-FP.y)/FP.s,E=.12;jawAt(X,Y,j0);jawAt(X+E,Y,j1);jawAt(X,Y+E,j2);j1.sub(j0);j2.sub(j0);j3.crossVectors(j1,j2).normalize();if(!(j3.z>0))j3.set(0,0,1);j3.z+=.35;j3.normalize();const dx=rz.x-ox;rz.a=lerp(rz.a,clamp(-dx*1.6,-.4,.4)-j3.x*.25,.15);vc.set(Math.sin(rz.a),-1,0);vc.addScaledVector(j3,-vc.dot(j3)).normalize();rz.n=rz.n||j3.clone();rz.n.lerp(j3,1-Math.exp(-dt*18)).normalize();vc.addScaledVector(rz.n,-vc.dot(rz.n)).normalize();const lift=press||s<10.68&&u<1?.02:.42;va.set(rz.x,rz.y+jig,j0.z*FP.s).addScaledVector(rz.n,lift*FP.s);edgeOn(RZ,va,rz.n,vc,sc,.66);say()}
const regrowOn=()=>now-regrow<1.1&&regrow>0||regrow>0&&!own

/* ---------- 7. the plughole ---------- */
let gl_=0,hop=0
function sink(s,dt){const on=s>=11.8&&s<13.36;JT.visible=DR.visible=TP.visible=on;hGlug.show(on);const t=lin(11.46,11.8,s)*.76;pg.U.tw.value=s<11.8&&t>0?t:0;pg.U.c.value.set(DP.x,DP.y);audio.hold('water',on?.5:t*.35);if(!on)return
  const sc=tall?.62:.95,gone=lin(12.8,13.0,s);DR.position.set(DP.x,DP.y,-.55);DR.scale.setScalar(sc);DR.bars.rotation.z=gone*4;DR.bars.position.z=gone*9;DR.bars.position.y=gone*gone*9
  const e=back(lin(11.84,12.0,s)),ty=tall?2.15:3.75,ts=tall?.55:.9;TP.scale.setScalar(ts);const ta=tall?-.96:0,ax=tall?1.3+((1-e)*5+gone*6):0,ay=tall?1.6+((1-e)*3.5+gone*4):ty+(1-e)*9+gone*11;TP.position.set(DP.x+ax,DP.y+ay,.6);TP.rotation.z=JT.rotation.z=ta;TP.knob.rotation.z=gone*6;JT.visible=e>.98&&gone<.05;JT.scale.setScalar(ts);JT.position.set(DP.x+ax,DP.y+ay,.6+1.1*ts);JT.u.now.value=now
  const gr=lin(11.88,12.1,s),u=lin(12.36,12.92,s);hGlug.grow([0,1,2,3].map(i=>back(clamp(gr*1.6-i*.15))).concat([gr]));hGlug.u.len.value=.17*LG[0].F;hGlug.u.wild.value=.8;hGlug.u.curl.value=.13;hGlug.u.freq.value=6;hGlug.u.stag.value=.3;hGlug.u.swirl.value.set(DP.x,DP.y,u*u*(3-2*u)*1.35+.0001);hGlug.u.wid.value=small?.022:.026
  const k=Math.floor(u*6);if(k!=gl_&&dt&&u>0&&u<1)audio.play('glug',.8,.8+k*.08);gl_=k
  /* it moved */
  if(s>12.9){const p=back(lin(12.98,13.1,s));NE.visible=p>0;NE.position.set(DP.x+(tall?.05:.1),DP.y+lerp(-1.2,.1,p),lerp(-6,.7,p));NE.scale.setScalar((tall?.6:.95)*clamp(.3+.7*p,.3,1.1));NE.rotation.set(-.3+(1-p)*.8,-.1,.2+(1-p)*2);NE.egg.rotation.z=-.62+Math.sin(now*9)*.10*Math.max(0,Math.sin(now*1.6));if(p>.6&&hop<.6&&dt)audio.play('boing',.4,1.5);hop=p}}

/* ---------- 8. the race ---------- */
const SP=[1.0,.86,1.18,.74,1.05,.92],lane=(i,s)=>{const u=lin(13.4,14.14,s),v=u*(.35+.65*u)*SP[i]*1.36;return lerp(-W/2-1.6,W/2+5,Math.min(1.15,v))}
const lanesEl=$('.lanes'),laneA=$$('.lanes a')
function race(s){const on=s>13.3&&s<14.66;lanesEl.style.visibility=on&&s<14.6?'visible':'hidden';minis.forEach(m=>m.visible=on);if(!on)return;const gone=lerp(-W/2-1.5,W/2+1.5,ss(14.42,14.66,s))
  minis.forEach((m,i)=>{const x=lane(i,s),y=5-(i+1.5)*10/7;const sc=10/7/4.2*.97;blade(x,y,-.3,PI/2+Math.sin(now*9+i)*.01,sc,m,.5);const px=((x-1.75*sc)/W+.5)*w;laneA[i].style.setProperty('--x',clamp(px,0,w)+'px')});if(s>13.3&&s<14.1)scrape=Math.max(scrape,clamp(Math.abs(vel)));lanesEl.style.clipPath=s>14.4?`inset(0 0 0 ${clamp((gone/W+.5)*w,0,w)}px)`:'none'}

/* ---------- 9. tomorrow ---------- */
let ping=0
function bald(s,dt){const on=s>14.42;hOne.show(on&&s>14.9&&s<15.5);hEnd.show(on&&s>15.15);if(!on)return;const g=back(lin(14.96,15.1,s));hOne.u.M.value[0].makeTranslation(tall?-.5:-1.5,-3.75,-.6);hOne.u.ao.value=1;PO.visible=hOne.m.visible;PO.position.set(tall?-.5:-1.5,-3.72,-.59);PO.scale.set(.26,.17,1).multiplyScalar((tall?.75:1)*Math.min(1,g));hOne.grow([1]);hOne.u.stag.value=0;hOne.u.len.value=(tall?7.4:8.4)*Math.max(0,g)*(1-ss(15.3,15.5,s)*.96);hOne.u.wid.value=tall?.075:.11;hOne.u.curl.value=.035;hOne.u.freq.value=9;hOne.u.comb.value.set(.12,-.02,0)
  if(g>.5&&!ping&&dt)audio.play('boing',.9);ping=g>.5
  hEnd.grow([lin(15.18,15.84,s)]);hEnd.u.stag.value=2.2;hEnd.u.len.value=lerp(.04,.115,ss(15.45,16,s))*hEnd.L[0].F;hEnd.u.wid.value=small?.02:.019;BG.beard.value=(tall?.75:.55)*ss(15.3,15.95,s);BG.sv.value.set(-1,0);hEnd.u.curl.value=.07;hEnd.u.clump.value=0}

/* ---------- run ---------- */
const caps=$$('[data-in]').map(e=>({e,a:+e.dataset.in,b:+e.dataset.out,o:-1}));let nF=0,slow=0,pS=0
function frame(t,once){
  if(!once)requestAnimationFrame(frame);if(document.hidden||scrollY>spacer.offsetHeight+innerHeight*.2){last=t;return}
  const raw=(t-last)/1000,dt=clamp(raw,0,.05);last=t;now+=dt;const goal=clamp(scrollY/unit,0,END),far=Math.abs(goal-S),jump=far>1.4&&hop1||far>7;hop1=0;let ds=clamp((goal-S)*(1-Math.exp(-dt*10)),-5*dt,5*dt);/* even a wild flick stays under three colour slams a second */S=jump?goal:S+ds;const s=S;vel=lerp(vel,dt&&!jump?clamp((s-pS)/dt,-4,4):0,.2);pS=s
  ptr.sx=lerp(ptr.sx,ptr.on?ptr.x/W*2:0,1-Math.exp(-dt*4));ptr.sy=lerp(ptr.sy,ptr.on?ptr.y/5:0,1-Math.exp(-dt*4));ptr.k=lerp(ptr.k,ptr.on&&now-ptr.t<2&&!(s>9.9&&s<11.9)?1:0,1-Math.exp(-dt*6))
  HU.now.value=BG.now.value=now;HU.vel.value=vel;HU.ptr.value.set(ptr.x,ptr.y,tall?.8:1.15,ptr.k)
  PO.visible=RZ.visible=RC.visible=false;scrape=0;colours(s);day(s,dt);edges(s);field(s,dt);froth(s,dt);mountain(s,dt);moo(s,dt);man(s,dt);sink(s,dt);race(s);bald(s,dt)
  audio.hold('scrape',scrape*.7);ptr.px=ptr.x;ptr.py=ptr.y
  cam.position.set(ptr.sx*.45*(s>10&&s<11.9?.2:1),ptr.sy*.25,D);cam.lookAt(0,0,0)
  for(const c of caps){const o=Math.min(ss(c.a,c.a+.07,s),1-ss(c.b-.06,c.b,s));if(Math.abs(o-c.o)>.004||o==0&&c.o!=0||o==1&&c.o!=1){c.o=o;c.e.style.opacity=o.toFixed(3);c.e.style.visibility=o>.02?'visible':'hidden'}}
  if(sun.shadow.map){HU.smap.value=sun.shadow.map.depthTexture;HU.smat.value.copy(sun.shadow.matrix)}gl.setRenderTarget(buf);gl.setClearColor(0,1);gl.clear();gl.render(scene,cam);gl.setRenderTarget(null);gl.render(pg.s,cam)
  if(nF++>90&&raw<.2){slow=lerp(slow,raw,.03);if(slow>.021&&dpr>.75){dpr=Math.max(.75,dpr*.85);slow=.012;res()}}
  if(nF==2)root.classList.add('go');window.__stat={n:nF,dpr,tri:gl.info.render.triangles,s:S,lft}}
fit();addEventListener('resize',fit);document.fonts.ready.then(edgeLayout);S=pS=clamp(scrollY/unit,0,END)
for(const o of solids)o.visible=true;for(const x of ALL)x.show(true);foam.m.visible=true;foam.use();gl.compile(scene,cam)
if(location.hash){const a=$(`[data-s][href="${location.hash}"]`);if(a)goTo(+a.dataset.s)}
requestAnimationFrame(frame);window.__go=goTo;window.__fp=()=>({...FP,W,h,w})
}
