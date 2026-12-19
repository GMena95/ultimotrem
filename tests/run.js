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
let ok=0,fail=[];global.check=(nome,cond,det)=>{if(process.env.VERBOSE)console.log((cond?'  ok  ':'  FALHA ')+nome);if(cond)ok++;else fail.push(nome+(det?' => '+det:''))};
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
check('água em 3 dias >= 2x o consumo',sup.agua>=2*3*2.7*24/40,sup.agua.toFixed(1));check('comida em 3 dias >= 2x o consumo',sup.comida>=2*3*2.0*24/35,sup.comida.toFixed(1));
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
// 8) Etapa 2: energia, fome e sede, morte, parentes, rankings e modo de teste
F();s.en=0;s.hp=100;add('barra');equip('barra');{const z={id:1,x:s.x,y:s.y,t:'l',cd:0,ph:0};s.zs.push(z);battle(z);const hp0=s.hp;bAct('atk');check('sem energia: o golpe custa vida (exaustão)',s.hp<hp0,hp0+' -> '+s.hp);B=null}
F();s.fome=10;s.sede=80;s.hp=100;tick(60);check('fome baixa tira vida devagar, sem matar',s.hp<100&&s.hp>95,s.hp);
F();s.fome=0;s.sede=0;s.hp=100;tick(60);check('fome e sede zeradas não matam na hora',s.hp>80&&!s.dying,s.hp);
F();s.fome=0;s.sede=0;s.hp=100;for(let i=0;i<10;i++)tick(60);check('fome e sede zeradas matam em algumas horas',!!s.dying,s.hp);
F();add('pedra');add('sucata',2);const su0=have('sucata');s.hp=-5;tick(1);check('Pedra de Ressurreição revive com vida cheia',s.hp==100&&!s.dying&&!have('pedra'),s.hp+'/'+s.dying);check('a revivida mantém os itens',have('sucata')==su0&&have('pistola')==1,have('sucata')+' vs '+su0);
F();s.chest={agua:3};s.tr.diag=1;s.q.irma=1;s.pila=40;s.lv=5;s.at={For:7,Agi:4,Res:3,Per:5,Mec:8,SF:6};s.g.k=7;s.hp=-1;tick(1);
check('morte sem Pedra oferece o parente',!!s.dying&&LASTH.includes('PARENTE'),String(LASTH).slice(0,50));
heirStart();cc.name='Zé Neto';cc.prof=1;for(let i=0;i<5;i++)wnext();
check('parente: geração 2 com o nome e a profissão escolhidos',s.gen==2&&s.name=='Zé Neto'&&s.prof==PROF[1].n,s.gen+' '+s.name);
check('parente: metade dos atributos, nunca abaixo de 3',s.at.For==4&&s.at.Agi==3&&s.at.Res==3&&s.at.Per==3&&s.at.Mec==4&&s.at.SF==3,JSON.stringify(s.at));
check('parente: perde itens e pila',Object.keys(s.inv).length==0&&s.pila==0);
check('parente: mantém baú, trem e missões',s.chest.agua==3&&s.tr.diag==1&&s.q.irma==1);
check('parente: vida renovada e geração anterior registrada',s.hp==100&&s.lin.length==1&&s.lin[0].k==7);
s.gen=3;s.hp=-1;tick(1);check('3ª geração não tem parente',!!s.dying&&!LASTH.includes('PARENTE'));
localStorage.removeItem('pm3r');localStorage.removeItem('pm3l');endLine();
check('fim da linhagem encerra a partida',!!s.over&&!s.dying);check('fim da linhagem grava os dois rankings',JSON.parse(localStorage.getItem('pm3l')).length==1&&JSON.parse(localStorage.getItem('pm3r')).length==s.lin.length+1,localStorage.getItem('pm3r'));
F();s.god={on:1,inv:1,res:1,ko:1,spd:0};s.godUsed=1;{const z={id:2,x:s.x,y:s.y,t:'l',cd:0,ph:0};s.zs.push(z);battle(z);const hp0=s.hp;for(let i=0;i<3;i++){if(B)bAct('atk')}check('God Mode: invulnerável e golpe mata',s.hp==hp0&&!s.zs.includes(z),s.hp);B=null}
F();localStorage.removeItem('pm3l');s.godUsed=1;s.over='win';submitRank();check('God Mode não entra no ranking',localStorage.getItem('pm3l')==null);
for(const tb of['geral','teleporte','itens','spawn'])telas('god-'+tb,()=>{godMenu(tb)});
telas('morte',()=>{s.hp=-1;tick(1)});telas('herdeiro',()=>{s.dying='teste';heirStart()});telas('ranking-individual',()=>{RKT='ind';A('rank')});telas('ranking-linhagem',()=>{RKT='lin';A('rank')});
F();godMenu('geral');godDo('train');check('God Mode completa o trem',ST().every(x=>x));godDo('t19');check('God Mode muda a hora',Math.floor((s.t%1440)/60)==19);godTp('cerro');check('God Mode teleporta',Math.abs(s.x-(P.find(p=>p.id=='cerro').ix+.5))<1);godGive(5);check('God Mode dá itens',have(GSEL)>=5);
// 9) Colisão dos interiores: o que parece chão é andável; porta larga; saída andando; ajuda nos cantos
{const flood=(sx,sy,step)=>{const seen=new Set(),q=[[sx,sy]],key=(x,y)=>Math.round(x/step)+','+Math.round(y/step);seen.add(key(sx,sy));while(q.length){const[x,y]=q.pop();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx*step,ny=y+dy*step,k=key(nx,ny);if(!seen.has(k)&&free(nx,ny)){seen.add(k);q.push([nx,ny])}}}return seen};
 for(const p of P.filter(p=>p.b)){F();enter(p);const reach=flood(s.x,s.y,.05),has=(x,y)=>reach.has(Math.round(x/.05)+','+Math.round(y/.05));let ruim=[];
  for(let ty=2;ty<sc.h-1;ty++)for(let tx=1;tx<sc.w-1;tx++){if(sc.sol[ty*sc.w+tx])continue;let ok=false;for(let ox=.3;ox<=.7&&!ok;ox+=.05)for(let oy=.3;oy<=.9&&!ok;oy+=.05)if(has(tx+ox,ty+oy))ok=true;if(!ok)ruim.push(tx+','+ty)}
  check('interior '+p.id+': todo chão visível é alcançável',ruim.length==0,ruim.join(' '));
  check('interior '+p.id+': porta de saída larga (2 tiles)',!sc.sol[(sc.h-1)*sc.w+(sc.w>>1)]&&!sc.sol[(sc.h-1)*sc.w+(sc.w>>1)-1]&&free(sc.w/2,sc.h-.5)&&free(sc.w/2-.6,sc.h-.5)&&free(sc.w/2+.6,sc.h-.5));
  const bordas=[];for(let j=2;j<sc.h-1;j++){if(!sc.sol[j*sc.w])bordas.push('E'+j);if(!sc.sol[j*sc.w+sc.w-1])bordas.push('D'+j)}check('interior '+p.id+': colunas das paredes laterais são sólidas (e desenhadas)',bordas.length==0,bordas.join(' '));
  s.x=sc.w/2;s.y=sc.h-2.2;keys.s=1;for(let i=0;i<60&&sc.ind;i++)update(.05);keys.s=0;check('interior '+p.id+': andar até a porta leva para fora',!sc.ind&&sc.id=='w',sc.id)}
 // ajuda nos cantos: passagem de 1 tile com o personagem desalinhado
 F();const velho=sc;sc={id:'mock',ind:1,w:7,h:9,sol:new Uint8Array(63),objs:[],lights:[],fur:[],npcs:[]};for(let x=0;x<7;x++)sc.sol[4*7+x]=x==3?0:1;s.x=3.02;s.y=7.5;keys.w=1;for(let i=0;i<80;i++)update(.05);keys.w=0;
 check('passagem estreita: desliza no canto e atravessa mesmo desalinhado',s.y<4,s.x.toFixed(2)+','+s.y.toFixed(2));sc=velho}
