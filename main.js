import*as Rule from'./rules.js';
import*as Net from'./net.js';
import*as Snd from'./sound.js';
import*as Bar from'./bars.js';
import*as Scn from'./scene.js';
const{TURNS,BARS,PACKS,SLOTS,SPB,PLAN_T,ITEMS,ITEM_LEN}=Rule,$=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,now=()=>performance.now()/1000;
const WORDS=['메롱!','덜덜덜...','잘하는데?','사랑해!'],SHOW_T=.22;
const store=(box,k,v)=>{try{if(v===undefined)return JSON.parse(box.getItem(k));v===null?box.removeItem(k):box.setItem(k,JSON.stringify(v))}catch{return null}};
const L=()=>localStorage,S_=()=>sessionStorage,get=(b,k)=>{try{return store(b(),k)}catch{return null}},set=(b,k,v)=>{try{store(b(),k,v)}catch{}};
let link=null,solo=false,seat=0,code='',id=get(S_,'chase-id')||Math.random().toString(36).slice(2,12);set(S_,'chase-id',id);
let me,opp,old,rd=0,seen=0,ord=[],zero=now(),beat=-99,bag=null,eat=0,aeat=0,mine=[],theirs=[],lastA=null,salt='',sent=-9,res=null,ph='home',tm=0,B=null,S=null,done=-1,ai=null,say=0,emo={n:0,i:0},heard=null,bub={far:0,close:0},shown=Rule.START,odo=0,speed=1,shake=0,last=now(),acts=null;
const fresh0=(g=0)=>({g,h:[[],[]],c:[[],[]],u:[[],[]]}),
 blank=()=>{me=fresh0();opp=null;old=null;rd=0;seen=0;ord=[];done=-1;B=null;res=null;acts=null;ai=null;heard=null;link=null;shown=Rule.START};blank();
// 상대가 먼저 다음 판으로 넘어가도 내가 보던 판의 기록을 쓴다
const other=()=>opp&&opp.g===me.g?opp:old&&old.g===me.g?old:{...fresh0(me.g),name:opp?.name},
 calc=(r=rd,n=seen)=>seat?Rule.replay(other(),me,r,n):Rule.replay(me,other(),r,n),
 isRun=r=>seat===r,myName=()=>Rule.cleanName($('name').value)||'나',opName=()=>solo?'컴퓨터':opp?.name||'상대',
 show=(i,v)=>{$(i).hidden=!v},txt=(i,t)=>{const e=$(i);if(e.textContent!==t)e.textContent=t};
// ---- 연결
function send(){if(solo||!link)return;link.send({v:4,name:Rule.cleanName($('name').value),g:me.g,h:me.h,c:me.c,u:me.u,o:opp?{g:opp.g,h:opp.h,c:opp.c,u:opp.u}:null,e:emo});set(S_,'chase-game',{code,seat,me,opp,old,done,at:Date.now()})}
function onPeer(p){const c=Rule.clean(p);if(!c)return;c.name=Rule.cleanName(p.name);
 // 새로 고침한 쪽은 상대가 기억하는 내 기록을 되찾는다
 const mine=Rule.clean(p.o),fresh=!opp;let took=false;if(mine&&(mine.g>me.g||mine.g===me.g&&Rule.amount(mine)>Rule.amount(me))&&(ph==='lobby'||fresh)){me=mine;took=true}
 // 기록은 늘기만 한다. 짧은 기록은 방금 새로 들어온 상대이므로, 내가 기억하는 기록을 돌려준다
 const less=opp&&(c.g<opp.g||c.g===opp.g&&Rule.amount(c)<Rule.amount(opp));
 if(less)opp.name=c.name;else{if(opp&&c.g>opp.g)old=opp;opp=c}
 if(p.e&&Number.isInteger(p.e.n)&&WORDS[p.e.i]){if(heard!==null&&p.e.n!==heard)bubble('far',p.e.i);heard=p.e.n}
 if(ph==='lobby'||took)settle();else if(ph==='intro'||ph==='final')panel();if(fresh||took||less)send()}
