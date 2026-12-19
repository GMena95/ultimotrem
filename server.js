// Servidor sem dependências: npm start → http://localhost:3000
// Serve o jogo, guarda o ranking (Upstash Redis ou arquivo) e faz o multijogador (WebSocket manual, até 4 por sala).
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||3000,rooms=new Map(),RANK=path.join(__dirname,'ranking.json'),lastPost=new Map();let NID=1;
// ---- Ranking: com UPSTASH_REDIS_REST_URL e UPSTASH_REDIS_REST_TOKEN fica salvo fora do servidor (não zera ao reiniciar).
// Duas listas: individual (cada personagem) e linhagem (soma das gerações).
const UPU=process.env.UPSTASH_REDIS_REST_URL,UPT=process.env.UPSTASH_REDIS_REST_TOKEN,RK='pm:ranking',RL='pm:linhagem',MAXR=5000,mode=()=>UPU&&UPT?'redis':'arquivo';
let mem={};try{const j=JSON.parse(fs.readFileSync(RANK,'utf8'));mem=Array.isArray(j)?{[RK]:j}:j}catch(e){}
const saveMem=()=>fs.writeFile(RANK,JSON.stringify(mem),()=>{}),godHits=new Map();
async function redis(cmd){const r=await fetch(UPU,{method:'POST',headers:{Authorization:'Bearer '+UPT,'Content-Type':'application/json'},body:JSON.stringify(cmd)});const j=await r.json();if(j.error)throw new Error(j.error);return j.result}
async function rankTop(key){key=key||RK;if(mode()=='redis'){try{return(await redis(['ZREVRANGE',key,'0','9'])).map(x=>JSON.parse(x))}catch(e){console.error('redis:',e.message)}}return(mem[key]||[]).slice(0,10)}
async function rankAdd(e,key){key=key||RK;const m=JSON.stringify(e);
  if(mode()=='redis'){try{await redis(['ZADD',key,String(e.sc),m]);const pos=(await redis(['ZREVRANK',key,m]))+1;await redis(['ZREMRANGEBYRANK',key,'0',String(-(MAXR+1))]);return pos}catch(x){console.error('redis:',x.message)}}
  const L=mem[key]=mem[key]||[];L.push(e);L.sort((a,b)=>b.sc-a.sc);if(L.length>MAXR)L.length=MAXR;saveMem();return L.indexOf(e)+1}
