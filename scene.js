// 성 앞의 추격 장면. 그림은 img 폴더에서 읽고, 움직임과 빛은 여기서 만든다.
// 둘 다 왼쪽으로 달린다. 도망자 화면은 토끼를, 추격자 화면은 늑대를 따라간다.
const IMG={};for(const n of['field','hall','title','rwin','rsad','wsad','rr0','rr1','rr2','rr3','rr4','rr5','wr0','wr1','wr2','rjump','rfall','rgot','wjump','wfall','wgot']){const i=new Image();i.src='img/'+n+'.webp';IMG[n]=i}
const ok=i=>i.complete&&i.naturalWidth>0;
export const ready=()=>Promise.all(Object.values(IMG).map(i=>i.decode().catch(()=>{})));
const CREAM='#fff6e0';
const oval=(x,a,b,rx,ry,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(a,b,Math.max(0,rx),Math.max(0,ry),0,0,7);x.fill()};
const line=(x,c,w,a,b,d,e)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(a,b);x.lineTo(d,e);x.stroke()};
// 그림과 뒤집은 그림을 번갈아 이어 끝없이 흐르게 한다. 바닥은 아래쪽 돌길을 뒤집어 늘린다
function field(x,w,h,odo){const i=IMG.field;x.fillStyle='#9ec9e0';x.fillRect(0,0,w,h);if(!ok(i))return;
 const s=h*.88/i.naturalHeight,W=i.naturalWidth*s,H=i.naturalHeight*s,F=26,off=((odo*W*1.6)%(W*2)+W*2)%(W*2);
 for(let k=-2;k*W+off<w;k++){const X=k*W+off;if(X+W<0)continue;x.save();x.translate(X,0);if(((k%2)+2)%2){x.translate(W,0);x.scale(-1,1)}x.drawImage(i,0,0,W+1,H);x.translate(0,H*2);x.scale(1,-1);x.drawImage(i,0,i.naturalHeight-F,i.naturalWidth,F,0,H-F*s*1,W+1,F*s);x.restore()}
 const y=H+26*s;if(y<h){x.fillStyle='#b79f7c';x.fillRect(0,y-1,w,h-y+1)}
 const g=x.createLinearGradient(0,h*.8,0,h);g.addColorStop(0,'rgba(40,24,60,0)');g.addColorStop(1,'rgba(40,24,60,.4)');x.fillStyle=g;x.fillRect(0,h*.8,w,h*.2)}
// 새 자세 그림은 모두 같은 크기의 판(높이 800, 서 있는 키 738, 발밑 여백 24)에 그려져 있어 바꿔도 크기와 발 위치가 유지된다
const POSE=/^(rr|wr)\d$|(jump|fall|got)$/;
// 발밑이 (X,Y)인 캐릭터 한 명
function actor(x,n,{X,Y,H,rot=0,sq=0,lift=0,flip=false}){const i=IMG[n];oval(x,X,Y,H*.3*(1-lift*.6),H*.045*(1-lift*.6),'rgba(35,20,55,.42)');if(!ok(i))return;
 const q=POSE.test(n),D=q?H*800/738:H,W=D*i.naturalWidth/i.naturalHeight;x.save();x.translate(X,Y-lift*H);x.translate(0,-H*.42);x.rotate(rot);x.translate(0,H*.42);x.scale((flip?-1:1)*(1+sq*.6),1-sq);x.imageSmoothingQuality='high';x.drawImage(i,-W/2,-D+(q?D*.03:0),W,D);x.restore()}
let dust=[];
const puff=(X,Y,n,s)=>{for(let i=0;i<n&&dust.length<90;i++)dust.push({X,Y,u:(Math.random()-.2)*s*3,v:-Math.random()*s*1.5,r:s*(.1+Math.random()*.15),l:1})};
const PETAL=Array.from({length:14},(_,i)=>[(i*.618)%1,(i*.377)%1,.6+(i*.29%1)*.8]);
function petals(x,w,h,t,calm){for(const[a,b,s]of PETAL){const X=((a+t*.05*s)%1)*w*1.1,Y=((b+t*.07*s)%1)*h;x.save();x.translate(X,Y);x.rotate(calm?a*6:a*6+t*s);x.fillStyle='rgba(255,170,195,.85)';x.beginPath();x.ellipse(0,0,h*.014*s,h*.007*s,0,0,7);x.fill();x.restore()}}
// 행동 하나의 자세. p는 0에서 1까지의 진행
function pose(act,base){if(!act||act.p<=0||act.p>=1)return base;const{l,ok:good,p}=act,b={...base};
 if(good){const j=Math.max(0,Math.sin(Math.PI*Math.min(1,p*1.15)));b.lift=j*(.1+.22*l);b.sq=p<.12?.16:p>.87?.18*(1-p)/.13:-.06*l*j;b.rot=(l===2?.1:.05)*Math.cos(Math.PI*p);b.trail=l;if(p>.06&&p<.9)b.n='jump'}
 else if(l===0)b.rot=Math.sin(p*Math.PI*3)*.16*(1-p);
 else{const k=p<.2?p/.2:p>.82?(1-p)/.18:1;b.n='fall';b.rot=p<.2?.12*(1-k):0;b.sq=p<.2?0:.1*Math.max(0,1-(p-.2)/.12);b.lift=p<.2?Math.sin(p/.2*Math.PI)*.16:0;b.dizzy=k}
 return b}