async function enter(c,s,from){if(!Net.online()){txt('net','아직 연결되지 않았습니다. 잠시 뒤 다시 눌러 주세요.');return}
 txt('net','방에 연결하고 있습니다...');const keep=from||null;blank();solo=false;seat=s;code=c;if(keep){me=keep.me;opp=keep.opp;old=keep.old;done=keep.done}
 try{link=await Net.join(c,{id,host:s===0,onPeer,onGone:()=>{if(ph==='lobby')txt('mp','이미 두 명이 있는 방입니다.')},onDead:()=>{quit();txt('net','연결이 끊겼습니다. 이어 하기를 눌러 주세요.')}})}
 catch{link=null;txt('net','방에 연결하지 못했습니다. 다시 눌러 주세요.');return}
 send();go('lobby')}
function quit(){link?.leave();blank();solo=false;go('home')}
// 지금 기록에 맞는 화면으로 간다
const seed=(r=rd)=>`${solo?salt:code}/${me.g}/${r}/`,gold=i=>Rule.specials(seed()).includes(i),prize=(i,s)=>Math.floor(Rule.seeded(seed()+i+'/'+s)*ITEMS.length);
const both=()=>Math.min(me.h[rd].length,other().h[rd].length);
function settle(){B=null;res=null;reset();const s=calc(1,TURNS);rd=Math.min(1,s.r);seen=s.r>1?TURNS:both();shown=calc().x;eat=other().u[rd].length*ITEM_LEN;if(s.r>1)go('final');else if(!me.c[rd].length)go('intro');else go('plan')}
// ---- 진행
function go(p){ph=p;tm=now();S=calc();if(p==='plan'){B=null;acts=null;shown=S.x}ui()}
// 음악은 각자의 휴대폰 시계로만 흐른다. 상대 기록이 늦게 와도 내 박자는 멈추지 않는다
const from=n=>n?mine[n-1].hit:0;
function start(){const n=me.h[rd].length;mine=Rule.chart(other().c[rd]);theirs=Rule.chart(me.c[rd]);lastA=null;zero=now()+(4-from(n))*SPB;beat=Math.floor(from(n))-4;B=null;go('play')}
function reset(){bag=null;eat=0;aeat=0;mine=[];theirs=[]}
const clock=t=>(t-zero)/SPB;
function step(){const o=other();
 if(solo&&opp){if(me.g>opp.g)opp=fresh0(me.g);if(me.c[rd].length&&!opp.c[rd].length)opp.c[rd]=Rule.fill();
  const k=opp.h[rd].length;if(ph==='play'&&k<TURNS&&clock(now())>theirs[k].hit){const hurt=me.u[rd].length*ITEM_LEN>aeat?(aeat++,2.4):1,e=Math.abs((Math.random()+Math.random()+Math.random()-1.5)*.055*hurt),v=Rule.accuracy(e/theirs[k].hw);opp.h[rd]=[...opp.h[rd],v];if(gold(k)&&v>=Rule.ITEM_MIN)opp.u[rd]=[...opp.u[rd],prize(k,1-seat)]}}
 if(ph==='plan'&&!me.c[rd].length&&now()-tm>PLAN_T){ord=Rule.fill(ord);submit()}
 if(ph==='plan'&&me.c[rd].length&&o.c[rd].length)start();
 if(ph==='play'){conduct();if(ph==='play')reveal()}}
// 박자에 맞춰 바를 내보낸다
function conduct(){const t=now(),b=Math.floor(clock(t)),n=me.h[rd].length;
 if(b>beat){beat=b;const k=b-Math.floor(from(n));if(B||n>=TURNS);else if(k<0&&k>=-3){speak(String(-k));Snd.fx.count(0)}else if(k===0&&!res){show('say',false);Snd.fx.count(1)}}
 const c=mine[n];
 if(c&&!res?.T.end&&B?.i!==n){const at=zero+c.hit*SPB,o=other(),f=o.u[rd].length*ITEM_LEN>eat?ITEMS[o.u[rd][Math.floor(eat/ITEM_LEN)]]:null;
  if(t>=at-(f?c.top:c.lead)){if(f)eat++;B=Bar.make(c,at,f?.k);B.i=n;B.born=t;B.gold=gold(n);B.trick=f;f?Snd.fx.trick():Snd.fx.pick(c.d);turnUi()}}
 if(B&&!B.res)hit(null)}
