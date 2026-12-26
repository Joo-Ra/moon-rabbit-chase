// 로그인 없이 두 휴대폰을 잇는 중계. 계정이 필요 없는 공개 MQTT 중계 서버 여러 곳에 동시에 붙어, 한 곳이 멈춰도 이어진다.
// 주고받는 내용(별명과 게임 기록)은 방 번호로 만든 열쇠로 잠근다. net.js가 쓰는 방(join, peers, presence)과 모양이 같다.
const HOSTS=()=>globalThis.RELAYS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const BEAT=1500,GONE=5500,enc=new TextEncoder(),dec=new TextDecoder(),rid=()=>[...crypto.getRandomValues(new Uint8Array(9))].map(b=>b.toString(36).padStart(2,'0')).join('');
// ---- 가장 작은 MQTT 3.1.1 클라이언트 (QoS 0)
const str=s=>{const b=typeof s==='string'?enc.encode(s):s;return[b.length>>8,b.length&255,...b]};
const pack=(head,body)=>{const n=[];let l=body.length;do{let b=l%128;l=Math.floor(l/128);if(l)b|=128;n.push(b)}while(l);return new Uint8Array([head,...n,...body])};
function broker(url,topic,onMsg,onUp){
 let ws,up=false,dead=false,buf=new Uint8Array(0),wait=500,ping,seen=0,again=0;
 const open=()=>{if(dead)return;clearTimeout(again);buf=new Uint8Array(0);seen=Date.now();try{ws=new WebSocket(url,'mqtt')}catch{return retry()}
  const me=ws;ws.binaryType='arraybuffer';
  ws.onopen=()=>me.send(pack(0x10,[...str('MQTT'),4,2,0,30,...str('mr'+rid())]));
  ws.onmessage=e=>{if(me!==ws)return;seen=Date.now();const a=new Uint8Array(e.data),b=new Uint8Array(buf.length+a.length);b.set(buf);b.set(a,buf.length);buf=b;
   for(;;){let i=1,len=0,m=1,c;if(buf.length<2)return;do{if(i>=buf.length)return;c=buf[i++];len+=(c&127)*m;m*=128}while(c&128&&i<5);if(buf.length<i+len)return;
    const type=buf[0]>>4,p=buf.slice(i,i+len);buf=buf.slice(i+len);
    if(type===2){if(p[1]){me.close();return}me.send(pack(0x82,[0,1,...str(topic+'/+'),0]))}
    else if(type===9){if(p[2]===128){me.close();return}up=true;wait=500;onUp()}
    else if(type===3){const n=p[0]*256+p[1];onMsg(p.slice(2+n))}}};
  ws.onclose=()=>{if(me===ws){up=false;retry()}};ws.onerror=()=>{try{me.close()}catch{}}};
 const retry=()=>{if(dead)return;clearTimeout(again);again=setTimeout(open,wait);wait=Math.min(8000,wait*2)};
 // 화면을 껐다 켠 뒤처럼 조용히 끊긴 연결을 찾아 다시 붙는다
 const check=()=>{if(dead)return;if(up)try{ws.send(new Uint8Array([0xC0,0]))}catch{}if(Date.now()-seen>25000){const old=ws;ws=null;up=false;try{old?.close()}catch{}wait=500;open()}};
 ping=setInterval(check,10000);open();
 return{up:()=>up,send(id,data){if(up&&ws.readyState===1&&ws.bufferedAmount<65536)ws.send(pack(0x30,[...str(topic+'/'+id),...data]))},
  wake(){if(dead)return;if(!up){wait=500;const old=ws;ws=null;try{old?.close()}catch{}open()}else check()},
  stop(){dead=true;clearInterval(ping);clearTimeout(again);const w=ws;setTimeout(()=>{try{w?.close()}catch{}},200)}};
}
// ---- 방
export async function join(name){
 const raw=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode('moon-rabbit-chase/'+name))),hex=[...raw.slice(0,12)].map(b=>b.toString(16).padStart(2,'0')).join('');
 const base=await crypto.subtle.importKey('raw',enc.encode(name),'PBKDF2',false,['deriveKey']),key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:raw,iterations:60000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 const id=rid(),P=new Map(),L=[];let my={},n=0,dead=false,ok;const first=new Promise(r=>ok=r);
 const peers=()=>[{peer:id,presence:my,sameTab:true},...[...P].map(([peer,v])=>({peer,presence:v.my,sameTab:false}))],fire=()=>L.forEach(f=>f({peers:peers()}));
 const out=async extra=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify({id,n:++n,my,...extra})))),d=new Uint8Array(12+c.length);d.set(iv);d.set(c,12);for(const b of B)b.send(id,d)};
 const onMsg=async d=>{if(dead||d.length>8192)return;let m;try{m=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},key,d.slice(12))))}catch{return}
  if(typeof m?.id!=='string'||m.id===id||!Number.isInteger(m.n)||!m.my||typeof m.my!=='object')return;const v=P.get(m.id);
  if(v?.bye||v&&m.n<=v.n)return;if(m.bye){P.delete(m.id);gone.add(m.id);fire();return}if(gone.has(m.id))return;
  // 바뀐 것이 없으면 같은 값을 그대로 두어 쓸데없이 다시 그리지 않는다
  const s=JSON.stringify(m.my),same=v&&v.s===s;P.set(m.id,{n:m.n,s,my:same?v.my:m.my,at:Date.now()});if(!v)out();if(!same)fire()};
 const gone=new Set,B=[];for(const u of HOSTS())B.push(broker(u,'mrc/'+hex,onMsg,()=>{ok(true);out()}));
 const beat=setInterval(()=>{out();let cut=false;for(const[k,v]of P)if(Date.now()-v.at>GONE){P.delete(k);cut=true}if(cut)fire()},BEAT);
 const wake=()=>{if(!document.hidden){for(const b of B)b.wake();out()}},bye=()=>{out({bye:1})};
 document.addEventListener('visibilitychange',wake);addEventListener('online',wake);addEventListener('pagehide',bye);
 const leave=async()=>{if(dead)return;await out({bye:1});dead=true;clearInterval(beat);document.removeEventListener('visibilitychange',wake);removeEventListener('online',wake);removeEventListener('pagehide',bye);for(const b of B)b.stop()};
 if(!await Promise.race([first,new Promise(r=>setTimeout(()=>r(false),9000))])){await leave();throw Error('no relay')}
 return{peers,onPeers:f=>{L.push(f);setTimeout(fire);return()=>{const i=L.indexOf(f);if(i>=0)L.splice(i,1)}},presence:async p=>{my={...my,...p};await out()},leave};
}