const starAt=(x,X,Y,r,c,a)=>{x.fillStyle=c;x.beginPath();for(let i=0;i<8;i++){const q=i%2?r*.38:r,u=a+i*Math.PI/4;x.lineTo(X+Math.cos(u)*q,Y+Math.sin(u)*q)}x.fill()};
export function draw(x,w,h,S,dt){
 const{run,dist,t,odo,calm}=S,near=Math.max(0,1-dist/22),wide=w/h,H=Math.min(h*.56,w*.36),Y=h*.93,act=S.act||{};
 x.save();const sh=(S.shake||0)*(calm?0:1);if(sh>0)x.translate(Math.sin(t*61)*sh*8,Math.cos(t*47)*sh*6);
 field(x,w,h,odo);
 // 추격자 화면은 해 질 녘 빛으로 구분한다
 if(!run){x.save();x.globalCompositeOperation='multiply';const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#a98bd6');g.addColorStop(.6,'#ffc49a');g.addColorStop(1,'#d8a0a8');x.fillStyle=g;x.fillRect(0,0,w,h);x.restore()}
 petals(x,w,h,calm?0:t,calm);
 if(S.speed>1.5&&!calm)for(let i=0;i<12;i++){const a=((i*.618+t*2.6)%1)*1.4-.2,y=h*((i*.377)%1)*.9;line(x,'rgba(255,255,255,.55)',2,a*w,y,a*w+w*.14,y)}
 // 거리 0은 붙은 상태, 멀수록 화면 끝에 가까워진다
 const m=H*.42,room=w-2*m,gap=H*.34+(room-H*.34)*(dist/(dist+18)),R=run?m*1.25:Math.max(m*.9,w-m-room*.04-gap),W=run?Math.min(w-m*.9,m*1.25+gap*.95):w-m-room*.04;
 const step=k=>calm||!('speed'in S)?0:Math.abs(Math.sin((t*(13+near*5)+k)/3*Math.PI)),sway=k=>calm?0:Math.sin((t*(13+near*5)+k)/3*Math.PI)*.025;
 // 달리기: 발을 디딜 때 낮고, 다리가 엇갈릴 때 높다. calm이면 한 자세로 둔다
 const one=(c,X,a,k)=>{const N=c==='r'?6:3,b=pose(a,{lift:step(k)*.055,sq:(1-step(k))*.035,rot:sway(k)}),n=b.n?c+b.n:c+'r'+(calm||!('speed'in S)?0:Math.floor(t*(13+near*5)+k)%N);
  if(b.trail&&!calm)for(const q of[3,2,1]){x.save();x.globalAlpha=.13*(4-q);actor(x,n,{X:X+q*H*.15,Y,H,...b});x.restore()}
  actor(x,n,{X,Y,H,...b});if(b.dizzy)for(let i=0;i<4;i++){const u=t*5+i*1.57;starAt(x,X-H*.3+Math.cos(u)*H*.2,Y-H*.5+Math.sin(u)*H*.07,H*.045,'#ffe066',u)}
  if(a){const q=a.p,l=a.last||0;if(!a.ok&&a.l&&l<.2&&q>=.2||a.ok&&l<.87&&q>=.87)puff(X,Y,a.ok?6+a.l*5:16,H*.3);a.last=q}return[X,Y-H*1.02]};
 const far0=run?one('w',W,act.w,1):one('r',R,act.r,0),close=run?one('r',R,act.r,0):one('w',W,act.w,1);
 dust=dust.filter(d=>{d.l-=dt*1.9;if(d.l<=0)return false;d.X+=d.u*dt;d.Y+=d.v*dt;x.globalAlpha=d.l*.7;oval(x,d.X,d.Y,d.r*(1.5-d.l*.5),d.r*(1.2-d.l*.4),'#efe2c8');return true});x.globalAlpha=1;
 x.restore();
 if(near>0){const g=x.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.72),v=near*(calm?.4:.34+.14*Math.sin(t*7));g.addColorStop(0,'rgba(217,47,60,0)');g.addColorStop(1,`rgba(217,47,60,${v.toFixed(3)})`);x.fillStyle=g;x.fillRect(0,0,w,h)}
 return{far:far0,close};
}
// 시작 화면의 큰 그림. 좁은 화면에서는 두 얼굴이 들어오게 자른다
export function title(x,w,h){const i=IMG.title;x.fillStyle='#1a1430';x.fillRect(0,0,w,h);if(!ok(i))return;const iw=i.naturalWidth,ih=i.naturalHeight,s=Math.max(w/(iw*(w/h>1.5?1:.56)),h/ih*(w/h>1.5?1:.9)),cx=.53*iw,X=Math.min(0,Math.max(w-iw*s,w/2-cx*s)),Y=0;x.imageSmoothingQuality='high';x.drawImage(i,X,Y,iw*s,ih*s);
 const g=x.createLinearGradient(0,h*.45,0,h);g.addColorStop(0,'rgba(26,20,48,0)');g.addColorStop(.5,'rgba(26,20,48,.9)');g.addColorStop(.72,'#1a1430');x.fillStyle=g;x.fillRect(0,h*.45,w,h*.55+1)}
