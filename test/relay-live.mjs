// 실제 공개 중계 서버로 두 사람이 만나고, 바뀐 값이 오가는 시간을 잰다. 사용: node relay-live.mjs [주소...]
globalThis.document??={hidden:false,addEventListener(){},removeEventListener(){}};globalThis.addEventListener??=()=>{};globalThis.removeEventListener??=()=>{};
const all=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'],list=process.argv.slice(2),{join}=await import('../relay.js');let good=0;
for(const set of list.length?[list]:[...all.map(u=>[u]),all]){globalThis.RELAYS=set;const name='test-'+Math.random().toString(36).slice(2);
 try{const a=await join(name),b=await join(name),T=[];let got=null;b.onPeers(()=>{const p=b.peers().find(p=>!p.sameTab);if(p?.presence.k&&got)got(p.presence.k)});
  for(let k=1;k<=15;k++){const s=performance.now(),r=new Promise((y,n)=>{got=v=>v===k&&y();setTimeout(()=>n(Error('답이 없음 '+k)),6000)});await a.presence({k});await r;T.push(performance.now()-s);await new Promise(r=>setTimeout(r,200))}
  await a.leave();await b.leave();T.sort((x,y)=>x-y);console.log('성공',set.length>1?'세 곳 함께':set[0],`한 번 전달 ${T[7].toFixed(0)}ms, 가장 늦은 것 ${T.at(-1).toFixed(0)}ms`);good++}catch(e){console.log('실패',set.length>1?'세 곳 함께':set[0],e.message)}}
process.exit(good?0:1);
