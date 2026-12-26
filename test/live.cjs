// 올라간 주소를 서로 다른 브라우저 두 개로 열고, 초대 링크로 만나 한 판을 끝까지 돌린다. 사용: node live.cjs <주소>
const{chromium}=require('playwright-core');
(async()=>{const url=process.argv[2],b=await chromium.launch({channel:'chrome'}),err=[];
 const open=async h=>{const p=await(await b.newContext({viewport:{width:390,height:760}})).newPage();p.on('pageerror',e=>err.push(e.message));p.on('response',r=>r.status()>=400&&!r.url().includes('favicon')&&err.push(r.status()+' '+r.url()));await p.goto(url+h);await p.waitForLoadState('networkidle').catch(()=>{});return p};
 const ph=(p,n,t)=>p.waitForFunction(n=>document.querySelector('#app').dataset.ph===n,n,{timeout:t});
 const A=await open('');await A.click('#make');await A.waitForSelector('#mn:visible',{timeout:20000});const code=(await A.textContent('#mn')).trim();
 const s=Date.now(),B=await open('#'+code);await B.click('#join');await Promise.all([ph(A,'intro',20000),ph(B,'intro',20000)]);console.log('성공: 초대 링크로 만남',((Date.now()-s)/1000).toFixed(1)+'초');
 for(const p of[A,B])await p.evaluate(()=>{let last='';setInterval(()=>{const $=i=>document.getElementById(i),d=$('app').dataset;if(d.ph==='intro')$('mb').click();if(d.ph==='plan'&&!$('mix').disabled){$('mix').click();$('ok').click()}const t=$('turn').textContent;if(d.ph==='play'&&d.bar==='1'&&t!==last){last=t;setTimeout(()=>$('pad').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})),450+Math.random()*350)}},30)});
 await Promise.all([ph(A,'final',240000),ph(B,'final',240000)]);console.log('성공: 한 판 끝',(await A.innerText('#app')).replace(/\s+/g,' ').slice(0,160));
 console.log('오류',JSON.stringify(err));await b.close();process.exit(err.length?1:0)})().catch(e=>{console.log('실패',e.message);process.exit(1)});