const json=(r,code,o)=>{r.statusCode=code;r.setHeader('Content-Type','application/json');r.end(JSON.stringify(o))};
const body=(q,max)=>new Promise(res=>{let b='';q.on('data',d=>{b+=d;if(b.length>max)q.destroy()});q.on('end',()=>res(b))});
const server=http.createServer(async(q,r)=>{const u=new URL(q.url,'http://x');
  if(u.pathname==='/health'){r.end('ok '+mode());return}
  if(u.pathname==='/api/rank'&&q.method==='GET'){json(r,200,await rankTop(u.searchParams.get('tipo')=='linhagem'?RL:RK));return}
  if(u.pathname==='/api/rank'&&q.method==='POST'){try{const m=JSON.parse(await body(q,2e4)),ip=q.socket.remoteAddress,now=Date.now();
    if(now-(lastPost.get(ip)||0)<3000){json(r,429,{});return}lastPost.set(ip,now);
    const clean=x=>({n:String(x.n||'Anônimo').replace(/[<>&"']/g,'').slice(0,14),sc:Math.max(0,Math.min(500000,x.sc|0)),d:x.d|0,k:x.k|0,g:x.g|0,w:x.w?1:0,t:now,v:String(x.v||'').replace(/[^0-9.]/g,'').slice(0,12)});
    if(m.lin||m.ind){const posLin=m.lin?await rankAdd(clean(m.lin),RL):0,posInd=[];for(const x of(Array.isArray(m.ind)?m.ind:[]).slice(0,4))posInd.push(await rankAdd(clean(x),RK));json(r,200,{posLin,posInd})}
    else{const pos=await rankAdd(clean(m),RK);json(r,200,{pos,top:await rankTop(RK)})}}catch(x){json(r,400,{})}return}
  if(u.pathname==='/api/god'&&q.method==='POST'){try{const ip=q.socket.remoteAddress,now=Date.now(),h=(godHits.get(ip)||[]).filter(x=>now-x<60000);
    if(h.length>=5){json(r,429,{ok:false});return}h.push(now);godHits.set(ip,h);const secret=process.env.GOD_CODE;if(!secret){json(r,200,{ok:false,off:true});return}
    const m=JSON.parse(await body(q,1e3)),a=crypto.createHash('sha256').update(String(m.code||'')).digest(),c=crypto.createHash('sha256').update(secret).digest();json(r,200,{ok:crypto.timingSafeEqual(a,c)})}catch(x){json(r,400,{ok:false})}return}
  fs.readFile(path.join(__dirname,'public','index.html'),(e,d)=>{r.setHeader('Content-Type','text/html; charset=utf-8');r.end(d||'erro')});
});
server.on('upgrade',(req,sock)=>{const key=req.headers['sec-websocket-key'];if(!key){sock.destroy();return}
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');
  const c={sock,id:NID++,room:null,buf:Buffer.alloc(0)};
  sock.on('data',d=>{c.buf=Buffer.concat([c.buf,d]);let f;while((f=frame(c)))handle(c,f)});
  sock.on('close',()=>leave(c));sock.on('error',()=>leave(c))});
function frame(c){const b=c.buf;if(b.length<2)return null;const op=b[0]&15;let len=b[1]&127,off=2;
  if(len==126){if(b.length<4)return null;len=b.readUInt16BE(2);off=4}else if(len==127){if(b.length<10)return null;len=Number(b.readBigUInt64BE(2));off=10}
  const mask=(b[1]&128)?b.slice(off,off+4):null;if(mask)off+=4;if(len>1e6){c.sock.destroy();return null}if(b.length<off+len)return null;
  const p=Buffer.from(b.slice(off,off+len));if(mask)for(let i=0;i<p.length;i++)p[i]^=mask[i&3];c.buf=b.slice(off+len);return{op,p}}
function send(c,o){if(c.sock.destroyed)return;const d=Buffer.from(JSON.stringify(o)),l=d.length;let h;
  if(l<126)h=Buffer.from([129,l]);else if(l<65536){h=Buffer.alloc(4);h[0]=129;h[1]=126;h.writeUInt16BE(l,2)}else{h=Buffer.alloc(10);h[0]=129;h[1]=127;h.writeBigUInt64BE(BigInt(l),2)}
  c.sock.write(Buffer.concat([h,d]))}
function handle(c,f){if(f.op==8){c.sock.end();return}if(f.op==9){c.sock.write(Buffer.concat([Buffer.from([138,f.p.length]),f.p]));return}if(f.op!=1)return;
  let m;try{m=JSON.parse(f.p.toString())}catch(e){return}
  if(m.t=='join'&&!c.room){const code=String(m.room||'SALA1').toUpperCase().slice(0,8);let r=rooms.get(code);if(!r){r={cs:new Map(),host:null};rooms.set(code,r)}
    if(r.cs.size>=4){send(c,{t:'full'});return}c.room=code;const peers=[...r.cs.keys()];r.cs.set(c.id,c);if(!r.host)r.host=c.id;
    send(c,{t:'welcome',id:c.id,host:r.host==c.id,peers});for(const o of r.cs.values())if(o!==c)send(o,{t:'peer+',id:c.id});return}
  const r=rooms.get(c.room);if(!r)return;m.from=c.id;
  if(m.to){const o=r.cs.get(m.to);if(o)send(o,m)}else for(const o of r.cs.values())if(o!==c)send(o,m)}
function leave(c){const r=rooms.get(c.room);if(!r||!r.cs.delete(c.id))return;for(const o of r.cs.values())send(o,{t:'peer-',id:c.id});
  if(r.host==c.id){r.host=[...r.cs.keys()][0]||null;if(r.host)for(const o of r.cs.values())send(o,{t:'host',id:r.host})}if(!r.cs.size)rooms.delete(c.room)}
server.listen(PORT,()=>console.log('Pinheiro Machado: Último Trem em http://localhost:'+PORT+' · ranking: '+mode()+' · multijogador ligado'));