// 두 기록이 모이면 거리를 바꾼다. 둘 다 치자마자 보여 주고, 밀리면 더 짧게 보여 준다
function reveal(){const t=now();
 if(!res){if(both()<=seen){if(calc(rd,seen).r>rd)finish();return}const T=calc(rd,seen+1).T.at(-1),a=i=>({l:T.h[i]===100?2:T.h[i]>=60||!T.h[i]?1:0,ok:T.h[i]>0,p:0});acts={r:a(T.r),w:a(1-T.r)};res={T,t0:t,said:0,len:both()>seen+1?.5:T.end?1.9:1}}
 const{T}=res,q=t-res.t0,L=Math.min(res.len,1.05),p=calm?(q>.2?1:0):Math.min(1,q/L),run=isRun(rd);acts.r.p=acts.w.p=p;speed=p<1?2.8:1;
 if(res.said<1){res.said=1;for(const a of[acts.r,acts.w])T.end&&(a.ok?Snd.fx.leap(a.l):Snd.fx.trip());
  const K=i=>T.h[i]?`${T.h[i]}%`:'빗나감';if(T.end&&T.x<=0)B=null;speak(T.x<=0?'잡혔다!':T.d>0?`${T.d}m 멀어졌다!`:T.d<0?`${-T.d}m 가까워졌다!`:'거리가 그대로!',`${myName()} ${K(seat)}, ${opName()} ${K(1-seat)}`)}
 if(q>.12)shown+=(T.x-shown)*(1-Math.exp(-7*dt));
 if(res.said<2&&q>L*.85){res.said=2;if(T.end){const good=run?T.d>0:T.d<0;T.d&&(good?Snd.fx.far():Snd.fx.close())}Snd.fx.land(1);shake=Math.abs(T.d)>7?.6:0;$('dist').classList.remove('pulse');void $('dist').offsetWidth;$('dist').classList.add('pulse')}
 if(q>res.len+(T.end?.6:0)){const end=T.end;seen++;shown=T.x;speed=1;res=null;acts=null;show('say',false);if(end)finish()}}
function finish(){const e=calc().E[rd];e.x?Snd.fx.escape():Snd.fx.caught();B=null;res=null;if(rd===1){record();go('final')}else{rd=1;seen=0;ord=[];reset();shown=Rule.START;go('intro')}}
let dt=0;
function add(d){if(ph!=='plan'||me.c[rd].length||!Rule.left(ord)[d]||ord.length>=SLOTS)return;ord=[...ord,d];Snd.fx.pick(d%3);planUi()}
function submit(){if(ph!=='plan'||me.c[rd].length||!Rule.isOrder(ord))return;me.c[rd]=[...ord];Snd.fx.tap();send();planUi()}
function hit(t){if(ph!=='play'||!B||B.res||t!==null&&t<B.t0)return;const n=B.got.length,r=Bar.judge(B,t,t??now());lastA=r?r.a:lastA;if(!r){if(B.got.length>n)Snd.fx.hit(B.got.at(-1));return}
 if(B.gold&&r.a>=Rule.ITEM_MIN){bag=prize(B.i,seat);Snd.fx.item()}me.h[rd]=[...me.h[rd],r.a];Snd.fx.hit(r.a);if(!calm)navigator.vibrate?.(r.a===100?[20,30,40]:r.a?20:90);send()}
