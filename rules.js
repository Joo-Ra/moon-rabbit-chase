// 게임 규칙. 화면과 연결을 모르는 순수한 계산만 둔다.
// ==== 한 판의 분량과 손맛. 여기 숫자만 바꾸면 된다 ====
// 박자 하나의 길이(초). 1분에 126박자
export const SPB=60/126;
// 묶음 하나에는 바가 4개. 묶음 차례마다 바와 바 사이의 박자: 2.1초에서 1.2초까지 빨라진다. 묶음의 gap을 더해도 2박자보다 짧아지면 안 된다
export const PACE=[4.5,4,3.5,3,2.5];
// 같은 묶음을 한 라운드에 넣을 수 있는 횟수, 순서를 짜는 시간(초)
export const PACK_MAX=2,PLAN_T=15;
// 표적의 기본 반폭(초). 세 바가 모두 같다
export const HW=.07;
// 바가 나온 뒤 표적에 닿기까지의 시간(초): 가장 짧게, 가장 길게. 앞 바와는 적어도 REST초 떨어진다
export const LEAD_MIN=.55,LEAD_MAX=1.1,REST=.3;
// 아이템이 나오는 바의 수, 아이템을 얻는 정확도(%), 아이템 하나가 방해하는 바의 수
export const ITEM_BARS=4,ITEM_MIN=90,ITEM_LEN=2;
// 처음 거리(m), 어느 바든 이득과 손해는 같다: p 최대 이동(m), miss 빗나갔을 때 손해(m)
export const START=25,MOVE={p:12,miss:4};
// ==== 여기까지 ====
// 바의 종류. P 바늘이 한 번 지나가는 시간(초)
export const BARS=[{n:'가로 바',f:'line',P:1.35},{n:'도는 원',f:'ring',P:1.4},{n:'차오르는 기둥',f:'fill',P:1.3}];
// 박자 묶음. bars는 바의 종류(a, b, c는 나올 때 무작위로 정해진다), gap은 기본 박자에서 당기거나 미는 양. gap의 합은 늘 0이라 어느 묶음이든 길이가 같다
export const PACKS=[{n:'한 우물',d:'같은 바만 계속',bars:'aaaa',gap:[0,0,0,0]},{n:'돌려막기',d:'매번 다른 바',bars:'abca',gap:[0,0,0,0]},{n:'엇박자',d:'반 박자씩 어긋남',bars:'aabb',gap:[.5,-.5,.5,-.5]},{n:'몰아치기',d:'뜸 들이다 셋을 연달아',bars:'abab',gap:[1.5,-.5,-.5,-.5]},{n:'밀고 당기기',d:'빨랐다가 느려짐',bars:'abba',gap:[-.5,-.5,.5,.5]}];
export const SLOTS=PACE.length,TURNS=SLOTS*4;
// 짠 순서를 바 목록으로 편다. hit은 표적에 닿는 박자, gap은 앞 바와의 박자, hw는 표적 반폭.
// 바가 바뀌거나 박자가 달라지거나 급할수록 표적을 그만큼 넓혀서, 보통 사람에게는 어느 묶음이든 똑같이 어렵다
export const strain=(lead,sw,shift)=>1+.45*Math.max(0,LEAD_MAX-lead)+.1*sw+.12*Math.min(1,shift);
export function chart(order,r=Math.random){
 const C=[];let hit=0,prev=null,was=PACE[0];
 order.forEach((id,s)=>{const K=PACKS[id],abc=[0,1,2].map(v=>[r(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
  K.gap.forEach((g,j)=>{const gap=PACE[s]+g,d=abc['abc'.indexOf(K.bars[j])],top=Math.min(LEAD_MAX,gap*SPB-REST),lead=Math.max(LEAD_MIN,top-r()*.35);hit+=gap;
   C.push({d,hit,gap,lead,top,hw:HW*strain(lead,prev!==null&&prev!==d?1:0,Math.abs(gap-was)),i:C.length});prev=d;was=gap})});
 return C;
}
// given은 짠 묶음의 목록. 묶음마다 더 넣을 수 있는 횟수를 돌려준다
export const left=given=>PACKS.map((_,i)=>PACK_MAX-given.filter(v=>v===i).length);
export const fill=(o=[])=>{const q=[...o];while(q.length<SLOTS){const L=left(q).map((n,i)=>n>0?i:-1).filter(i=>i>=0);q.push(L[Math.floor(Math.random()*L.length)])}return q};
// 상대의 바를 방해하는 아이템. 한 번에 하나만 든다
export const ITEMS=[{k:'fake',n:'가짜 표적',d:'하나는 가짜입니다'},{k:'imp',n:'장난꾸러기',d:'속도가 제멋대로 바뀝니다'},{k:'flip',n:'뒤집기',d:'가는 도중에 뒤집힙니다'},{k:'flee',n:'도망가는 표적',d:'표적이 피합니다'},{k:'split',n:'쪼개진 표적',d:'두 번 누르세요'}];
// 같은 열쇠말이면 두 휴대폰에서 같은 값이 나온다
export const seeded=key=>{let h=2166136261;for(const c of String(key))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;h=Math.imul(h,3266489917);return((h^h>>>16)>>>0)/4294967296};
// 라운드에서 반짝이는 바의 차례. 두 사람에게 똑같고, 얻은 아이템을 쓸 수 있도록 마지막 네 개는 빼고 고른다
export const specials=key=>Array.from({length:TURNS-4},(_,i)=>i).sort((a,b)=>seeded(key+'s'+a)-seeded(key+'s'+b)).slice(0,ITEM_BARS);
export const accuracy=q=>q>=1?0:q<=.2?100:Math.max(1,Math.round(100*(1-q)));
export const move=a=>a>0?Math.round(MOVE.p*a/100):-MOVE.miss;
// a는 1P, b는 2P의 기록 {h:[라운드별 정확도 목록]}. 1라운드는 1P가 도망자다.
// R라운드의 n번째 바까지만 계산한다. 잡힌 뒤에 더 친 기록은 쓰지 않는다
export function replay(a,b,R=1,n=TURNS){
 const T=[],E=[];let r=0,t=0,x=START;
 for(;r<=R&&r<2;){
  const N=Math.min(a.h[r].length,b.h[r].length,r===R?n:TURNS);let end=false;
  for(t=0,x=START;t<N&&!end;){const h=[a.h[r][t],b.h[r][t]],m=h.map(move),from=x;x=Math.max(0,x+m[r]-m[1-r]);t++;end=x<=0||t>=TURNS;T.push({r,t,m,h,d:x-from,x,from,end})}
  if(!end)break;E.push({t,x});r++;t=0;x=START}
 return{T,E,r,t,x};
}
// 양수면 1P 승리
export const winner=E=>Math.sign(E[0].x!==E[1].x?E[0].x-E[1].x:E[0].t-E[1].t);
// 다른 휴대폰에서 온 값은 모양이 맞을 때만 쓴다
const nums=(v,max,len=TURNS)=>Array.isArray(v)&&v.length<=len&&v.every(e=>Number.isInteger(e)&&e>=0&&e<=max);
export const isOrder=v=>nums(v,PACKS.length-1,SLOTS)&&v.length===SLOTS&&left(v).every(n=>n>=0);
// g 몇 번째 판, h 라운드별 내 정확도, c 라운드별로 내가 상대에게 준 묶음 순서(다 짜기 전에는 빈 목록), u 라운드별로 상대에게 쓴 아이템
export const clean=p=>p&&Number.isInteger(p.g)&&p.g>=0&&p.g<9999&&[p.h,p.c,p.u].every(v=>Array.isArray(v)&&v.length===2)&&p.h.every(v=>nums(v,100))&&p.u.every(v=>nums(v,ITEMS.length-1))&&p.c.every(v=>Array.isArray(v)&&!v.length||isOrder(v))?{g:p.g,h:p.h.map(v=>[...v]),c:p.c.map(v=>[...v]),u:p.u.map(v=>[...v])}:null;
export const amount=p=>[...p.h,...p.c,...p.u].reduce((n,v)=>n+v.length,0);
export const cleanName=s=>typeof s==='string'?s.replace(/[\p{C}<>]/gu,'').trim().slice(0,8):'';