check('tag do God Mode não aparece nas notas de versão',!/God Mode|modo de teste/i.test(NEWS.map(n=>n[1].join(' ')).join(' ')));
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
 try{const zs={};const fake=http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>{const a=JSON.parse(b),c=a[0],L=zs[a[1]]=zs[a[1]]||[];let res=null;const sorted=()=>[...L].sort((x,y)=>y[0]-x[0]);
   if(c=='ZADD'){L.push([+a[2],a[3]]);res=1}else if(c=='ZREVRANGE')res=sorted().slice(+a[2],+a[3]+1).map(x=>x[1]);else if(c=='ZREVRANK')res=sorted().findIndex(x=>x[1]==a[2]);else if(c=='ZREMRANGEBYRANK')res=0;
   r.setHeader('Content-Type','application/json');r.end(JSON.stringify({result:res}))})});
  await new Promise(r=>fake.listen(0,r));const env={UPSTASH_REDIS_REST_URL:'http://localhost:'+fake.address().port,UPSTASH_REDIS_REST_TOKEN:'x',GOD_CODE:'segredo'};
  const run1=async()=>{const p=3900+Math.floor(Math.random()*90),sv=cp.spawn('node',[path.join(__dirname,'..','server.js')],{env:{...process.env,PORT:p,...env},stdio:'ignore',cwd:path.join(__dirname,'..')});await new Promise(r=>setTimeout(r,900));return{p,sv}};
  const A1=await run1(),b1='http://localhost:'+A1.p;const hh=await (await fetch(b1+'/health')).text();check('servidor usa Redis quando configurado',/redis/.test(hh),hh);
  const pj=await (await fetch(b1+'/api/rank',{method:'POST',body:JSON.stringify({lin:{n:'Bia',sc:900,d:5,k:20,g:2,w:1,v:'0.2.0'},ind:[{n:'Bia',sc:500,d:3,k:10,g:1,w:0},{n:'Caio',sc:400,d:2,k:10,g:2,w:1}]})})).json();
  check('POST em lote grava linhagem e individuais',pj.posLin==1&&pj.posInd.length==2&&(zs['pm:linhagem']||[]).length==1&&(zs['pm:ranking']||[]).length==2,JSON.stringify(pj));
  const gd=async code=>await (await fetch(b1+'/api/god',{method:'POST',body:JSON.stringify({code})})).json();
  check('God: código errado é recusado',(await gd('x')).ok===false);check('God: código certo é aceito',(await gd('segredo')).ok===true);
  A1.sv.kill();await new Promise(r=>setTimeout(r,300));const A2=await run1(),b2='http://localhost:'+A2.p;
  const gl=await (await fetch(b2+'/api/rank?tipo=linhagem')).json(),gi=await (await fetch(b2+'/api/rank?tipo=individual')).json();
  check('rankings sobrevivem ao reinício (linhagem e individual)',gl.length==1&&gl[0].n=='Bia'&&gl[0].g==2&&gi.length==2&&gi[0].n=='Bia',JSON.stringify(gl).slice(0,60));
  const A3=A2;const lim=[];for(let i=0;i<6;i++)lim.push((await fetch(b2+'/api/god',{method:'POST',body:JSON.stringify({code:'z'+i})})).status);check('God: limite de tentativas (429)',lim.includes(429),lim.join(','));
  A2.sv.kill();fake.close()}catch(e){fail.push('redis: '+e.message)}
 srv.kill();for(const f of['ranking.json'])try{fs.unlinkSync(path.join(__dirname,'..',f))}catch(e){}
 console.log(fail.length?'❌ '+fail.length+' falha(s), '+ok+' ok:\n - '+fail.join('\n - '):'✅ '+ok+' verificações passaram');process.exit(fail.length?1:0)
})();