// 든 아이템을 쓰면 상대에게 다음에 나오는 바가 방해를 받는다
const usable=()=>ph==='play'&&bag!==null&&me.h[rd].length<TURNS-1;
function use(){if(!usable())return;me.u[rd]=[...me.u[rd],bag];bag=null;sent=now();Snd.fx.trick();send()}
// ---- 전적
const recKey=()=>solo?'컴퓨터':opp?.name||'상대';
function record(){if(done===me.g)return;done=me.g;const E=calc().E,w=Rule.winner(E)*(seat?-1:1),all=get(L,'chase-rec')||{},k=recKey(),r=all[k]||{w:0,l:0,d:0,best:0};w>0?r.w++:w<0?r.l++:r.d++;r.best=Math.max(r.best,E[seat].x);all[k]=r;set(L,'chase-rec',all);setTimeout(()=>w>0?Snd.fx.win():w<0?Snd.fx.lose():0,900);send()}
const recText=k=>{const r=(get(L,'chase-rec')||{})[k];return r?`${k} 상대 전적 ${r.w}승 ${r.l}패${r.d?` ${r.d}무`:''}, 최고 도망 ${r.best}m`:''};
// ---- 화면
const icon=f=>`<svg viewBox="0 0 52 44" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">${f==='line'?'<path d="M4 22h44"/><path d="M26 10v24" stroke="var(--pop)" stroke-width="8"/>':f==='ring'?'<circle cx="26" cy="22" r="16"/><path d="M34 8a16 16 0 0 1 8 14" stroke="var(--pop)" stroke-width="8"/>':'<path d="M18 4h16v36H18z"/><path d="M18 14h16" stroke="var(--pop)" stroke-width="7"/>'}</svg>`;
function speak(a,b){txt('s1',a);txt('s2',b||'');show('say',true);show('s2',!!b);$('say').classList.remove('on');void $('say').offsetWidth;$('say').classList.add('on')}
function bubble(w,i){$(w==='far'?'bf':'bc').textContent=WORDS[i];bub[w]=now()+2.4;if(w==='far')Snd.fx.talk()}
function panel(){const E=S.E,e=E.at(-1);
 show('stage',ph!=='lobby');show('mn',ph==='lobby');txt('mq','');show('mb',ph!=='lobby');
 show('invite',ph==='lobby'&&!seat&&Net.open());
 if(ph==='lobby'){txt('invite','초대 링크 보내기');txt('mt',seat?'방에 들어가는 중':'방 번호');txt('mn',code);txt('mp',seat?'방을 만든 사람을 찾고 있습니다. 번호가 맞는지 확인해 주세요.':'상대에게 이 번호를 알려 주세요. 들어오면 바로 시작합니다.')}
 if(ph==='intro'){const run=isRun(rd);txt('mt',`${rd+1}라운드, 나는 ${run?'도망치는 토끼':'쫓는 늑대'}`);
  txt('mp',(e?`${isRun(0)?'내가':opName()+' 쪽이'} ${e.x?`끝까지 도망쳐 ${e.x}m를 벌렸습니다.`:`${e.t}번째에 잡혔습니다.`} 이제 역할을 바꿉니다. `:'')+(run?`바 ${TURNS}개가 지나갈 때까지 잡히지 말고 거리를 벌리세요.`:`바 ${TURNS}개가 지나가기 전에 토끼를 잡으세요.`));
  txt('mq',`먼저 상대가 받을 박자 묶음 ${SLOTS}개를 몰래 짭니다. 내가 받을 박자는 나올 때까지 알 수 없습니다. 반짝이는 바를 ${Rule.ITEM_MIN}% 이상으로 맞히면 상대의 바를 방해하는 아이템을 얻습니다.`);txt('mb','박자 짜기')}
 if(ph==='final'){const w=Rule.winner(E)*(seat?-1:1),F=x=>x.x?`끝까지 도망쳐 ${x.x}m`:`${x.t}번째에 잡힘`;txt('mt',w>0?`${myName()==='나'?'내가':myName()} 승리!`:w<0?`${opName()} 승리!`:'비겼습니다!');txt('mp',`${myName()}: ${F(E[seat])}. ${opName()}: ${F(E[1-seat])}.`);txt('mq',(opp&&opp.g>me.g?`${opName()} 쪽에서 한 판 더 하자고 합니다. `:'')+recText(recKey()));txt('mb','한 판 더')}}
