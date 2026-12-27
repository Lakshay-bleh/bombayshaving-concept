import './style.css'
import * as T from 'three'
import {Hair,HU,R,fitRows,place,Dist,hairWord,pose,home,letterGeo} from './hair.js'
import {lumps,Foam,wipeMap} from './foam.js'
import {C,V,plastic,razor,can,comb,pigeon,eye,face,flag,drain,tap,horns,bell,ext,rr,flat} from './things.js'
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
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.toneMapping=T.NoToneMapping;gl.localClippingEnabled=true
const scene=new T.Scene(),D=5/Math.tan(12*PI/180),cam=new T.PerspectiveCamera(24,1,2,80)
{const s=new T.Scene(),q=(c,i,x,y,z,a,b)=>{const m=new T.Mesh(new T.PlaneGeometry(a,b),new T.MeshBasicMaterial({color:C(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
 s.background=C('#cfc8d6');q('#fff',5.5,-6,7,6,5,4);q('#fff',3,3,3,10,3,9);q('#fff',2.6,-5,-2,9,1.2,8);q('#ffe9d0',3,9,2,2,3,9);q('#1c1030',1,0,-8,4,16,5);q('#1c1030',1,6,1,9,1.6,10);q('#fff',2,0,9,-2,12,2);q('#1c1030',1,-1.5,6,9,2,4)
 const pm=new T.PMREMGenerator(gl);scene.environment=pm.fromScene(s,.02).texture;scene.environmentIntensity=.8;pm.dispose()}
const sun=new T.DirectionalLight('#fff6e8',2.5);sun.castShadow=true;sun.shadow.mapSize.setScalar(small?1024:2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=2;sun.position.set(-9,12,17);scene.add(sun,sun.target)
const bg=backdrop();scene.add(bg)
const shM=new T.ShadowMaterial({color:'#12051f',opacity:.42,depthWrite:false}),wall=new T.Mesh(new T.PlaneGeometry(60,30),shM);wall.position.z=-.6;wall.receiveShadow=true;wall.renderOrder=-5;scene.add(wall)
const lump=lumps(gl),foam=new Foam(gl,scene,lump)

/* ---------- heads of hair ---------- */
const q=small?.5:1
const hDay=new Hair(scene,small?7000:13000,{seg:7}),hEdge=new Hair(scene,small?2600:5200,{seg:8}),hField=new Hair(scene,small?11000:26000,{seg:5}),hTim=new Hair(scene,small?4000:7000,{seg:4,shadow:false}),hChin=new Hair(scene,small?330:620,{seg:5,shadow:false}),hMoo=new Hair(scene,small?8500:16000,{seg:7}),hMan=new Hair(scene,small?4200:6500,{seg:6,shadow:false}),hGlug=new Hair(scene,small?6500:11000,{seg:6}),hEnd=new Hair(scene,small?9000:20000,{seg:4}),hOne=new Hair(scene,1,{seg:40})
const ALL=[hDay,hEdge,hField,hTim,hChin,hMoo,hMan,hGlug,hEnd,hOne]
for(const x of ALL){x.u.wid.value*=small?1.25:1}

/* ---------- words ---------- */
const solid=(t,mat,z=0,d=.16)=>[...t].filter(c=>c!=' ').map(c=>{const m=new T.Mesh(letterGeo(c,d),mat);m.castShadow=m.receiveShadow=true;m.visible=false;m.matrixAutoUpdate=false;scene.add(m);return m})
const DAYS=['1','4','9','40'],dayMat=plastic('#ff2238',.4),dayL=solid('DAY149'+'40',dayMat)
hairWord(hDay,'DAY14940',small?900:2100,{group:[0,1,2,3,4,5,6,7]});hDay.u.wid.value=small?.06:.05
const timMat=plastic('#ffd000',.35),timL=solid('TIMBER',timMat,0,.3);hairWord(hTim,'TIMBER',small?60:170,{er:.03});hTim.u.wid.value=.06
hairWord(hMoo,'SMOOTH',small?1700:3300,{er:.055,out:.7});hMoo.u.wid.value=small?.045:.05
const helMat=plastic('#ff2a7a',.28,{clippingPlanes:[new T.Plane(V(0,1,0),99)]}),helL=solid('HELLO,HANDSOME.',helMat,0,.24),eyes=[eye(.5,'#1f35ff'),eye(.5,'#1f35ff')];eyes.forEach(e=>{e.traverse(m=>{if(m.material){m.material=m.material.clone();m.material.clippingPlanes=helMat.clippingPlanes}});scene.add(e)})

/* ---------- solid things ---------- */
const RZ=razor();scene.add(RZ);
/* engraved on the strip for whoever is about to be run over */
const CU=new T.Group();{const b=fitRows([['CHIN UP.']],3.2,.175,.1,.09,1),L=place(b,0,.64,.1,.09);for(const l of L){const m=new T.Mesh(letterGeo(l.c,.05,0),new T.MeshBasicMaterial({color:'#120a26',transparent:true}));m.matrixAutoUpdate=false;pose(m.matrix,l,.42);m.renderOrder=21;CU.add(m)}RZ.add(CU)}
const CAN=can();scene.add(CAN)
const CB=comb(),PG=pigeon(),PK=[-1,1].map(q=>{const e=eye(1,'#c9ff1c');e.q=q;scene.add(e);return e});PG.traverse(m=>{});scene.add(CB,PG)
const coral=plastic('#ff8a4d',.6,{clearcoat:.1}),CN=chin(coral,lump);scene.add(CN);const FL=flag();CN.add(FL)
const FC=face();scene.add(FC);document.fonts.load('150px Slab').then(FC.draw);FC.draw()
const HN=horns(),BL=bell(),MZ=new T.Mesh(ext(rr(1,1,.42),.1,.06),plastic('#ff9fc0',.4));MZ.castShadow=MZ.receiveShadow=true;
const NS=[0,1].map(()=>new T.Mesh(new T.CircleGeometry(.5,40),flat("#3a0a2a")));scene.add(HN,BL,MZ,...NS)
const DR=drain(),TP=tap();scene.add(DR,TP)
const RS_=razor({short:1}),minis=Array.from({length:6},()=>{const g=RS_.clone();scene.add(g);return g})
const solids=[RZ,CAN,CB,PG,CN,FC,HN,BL,MZ,...NS,DR,TP,...minis,...PK,...eyes,...helL,...dayL,...timL]

/* ---------- layout ---------- */
let unit=1,lw=0,S=0,now=0,last=0,vel=0,LD=[],LT=[],LM=[],LMO=[],LH=[],LG=[],wdT=null,FP={},DP=V(),wipe
const top5=()=>5-(tall?.95:1.05)*(tall?844/h:768/h)*1.0
function dayLayout(){LD=DAYS.map(d=>place(fitRows(tall?[['DAY',d]]:[['DAY'+d]],tall?W*.88:W*.84,tall?7.4:6.6,.12,.07,1.9),0,tall?-.1:-.35,.12))}
function fieldLayout(){const b=fitRows(tall?[['HE','LP.']]:[['HELP.']],W*.8,tall?6.2:6,.12,.1,1.7),L=place(b,0,-.2,.12,.1),d=new Dist(L,W,10,14);const n=Math.min(hField.max,Math.round((W+3)*11.6*(small?165:78)));hField.reset();const g=1.32471795724,rn=hField.a.rn.array
  for(let i=0;i<n;i++){const x=(((i/g+.5)%1)-.5)*(W+3),y=(((i/(g*g)+.5)%1)-.5)*11.6+.5;const a=-PI/2+1.15*Math.sin(x*.42+1+Math.sin(y*.5))*Math.cos(y*.33-.4)+R(.5,-.5),dz=R(.75,.3);hField.add(x,y,-.5,Math.cos(a),Math.sin(a),dz,0,d.at(x,y));const e=1-Math.max(Math.abs(x)/(W/2+1.5),Math.abs(y-.5)/5.8);rn[i*4+1]=clamp(e*.95+R(.12,-.05))}
  hField.done()}
function edgeLayout(){hEdge.reset();const P=(x,y,dx,dy,l)=>{const j=.5,a=dx+R(j,-j),b=dy+R(j,-j),c=R(.7,.15),k=Math.hypot(a,b,c);hEdge.add(x,y,-.52,a/k,b/k,c/k,0,l)}
  const n=Math.min(hEdge.max-(small?900:1700),Math.round((W*2+20)*(small?42:40)));for(let i=0;i<n;i++){const u=R(W*2+20);if(u<W)P(u-W/2,4.62+R(.5),0,-1,9);else if(u<W*2)P(u-W*1.5,-5.1-R(.2),0,1,9);else if(u<W*2+10)P(-W/2-R(.2),u-W*2-5,1,0,9);else P(W/2+R(.2),u-W*2-15,-1,0,9)}
  /* even the buttons */
  const B=$$('.top a,.top button').map(e=>e.getBoundingClientRect()).filter(r=>r.width);const per=B.reduce((a,r)=>a+r.width+r.height,0);const m=small?850:1600;for(const r of B){const k=Math.round(m*(r.width+r.height)/per),X0=(r.left/w-.5)*W,X1=(r.right/w-.5)*W,Y1=5-r.top/h*10,Y0=5-r.bottom/h*10;for(let i=0;i<k;i++){const u=R(r.width*2+r.height*2);if(u<r.width)P(R(X1,X0),Y1-.05,0,1,-1);else if(u<r.width*2)P(R(X1,X0),Y0+.05,0,-1,-1);else P(R()>.5?X0+.05:X1-.05,R(Y1,Y0),R()>.5?1:-1,0,-1)}}hEdge.done()}
function wordsLayout(){
  LT=tall?[...place(fitRows([['TIM']],W*.86,1.9,.1,.06,1.5),0,3.0),...place(fitRows([['BER']],W*.86,1.9,.1,.06,1.5),0,1.0)]:place(fitRows([['TIMBER']],W*.84,3.1,.1,.1,1.5),0,3.0)
  LM=place(fitRows(tall?[['SM','OO','TH']]:[['SMOOTH']],W*(tall?.9:.9),tall?7.5:6.0,.07,.1,2.1),0,-.2,.07,.1);home(hMoo,LM)
  LMO=place(fitRows(tall?[['M','OO']]:[['MOO']],W*(tall?.84:.7),tall?5.6:5.4,.07,.14,1.5),0,tall?-.35:-.7,.07,.14)
  LH=place(fitRows(tall?[['HELLO,','HAND','SOME.']]:[['HELLO,','HANDSOME.']],W*.86,tall?6.2:7.0,.13,.07,1.5),0,tall?.1:-.3,.13)
  LG=place(fitRows(tall?[['GL','UG']]:[['GL','UG']],W*(tall?.84:.4),tall?4.0:7.2,.1,.08,1.3),tall?0:-W*.255,tall?1.75:-.4,.1,.08)
  const P=place(fitRows(tall?[["PSS","SST"]]:[["PSSSST"]],W*.88,tall?5.6:5.6,.2,.2,2),0,-.6,.2,.2),dd=new Dist(P,W,10,small?20:16);wdT?.dispose();foam.u.wd.value=wdT=dd.tex();wdT.L=P
  DP=tall?V(0,-2.95):V(W*.23,-1.0)
  /* the letters, then all the loose stuff going round with them */
  hairWord(hGlug,'GLUG',small?1700:2300,{er:.055,out:.7});for(let i=0,n=small?1500:2600;i<n;i++){const a=R(PI*2),r=2.2+Math.pow(R(),.7)*8.5,x=DP.x+Math.cos(a)*r,y=DP.y+Math.sin(a)*r;hGlug.add(x,y,-.45,-Math.sin(a)+R(.3,-.3),Math.cos(a)+R(.3,-.3),.12,4)}hGlug.done();hGlug.u.M.value[4].identity()
  LG.forEach((l,i)=>pose(hGlug.u.M.value[i],l,-.45,{r:[-.05,.06,.05,-.07][i]}))}
function endLayout(){const L=place(fitRows(tall?[['SEE','YOU','TOMO','RROW.']]:[['SEE YOU','TOMORROW.']],W*.88,tall?7.4:6.9,.13,.07,1.6),0,tall?.1:-.1,.13),d=new Dist(L,W,10,20);hEnd.reset();const n=hEnd.max;let i=0,t=0;const k=.8;while(i<n&&t++<n*9){const x=R(W/2+.3,-W/2-.3),y=R(5.2,-5.2),e=d.at(x,y),inn=e<-.035*L[0].F;if(!inn&&(e<.06*L[0].F||R()>.035))continue;const a=R(PI*2);hEnd.add(x,y,-.58,Math.cos(a)*.4,Math.sin(a)*.4-.25,.9,0,e);hEnd.a.rn.array[i*4+1]=inn?clamp(.12+.8*((x/W+.5)*.6+(5-y)/10*.4)):R();i++}hEnd.done();hEnd.u.zl.value.set(.42,1);hEnd.L=L}
function chinLayout(){CH.fit(tall,W);const hw=W/2+1.2;CN.fit(hw);CN.hw=hw;hChin.reset();const p=V(),n=V();for(let i=0;i<hChin.max;i++){const x=R(hw,-hw),v=.2+Math.sqrt(R(1.0,0))*.78;CH.at(x,v,p);CH.nor(x,v,n);n.y+=.55;n.normalize();hChin.add(p.x,p.y,p.z,n.x+R(.2,-.2),n.y,n.z+R(.2,-.2),0,9,x,v*10)}hChin.done();hChin.u.mkOn.value=1}
/* the man's hair: 0 beard, 1 moustache, 2 left brow, 3 right brow, 4 top */
const ZN=new Uint8Array(hMan.max),cutAt=new Float32Array(hMan.max),tot=[0,0,0,0,0];let lft=[0,0,0,0,0]
{const p=V(),a=V(),b=V(),nn=V();let i=0,t=0;const quota=[.5,.17,.055,.055,.22].map(k=>k*hMan.max),cnt=[0,0,0,0,0];while(i<hMan.max&&t++<4e5){const z=R(),th=R(PI*2),x=Math.cos(th)*Math.sqrt(1-z*z),y=Math.sin(th)*Math.sqrt(1-z*z);FC.f(x,y*1.2,z,p);const X=Math.abs(p.x);let k=-1
   if(((X-1.2)/.92)**2+((p.y-2.3-.12*Math.cos(X-1.2))/.24)**2<1)k=p.x<0?2:3;else if(p.y>3.0-.35*Math.cos(p.x*1.1)&&p.z<2.2)k=4;else if(X<1.75&&p.y<-.72-X*.18&&p.y>-1.38-X*.28)k=1;else if(p.y<-.75+Math.pow(X/3.1,3)*2.1&&!((X/1.15)**2+((p.y+1.78)/.5)**2<1))k=0
   if(k<0||cnt[k]>=quota[k])continue;cnt[k]++;FC.f(x+.02,y*1.2,z,a);FC.f(x,y*1.2+.02,z,b);nn.crossVectors(a.sub(p),b.sub(p)).normalize();if(nn.z<0)nn.negate();const d=k==1?[Math.sign(p.x)*.9,-.45,.8]:k>1&&k<4?[(p.x>0?1:-1)*.5,.55,.8]:k==4?[p.x*.18,1.2,.5]:[p.x*.12,-.75,.35];hMan.add(p.x,p.y,p.z,nn.x*.8+d[0]+R(.25,-.25),nn.y*.8+d[1]+R(.25,-.25),nn.z*.6+d[2],0,k==2||k==3?-1:9);ZN[i]=k;tot[k]++;i++}hMan.done();hMan.u.wid.value=small?.062:.058;lft=[...tot]}
hOne.a.rn.array.set([.6,0,.6,.1]);hOne.add(0,0,0,0,.95,.3);hOne.done()

function fit(){w=innerWidth;const H=$('#gl').clientHeight;if(coarse&&w==lw&&Math.abs(H-h)<130&&h>1)return;lw=w;h=H;asp=w/h;tall=asp<.8;W=10*asp;unit=Math.min(innerHeight,1000);window.__unit=unit;spacer.style.height=END*unit+innerHeight+'px'
  cam.aspect=asp;cam.updateProjectionMatrix();res();BG.asp.value=foam.u.asp.value=pg.U.asp.value=asp;HU.px.value=10/h;const r=Math.max(W/2,5)+2.5,c=sun.shadow.camera;Object.assign(c,{left:-r,right:r,top:7.5,bottom:-7.5,near:5,far:45});c.updateProjectionMatrix()
  dayLayout();fieldLayout();edgeLayout();wordsLayout();endLayout();chinLayout()
  FP=tall?{x:0,y:-.7,s:.6}:{x:W*.2,y:-.55,s:1.12}
  /* the wipe */
  {const p=[],hw=tall?1.2:(LH[0].y-LH[7].y)*.54,ys=tall?[3.0,1.05,-.9,-2.85]:[LH[0].y+LH[0].h/2+.1,LH[7].y+LH[7].h/2-.25],x=W/2+.6;ys.forEach((y,i)=>{const d=i%2?-1:1;for(let k=0;k<=10;k++)p.push([d*(k/10*2-1)*x,y+Math.sin(k*1.1+i)*.1])});wipe?.t.dispose();wipe=wipeMap(p,W,10,hw);wipe.p=p;foam.u.wp.value=wipe.t;foam.u.plen.value=wipe.L;foam.u.hw.value=hw}
  root.style.setProperty('--lh',h/7+'px');$$('.lanes a').forEach((a,i)=>{a.style.top=(i+1)*h/7+'px';a.style.height=h/7+'px'})}
function res(){gl.setPixelRatio(dpr);gl.setSize(w,h,false);buf.setSize(gl.domElement.width,gl.domElement.height)}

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
const COL={yel:C('#ffd000'),org:C('#ff5a1f'),tur:C('#00c2b2'),vio:C('#7a2bff'),red:C('#ff2238'),grn:C('#00b35f'),aqu:C('#19c8ff'),deep:C('#0a7dff'),pin:C('#ff8fc0'),wht:C('#fff'),ink:C('#120a26')}
const slam=(a,b,mode=0,k=0,lean=0)=>{BG.a.value.copy(COL[a]);BG.b.value.copy(COL[b]);BG.mode.value=mode;BG.k.value=k;BG.lean.value=lean}
let theme='',ink='';const paint=(c,i='#120a26')=>{const t='#'+c.getHexString();if(t!=theme)$('meta[name=theme-color]').content=theme=t;if(i!=ink)root.style.setProperty('--ink',ink=i)}
const yl=s=>lerp(-6.2,7.5,lin(5.92,6.28,s))
function colours(s){const far=W/2+1.5;BG.hole.value.z=0
  if(s<2)slam('yel','org',5,lerp(1.35,-.1,ss(1.4,1.76,s)));else if(s<4.62)slam('org','org');else if(s<6.35)slam('vio','tur',1,yl(s));else if(s<8.6)slam('vio','red',3,lerp(-far-1,far+1,ss(7.88,8.08,s)),.22)
  else if(s<11.8){slam('red','grn',2,lerp(0,W+9,lin(9.98,10.2,s)));BG.c.value.set(0,tall?-.4:-.5)}
  else if(s<13.36){slam('aqu','deep',4);BG.c.value.set(DP.x,DP.y);BG.hole.value.set(DP.x,DP.y,ss(12.86,13.08,s)*(W+9))}
  else if(s<14.85)slam('wht','pin',6,lerp(-far,far,ss(14.42,14.66,s)));else slam('pin','pin')
  const c=s<1.45?COL.yel:s<4.6?COL.org:s<6.1?COL.tur:s<8.0?COL.vio:s<10.08?COL.red:s<11.8?COL.grn:s<12.96?COL.aqu:s<13.26?COL.ink:s<14.5?COL.wht:COL.pin;paint(c,s>6.2&&s<10.06?'#fff':'#120a26')
  HU.flat_.value.copy(c).multiplyScalar(.5);foam.u.wall.value.copy(c);foam.u.shc.value.copy(s<4.66?COL.ink:c).multiplyScalar(s<4.66?.6:.55);wall.visible=s<6.2||s>8.02;shM.opacity=s>13&&s<14.6?.3:.42}

/* ---------- 1. it grows ---------- */
let dayI=-1
function day(s,dt){const on=s<1.95;hDay.show(on);const k=s<.4?0:s<.72?1:s<1.02?2:3,L=LD[k],cv=ss(1.5,1.85,s),pop=[0,.4,.72,1.02][k];
  const g=[0,0,0,0,0,0,0,0],set=on?[0,1,2,...[[3],[4],[5],[6,7]][k]]:[],e=k?back(lin(pop,pop+.09,s)):1
  dayL.forEach((m,i)=>{const n=set.indexOf(i);m.visible=n>=0&&cv<1;if(n<0)return;const l=L[n],wob=Math.sin(now*2.1+n*1.7)*.012;pose(m.matrix,l,-cv*3-.1,{r:[-.03,.025,-.02,.03,-.03][n]+wob,k:n>2?.35+.65*e:1});hDay.u.M.value[i].copy(m.matrix);g[i]=1})
  if(!on)return;hDay.grow(g);const a=lin(-.1,1.25,s);hDay.u.len.value=(.045+.1*Math.pow(a,.9))*L[0].F;hDay.u.wild.value=2.6*a;hDay.u.curl.value=.26*ss(.45,1.2,s);hDay.u.freq.value=8;hDay.u.droop.value=.3*a;hDay.u.stag.value=0
  if(k!=dayI){if(dayI>=0&&dt)audio.play('pop',.6,.8+k*.12);dayI=k}}
function edges(s){const a=s<2.4,on=a||s>15.1;hEdge.show(on&&(a||s>15.28));if(!on)return;const g=a?ss(.12,1.5,s)*.5:ss(15.25,15.9,s)*.24;hEdge.grow([1]);hEdge.u.stag.value=0;hEdge.u.len.value=.06+(a?2.5:1.1)*g;hEdge.u.zl.value.set(1,a?.3:.8);hEdge.u.curl.value=.36*g;hEdge.u.freq.value=8;hEdge.u.droop.value=.1*g;hEdge.u.wid.value=(small?.075:.085)}

/* ---------- 2. it takes over ---------- */
let coo=0,peek=0
function field(s,dt){const on=s>1.35&&s<4.66;hField.show(on);if(!on)PK.forEach(e=>e.visible=false);CB.visible=on&&s>1.7;PG.visible=on&&s>2.8;if(!on)return
  hField.grow([ss(1.38,1.84,s)]);hField.u.stag.value=1.6;hField.u.len.value=lerp(tall?1.2:1.6,tall?.55:.95,ss(1.8,2.1,s));hField.u.curl.value=.13;hField.u.freq.value=5;hField.u.wid.value=tall?.085:.115
  const b=ss(1.84,2.44,s),rg=ss(3.3,3.55,s);hField.cut(0,-W/2-.5,0,1,0,20,lerp(-.1,W+4,b),rg>0?0:b>0?2:0);hField.u.zl.value.set(1,rg>0?rg:1);hField.u.flyK.value=.42
  /* someone is in there */
  const pk=Math.min(back(lin(1.56,1.66,s)),1-ss(2.0,2.08,s)),bk=now%2.3<.13?.12:1;PK.forEach(e=>{e.visible=pk>0;const r=tall?.8:1.35;e.position.set(e.q*(tall?1.0:1.75),tall?.4:.1,.7);e.scale.set(r,Math.max(.001,r*pk*bk),r);e.look(Math.sin(now*1.7)*.9,Math.cos(now*1.1)*.4)});if(pk>.6&&peek<=.6&&dt)audio.play('pop',.7,.7);peek=pk
  const c=back(lin(1.72,1.9,s));CB.position.set(tall?-W*.2:-W*.33,(tall?4.15:3.5)+(1-c)*4,.35);CB.rotation.set(-.2,.15,(tall?.25:.42)+Math.sin(now*1.4)*.03+vel*.05);CB.scale.setScalar(tall?.62:1.05)
  const p=back(lin(2.82,3.0,s)),ps=tall?.92:1.45;PG.position.set(tall?W*.16:W*.3,(tall?-3.0:-2.35)-(1-p)*4,lerp(-1.4,.9,p));PG.scale.setScalar(ps);PG.rotation.z=Math.sin(now*1.1)*.03;const nod=Math.pow(Math.max(0,Math.sin(now*3.1)),6);PG.head.position.x=-1.05-nod*.22;PG.head.rotation.z=nod*.12;if(p>.9&&coo<.9&&dt)audio.play('boing',.4,1.5);coo=p}

/* ---------- 3. foam ---------- */
const v2=(x,y)=>new T.Vector2(x,y);let wiped=0
function froth(s,dt){const F=foam.u,on=s>3.5&&s<6.4||s>13.18&&s<14.7;foam.m.visible=on;CAN.visible=s>3.42&&s<4.75;helL.forEach(m=>m.visible=s>4.6&&s<6.32);eyes.forEach(m=>m.visible=s>4.6&&s<6.32);F.now.value=now;let hiss=0
  F.hasP.value=F.hasW.value=F.lanes.value=0;F.yl.value=F.xl.value=-99;F.base.value=-1
  if(s<4.66&&on){const u=lin(3.62,4.2,s),nx=lerp(-W/2-1.5,W/2+1.2,u),sw=ss(4.2,4.58,s);F.hasW.value=1;F.nx.value=nx;F.swell.value=.02+sw*sw*7.5;F.off.value.set(0,-sw*2.2);F.base.value=-1+ss(4.4,4.62,s)*4
    /* the spout runs along the word, squirting */
    let y=-.4;if(tall){const v=u*2;F.nx.value=99}const nr=wdT.L;const inn=1-back(lin(3.44,3.62,s)),out=ss(4.32,4.62,s);hiss=(s>3.6&&s<4.5)?1:0
    const X=tall?lerp(-W*.4,W*.4,(u*2)%1):clamp(nx,-W/2+.6,W/2-.9),Y=tall?(u<.5?1.5:-1.6):y;CAN.position.set(X+Math.sin(now*60)*.02*hiss,Y+.2+inn*11+out*13+Math.sin(u*38)*.55,1.5);const cs=tall?.72:1.15;CAN.scale.setScalar(cs*(1+Math.sin(now*47)*.012*hiss));CAN.rotation.set(.42,0,-.42+Math.sin(u*19)*.12)
    if(tall)F.swell.value=lerp(-1.6,.03,u)+sw*sw*7.5}
  else if(s<6.4&&on){F.base.value=3;F.off.value.set(0,-2.2);const p=ss(4.74,5.62,s);F.hasP.value=1;F.prog.value=lerp(-.08,1.06,p);if(s>5.86)F.yl.value=yl(s)}
  else if(on){F.lanes.value=7;F.off.value.set(0,0);F.base.value=lerp(-1,1.4,ss(13.2,13.36,s));F.xl.value=s>14.42?lerp(-W/2-1.5,W/2+1.5,ss(14.42,14.66,s)):-99;for(let i=0;i<7;i++)F.X.value[i]=i&&s>13.3?lane(i-1,s):-99}
  if(s>4.55&&s<6.35){helL.forEach((m,i)=>{const l=LH[i];pose(m.matrix,l,.1,{r:Math.sin(i*2.3)*.03+vel*.02*(i%2?1:-1),y:Math.sin(now*2+i)*.03})});[4,11].forEach((n,i)=>{const l=LH[n],e=eyes[i],r=Math.min(l.w,l.h)*(i?.34:.4);e.position.set(l.x+l.w/2,l.y+l.h/2,.25);e.scale.setScalar(r/.5);const tx=(ptr.on&&now-ptr.t<3?ptr.x:Math.sin(now*.9)*W*.4),ty=(ptr.on&&now-ptr.t<3?ptr.y:Math.cos(now*1.3)*3),dx=tx-e.position.x,dy=ty-e.position.y,k=Math.min(1,Math.hypot(dx,dy)/2.5)/(Math.hypot(dx,dy)||1);e.look(dx*k,dy*k)});helMat.clippingPlanes[0].constant=s>5.9?-yl(s):99}
  /* fingers */
  const act=ptr.on&&now-ptr.t<.12&&(!coarse||ptr.down)&&on,mv=Math.hypot(ptr.x-ptr.px,ptr.y-ptr.py);if(on&&dt&&(act||foam.dirty)){foam.smear(v2(ptr.px,ptr.py),v2(ptr.x,ptr.y),tall?.8:1.05,dt,s>13?.5:.045,act&&mv>.001&&mv<8?1:0);hiss=Math.max(hiss,act?clamp(mv*1.2,0,.35):0)}
  if(!on&&foam.dirty)foam.clear();foam.use();audio.hold('hiss',hiss*.5)}

/* ---------- the razor, wherever it is needed ---------- */
const eu=new T.Euler(),qa=new T.Quaternion(),va=V(),vb=V(),m4=new T.Matrix4();let scrape=0
function blade(x,y,z,ang,sc,tilt=-.12){RZ.visible=true;RZ.position.set(x,y,z);RZ.rotation.set(0,0,ang);RZ.rotateX(tilt);RZ.scale.setScalar(sc)}

/* ---------- 4. the chin ---------- */
function mountain(s,dt){const on=s>6.05&&s<8.35;CN.visible=on;hTim.show(on);hChin.show(on);timL.forEach(m=>m.visible=on);if(s>5.84&&s<6.4){const sc=(W+2.5)/4.2;blade(0,yl(s)-.55*sc*.75,2,0,sc);CU.visible=true;scrape=1}if(!on)return
  const rise=(1-back(lin(6.2,6.46,s)))*9,drop=ss(7.84,8.08,s),gy=-rise-drop*drop*16-ss(6.9,7.8,s)*.35;CN.position.set(0,gy,-4);hChin.u.M.value[0].makeTranslation(0,gy,-4);CN.U.bounce.value.copy(COL.vio)
  const u=lin(6.95,7.72,s),half=tall?1.2:W*.165,go=lerp(-2.6,8.6,u*(.55+.45*u));CN.U.half_.value=half;CN.U.go.value=go;hChin.cut(0,0,-3,0,1,half,go+3.1,u>0?1:0);hChin.u.len.value=tall?1.1:1.9;hChin.u.wid.value=tall?.085:.14;hChin.u.curl.value=.09;hChin.u.freq.value=4;hChin.grow([lin(6.2,6.6,s)]);hChin.u.flyK.value=.32
  const fx=W*(tall?.33:.36);CH.at(fx,.1,va);FL.position.copy(va);FL.position.y+=.35;FL.scale.setScalar(tall?.8:1.1);FL.cloth.rotation.y=Math.sin(now*4)*.35
  /* the letters are planted on the ridge until they are not */
  const hit=lin(6.86,7.02,s);hTim.grow([1]);hTim.u.len.value=.13*LT[0].F;hTim.u.curl.value=.2;hTim.u.stag.value=0
  timL.forEach((m,i)=>{const l=LT[i],n=tall?3:6,j=i%n,row=tall&&i>2?1:0,cx=l.x+l.w/2,gr=tall?(row?CH.top(0)-1.75:CH.T+.3):CH.top(cx)*.5+CH.T*.42+.5,base=gr-.45+gy;const sd=cx<0?-1:1,ds=Math.abs(cx)/(W/2),t0=6.9+ds*.16+row*.1,f=lin(t0,t0+.34,s),fall=f*f,b=f>0?1:0;const pop=back(lin(6.36+i*.02,6.5+i*.02,s));const r=-sd*fall*1.75*(1+.2*j)+Math.sin(now*3+i)*.012;m4.identity();pose(m.matrix,{...l,x:l.x,y:base},row?-.2:-3.2,{r,x:sd*fall*(1.8+j*.25),y:-(1-pop)*3-fall*fall*7*(row?1:.9)+Math.sin(f*PI)*1.2,rx:fall*1.2,k:1});hTim.u.M.value[i].copy(m.matrix)})
  if(u>0&&s<8.3){const v=clamp(go/10,-.3,1.2),q=Math.max(0,v);CH.at(0,q,va);CH.nor(0,q,vb);if(go<0){va.y+=0;va.z+=go*1.1}
    const f=V(0,-2*CH.H*q,CH.D).normalize(),x=V(-1,0,0);m4.makeBasis(x,f,V().crossVectors(x,f));RZ.visible=true;RZ.quaternion.setFromRotationMatrix(m4);RZ.position.copy(va).add(CN.position).addScaledVector(V().crossVectors(x,f),.35);RZ.scale.setScalar(half*2*1.06/4.2);RZ.position.y-=drop*26;scrape=Math.max(scrape,clamp(Math.abs(vel)*.8))}
  if(hit>0&&hit<1&&dt&&vel>0&&!mountain.t){mountain.t=1;audio.play('thud',.9)}if(s<6.8)mountain.t=0}

/* ---------- 5. smooth ---------- */
let mooed=0
function moo(s,dt){const on=s>8.0&&s<10.25;hMoo.show(on);const cow=ss(9.32,9.5,s),pt=ss(9.42,9.62,s);HN.visible=BL.visible=MZ.visible=NS[0].visible=NS[1].visible=on&&cow>0;if(!on)return;const inn=lin(8.02,8.28,s),out=ss(9.98,10.2,s)
  const map=[-1,0,1,2,-1,-1];LM.forEach((l,i)=>{const t=map[i];let L=l;if(t>=0&&cow>0){const b=LMO[t];L={...l,x:lerp(l.x,b.x,cow),y:lerp(l.y,b.y,cow),w:lerp(l.w,b.w,cow),h:lerp(l.h,b.h,cow),F:lerp(l.F,b.F,cow)};L.st=L.h/L.F}const chew=t>=0?Math.sin(now*3.4+t*2)*.035*pt:0;pose(hMoo.u.M.value[i],L,-.4,{r:chew+Math.sin(i*2.1)*.02,y:out*-13*(1+i*.05)+Math.sin(now*3.4+i)*.05*pt})})
  hMoo.grow([0,1,2,3,4,5].map(i=>back(lin(i*.05,i*.05+.7,inn))));hMoo.u.len.value=lerp((tall?.13:.16)*LM[0].F,.1*LMO[0].F,cow);hMoo.u.wild.value=1;hMoo.u.ps.value=tall?1.7:1;hMoo.u.curl.value=.2;hMoo.u.freq.value=6;hMoo.u.droop.value=.1;hMoo.u.stag.value=.5;hMoo.u.patchy.value=pt;hMoo.u.flyK.value=.42
  /* two strokes, both too enthusiastic */
  const S0=LM[0],A=LM[4],B=LM[5],a=lin(8.74,8.96,s),b=lin(9.06,9.28,s),g=.05*S0.F,top=S0.y+S0.h+.7,len=S0.h+1.3
  hMoo.cut(0,S0.x+S0.w/2-g*.5,top,0,-1,S0.w/2+g*1.4,a*len,a>0?1:0,.2,Math.max(0,s-8.96)*8)
  const X1=B.x+B.w+.7,L2=X1-A.x+.3;if(tall)hMoo.cut(1,X1,A.y+A.h/2,-1,0,A.h/2+.12,b*L2,b>0?1:0,.2,Math.max(0,s-9.28)*8);else hMoo.cut(1,(A.x+B.x+B.w)/2,top,0,-1,(B.x+B.w-A.x)/2+g*1.4,b*len,b>0?1:0,.2,Math.max(0,s-9.28)*8)
  if(s>8.42&&s<9.5&&s<9.45){const e0=1-ss(8.45,8.74,s),lf=ss(8.96,9.06,s),e1=ss(9.28,9.44,s),sc0=(S0.w+g*2.8)/4.2,sc1=tall?(A.h+.3)/4.2:(B.x+B.w-A.x+g*2.8)/4.2
    const p0=[S0.x+S0.w/2,top-a*len+e0*9],p1=tall?[X1-b*L2-e1*9,A.y+A.h/2]:[(A.x+B.x+B.w)/2,top-b*len-e1*13];const wob=a>0&&a<1||b>0&&b<1?Math.sin(now*50)*.02:0
    blade(lerp(p0[0],p1[0],lf)+(tall?0:0),lerp(p0[1],p1[1],lf)+Math.sin(lf*PI)*2.4,1.2+Math.sin(lf*PI)*2,tall?lerp(PI,PI/2,lf)+wob:PI+wob,lerp(sc0,sc1,lf));if(a>0&&a<1||b>0&&b<1)scrape=1}
  if(cow>0){const M=LMO[0],O=LMO[1],P=LMO[2],bo=back(lin(9.44,9.6,s)),dy=-out*13,j=Math.sin(now*3.4)*.05;HN.position.set(M.x+M.w/2,M.y+M.h+.12+dy+j,.1);HN.scale.setScalar(Math.max(.001,M.w*.36*bo));HN.rotation.z=Math.sin(now*3.4)*.035
    MZ.position.set((O.x+P.x+P.w)/2,O.y+O.h/2+dy+j,-.52);MZ.scale.set((P.x+P.w-O.x)*1.02*Math.max(.001,bo),O.h*.86*Math.max(.001,bo),1);[O,P].forEach((o,i)=>{NS[i].position.set(o.x+o.w/2,o.y+o.h/2+dy+j,-.44);NS[i].scale.set(o.w*.5*Math.max(.001,bo),o.h*.62*Math.max(.001,bo),1)})
    BL.position.set(tall?M.x+M.w*.5:M.x+M.w/2,M.y-.05+dy+j,.5);if(tall)BL.position.set(P.x+P.w*.55,P.y-.1+dy+j,.5);BL.scale.setScalar(Math.max(.001,(tall?.62:.95)*bo));BL.rotation.z=Math.sin(now*3.4)*.25+vel*.2}
  if(pt>.5&&!mooed&&dt)audio.play('moo',1);mooed=pt>.5}

/* ---------- 6. the man ---------- */
let anger=0,own=0,auto=0,regrow=-9,said='',rz={x:0,y:0,a:0},lastCut=-9
const SAY=['Drag the razor. He trusts you.']
function say(){const f=lft.map((v,i)=>v/tot[i]),br=(f[2]<.55)+(f[3]<.55);let t=SAY[0];if(own){if(f[4]<.4&&br==2&&f[0]<.12&&f[1]<.2)t='An egg. You’ve made an egg.';else if(br==2)t='Both? BOTH?';else if(br==1&&f[0]<.3)t='Lovely shave. Shame about the eyebrow.';else if(br==1)t='That was an eyebrow.';else if(f[4]<.75)t='That was his actual hair.';else if(f[0]<.15&&f[1]>.6)t='Someone’s uncle. Stop there.';else if(f[1]<.4&&f[0]>.7)t='Bold. Nobody asks for that one.';else if(f[0]<.6)t='Half a beard. He has a wedding at six.';else t='Lovely. Keep going.'}if(t!=said)$('#say').textContent=said=t;return br}
$('#regrow').onclick=()=>{const a=hMan.a.mk.array;for(let i=0;i<hMan.n;i++){a[i*4+3]=ZN[i]==2||ZN[i]==3?-1:9;cutAt[i]=0}hMan.a.mk.needsUpdate=true;lft=[...tot];regrow=now;own=0;auto=0;audio.play('boing',.5)}
$('#auto').onclick=()=>{auto=now||.001;autoK=(autoK+1)%5};let autoK=-1
function shaveAt(x,y,hw,hh){const X=(x-FP.x)/FP.s,Y=(y-FP.y)/FP.s,a=hMan.a.root.array,m=hMan.a.mk.array;let n=0;for(let i=0;i<hMan.n;i++){if(m[i*4+3]>50)continue;const dx=a[i*3]-X,dy=a[i*3+1]-Y;if(Math.abs(dx)<hw&&Math.abs(dy)<hh){m[i*4+3]=100+now;lft[ZN[i]]--;n++}}if(n){hMan.a.mk.needsUpdate=true;own=1;lastCut=now;if(n>3)audio.play('snip',.4)}return n}
function man(s,dt){const on=s>10.0&&s<11.8;FC.visible=on;hMan.show(on);if(!on){if(own&&s<9.6)$('#regrow').onclick();return}
  const e=back(lin(10.04,10.32,s)),rg=clamp((now-regrow)/1.1);const jig=now-lastCut<.25?Math.sin(now*70)*.02:0;FC.position.set(FP.x+jig,FP.y-(1-e)*12,0);FC.scale.setScalar(FP.s);const lx=clamp((rz.x-FP.x)/3.5,-1,1),ly=clamp((rz.y-FP.y-1)/4,-1,1);FC.rotation.set(0,0,Math.sin(now*.8)*.012);FC.updateMatrix();hMan.u.M.value[0].copy(FC.matrix)
  hMan.grow([rg]);hMan.u.stag.value=rg<1?.6:0;hMan.u.zl.value.set(1,.62);hMan.u.len.value=.95*FP.s;hMan.u.curl.value=.24;hMan.u.freq.value=7;hMan.u.droop.value=.06;hMan.u.flyK.value=.5;hMan.u.wid.value=(tall?.062:.06)
  /* scrolling takes the first stripe for you */
  const u=ss(10.42,10.62,s),sx=FP.x-1.75*FP.s,sy=FP.y+.6*FP.s,sl=4.6*FP.s;hMan.cut(0,sx,sy,0,-1,.55*FP.s,u*sl+Math.max(0,s-10.62)*30,u>0&&!regrowOn()?1:0,.1)
  const hand=ptr.on&&(ptr.down||!coarse&&now-ptr.t<4)&&s>10.55&&s<11.5&&ptr.x>(tall?-9:-W*.14);let tx,ty,press=0,z=1.9
  if(auto){const k=lin(0,1.1,now-auto);const P=[[-.9,2.2,-3.9],[0,-1.0,-4],[1.0,-.9,-4],[-1.2,2.9,1.9],[1.9,.2,-3.4]][autoK];tx=FP.x+P[0]*FP.s;ty=FP.y+lerp(P[1],P[2],k)*FP.s;press=1;if(k>=1)auto=0}
  else if(hand){tx=ptr.x;ty=ptr.y;press=ptr.down?1:0}else if(s<10.68&&u<1){tx=sx;ty=sy-u*sl+(1-ss(10.28,10.42,s))*8;press=0}else{tx=FP.x+(tall?1.1:3.6);ty=FP.y-(tall?4.0:3.4);z=2.4}
  const ox=rz.x,oy=rz.y,f=1-Math.exp(-dt*(press||hand?30:9));if(s<10.68&&!hand&&!auto){rz.x=tx;rz.y=ty}else{rz.x=lerp(rz.x,tx,f);rz.y=lerp(rz.y,ty,f)}
  if(press&&dt){const n=Math.max(1,Math.ceil(Math.hypot(rz.x-ox,rz.y-oy)/.2));let c=0;for(let i=1;i<=n;i++)c+=shaveAt(lerp(ox,rz.x,i/n),lerp(oy,rz.y,i/n),tall?.62:.5,.24);if(c>2)scrape=.8}
  const sc=(tall?1.5:1.55)*FP.s/4.2;const dx=rz.x-ox,dy=rz.y-oy;const ga=s<10.66&&!hand&&!auto?PI-.22:0;rz.a=s<10.4?ga:lerp(rz.a,clamp(-dx*2.2,-.6,.6)+ga,.15);const X=(rz.x-FP.x)/FP.s/3.3,Y=(rz.y-FP.y)/FP.s/4.1;const dz=2.5*Math.sqrt(Math.max(0,1-Math.min(1,X*X*X*X+Y*Y*Y*Y)));blade(rz.x,rz.y+jig,(dz+.75+(press?0:.35))*FP.s,rz.a+(tall?-.12:.22),sc*1.0,-.18)
  /* he can see you */
  const br=say(),beard=1-lft[0]/tot[0];anger=lerp(anger,br*.45+beard*.35+(press?.25:0),1-Math.exp(-dt*5));FC.setSad(clamp(anger,0,1.1));const bl=now%4.1<.12?1:0;FC.eyes.forEach((q,i)=>{const cr=clamp(1-Math.hypot(rz.x-q.position.x*FP.s-FP.x,rz.y-q.position.y*FP.s-FP.y)/3);q.look(bl?0:clamp(lx*1.6,-1,1),bl?-.3:clamp(ly*1.5,-1,1));q.lid.rotation.x=lerp(-.85-anger*.4+cr*.3,1.2,bl);q.low.rotation.x=lerp(PI+1.0,PI+.6,clamp(anger));q.rotation.z=(i?-1:1)*anger*.12});FC.nose.scale.y=1.12+Math.sin(now*2)*.02}
const regrowOn=()=>now-regrow<1.1&&regrow>0||regrow>0&&!own

/* ---------- 7. the plughole ---------- */
let gl_=0,hop=0
function sink(s,dt){const on=s>=11.8&&s<13.36;DR.visible=TP.visible=on;hGlug.show(on);const t=lin(11.46,11.8,s)*.76;pg.U.tw.value=s<11.8&&t>0?t:0;pg.U.c.value.set(DP.x,DP.y);audio.hold('water',on?.5:t*.35);if(!on)return
  const sc=tall?.68:1,gone=lin(12.8,13.0,s);DR.position.set(DP.x,DP.y,-.35);DR.scale.setScalar(sc);DR.bars.rotation.z=gone*4;DR.bars.visible=true;DR.bars.position.z=gone*9;DR.bars.position.y=gone*gone*9
  const e=back(lin(11.84,12.0,s)),ty=tall?1.35:3.0;TP.scale.setScalar(tall?.42:.9);TP.position.set(DP.x,DP.y+ty+(1-e)*6+gone*9,1.0);TP.wu.now.value=now;TP.knob.rotation.y=now*.0+gone*6;TP.w.scale.set(1+Math.sin(now*31)*.04,e>.98?(ty/TP.scale.x+.4)*(1-gone):.01,1)
  const gr=lin(11.88,12.1,s),u=lin(12.36,12.92,s);hGlug.grow([0,1,2,3].map(i=>back(clamp(gr*1.6-i*.15))).concat([gr]));hGlug.u.len.value=.125*LG[0].F;hGlug.u.wild.value=1;hGlug.u.curl.value=.22;hGlug.u.freq.value=6;hGlug.u.stag.value=.3;hGlug.u.swirl.value.set(DP.x,DP.y,u*u*(3-2*u)*1.35+.0001);hGlug.u.wid.value=small?.045:.055
  const k=Math.floor(u*6);if(k!=gl_&&dt&&u>0&&u<1)audio.play('glug',.8,.8+k*.08);gl_=k
  /* he moved */
  if(s>12.9){const p=back(lin(12.98,13.1,s)),ps=tall?.8:1.25;PG.visible=p>0;PG.position.set(DP.x+(tall?.1:.2),DP.y+lerp(-4.6,1.5,p)*(tall?.7:1),.6);PG.scale.setScalar(ps);PG.rotation.z=Math.sin(now*1.1)*.03;const nod=Math.pow(Math.max(0,Math.sin(now*3.1)),6);PG.head.position.x=-1.05-nod*.22;if(p>.6&&hop<.6&&dt)audio.play('boing',.4,1.5);hop=p}}

/* ---------- 8. the race ---------- */
const SP=[1.0,.86,1.18,.74,1.05,.92],lane=(i,s)=>{const u=lin(13.4,14.14,s),v=u*(.35+.65*u)*SP[i]*1.36;return lerp(-W/2-1.6,W/2+5,Math.min(1.15,v))}
const lanesEl=$('.lanes'),laneA=$$('.lanes a')
function race(s){const on=s>13.3&&s<14.66;lanesEl.style.visibility=on&&s<14.6?'visible':'hidden';minis.forEach(m=>m.visible=on);if(!on)return;const gone=lerp(-W/2-1.5,W/2+1.5,ss(14.42,14.66,s))
  minis.forEach((m,i)=>{const x=lane(i,s),y=5-(i+1.5)*10/7;m.position.set(x+.15,y,1);m.rotation.set(0,0,-PI/2+Math.sin(now*9+i)*.012);m.rotateX(-.05);m.scale.setScalar(10/7/4.2*.96);const px=((x-6.6*10/7/4.2*.96)/W+.5)*w;laneA[i].style.setProperty('--x',clamp(px,0,w)+'px')});if(s>13.3&&s<14.1)scrape=Math.max(scrape,clamp(Math.abs(vel)));lanesEl.style.clipPath=s>14.4?`inset(0 0 0 ${clamp((gone/W+.5)*w,0,w)}px)`:'none'}

/* ---------- 9. tomorrow ---------- */
let ping=0
function bald(s,dt){const on=s>14.42;hOne.show(on&&s>14.9&&s<15.5);hEnd.show(on&&s>15.15);if(!on)return;const g=back(lin(14.96,15.1,s));hOne.u.M.value[0].makeTranslation(tall?-.5:-1.5,-3.6,-.5);hOne.grow([1]);hOne.u.stag.value=0;hOne.u.len.value=(tall?7.4:8.4)*Math.max(0,g)*(1-ss(15.3,15.5,s)*.96);hOne.u.wid.value=.26;hOne.u.curl.value=.07;hOne.u.freq.value=15;hOne.u.comb.value.set(.2,0,0)
  if(g>.5&&!ping&&dt)audio.play('boing',.9);ping=g>.5
  hEnd.grow([lin(15.18,15.84,s)]);hEnd.u.stag.value=2.2;hEnd.u.len.value=lerp(.06,.135,ss(15.45,16,s))*hEnd.L[0].F;hEnd.u.wid.value=small?.038:.05;hEnd.u.curl.value=.2}

/* ---------- run ---------- */
const caps=$$('[data-in]').map(e=>({e,a:+e.dataset.in,b:+e.dataset.out,o:-1}));let nF=0,slow=0,pS=0
function frame(t,once){
  if(!once)requestAnimationFrame(frame);if(document.hidden||scrollY>spacer.offsetHeight+innerHeight*.2){last=t;return}
  const raw=(t-last)/1000,dt=clamp(raw,0,.05);last=t;now+=dt;const goal=clamp(scrollY/unit,0,END),far=Math.abs(goal-S),jump=far>1.4&&hop1||far>7;hop1=0;let ds=clamp((goal-S)*(1-Math.exp(-dt*10)),-5*dt,5*dt);/* even a wild flick stays under three colour slams a second */S=jump?goal:S+ds;const s=S;vel=lerp(vel,dt&&!jump?clamp((s-pS)/dt,-4,4):0,.2);pS=s
  ptr.sx=lerp(ptr.sx,ptr.on?ptr.x/W*2:0,1-Math.exp(-dt*4));ptr.sy=lerp(ptr.sy,ptr.on?ptr.y/5:0,1-Math.exp(-dt*4));ptr.k=lerp(ptr.k,ptr.on&&now-ptr.t<2&&!(s>9.9&&s<11.9)?1:0,1-Math.exp(-dt*6))
  HU.now.value=BG.now.value=now;HU.vel.value=vel;HU.ptr.value.set(ptr.x,ptr.y,tall?.8:1.15,ptr.k)
  RZ.visible=CU.visible=false;scrape=0;colours(s);day(s,dt);edges(s);field(s,dt);froth(s,dt);mountain(s,dt);moo(s,dt);man(s,dt);sink(s,dt);race(s);bald(s,dt)
  audio.hold('scrape',scrape*.7);ptr.px=ptr.x;ptr.py=ptr.y
  cam.position.set(ptr.sx*.45*(s>10&&s<11.9?.2:1),ptr.sy*.25,D);cam.lookAt(0,0,0)
  for(const c of caps){const o=Math.min(ss(c.a,c.a+.07,s),1-ss(c.b-.06,c.b,s));if(Math.abs(o-c.o)>.004||o==0&&c.o!=0||o==1&&c.o!=1){c.o=o;c.e.style.opacity=o.toFixed(3);c.e.style.visibility=o>.02?'visible':'hidden'}}
  gl.setRenderTarget(buf);gl.setClearColor(0,1);gl.clear();gl.render(scene,cam);gl.setRenderTarget(null);gl.render(pg.s,cam)
  if(nF++>90&&raw<.2){slow=lerp(slow,raw,.03);if(slow>.021&&dpr>.75){dpr=Math.max(.75,dpr*.85);slow=.012;res()}}
  if(nF==2)root.classList.add('go');window.__stat={n:nF,dpr,tri:gl.info.render.triangles,s:S,lft}}
fit();addEventListener('resize',fit);document.fonts.ready.then(edgeLayout);S=pS=clamp(scrollY/unit,0,END)
for(const o of solids)o.visible=true;for(const x of ALL)x.show(true);foam.m.visible=true;foam.use();gl.compile(scene,cam)
if(location.hash){const a=$(`[data-s][href="${location.hash}"]`);if(a)goTo(+a.dataset.s)}
requestAnimationFrame(frame);window.__go=goTo;window.__fp=()=>({...FP,W,h,w})
}
