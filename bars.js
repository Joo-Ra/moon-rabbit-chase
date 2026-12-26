// 타이밍 바 세 종류의 움직임과 그림
import{accuracy,BARS}from'./rules.js';
// 바는 이미 움직이는 채로 나온다. s는 바늘이 나아간 정도이고, 닿을 시각 at에서 lead초 전(t0)에 나타나 그 순간부터 칠 수 있다.
// 방해를 받아도 표적에 닿는 순간의 속도와 판정 폭은 늘 같다. fx는 상대가 쓴 아이템(rules.js의 ITEMS)
const R=(a,b)=>a+Math.random()*(b-a),TWIN=.32;
export function make({d,hw,lead,top},at,fx=null){
 const K=BARS[d],f=K.f,P=K.P,B={d,K,hw,fx,at,dir:Math.random()<.5?-1:1,a0:Math.random(),dy:R(-1,1),tilt:R(-1,1),tg:[],got:[],res:null,warp:null},T=(s,at,real=true)=>B.tg.push({s,at,real,w:hw/P*(f==='fill'?2*s:1)});
 // 방해를 받은 바는 알아볼 시간을 되도록 길게 준다
 if(fx)lead=top;
 const go=lead/P,max=f==='line'?.93:f==='ring'?go+.05:.97,min=f==='fill'?Math.max(.6,go):go+.02,run=Math.min(max,R(Math.min(min,max),max));let end=run;
 if(fx==='fake'){const g=f==='line'?R(.24,.3):f==='ring'?R(.22,.35):.22,first=run+g>max&&f!=='ring'?false:Math.random()<.5;if(first){T(run,at);T(run+g,0,false)}else{T(run,at);T(run-g,0,false)}}
 else if(fx==='split'){T(run-TWIN/P,at-TWIN);T(run,at)}
 else{T(run,at);if(fx==='flee')B.tg[0].from=run-Math.min(.45,lead-.2)/P;
  // 여섯 토막으로 나눠 앞의 다섯은 제각각의 속도로, 마지막은 원래 속도로 간다
  if(fx==='imp'){const q=[.35,.5,1,2.1,2.6].sort(()=>Math.random()-.5),sum=q.reduce((x,y)=>x+y),g=go/6;B.warp=q.map(v=>v*g*5*P/sum)}}
 B.s0=end-go;B.go=go;B.t0=at-lead;return B;
}
function prog(B,t){t=Math.max(0,t-B.t0);if(!B.warp)return B.s0+t/B.K.P;let s=B.s0;const g=B.go/6;for(const w of B.warp){if(t<w)return s+g*t/w;t-=w;s+=g}return s+t/B.K.P}
// 나아간 정도를 화면의 자리(0에서 1)로 바꾼다
// 가짜 표적은 진짜와 똑같이 생겼다. 달이 닿기 LEAD초 전부터만 살짝 떨린다. 크기를 0으로 하면 전혀 구별할 수 없다
const FAKE_SHAKE=.0055,LEAD=.4;
const loc=(B,s)=>B.K.f==='line'?(B.dir>0?Math.min(1,s):Math.max(0,1-s)):B.K.f==='ring'?((B.a0+B.dir*s)%1+1)%1:Math.min(1,s*s);
export const pos=(B,t)=>loc(B,prog(B,t));
// 도망가는 표적은 달이 닿기 직전에 옆으로 피한다
export const spot=(B,g,t)=>{if(g.from===undefined)return loc(B,g.s);const k=Math.max(0,Math.min(1,(t-(g.at-.6))/.17)),e=k*k*(3-2*k);return loc(B,g.from+(g.s-g.from)*e)};
// 한 번 눌렀을 때의 판정. 표적이 둘이면 둘 다 치거나 놓쳐야 끝나고, 정확도는 둘의 평균이다. t가 null이면 놓친 표적을 정리한다
export function judge(B,t,now=t){const real=B.tg.filter(g=>g.real);
 while(B.got.length<real.length&&now>real[B.got.length].at+B.hw+(t===null?.08:0)&&(t===null||B.got.length<real.length-1))B.got.push(0);
 if(t!==null&&B.got.length<real.length)B.got.push(accuracy(Math.abs(t-real[B.got.length].at)/B.hw));
 if(B.got.length>=real.length&&!B.res)B.res={x:pos(B,t??now),a:Math.round(B.got.reduce((x,y)=>x+y,0)/real.length),t:now};
 return B.res}