const turnUi=()=>txt('turn',`${rd+1}라운드 ${Math.min(TURNS,ph==='play'?Math.max(1,B?B.i+1:me.h[rd].length+1):1)}/${TURNS}`);
// 순서 짜기: 위 줄은 상대가 받을 순서, 아래는 넣을 바
// 묶음의 리듬 그림: 점의 자리는 박자, 모양은 바가 바뀌는 차례
const rhythm=k=>{let u=0;const L=16;return`<svg viewBox="0 0 100 24" aria-hidden="true"><path d="M4 20h92" stroke="currentColor" stroke-opacity=".35" stroke-width="2"/>${k.gap.map((g,i)=>{u+=4+g*1.6;const X=4+u/L*88,c=['var(--pop)','#ff9fb8','#9fc4ff']['abc'.indexOf(k.bars[i])];return`<circle cx="${X}" cy="11" r="6.5" fill="${c}"/>`}).join('')}</svg>`};
function planUi(){const sent=me.c[rd].length>0,q=sent?me.c[rd]:ord,N=Rule.left(q);
 $('slots').innerHTML=Array.from({length:SLOTS},(_,i)=>`<button data-i="${i}" class="${q[i]===undefined?'':'on'}" ${sent||q[i]===undefined?'disabled':''} aria-label="${i+1}번째${q[i]===undefined?', 비어 있음':` ${PACKS[q[i]].n}, 누르면 뺍니다`}">${q[i]===undefined?i+1:PACKS[q[i]].n}</button>`).join('');
 $('cards').innerHTML=PACKS.map((k,i)=>`<button data-d="${i}" ${sent||!N[i]||q.length>=SLOTS?'disabled':''}>${rhythm(k)}<span class="nm">${k.n}</span><small>${k.d}</small></button>`).join('')+`<button id="mix" ${sent?'disabled':''}><span class="nm">${q.length&&q.length<SLOTS?'나머지 무작위':'무작위'}</span></button>`;
 $('ok').disabled=sent||q.length<SLOTS;txt('ok',sent?'기다리는 중':'준비 완료')}
function ui(){$('app').dataset.ph=ph;const run=isRun(rd),playing=ph==='plan'||ph==='play';
 show('home',ph==='home');const mid=['lobby','intro','final'].includes(ph);show('mid',mid);
 if(ph==='home'){const rec=get(L,'chase-rec')||{},k=Object.keys(rec).filter(k=>k!=='컴퓨터').sort((a,b)=>rec[b].w+rec[b].l-rec[a].w-rec[a].l)[0];txt('rec',k?recText(k):'음악에 맞춰 바를 상대보다 잘 맞추세요. 토끼는 멀어지고, 늑대는 가까워집니다.');const g=get(S_,'chase-game');show('back',!!(g&&Date.now()-g.at<36e5))}
 if(mid)panel();
 txt('role',run?'도망자':'추격자');$('role').style.color=run?'var(--run)':'var(--cha)';turnUi();
 show('plan',ph==='plan');show('bar',ph==='play');show('beat',ph==='play'&&!calm);show('talk',playing&&!solo);if(!playing||ph==='play')words(false);
 if(ph==='plan'){show('say',false);planUi()}
 music()}
