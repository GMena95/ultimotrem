// ===== MORTE, PARENTES (GERAÇÕES) =====
function deathModal(){if(!s||!s.dying||s.over)return;const g=s.gen||1,last=g>=3;
 op('<h2 class="no">☠️ Você morreu</h2><p>'+esc(s.dying)+'</p><div class="dt"><b>Geração '+g+' de 3</b> · '+esc(s.name)+'<br><span class="mu">Dia '+(Math.floor(s.t/1440)+1)+' · '+s.g.k+' abates · '+charScore(false)+' pts</span></div>'+(last?'<p class="mu">Era a última geração da linhagem.</p>':'<p>Um parente assume a oficina: metade das suas habilidades, sem itens e sem pila. O baú, o trem e as missões continuam.</p><button class="bt pr" onclick="heirStart()">👪 CONTINUAR COMO PARENTE (geração '+(g+1)+')</button>')+'<button class="bt'+(last?' pr':'')+'" onclick="endLine()">🏁 '+(last?'FIM DA LINHAGEM':'ENCERRAR A LINHAGEM')+'</button>')}
function endLine(){s.over=s.dying;s.dying=0;A('end')}
function heirStart(){cc={name:'',L:{...s.look},prof:0,dif:CFG.dif,pts:0,add:{For:0,Agi:0,Res:0,Per:0,Mec:0,SF:0},heir:1};PETV=s.pet|0;PBV=s.pb|0;WS=0;WM='heir';LK=cc.L;REF=wiz;wiz()}
function heirDone(){s.lin.push(genRecord(false));const at={};for(const k in s.at)at[k]=Math.max(3,Math.ceil(s.at[k]/2));const p=PROF[cc.prof];
 s.gen++;s.name=esc(cc.name)||(s.gen+'º herdeiro');s.look={...cc.L};s.pet=PETV;s.pb=PBV;s.prof=p.n;s.rail=p.rail||0;s.at=at;s.inv={};s.pila=0;s.eq=null;s.lv=Math.max(1,Math.ceil(s.lv/2));s.xp=0;s.pts=0;
 s.hp=100;s.fome=85;s.sede=80;s.en=90;s.san=90;s.inf=0;s.trt=0;s.dying=0;s.ranked=0;s.g={k:0,p:0,q:0,t0:s.t};B=null;mood=0;IZ=[];toWorld(17.5,34);msgs=[];note('Geração '+s.gen+': '+s.name+' assume a oficina.',1);snd('door');save();cls()}
