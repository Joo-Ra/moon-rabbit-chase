// 소리는 파일 없이 모두 그 자리에서 만든다.
import{SPB}from'./rules.js';
let ac=null,out=null,on=true,timer=0,step=0,mood={play:false,near:0,run:true,zero:0};
export const enabled=()=>on;
export function setOn(v){on=v;if(out)out.gain.setTargetAtTime(v?.9:0,ac.currentTime,.03)}
export function wake(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=on?.9:0;const c=ac.createDynamicsCompressor();out.connect(c).connect(ac.destination)}if(ac.state!=='running')ac.resume()}catch{}}
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
function tone(f,{t=0,d=.15,v=.2,type='triangle',to}={}){if(!ac||!on)return;const s=ac.currentTime+t,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+.006);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(out);o.start(s);o.stop(s+d+.02)}
let buf;function noise({t=0,d=.2,v=.2,f=900,to=f,q=.8}={}){if(!ac||!on)return;if(!buf){buf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=buf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
 const s=ac.currentTime+t,n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();n.buffer=buf;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,s);b.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0001,s+d);n.connect(b).connect(g).connect(out);n.start(s,Math.random()*.5);n.stop(s+d+.02)}
export const fx={
 count(l){tone(l?1175:784,{d:.12,v:.2,type:'square'})},
 item(){[1047,1319,1568,2093].forEach((f,i)=>tone(f,{t:.1+i*.06,d:.2,v:.14}))},
 trick(){[600,480,640,380].forEach((f,i)=>tone(f,{t:i*.07,d:.1,v:.13,type:'square',to:f*.8}))},
 tap(){tone(520,{d:.07,v:.12})},
 pick(l){tone([392,494,587][l],{d:.1,v:.16});tone([587,740,880][l],{t:.06,d:.12,v:.14})},
 hit(a){if(!a){tone(190,{d:.3,v:.25,type:'sawtooth',to:70});noise({d:.18,v:.2,f:300,to:120})}else if(a===100){[784,988,1319].forEach((f,i)=>tone(f,{t:i*.05,d:.28,v:.2}));noise({d:.25,v:.08,f:6000})}else{tone(330+a*3,{d:.16,v:.2});tone((330+a*3)*1.5,{t:.05,d:.14,v:.1})}},
 leap(l){noise({d:.25+l*.12,v:.16+l*.05,f:500,to:1800+l*900});tone(220,{d:.3+l*.1,v:.12,to:440+l*180})},
 land(l){tone(110,{d:.16,v:.3+l*.06,type:'sine',to:45});noise({d:.14,v:.14,f:260,to:120})},
 trip(){tone(420,{d:.35,v:.16,type:'square',to:110});noise({t:.28,d:.25,v:.3,f:220,to:90});tone(90,{t:.28,d:.2,v:.35,type:'sine',to:40})},
 far(){tone(523,{d:.14,v:.16});tone(784,{t:.1,d:.24,v:.16})},
 close(){tone(311,{d:.16,v:.16});tone(233,{t:.12,d:.28,v:.18})},
 caught(){noise({d:.35,v:.35,f:400,to:2400});[262,330,392,523,659].forEach((f,i)=>tone(f,{t:.35+i*.09,d:.35,v:.18}));tone(80,{t:.33,d:.3,v:.45,type:'sine',to:40})},
 escape(){[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,{t:i*.12,d:.3,v:.18}))},
 win(){[523,523,784,1047].forEach((f,i)=>tone(f,{t:[0,.12,.24,.42][i],d:.45,v:.2,type:'square'}))},
 lose(){[392,349,311,262].forEach((f,i)=>tone(f,{t:i*.2,d:.4,v:.16}))},
 talk(){[660,880,740].forEach((f,i)=>tone(f,{t:i*.06,d:.08,v:.14,type:'square'}))}};
// 배경 음악. 화면의 박자(zero초에 시작, 한 박자 SPB초)에 맞추고, 스피커가 늦는 만큼 미리 낸다. 가까울수록 심장 소리가 커진다
const RUN=[0,7,12,10,7,3,5,7,0,7,12,15,12,10,7,5],CHASE=[0,0,3,0,5,0,6,5,0,0,3,0,7,6,5,3],BASS=[0,-4,3,-2],hz=n=>220*2**(n/12),HALF=SPB/2;
function tick(){if(!ac||ac.state!=='running'||!mood.play)return;const now=performance.now()/1000,late=Math.min(.3,ac.outputLatency||ac.baseLatency||0),at=k=>mood.zero+k*HALF-late-now;
 if(at(step)<-.1||at(step)>1)step=Math.ceil((now+late-mood.zero)/HALF);
 for(;at(step)<.2;step++){const t=Math.max(0,at(step)),i=((step%16)+16)%16,b=BASS[((step>>4)%4+4)%4],n=mood.near,m=(mood.run?RUN:CHASE)[i];
  if(!mood.beat){if(i%2===0)tone(hz(m+b+12),{t,d:.2,v:.025});if(i%8===0)tone(hz(b-12),{t,d:.5,v:.07});continue}
  tone(hz(m+b+(mood.run?12:0)),{t,d:.13,v:i%2?.022:.036,type:'square'});
  if(i%2===0){tone(120,{t,d:.13,v:i%8?.26:.36,type:'sine',to:45});tone(hz(b-12),{t,d:.2,v:.1})}
  if(i%4===2)noise({t,d:.1,v:.1,f:2200});noise({t,d:.03,v:i%2?.035:.018,f:8000});
  if(n>.45&&i%4===0){tone(62,{t,d:.13,v:.6*(n-.45),type:'sine',to:42});tone(56,{t:t+.17,d:.15,v:.45*(n-.45),type:'sine',to:38})}}}
export function music(m){mood=m;if(!timer)timer=setInterval(tick,50)}