const T=Math.PI*2,cl=v=>Math.max(0,Math.min(1,v)),INK='#fff6e0',CORE='#ffe07a';
// 그림마다 원본 그림에서 잘라 온 자리 [x,y,폭,높이]. 아래 좌표는 모두 원본 그림의 좌표다
const AT={line:[96,308,884,250],ring:[1034,123,620,620],magic:[1679,133,600,600],cres:[2326,297,271,274],pillar:[140,750,382,642],water:[612,1000,798,204],moon:[1522,970,269,269],needle:[1926,800,100,606],goal:[2182,947,363,314]},IMG={};
for(const n in AT){const i=new Image();i.src='img/m_'+n+'.webp';IMG[n]=i}
export const ready=()=>Promise.all(Object.values(IMG).map(i=>i.decode().catch(()=>{})));
const put=(x,n,sx,sy,sw,sh,dx,dy,dw,dh)=>{const i=IMG[n],[X,Y,W,H]=AT[n];if(!i.complete||!i.naturalWidth||dw<=0||dh<=0)return;const k=i.naturalWidth/W,q=i.naturalHeight/H;x.drawImage(i,(sx-X)*k,(sy-Y)*q,sw*k,sh*q,dx,dy,dw,dh)};
// 원본의 (cx,cy)가 (X,Y)에 오게 그림 전체를 놓는다
const at=(x,n,cx,cy,X,Y,k,ky=k)=>{const[a,b,w,h]=AT[n];put(x,n,a,b,w,h,X-(cx-a)*k,Y-(cy-b)*ky,w*k,h*ky)};
const moon=(x,X,Y,r)=>at(x,'moon',1656.5,1104,X,Y,r/96),needle=(x,X,Y,len,rot)=>{x.save();x.translate(X,Y);x.rotate(rot);at(x,'needle',1976,1103,0,0,len/580*1.25,len/580);x.restore()};
const lg=(x,a,b,c,d,s)=>{const g=x.createLinearGradient(a,b,c,d);s.forEach(([k,v])=>g.addColorStop(k,v));return g};
// 분홍 표적의 조각 [원본 x, 폭, 시작, 끝]. 노란 띠는 정확도 100이 나오는 폭(표적의 20%)에 맞춰 따로 늘린다
const PINK=[[2199,143,-1,-.2],[2387,143,.2,1]],GOLD=[2351,26,-.2,.2];
function goal(x,cx,cy,half,H){for(const[sx,sw,a,b]of PINK)put(x,'goal',sx,1009,sw,190,cx+a*half,cy-H/2,(b-a)*half,H);
 const[sx,sw,a,b]=GOLD;put(x,'goal',sx,957,sw,294,cx+a*half,cy-H*.77,(b-a)*half,H*1.54);x.fillStyle='#ffc2dd';for(const s of[-1,1])x.fillRect(cx+s*half-1,cy-H/2,2,H)}