const music=()=>Snd.music({play:ph==='plan'||ph==='play'||ph==='intro',beat:ph==='play',near:ph==='play'?Math.max(0,1-shown/26):0,run:isRun(rd),zero});
function words(v){show('words',v);$('talk').setAttribute('aria-expanded',v)}
const grade=a=>a===100?'완벽!':a?`정확도 ${a}%`:'빗나갔다!';
function hint(){const away=!solo&&link&&link.away()>3,n=me.h[rd].length;return away?`${opName()} 연결이 끊겼습니다. 돌아오기를 기다립니다.`:ph==='plan'?(me.c[rd].length?`${opName()} 쪽에서 내가 받을 박자를 짜는 중`:`${opName()} 쪽이 받을 박자를 짜세요 ${Math.max(0,Math.ceil(PLAN_T-now()+tm))}초`):ph!=='play'?'':B?.res&&B.gold&&B.res.a>=Rule.ITEM_MIN?'아이템 획득!':B&&!B.res&&B.trick?`${B.trick.n}! ${B.trick.d}`:B&&!B.res&&B.gold?`반짝이는 바! ${Rule.ITEM_MIN}% 이상이면 아이템`:n>=TURNS&&both()<TURNS&&now()>B?.at+1.5?`${opName()} 기다리는 중`:lastA===null?'노란 칸에서 누르세요!':grade(lastA)}
function fit(c){const w=c.clientWidth,h=c.clientHeight,q=Math.min(2,devicePixelRatio||1);if(!w||!h)return null;const W=Math.round(w*q),H=Math.round(h*q);if(c.width!==W||c.height!==H){c.width=W;c.height=H}const x=c.getContext('2d');x.setTransform(q,0,0,q,0,0);return[x,w,h]}
function frame(){const t=now(),gap=t-last;dt=Math.min(.05,gap);last=t;
 // 화면을 잠깐 껐다 켜면 멈췄던 바부터 다시 박자를 센다
 if(gap>1&&ph==='play'&&me.h[rd].length<TURNS&&!res?.T.end)start();
 S=calc();step();S=calc();if(!calm)odo+=dt*.1*speed;shake=Math.max(0,shake-dt*2);
 const run=isRun(rd),base={t:calm?.5:t,odo,calm,speed,shake,act:acts};let f;
 if(ph==='home'){if(f=fit($('poster')))Scn.title(...f)}
 else if(ph==='intro'||ph==='final'){if(f=fit($('stage'))){const e=S.E.at(-1);e?Scn.ending(...f,{kind:e.x?'escaped':'caught',t:base.t,p:t-tm,calm}):Scn.draw(...f,{...base,run,dist:18,turn:0,act:null},dt)}}
 else if(ph!=='lobby'){if(f=fit($('scene'))){const p=Scn.draw(...f,{...base,run,dist:shown,turn:S.t},dt);for(const[k,i]of[['far','bf'],['close','bc']]){const on=t<bub[k];show(i,on);if(on){$(i).style.left=Math.max(60,Math.min(f[1]-60,p[k][0]))+'px';$(i).style.top=Math.max($('say').hidden?44:104,p[k][1])+'px'}}}
  if(ph==='play'&&(f=fit($('bar')))){const[x,w,h]=f,n=clock(t),k=B?calm?1:Math.min(1,(t-B.born)/.09):0,out=B?.res?Math.max(0,1-Math.max(0,(t-B.res.t)-.3)/.2):1;x.clearRect(0,0,w,h);if(B&&out>0){x.save();x.translate(w/2,h/2);x.scale(.7+.3*k,.7+.3*k);x.translate(-w/2,-h/2);Bar.draw(x,w,h,B,t,calm);x.restore()}$('bar').style.opacity=out;if(!calm){const q=n-Math.floor(n);$('beat').style.opacity=((Math.floor(n)%4?.45:.9)*Math.exp(-q*4)).toFixed(3)}$('app').dataset.bar=B&&!B.res?1:0}
  txt('dist',Math.round(shown)+'m');const w=$('track').clientWidth,x=14+(w-28)*Math.min(1,shown/90);$('tw').style.left=x+'px';$('link').style.width=x-14+'px';txt('hint',hint());$('hint').classList.toggle('bad',!!(ph==='play'&&B&&!B.res&&B.trick));music();const it=ph==='play'&&(bag!==null||t-sent<1.4);show('item',it);if(it){$('item').disabled=!usable();txt('item',bag!==null?`${ITEMS[bag].n} 쓰기`:'방해를 보냈습니다')}}
 if(ph==='intro'&&link&&link.away()>3)txt('mq',`${opName()} 연결이 끊겼습니다. 돌아오면 이어집니다.`);
 requestAnimationFrame(frame)}
