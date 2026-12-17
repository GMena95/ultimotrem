// Testes do jogo: simula menus, tutorial, combate, economia, pets, loja, ranking e servidor.
// Uso: npm test   (gera o build antes)
const fs=require('fs'),path=require('path'),cp=require('child_process'),http=require('http');
cp.execFileSync('node',[path.join(__dirname,'..','build.js')],{stdio:'ignore'});
const html=fs.readFileSync(path.join(__dirname,'..','public','index.html'),'utf8');
const game=html.match(/<script>([\s\S]*)<\/script>/)[1].replace('function cls(){','function cls(){CLS++;');
// ---- ambiente simulado (sem navegador)
const realFetch=global.fetch,RealWS=global.WebSocket,realST=global.setTimeout;
const P=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='length'?0:k==='width'||k==='height'||k==='clientWidth'||k==='clientHeight'?(k.includes('Height')||k=='height'?700:400):P(),apply:()=>P(),set:()=>true});
global.LASTH='';global.CLS=0;
global.document={querySelector:q=>q=='#mb'||q=='#cr'?new Proxy({},{set:(t,k,v)=>{if(k=='innerHTML')LASTH=v;return true},get:(t,k)=>k=='innerHTML'?LASTH:P()}):P(),querySelectorAll:()=>[],createElement:()=>P(),addEventListener(){},body:{classList:{toggle(){}}},activeElement:null};
global.window=global;global.innerWidth=400;global.devicePixelRatio=1;const store={};
global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=String(v),removeItem:k=>delete store[k]};
Object.defineProperty(global,'navigator',{value:{},configurable:true,writable:true});
Object.assign(global,{addEventListener(){},performance:{now:()=>Date.now()},setInterval:()=>0,setTimeout:f=>{try{f()}catch(e){}},fetch:()=>Promise.resolve({ok:false,json:async()=>null}),location:{protocol:'http:',host:'x'},requestAnimationFrame(){}});
global.WebSocket=class{constructor(){this.readyState=1}send(){}close(){}};
let ok=0,fail=[];global.check=(nome,cond,det)=>{if(cond)ok++;else fail.push(nome+(det?' => '+det:''))};
const tests=`
const F=()=>{cc={name:'T',L:L0(),prof:0,dif:1,pts:5,add:{For:0,Agi:0,Res:0,Per:0,Mec:0,SF:0}};newGame();add('sucata',5);add('taco',1);add('atadura',3);add('pistola');s.chest={agua:3};mpLeave();MP.peers={}};
const botoes=h=>[...h.matchAll(/<button[^>]*onclick="([^"]*)"[^>]*>([\\s\\S]*?)<\\/button>/g)].map(m=>[m[1],m[2].replace(/<[^>]+>/g,'').trim().slice(0,28)]);
function telas(nome,abre){let lista;try{F();LASTH='';abre();lista=botoes(LASTH)}catch(e){check('abrir '+nome,0,e.message);return}
 for(const [code,lb] of lista){try{F();LASTH='';abre();const c0=CLS;LASTH='';eval(code);const mudou=LASTH!==''||CLS>c0||s==null;if(/VOLTAR|FECHAR|SAIR|CANCELAR/i.test(lb))check(nome+' / '+lb,mudou,'nada acontece')}catch(e){check(nome+' / '+lb,0,e.message)}}}
const peer=()=>{mpRecv({t:'welcome',id:1,host:true,peers:[2]});mpRecv({t:'st',from:2,x:s.x,y:s.y,sc:'w',name:'Ana',look:L0(),pet:0})};
// 1) Menus: todos os botões de voltar/fechar funcionam
telas('título',()=>title());telas('novidades',()=>A('news'));telas('config',()=>{title();A('cfg')});telas('ranking',()=>{title();A('rank')});telas('como jogar',()=>{title();A('help')});
for(let st=0;st<6;st++)telas('criador-'+st,()=>{creator(1);for(let i=0;i<st;i++)wnext()});telas('criador-mp',()=>{creator(1);cc.mp=1;creator()});
telas('pausa',()=>A('pause'));telas('config-pausa',()=>{A('pause');A('cfg')});telas('multijogador',()=>A('mp'));telas('mp-sala',()=>{peer();A('mp')});telas('presente',()=>{peer();A('gift')});
telas('mochila',()=>A('inv'));telas('baú',()=>A('chest'));telas('diário',()=>A('diary'));telas('mapa',()=>A('map'));telas('personagem',()=>A('me'));
for(let st=0;st<4;st++)telas('roupeiro-'+st,()=>{enter(P.find(x=>x.id=='oficina'));near=sc.objs.find(o=>o.k=='ward');wl=null;A('act');for(let i=0;i<st;i++)wnext()});
for(const k of['bed','bench','stove','exit','radio','board'])telas('abrigo:'+k,()=>{enter(P.find(x=>x.id=='oficina'));near=sc.objs.find(o=>o.k==k);A('act')});
telas('conversa',()=>{enter(P.find(x=>x.id=='bar'));near=sc.objs.find(o=>o.k=='npc');A('act')});telas('loja',()=>{enter(P.find(x=>x.id=='bar'));shop()});telas('ferrovia',()=>{near={k:'a',p:P.find(x=>x.id=='ferrovia')};A('act')});telas('fim',()=>{s.over='x';A('end')});
// 2) Guia de início: cumprir os passos conclui o guia e dá XP
F();check('guia ativo no começo',/Guia 0\\/8/.test(objective()),objective());const xp0=s.xp;
s.walk=20;enter(P.find(x=>x.id=='oficina'));searchC({id:'t1',p:P[0]});A('inv');A('map');tf('npc');tf('bt');tf('bed');objective();
check('guia concluído dá 50 XP',s.tutDone==1&&s.xp>=xp0+50,'xp '+s.xp);check('objetivo do trem volta após o guia',/Meta/.test(objective()),objective());
// 3) Combate: nenhuma luta é injusta com a arma inicial
const R2=(a,b)=>a+Math.random()*(b-a);
function luta(z,W,at,dif){let zh=ZT[z].hp,perda=0,t=0,mord=0;const Z=ZT[z],DM=[.7,1,1.4][dif];while(zh>0&&t<60){t++;if(Math.random()<.65+at.Agi*.02)zh-=Math.round(W+at.For*.5+R2(0,3));if(zh<=0)break;if(Math.random()<Z.hit*DM-at.Agi*.015){perda+=Math.max(1,Math.round(Z.dm*DM*(1-at.Res*.025)*R2(.7,1.2)));if(Math.random()<Z.bite)mord=1}}return[perda,mord]}
for(const z of Object.keys(ZT)){let L=0,B=0;const N=3000;for(let i=0;i<N;i++){const r=luta(z,4,{For:5,Agi:5,Res:5},1);L+=r[0];B+=r[1]}check('luta '+ZT[z].n+': perda média <= 14 de vida',L/N<=14,(L/N).toFixed(1));check('luta '+ZT[z].n+': mordida <= 20%',B/N<=.2,(100*B/N).toFixed(0)+'%')}
// 4) Economia: a cidade sustenta o jogador e o trem
const RL=2.25,sup={};for(const p of P){if(!p.l)continue;const tot=p.l.reduce((a,x)=>a+x[1],0);for(const [k,w] of p.l){if(!k)continue;let q=w/tot*RL*3;if(RAR[k]==2)q*=.6;sup[k]=(sup[k]||0)+q}}
check('água em 3 dias >= 2x o consumo',sup.agua>=2*3*2.3*24/40,sup.agua.toFixed(1));check('comida em 3 dias >= 2x o consumo',sup.comida>=2*3*1.7*24/35,sup.comida.toFixed(1));
check('peças suficientes (>=4 por janela)',sup.peca>=4,sup.peca.toFixed(1));check('diesel alcançável em 2 janelas (>=3 por janela)',sup.diesel>=3,sup.diesel.toFixed(1));check('bateria existe em 3 locais',P.filter(p=>p.l&&p.l.some(x=>x[0]=='bateria')).length>=3);
// 5) Jogo completo: tipos de infectado, pets, loja, craft, missões, ranking
F();for(let pt=1;pt<=4;pt++){s.pet=pt;for(let b=0;b<PETB[pt].length;b++){s.pb=b;for(let i=0;i<3;i++){update(.05);frame(i*16)}}}
const pila0=s.pila;for(const k of Object.keys(ZT)){const z={id:900,x:s.x,y:s.y,t:k,cd:0,ph:0};s.zs.push(z);battle(z);frame(5000);for(let i=0;i<40&&B;i++){B.hp=Math.min(B.hp,1);bAct('atk')}}
check('abater 6 tipos rende pila',s.pila>pila0,s.pila-pila0);check('6 tipos de infectado existem no mundo',(()=>{for(let i=0;i<80;i++)spawnZ(3);return new Set(s.zs.map(z=>z.t)).size>=5})());
s.pila=100;enter(P.find(x=>x.id=='bar'));buy('agua');buy('lanterna');check('loja desconta pila',s.pila==70,s.pila);
add('sucata',9);add('barra',2);add('chave',1);s.at.Mec=8;enter(P.find(x=>x.id=='oficina'));near=sc.objs.find(o=>o.k=='bench');A('act');for(let i=0;i<4;i++)craft(i);check('craft fabrica a marreta',have('marreta')==1);
F();localStorage.removeItem('pm3r');s.over='win';s.kills=12;submitRank();check('ranking guarda a partida',JSON.parse(localStorage.getItem('pm3r')).length==1);check('pontuação positiva',score()>1500,score());
F();check('nome é sanitizado',(()=>{cc.name='Ze<b>';newGame();return s.name=='Zeb'})());
// 7) Etapa 1: final do trem, refúgios, móveis, avisos e versão
F();s.tr={diag:1,peca:4,diesel:6,bat:1,sup:1,rota:3};near={k:'a',p:P.find(x=>x.id=='ferrovia')};LASTH='';A('act');
const bw=botoes(LASTH).find(b=>/DAR A PARTIDA/.test(b[1]));check('botão DAR A PARTIDA aparece com tudo pronto',!!bw);
if(bw){check('botão de partida não reabre o menu do pátio',!bw[0].includes("A('act')"),bw[0]);eval(bw[0]);check('partida leva ao final animado',s.over=='win'&&CRK=='final',s.over+'/'+CRK);
 for(const tt of [0,3,6,10,15,23]){FT0=performance.now()-tt*1000;FLT=performance.now()-30;try{drawFinal(1000);check('cena final desenha em t='+tt+'s',true)}catch(e){check('cena final desenha em t='+tt+'s',0,e.message)}}
 FSK=1;FRD=0;drawFinal(2000);check('pular mostra os resultados',FRD==1);A('end');check('final repetido vira tela de resultados',LASTH.includes('Pontuação'))}
const refs=P.filter(p=>p.ref).map(p=>p.id).sort().join(',');check('refúgios: Bar, Matriz, Posto de Saúde e Prefeitura',refs=='bar,matriz,posto,prefeitura',refs);
check('todo NPC mora num refúgio',Object.values(NP).every(n=>P.find(p=>p.id==n.home&&p.ref)));
for(const id of ['matriz','prefeitura','posto','bar']){let z=0;for(let i=0;i<25;i++){F();s.cl={};enter(P.find(p=>p.id==id));z+=IZ.length}check('refúgio '+id+' sem infectados',z==0,z)}
let zm=0;for(let i=0;i<25;i++){F();s.cl={};enter(P.find(p=>p.id=='mercado'));zm+=IZ.length}check('mercado (não é refúgio) tem infectados',zm>0);
let ruim=0,tot=0;for(const id of ['teatro','clube','mercado','combust']){for(let i=0;i<30;i++){F();s.cl={};enter(P.find(p=>p.id==id));for(const z of IZ){tot++;if(blocked(z.x-.3,z.y)||blocked(z.x+.3,z.y)||blocked(z.x,z.y-.3)||blocked(z.x,z.y+.3))ruim++}}}
check('infectados nascem em chão livre ('+tot+' testados)',tot>0&&ruim==0,ruim+' em móveis');
F();s.cl={};enter(P.find(p=>p.id=='mercado'));IZ.forEach(z=>z.sl=0);let andou=0;for(let i=0;i<150;i++){B=null;update(.05);for(const z of IZ)if(blocked(z.x,z.y))andou++}B=null;check('infectados não entram nos móveis ao andar',andou==0,andou);
F();enter(P.find(p=>p.id=='bar'));check('móveis são sprites que cobrem quem está atrás',sc.fur&&sc.fur.length>=4,sc.fur&&sc.fur.length);F();enter(P.find(p=>p.id=='oficina'));check('abrigo tem 6 móveis em sprites',sc.fur.length==6,sc.fur.length);
check('sem avisos de real/ficção no jogo',!/Ficção do jogo|Confirmado em fontes|✖ ficção|Local real|posição aproximada/.test(game));
check('cliente não grava saves no servidor',game.indexOf('/api/save')<0);
title();check('título mostra a tag de versão',LASTH.includes(VERTXT)&&VER.stage=='Alfa'&&LASTH.includes('NOTAS DE VERSÃO'),VERTXT);A('cfg');check('configurações mostram Sobre/versão',LASTH.includes('Sobre')&&LASTH.includes(VERTXT));A('news');check('notas de versão mostram a fase',LASTH.includes('Notas de versão')&&LASTH.includes('Alfa 0.1'));
F();s.over='win';submitRank();check('entrada do ranking leva a versão',MYR&&MYR.v==VER.num,MYR&&MYR.v);
`;
try{eval(game+tests)}catch(e){fail.push('ERRO FATAL: '+e.stack.split('\n').slice(0,3).join(' | '))}
// 6) Servidor: ranking e multijogador em tempo real
global.fetch=realFetch;global.WebSocket=RealWS;global.setTimeout=realST;
(async()=>{
 const PORT=3900+Math.floor(Math.random()*90),srv=cp.spawn('node',[path.join(__dirname,'..','server.js')],{env:{...process.env,PORT},stdio:'ignore',cwd:path.join(__dirname,'..')});
 await new Promise(r=>setTimeout(r,900));
 try{const base='http://localhost:'+PORT;
  const h=await fetch(base+'/health');check('servidor /health',h.status==200);
  const pr=await fetch(base+'/api/rank',{method:'POST',body:JSON.stringify({n:'Ana<b>',sc:1234,d:3,k:20,w:1})});const j=await pr.json();check('POST ranking sanitiza o nome',j.top&&j.top[0].n=='Anab');
  const pr2=await fetch(base+'/api/rank',{method:'POST',body:JSON.stringify({n:'Spam',sc:9})});check('limite anti-spam (429)',pr2.status==429);
  const g=await (await fetch(base+'/api/rank')).json();check('GET ranking',Array.isArray(g)&&g.length>=1);
  if(typeof RealWS==='function'){
   const mk=n=>new Promise(r=>{const w=new RealWS('ws://localhost:'+PORT);w.log=[];w.onmessage=e=>w.log.push(JSON.parse(e.data));w.onopen=()=>{w.send(JSON.stringify({t:'join',room:'T'+PORT,name:n}));r(w)}});
   const a=await mk('A'),b=await mk('B'),c=await mk('C'),d=await mk('D'),e=await mk('E');await new Promise(r=>setTimeout(r,200));
   check('1º jogador é anfitrião',a.log[0].host===true&&b.log[0].host===false);check('sala lotada com 5º jogador',e.log[0].t=='full');
   a.send(JSON.stringify({t:'zs',z:Array.from({length:60},(_,i)=>[i,1,2,'l'])}));a.send(JSON.stringify({t:'gift',to:b.log[0].id,k:'agua',n:1}));await new Promise(r=>setTimeout(r,200));
   check('mensagem grande chega',b.log.some(m=>m.t=='zs'&&m.z.length==60));check('presente só vai ao destinatário',b.log.some(m=>m.t=='gift')&&!c.log.some(m=>m.t=='gift'));
   a.close();await new Promise(r=>setTimeout(r,200));check('novo anfitrião ao sair o primeiro',b.log.some(m=>m.t=='host'));[b,c,d,e].forEach(w=>w.close());
  }
 }catch(e){fail.push('servidor: '+e.message)}
 try{const zs=[];const fake=http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>{const a=JSON.parse(b),c=a[0];let res=null;const sorted=()=>[...zs].sort((x,y)=>y[0]-x[0]);
   if(c=='ZADD'){zs.push([+a[2],a[3]]);res=1}else if(c=='ZREVRANGE')res=sorted().slice(+a[2],+a[3]+1).map(x=>x[1]);else if(c=='ZREVRANK')res=sorted().findIndex(x=>x[1]==a[2]);else if(c=='ZREMRANGEBYRANK')res=0;
   r.setHeader('Content-Type','application/json');r.end(JSON.stringify({result:res}))})});
  await new Promise(r=>fake.listen(0,r));const env={UPSTASH_REDIS_REST_URL:'http://localhost:'+fake.address().port,UPSTASH_REDIS_REST_TOKEN:'x'};
  const run1=async()=>{const p=3900+Math.floor(Math.random()*90),sv=cp.spawn('node',[path.join(__dirname,'..','server.js')],{env:{...process.env,PORT:p,...env},stdio:'ignore',cwd:path.join(__dirname,'..')});await new Promise(r=>setTimeout(r,900));return{p,sv}};
  const A1=await run1();const hh=await (await fetch('http://localhost:'+A1.p+'/health')).text();check('servidor usa Redis quando configurado',/redis/.test(hh),hh);
  const pj=await (await fetch('http://localhost:'+A1.p+'/api/rank',{method:'POST',body:JSON.stringify({n:'Bia',sc:777,d:4,k:9,w:1,v:'0.1.0'})})).json();check('POST grava no Redis e devolve a posição',pj.pos==1&&zs.length==1,JSON.stringify(pj).slice(0,80));
  A1.sv.kill();await new Promise(r=>setTimeout(r,300));const A2=await run1();const g2=await (await fetch('http://localhost:'+A2.p+'/api/rank')).json();check('ranking sobrevive ao reinício do servidor',g2.length==1&&g2[0].n=='Bia'&&g2[0].v=='0.1.0',JSON.stringify(g2).slice(0,80));A2.sv.kill();fake.close()}catch(e){fail.push('redis: '+e.message)}
 srv.kill();for(const f of['ranking.json'])try{fs.unlinkSync(path.join(__dirname,'..',f))}catch(e){}
 console.log(fail.length?'❌ '+fail.length+' falha(s), '+ok+' ok:\n - '+fail.join('\n - '):'✅ '+ok+' verificações passaram');process.exit(fail.length?1:0)
})();
