// 두 휴대폰을 잇는 부분. 다른 서버로 옮길 때는 이 파일만 바꾼다.
// 방 안의 각자는 자기 상태 전체를 알리고, 상대의 최신 상태를 받는다.
let api=null;
// claude.ai 안에서는 room 기능을, 그 밖의 주소에서는 로그인이 필요 없는 중계를 쓴다
export const open=()=>!window.claude;
export async function ready(){try{api=open()?await import('./relay.js'):await window.claude.use?.('room')||null}catch{api=null}return!!api}
export const online=()=>!!api;
export async function join(code,{id,host,onPeer,onGone,onDead}){
 const R=await api.join('chase5-'+code);let mate=null,gone=0,last=null,dead=false,body={};
 const push=()=>R.presence({...body,id,host,with:host?mate:null}).catch(()=>{});
 function sync(){
  if(dead)return;
  const ps=R.peers().filter(p=>!p.sameTab&&typeof p.presence.id==='string');let p;
  if(host){
   p=ps.find(p=>p.presence.id===mate&&!p.presence.host);
   // 처음 온 사람을 받는다. 자리를 비운 지 3초가 지났으면 새로 들어온 사람이 이어받는다.
   if(!p&&(!mate||gone&&Date.now()-gone>3000)){p=ps.find(p=>!p.presence.host);if(p){mate=p.presence.id;push()}}
  }else{
   const h=ps.find(p=>p.presence.host===true);
   if(h&&h.presence.with===id)p=h;else if(h&&h.presence.with)onGone('full');
  }
  if(p){gone=0;if(p.presence!==last){last=p.presence;onPeer(p.presence)}}
  else if(mate||last){if(!gone)gone=Date.now()}
 }
 const off=R.onPeers(sync,()=>{if(!dead){dead=true;onDead()}}),timer=setInterval(sync,1000);
 return{send(b){body=b;push()},away:()=>gone?(Date.now()-gone)/1000:0,
  leave(){dead=true;clearInterval(timer);off?.();R.leave().catch(()=>{})}};
}
