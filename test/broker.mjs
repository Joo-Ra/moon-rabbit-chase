// 시험용 MQTT 중계 서버. 사용: node broker.mjs <aedes와 ws가 설치된 폴더> 포트...
import http from'node:http';import{createRequire}from'node:module';import{pathToFileURL}from'node:url';
const d=process.argv[2]+'/node_modules/',W=createRequire(d)('ws'),{Aedes}=await import(pathToFileURL(d+'aedes/aedes.js'));
for(const port of process.argv.slice(3)){const a=await Aedes.createBroker(),s=http.createServer();new W.WebSocketServer({server:s,handleProtocols:()=>'mqtt'}).on('connection',c=>a.handle(W.createWebSocketStream(c)));s.listen(+port)}console.log('ready');