const spark=(x,a,b,r)=>{x.beginPath();for(let i=0;i<8;i++){const q=i%2?r*.28:r,u=i*T/8;x.lineTo(a+Math.cos(u)*q,b+Math.sin(u)*q)}x.fill()},rnd=k=>Math.abs(Math.sin(k)*4375.85)%1;
let flat=null;
// 장난꾸러기 달 요정(임시 그림). 바늘 위에서 폴짝거리며 속도를 바꾼다
export function imp(x,X,Y,r,t){x.save();x.translate(X+Math.sin(t*9)*r*.2,Y-Math.abs(Math.sin(t*11))*r*.45);x.rotate(Math.sin(t*13)*.18);const o=(a,b,c,d,f,q=0)=>{x.fillStyle=f;x.beginPath();x.ellipse(a*r,b*r,c*r,d*r,q,0,T);x.fill()};
 const fl=.25*Math.sin(t*40);o(-.75,-.1,.5,.22,'rgba(190,220,255,.85)',.5+fl);o(.75,-.1,.5,.22,'rgba(190,220,255,.85)',-.5-fl);
 o(0,.55,.36,.42,'#5b48b8');o(-.2,.95,.14,.1,'#ffe07a');o(.2,.95,.14,.1,'#ffe07a');o(0,-.05,.62,.55,'#2d2162');o(0,-.05,.56,.49,'#fff0d2');
 x.fillStyle='#7c62e0';x.beginPath();x.moveTo(-.6*r,-.3*r);x.quadraticCurveTo(0,-1.15*r,.75*r,-1.05*r);x.quadraticCurveTo(.45*r,-.75*r,.6*r,-.3*r);x.quadraticCurveTo(0,-.55*r,-.6*r,-.3*r);x.fill();o(.78,-1.03,.13,.13,'#ffe07a');
 o(-.2,.02,.09,.13,'#2d2162');o(.22,.02,.09,.13,'#2d2162');o(-.36,.18,.1,.06,'#ff9fb8');o(.38,.18,.1,.06,'#ff9fb8');x.strokeStyle='#2d2162';x.lineWidth=r*.07;x.lineCap='round';x.beginPath();x.arc(.02*r,.13*r,.17*r,.2,2.7);x.stroke();x.restore()}