// 라운드가 끝나는 장면. kind: caught 또는 escaped, p는 시작한 뒤 흐른 초
export function ending(x,w,h,{kind,t,p,calm}){const i=IMG.hall,c=kind==='caught',ease=v=>1-(1-Math.min(1,Math.max(0,v)))**3;
 x.fillStyle='#c9baa2';x.fillRect(0,0,w,h);if(ok(i)){const s=Math.max(w/i.naturalWidth,h*.8/i.naturalHeight);x.drawImage(i,(w-i.naturalWidth*s)/2,h*.8-i.naturalHeight*s,i.naturalWidth*s,i.naturalHeight*s)}
 let g=x.createLinearGradient(0,h*.78,0,h);g.addColorStop(0,'rgba(201,186,162,0)');g.addColorStop(.12,'#cbbca4');g.addColorStop(1,'#8f7c86');x.fillStyle=g;x.fillRect(0,h*.78,w,h*.22);
 if(c){x.save();x.globalCompositeOperation='multiply';x.fillStyle='#d9b2cf';x.fillRect(0,0,w,h);x.restore()}
 const H=Math.min(h*.66,w*.52),Y=h*.93,b=k=>calm?0:Math.abs(Math.sin(t*4+k)),j=calm?1:ease(p/.45);
 if(c){actor(x,'rgot',{X:w/2-H*.27,Y,H:H*.94,lift:calm?.03:.04+.03*Math.abs(Math.sin(t*8)),rot:calm?0:Math.sin(t*11)*.05});actor(x,j<.9?'wjump':'wgot',{X:w/2+H*.2+(1-j)*w*.5,Y,H,lift:Math.sin(j*Math.PI)*.2,sq:calm?0:Math.sin(t*3)*.012})}
 else{actor(x,'wsad',{X:w/2+H*.42,Y,H:H*.66,sq:calm?0:.02+.02*Math.sin(t*6)});actor(x,'rwin',{X:w/2-H*.28,Y,H,lift:b(0)*.1,rot:calm?0:Math.sin(t*4)*.04})}
 for(let k=0;k<18;k++){const q=(k*.37+t*(calm?0:.3))%1,X=((k*.618)%1)*w,C=(c?['#c9f6ff','#d6c4ff',CREAM]:['#ffd84a','#ff8fa8','#8fe9ff'])[k%3];if(k%2)starAt(x,X,q*h*.8,h*.014,C,k+t);else{x.save();x.translate(X,q*h*.85);x.rotate(k+t*2);x.fillStyle=C;x.fillRect(-h*.012,-h*.006,h*.024,h*.012);x.restore()}}
 if(!calm&&p<.3){x.fillStyle=`rgba(255,246,224,${(1-p/.3).toFixed(2)})`;x.fillRect(0,0,w,h)}
}
export const mark=k=>`<img src="img/${k}.webp" alt="">`;