// ---- 입력
$('tw').innerHTML=Scn.mark('w');$('tr').innerHTML=Scn.mark('r');$('name').value=get(L,'chase-name')||'';
const sndUi=()=>{const v=Snd.enabled();$('snd').innerHTML=`<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10v6h4l5 4V6L8 10z" fill="currentColor"/>${v?'<path d="M17 9q3 4 0 8M20.500 6.500q5 6.500 0 13"/>':'<path d="M17 10l6 6M23 10l-6 6"/>'}</svg>`;$('snd').setAttribute('aria-pressed',v)};
Snd.setOn(get(L,'chase-snd')!==false);sndUi();
$('snd').addEventListener('click',()=>{Snd.wake();Snd.setOn(!Snd.enabled());set(L,'chase-snd',Snd.enabled());sndUi()});
addEventListener('pointerdown',Snd.wake,true);addEventListener('keydown',Snd.wake,true);
$('name').addEventListener('change',()=>{const n=Rule.cleanName($('name').value);$('name').value=n;set(L,'chase-name',n)});
$('words').append(...WORDS.map((w,i)=>{const b=document.createElement('button');b.textContent=w;b.addEventListener('click',()=>{words(false);if(now()-say<1.2)return;say=now();emo={n:emo.n+1,i};bubble('close',i);send()});return b}));
$('talk').addEventListener('click',()=>words($('words').hidden));
$('cards').addEventListener('click',e=>{const b=e.target.closest('button');if(b?.id==='mix'){ord=Rule.fill(ord.length<SLOTS?ord:[]);Snd.fx.tap();planUi()}else if(b)add(+b.dataset.d)});
$('slots').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!me.c[rd].length){ord=ord.filter((_,i)=>i!==+b.dataset.i);Snd.fx.tap();planUi()}});
$('ok').addEventListener('click',submit);
$('pad').addEventListener('pointerdown',e=>{if(ph!=='play')return;e.preventDefault();const s=e.timeStamp/1000,n=now();hit(s>0&&n>=s&&n-s<.3?s:n)});
addEventListener('keydown',e=>{if(e.repeat)return;if(ph==='play'&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();hit(now())}else if(ph==='play'&&e.code==='KeyI')use();else if(ph==='plan'&&/^[1-5]$/.test(e.key))add(+e.key-1)});
$('item').addEventListener('pointerdown',e=>{e.preventDefault();use()});$('item').addEventListener('click',use);
$('make').addEventListener('click',()=>{Snd.fx.tap();enter(String(1000+Math.floor(Math.random()*9000)),0)});
$('join').addEventListener('click',()=>{const c=$('code').value.trim();if(!/^\d{4}$/.test(c)){txt('net','방 번호 네 자리를 입력해 주세요.');return}$('code').blur();enter(c,1)});
$('back').addEventListener('click',()=>{const g=get(S_,'chase-game');if(!g||!Rule.clean(g.me))return;const c=x=>{const y=Rule.clean(x);if(y)y.name=Rule.cleanName(x.name);return y};enter(String(g.code),g.seat?1:0,{me:Rule.clean(g.me),opp:c(g.opp),old:c(g.old),done:g.done})});
// 초대 링크: 주소 뒤에 방 번호를 붙여 보낸다
$('invite').addEventListener('click',async()=>{const url=location.origin+location.pathname+'#'+code;try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({title:'달토끼 추격전',text:`방 번호 ${code}`,url});else{await navigator.clipboard.writeText(url);txt('invite','링크를 복사했습니다')}}catch(e){if(e.name!=='AbortError')txt('mq',url)}});
const invited=()=>{const m=/^#(\d{4})$/.exec(location.hash);if(m&&ph==='home'){$('code').value=m[1];txt('net',`초대받은 방은 ${m[1]}입니다. 이름을 쓰고 들어가기를 누르세요.`);$('join').classList.add('main');$('make').classList.remove('main')}return!!m};addEventListener('hashchange',invited);
$('solo').addEventListener('click',()=>{Snd.fx.tap();blank();solo=true;salt=String(Math.random());seat=0;opp=fresh0();go('intro')});
$('mx').addEventListener('click',quit);
$('mb').addEventListener('click',()=>{Snd.fx.tap();if(ph==='intro')go('plan');else if(ph==='final'){me=fresh0(Math.max(me.g+1,opp?opp.g:0));rd=0;seen=0;ord=[];reset();send();go('intro')}});
go('home');requestAnimationFrame(frame);
Net.ready().then(v=>v&&invited()||txt('net',v?'둘 다 이 페이지를 열고 같은 방 번호를 쓰면 만납니다.':'지금은 다른 휴대폰과 연결할 수 없습니다. claude.ai에 로그인했는지 확인해 주세요. 혼자 연습은 할 수 있습니다.'));