export function draw(x,w,h,B,now,calm){
 x.clearRect(0,0,w,h);x.imageSmoothingQuality='high';const p=B.res?B.res.x:pos(B,now),age=B.res?now-B.res.t:0,wait=false,trail=!B.res&&!wait&&!calm,t=calm?0:now,dim=wait?.5:1,real=B.tg.filter(g=>g.real),stop=B.res?B.res.t:now;let hx,hy;
 // 그릴 표적. 이미 친 표적은 흐려진다
 const goals=B.tg.map(g=>{const n=real.indexOf(g),hit=!B.res&&n>=0&&n<B.got.length;const left=B.t0+(g.s-B.s0)*B.K.P-stop,shy=!g.real&&left>0&&left<LEAD?FAKE_SHAKE*Math.sin(stop*75):0;return{c:spot(B,g,stop)+shy,W:g.w,al:dim*(hit?.25:1),gl:calm?0:.18+.16*Math.sin(t*6)}});
 x.save();
 // 뒤집기: 달이 가는 도중에 바가 통째로 돈다. 원은 돌려도 티가 안 나므로 거울처럼 뒤집는다
 if(B.fx==='flip'){const u=Math.max(0,Math.min(1,(stop-B.t0)/(B.at-B.t0)/.34-.25)),k=u*u*(3-2*u);x.translate(w/2,h/2);B.K.f==='ring'?x.scale(Math.cos(k*Math.PI)||.01,1):x.rotate(k*Math.PI);x.translate(-w/2,-h/2)}
 if(B.res&&!calm&&age<.3){const k=(.3-age)*(B.res.a?5:16);x.translate(Math.sin(age*70)*k,0)}
 x.fillStyle='#cfdcff';for(let i=1;i<30;i++){x.globalAlpha=.2+.4*Math.abs(Math.sin(t*1.3+i));spark(x,rnd(i*13.99)*w,rnd(i*79.23)*h,1.5+i%4)}x.globalAlpha=1;
 if(B.K.f==='line'){x.translate(w/2,h/2+B.dy*h*.17);x.rotate(calm?0:B.tilt*.16);x.translate(-w/2,-h/2);
  // 양 끝 달 장식은 크기를 지키고 가운데만 늘린 뒤, 세로 조각으로 나눠 살짝 휘게 한다
  const k=Math.min(.42,(h-60)/250),E=[190,890],e0=(E[0]-96)*k,e1=(980-E[1])*k,x0=e0+2,L=w-4-e0-e1,q=v=>x0+cl(v)*L,H=134*k,y0=h*.48,arch=X=>((X/w-.5)*2)**2*h*.085,yy=v=>y0+arch(q(v)),key=[w,h,IMG.line.complete].join();
  if(flat?.key!==key){const o=document.createElement('canvas'),z=2;o.width=w*z;o.height=Math.ceil(250*k*z);const g=o.getContext('2d');g.scale(z,z);g.imageSmoothingQuality='high';const hh=250*k;put(g,'line',96,308,E[0]-96,250,2,0,e0+.5,hh);put(g,'line',E[0],308,E[1]-E[0],250,x0,0,L,hh);put(g,'line',E[1],308,90,250,x0+L-.5,0,e1+.5,hh);flat={key,o,hh,z}}
  const slab=(a,b,f)=>{x.fillStyle=f;x.beginPath();for(let i=0;i<=16;i++){const X=a+(b-a)*i/16;x.lineTo(X,y0+arch(X)-H/2)}for(let i=16;i>=0;i--){const X=a+(b-a)*i/16;x.lineTo(X,y0+arch(X)+H/2)}x.fill()};slab(x0,x0+L,'rgba(110,140,255,.12)');
  const S=3;for(let X=0;X<w;X+=S){const n=Math.min(S,w-X);x.drawImage(flat.o,X*flat.z,0,n*flat.z,flat.o.height,X,y0+arch(X+S/2)-125.5*k,n,flat.hh)}
  for(const{c,W,al,gl}of goals){const cx=q(c),tilt=Math.atan(8*(cx/w-.5)*h*.085/w);x.save();x.globalAlpha=al;x.translate(cx,yy(c));x.transform(1,Math.tan(tilt),0,1,0,0);goal(x,0,0,W*L,H*1.12);x.globalAlpha=al*Math.max(0,gl);x.fillStyle='#fff';x.fillRect(-W*.2*L,-H*.7,W*.4*L,H*1.4);x.restore()}
  hx=q(p);hy=yy(p);if(trail)for(let i=6;i;i--){const v=pos(B,now-i*.018);x.globalAlpha=.3-.04*i;moon(x,q(v),yy(v),14-i)}
  x.globalAlpha=wait?.6:1;needle(x,hx,hy,H*2.5,0);moon(x,hx,hy,14);x.fillStyle='#fff';x.fillRect(hx-.8,hy-H*.6,1.6,H*1.2);
 }else if(B.K.f==='ring'){
  const k=Math.min(w,h)/610,X=w/2,Y=h/2,R=273*k,r0=203*k,rm=(R+r0)/2,b=R-r0,a=v=>v*T-T/4,arc=(r,l,col,s=0,e=T)=>{x.strokeStyle=col;x.lineWidth=l;x.lineCap='butt';x.beginPath();x.arc(X,Y,r,s,e);x.stroke()};
  arc(rm,b,'rgba(110,140,255,.14)');x.save();x.translate(X,Y);x.rotate(t*.2);at(x,'magic',1979,433,0,0,(r0-5*k)/288);x.restore();
  at(x,'cres',2461,433,X,Y,k*.62);at(x,'ring',1344,433,X,Y,k);
  // 표적은 얇은 조각을 이어 고리 모양으로 휜다. 노란 띠는 고리 밖으로 조금 나온다
  for(const{c,W,al,gl}of goals){const strip=([sx,sw,s0,s1],sy,sh,o)=>{const n=Math.max(4,Math.ceil((s1-s0)*W*T*R/1.5)),d=(s1-s0)*W*T*R/n;for(let i=0;i<n;i++){const f=(i+.5)/n;x.save();x.translate(X,Y);x.rotate((c+(s0+(s1-s0)*f)*W)*T);put(x,'goal',sx+f*(sw-2),sy,2,sh,-d*.5,-R-o,d*1.06,b+o*2);x.restore()}};
  x.globalAlpha=al;for(const q of PINK)strip(q,1009,190,2);strip(GOLD,957,294,b*.27);for(const v of[c-W,c+W])arc(rm,b+4,'#ffc2dd',a(v)-1/rm,a(v)+1/rm);x.globalAlpha=al*Math.max(0,gl);arc(rm,b*1.4,'#fff',a(c-W*.2),a(c+W*.2))}x.globalAlpha=1;
  if(trail)for(let i=7;i;i--){const u=a(pos(B,now-i*.014));x.globalAlpha=.3-.035*i;moon(x,X+Math.cos(u)*rm,Y+Math.sin(u)*rm,14-i)}
  const u=a(p);hx=X+Math.cos(u)*rm;hy=Y+Math.sin(u)*rm;x.globalAlpha=wait?.6:1;needle(x,hx,hy,b*2.3,p*T);moon(x,hx,hy,13);x.save();x.translate(X,Y);x.rotate(p*T);x.fillStyle='#fff';x.fillRect(-.8,-R-2,1.6,b+4);x.restore();
 }else{
  const G=Math.min(116,w*.33),k=G/270,cx=w/2,x0=cx-G/2,top=(866-750)*k,y1=h-30,yt=99*k+4,H=y1-yt,y=v=>yt+H*(1-cl(v));hx=cx;hy=y(p);
  x.globalAlpha=.9;at(x,'water',1011,1100,cx,y1,Math.min(w-8,G*2.6)/760*(1+(calm?0:.02*Math.sin(t*2))));x.globalAlpha=1;
  x.fillStyle='rgba(110,140,255,.12)';x.fillRect(x0,yt,G,H);x.fillStyle=lg(x,0,hy,0,y1,[[0,'rgba(255,240,184,.8)'],[.35,'rgba(150,175,255,.62)'],[1,'rgba(90,110,230,.45)']]);x.fillRect(x0,hy,G,y1-hy);
  x.fillStyle='#fff';for(let i=0;i<12;i++){const u=(i*.37+t*.3)%1,Y=y1-H*u;if(Y>hy+6){x.globalAlpha=.6*(1-u);spark(x,x0+G*(.1+.8*((i*.618)%1)),Y,2+i%3)}}x.globalAlpha=1;
  put(x,'pillar',140,750,382,116,cx-(331-140)*k,4,382*k,top+.4);put(x,'pillar',140,866,382,526,cx-(331-140)*k,4+top,382*k,y1-top+2);
  for(const{c,W,al,gl}of goals){x.save();x.globalAlpha=al;x.translate(cx,y(c));x.rotate(Math.PI/2);goal(x,0,0,W*H,G+6);x.restore();x.globalAlpha=al*Math.max(0,gl);x.fillStyle='#fff';x.fillRect(cx-G*.75,y(c+W*.2),G*1.5,W*.4*H)}
  x.globalAlpha=wait?.6:1;needle(x,cx,hy,G*2,Math.PI/2);moon(x,cx,hy,14);x.fillStyle='#fff';x.fillRect(x0,hy-.8,G,1.6);
 }
 if(B.fx==='imp'){x.globalAlpha=1;imp(x,Math.max(34,Math.min(w-34,hx)),Math.max(44,hy-34),30,t)}
 if(B.gold&&!B.res){x.fillStyle='#ffe07a';for(let i=0;i<16;i++){const q=(i*.37+t*.5)%1,u=i*2.4+t*.6;x.globalAlpha=Math.sin(q*Math.PI);spark(x,w/2+Math.cos(u)*w*.46*(.6+q*.4),h/2+Math.sin(u)*h*.44*(.6+q*.4),5+i%3*3)}}
 x.restore();x.globalAlpha=1;
 if(B.res&&age<.6&&B.res.a){const k=age/.6;x.globalAlpha=1-k;x.strokeStyle=B.res.a===100?CORE:INK;x.lineWidth=6*(1-k)+1;x.beginPath();x.arc(hx,hy,14+k*(B.res.a===100?90:44),0,T);x.stroke();
  if(B.res.a===100)for(let i=0;i<12;i++){const a=i*Math.PI/6,r=20+k*100;x.fillStyle=i%2?CORE:INK;x.beginPath();x.arc(hx+Math.cos(a)*r,hy+Math.sin(a)*r,5*(1-k)+1,0,T);x.fill()}x.globalAlpha=1}
}
