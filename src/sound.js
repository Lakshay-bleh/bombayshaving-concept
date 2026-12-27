/* every noise is worked out here, sample by sample: no recordings */
let ac,out,B={},L={},on=false
const buf=(d,f)=>{const n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=f(i/ac.sampleRate,i/n);return b}
const loop=(k,type,f,q)=>{let a=0;const s=ac.createBufferSource(),v=ac.createGain(),fl=ac.createBiquadFilter();s.buffer=buf(2,()=>Math.random()*2-1);s.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;v.gain.value=0;s.connect(fl).connect(v).connect(out);s.start();L[k]={v,fl}}
function make(){ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=0;const c=ac.createDynamicsCompressor();c.threshold.value=-18;c.ratio.value=7;out.connect(c).connect(ac.destination)
  loop('hiss','highpass',3800,.6);loop('scrape','bandpass',1900,2.2);loop('water','bandpass',620,.8)
  let ph=0,z=0;B.moo=buf(1.5,(t,u)=>{const f=118+38*Math.sin(Math.min(1,u*1.5)*Math.PI*.8)-26*u;ph+=f/ac.sampleRate;const s=(ph%1)*2-1;z+=(s-z)*(.05+.1*Math.sin(Math.PI*u));return z*1.1*Math.sin(Math.PI*Math.min(1,u*1.02))**.5})
  let p2=0;B.glug=buf(.34,(t,u)=>{p2+=(150+260*u*u)/ac.sampleRate;return Math.sin(p2*6.283)*Math.sin(Math.PI*u)**1.5*.9})
  let p3=0;B.pop=buf(.09,(t,u)=>{p3+=(420+900*u)/ac.sampleRate;return Math.sin(p3*6.283)*(1-u)**2})
  let p4=0;B.boing=buf(.8,(t,u)=>{p4+=(240+70*Math.sin(t*62)*(1-u))/ac.sampleRate;return Math.sin(p4*6.283)*Math.exp(-t*5)*.8})
  B.thud=buf(.35,(t,u)=>(Math.sin(6.283*92*t*(1-.4*u))*Math.exp(-t*13)+(Math.random()-.5)*.6*Math.exp(-t*60)))
  B.snip=buf(.05,(t,u)=>(Math.random()-.5)*Math.exp(-t*120))}
export const audio={
  toggle(){if(!ac)make();ac.resume();on=!on;out.gain.setTargetAtTime(on?.75:0,ac.currentTime,.03);return on},
  play(k,g=1,r=1){if(!on||document.hidden)return;const s=ac.createBufferSource(),v=ac.createGain();s.buffer=B[k];s.playbackRate.value=r*(.95+Math.random()*.1);v.gain.value=g;s.connect(v).connect(out);s.start()},
  hold(k,g){if(!on)return;const l=L[k];if(Math.abs((l.g||0)-g)<.004)return;l.g=g;l.v.gain.setTargetAtTime(document.hidden?0:g,ac.currentTime,.05)}
}
