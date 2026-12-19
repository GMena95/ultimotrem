// ===== MULTIJOGADOR =====
const MP={on:0,ws:null,id:0,host:0,peers:{},room:'',log:[],tk:0},MPG=()=>MP.on&&!MP.host;
function mpSend(o){if(MP.ws&&MP.ws.readyState==1)MP.ws.send(JSON.stringify(o))}
function startMP(){const r=cc.room||'SALA1';newGame();mpConnect(r)}
function mpConnect(room){if(MP.ws)mpLeave();room=(room||'SALA1').toUpperCase().slice(0,8);MP.room=room;let ws;try{ws=new WebSocket((location.protocol=='https:'?'wss://':'ws://')+location.host)}catch(e){note('Servidor multijogador indisponível. Rode npm start.');return}
 MP.ws=ws;const to=setTimeout(()=>{if(ws.readyState!=1){note('Sem servidor multijogador: rode o servidor Node (npm start).');try{ws.close()}catch(e){}}},4000);
 ws.onopen=()=>{clearTimeout(to);mpSend({t:'join',room,name:s.name})};ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}mpRecv(m)};ws.onerror=()=>{};ws.onclose=()=>{clearTimeout(to);if(MP.ws==ws){MP.on=0;MP.ws=null;MP.peers={};note('Desconectado da sala.')}}}
function mpLeave(){const w=MP.ws;MP.ws=null;MP.on=0;MP.peers={};if(w)try{w.close()}catch(e){}}
function mpRecv(m){const Q=MP.peers,nm=i=>(Q[i]&&Q[i].name)||'Jogador';
 if(m.t=='welcome'){MP.on=1;MP.id=m.id;MP.host=m.host;for(const i of m.peers)Q[i]={x:null,tx:null,ph:0,sc:'w'};note('Sala '+MP.room+': '+(m.host?'você é o anfitrião.':'conectado.'),1);mpSend({t:'tr',tr:s.tr})}
 else if(m.t=='full'){note('Sala cheia (máx. 4).');mpLeave()}
 else if(m.t=='peer+'){Q[m.id]={x:null,tx:null,ph:0,sc:'w'};note('Um jogador entrou.',1);snd('door');mpSend({t:'tr',tr:s.tr})}
 else if(m.t=='peer-'){note(nm(m.id)+' saiu.');delete Q[m.id]}
 else if(m.t=='host'){MP.host=m.id==MP.id;if(MP.host){ZID=Math.max(ZID,...s.zs.map(z=>(z.id|0)+1));note('Você agora é o anfitrião.',1)}}
 else if(m.t=='st'){const p=Q[m.from]||(Q[m.from]={ph:0});if(p.x==null||p.sc!==m.sc||Math.abs(p.x-m.x)>6){p.x=m.x;p.y=m.y}Object.assign(p,{tx:m.x,ty:m.y,sc:m.sc,f:m.f,mv:m.mv,name:m.name,look:m.look,pet:m.pet,pb:m.pb,god:m.god,eq:m.eq})}
 else if(m.t=='chat'){MP.log.push(nm(m.from)+': '+m.x);if(MP.log.length>20)MP.log.shift();note('💬 '+nm(m.from)+': '+m.x);snd('paper')}
 else if(m.t=='emo'){const p=Q[m.from];if(p){p.em=m.x;p.emt=Date.now()}}
 else if(m.t=='gift'){if(ITEMS[m.k]){inv(s.inv,m.k,m.n|1);note(nm(m.from)+' te deu '+ITEMS[m.k][0]+'.',1);snd('pick')}}
 else if(m.t=='zs'&&MPG()&&s){s.zs=m.z.map(a=>{const o=s.zs.find(z=>z.id==a[0]),t=a[3]||'l';if(o){o.tx=a[1];o.ty=a[2];o.t=t;return o}return{id:a[0],x:a[1],y:a[2],tx:a[1],ty:a[2],t,cd:0,ph:0}})}
 else if(m.t=='zk'&&MP.host&&s){s.zs=s.zs.filter(z=>z.id!=m.id)}
 else if(m.t=='tm'&&MPG()&&s){if(Math.abs(s.t-m.x)>3)s.t=m.x}
 else if(m.t=='tr'&&s&&m.tr){for(const k in m.tr)s.tr[k]=Math.max(s.tr[k]|0,m.tr[k]|0)}
 else if(m.t=='win'&&s&&!s.over){s.over='win';snd('win');A('end')}}
setInterval(()=>{if(!MP.on||!s||!sc)return;MP.tk++;mpSend({t:'st',x:+s.x.toFixed(2),y:+s.y.toFixed(2),sc:sc.id,f:face?1:0,mv:mvg,name:s.name,look:s.look,pet:s.pet|0,pb:s.pb|0,god:(s.god&&s.god.on)?1:0,eq:wep()||null});
 if(MP.host){if(MP.tk%2==0&&!sc.ind)mpSend({t:'zs',z:s.zs.filter(z=>z.id!=null).map(z=>[z.id,+z.x.toFixed(2),+z.y.toFixed(2),z.t])});if(MP.tk%20==0)mpSend({t:'tm',x:s.t})}},110);
const SHOP=[['agua',5,6],['comida',8,6],['erva',6,4],['atadura',10,4],['taco',12,2],['municao',8,12],['lanterna',25,1],['remedio',25,2]];let shs=null;
function shop(){BKN="talk('balc')";const L=SHOP.filter(x=>(s.shop[x[0]]|0)<x[2]);if(!shs||!L.find(x=>x[0]==shs))shs=L[0]?L[0][0]:null;
 const sl=SHOP.map(x=>{const k=x[0],left=x[2]-(s.shop[k]|0);return left>0?'<button class="slot r'+(RAR[k]|0)+' '+CAT[k]+(shs==k?' sel':'')+'" onclick="shs=\''+k+'\';shop()" aria-label="'+ITEMS[k][0]+'">'+IC[k]+'<b>'+x[1]+'💰</b></button>':'<div class="slot e">'+IC[k]+'</div>'}).join('');
 let d='<p class="mu c">Tudo esgotado por hoje.</p>';if(shs){const x=SHOP.find(q=>q[0]==shs),k=shs,left=x[2]-(s.shop[k]|0);d='<h2 style="font-size:16px;margin:0">'+IC[k]+' '+ITEMS[k][0]+' · '+x[1]+' pila</h2><p class="mu"><b class="r'+(RAR[k]|0)+'">'+RNM[RAR[k]|0]+'</b> · '+DS[k]+' · restam '+left+'</p><button class="bt pr" '+(s.pila<x[1]?'disabled':'')+' onclick="buy(\''+k+'\')">COMPRAR 1 ('+x[1]+' pila)</button>'}
 op('<h2>🛒 Bar do Kotinha · Armazém</h2><p class="ac" style="margin:0">💰 '+s.pila+' pila</p><div class="grid">'+sl+'</div><div class="dt">'+d+'</div><button class="bt" onclick="A(\'close\')">FECHAR</button>')}
function buy(k){const x=SHOP.find(q=>q[0]==k);if(s.pila<x[1]||(s.shop[k]|0)>=x[2])return;if(wt()+ITEMS[k][1]>cap()){note('Mochila cheia.');shop();return}s.pila-=x[1];s.shop[k]=(s.shop[k]|0)+1;inv(s.inv,k,1);snd('buy');note('Comprou '+ITEMS[k][0]+'.',1);save();shop()}
const tf=k=>{if(s){s.tf=s.tf||{};s.tf[k]=1}};
const TUT=[[()=>(s.walk||0)>10,'Ande pelas ruas: joystick na tela ou WASD/setas.'],[()=>s.tf.enter,'Chegue na porta de um prédio e toque AGIR para entrar (comece pela oficina, seu abrigo).'],[()=>s.tf.cont,'Dentro, toque AGIR perto dos móveis com brilho ✨ para vasculhar.'],[()=>s.tf.inv,'Abra a mochila 🎒 para ver os itens e escolher sua arma.'],[()=>s.tf.map,'Abra o mapa 🗺️: ⭐ é seu objetivo e ❗ são missões.'],[()=>s.tf.npc,'Converse com um sobrevivente nos refúgios 🛡️ (Matriz, Prefeitura, Posto de Saúde ou Bar do Kotinha).'],[()=>s.tf.bt,'Infectado encostou? Na batalha use Atacar, Golpe forte, Curativo ou Fugir.'],[()=>s.tf.bed,'Use a cama do abrigo para descansar e recuperar energia.']];
function tutText(){if(!s||s.tutDone||s.over)return null;s.tf=s.tf||{};let d=0;for(const x of TUT)if(x[0]())d++;if(d>=TUT.length){s.tutDone=1;s.xp+=50;note('Guia concluído! +50 XP',1);snd('lvl');return null}const nx=TUT.find(x=>!x[0]());return '📘 Guia '+d+'/'+TUT.length+': '+nx[1]}
const RKEY='pm3r',RKL='pm3l';let MYR=null,MYRI=[],RKT='lin',RKB='title()';
function charScore(win){const g=s.g||{k:0,p:0,q:0,t0:s.t};return g.k*10+(Math.floor((s.t-g.t0)/1440)+1)*40+g.p+s.lv*25+g.q*60+(win?1500+Math.max(0,600-Math.floor(s.t/1440)*30):0)}
function genRecord(win){const g=s.g||{k:0,p:0,q:0,t0:s.t};return{n:esc(s.name),g:s.gen||1,sc:charScore(win),d:Math.floor((s.t-g.t0)/1440)+1,k:g.k,lv:s.lv,w:win?1:0}}
function lineScore(win){return[...(s.lin||[]),genRecord(win)].reduce((a,x)=>a+x.sc,0)+ST().filter(x=>x).length*120}
function score(){return lineScore(s.over=='win')}
function submitRank(){if(!s||s.ranked)return null;s.ranked=1;const win=s.over=='win',all=[...(s.lin||[]),genRecord(win)],now=Date.now(),lin={n:all[0].n,sc:lineScore(win),d:Math.floor(s.t/1440)+1,k:all.reduce((a,x)=>a+x.k,0),g:all.length,w:win?1:0,t:now,v:VER.num};MYR=lin;MYRI=all;if(s.godUsed)return lin;
 const sv=(key,arr)=>{let L=[];try{L=JSON.parse(localStorage.getItem(key)||'[]')}catch(x){}L.push(...arr);L.sort((a,b)=>b.sc-a.sc);try{localStorage.setItem(key,JSON.stringify(L.slice(0,50)))}catch(x){}},ind=all.map((x,i)=>({...x,t:now+i+1,v:VER.num}));sv(RKL,[lin]);sv(RKEY,ind);
 try{fetch('/api/rank',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lin,ind})}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.posLin)lin.pos=j.posLin}).catch(()=>{})}catch(x){}return lin}
function rankPos(e){if(e&&e.pos)return e.pos;let L=[];try{L=JSON.parse(localStorage.getItem(RKL)||'[]')}catch(x){}const i=L.findIndex(x=>x.t==e.t&&x.n==e.n);return i<0?'-':i+1}
const rankHTML=(L,src,tp)=>'<h2>🏆 Ranking · Top 10</h2><div class="row"><button class="bt'+(tp=='lin'?' on':'')+'" onclick="RKT=\'lin\';rankView()">🧬 Linhagem</button><button class="bt'+(tp=='ind'?' on':'')+'" onclick="RKT=\'ind\';rankView()">👤 Individual</button></div><p class="mu" style="margin:0">'+(tp=='lin'?'Soma de todas as gerações da família':'Cada personagem tem a sua pontuação')+' · '+src+'</p>'+(L.length?'<div class="rk">'+L.slice(0,10).map((e,i)=>{const me=tp=='lin'?(MYR&&e.sc==MYR.sc&&e.n==MYR.n):MYRI.some(x=>x.sc==e.sc&&x.n==e.n);return '<div class="rr'+(me?' me':'')+'"><b>'+(['🥇','🥈','🥉'][i]||(i+1)+'º')+'</b><span>'+esc(e.n)+'<small>'+(e.w?'🚂 fugiu':'☠️ não resistiu')+' · dia '+(e.d|0)+' · '+(e.k|0)+' abates · '+(tp=='lin'?(e.g|0)+' geração(ões)':(e.g|0)+'ª geração')+'</small></span><em>'+(e.sc|0)+'</em></div>'}).join('')+'</div>':'<p class="mu c">Ninguém no ranking ainda. Seja o primeiro!</p>');
function rankView(bk){if(bk)RKB=bk;const tp=RKT;let L=[];try{L=JSON.parse(localStorage.getItem(tp=='lin'?RKL:RKEY)||'[]')}catch(x){}const show=(l,src)=>{BKN=RKB;op(rankHTML(l,src,tp)+'<button class="bt pr" onclick="goBack()">VOLTAR</button>')};show(L,'📱 Neste aparelho');
 try{fetch('/api/rank?tipo='+(tp=='lin'?'linhagem':'individual')).then(r=>r.ok?r.json():null).then(j=>{if(Array.isArray(j)&&RKT==tp&&$('#mb').innerHTML.indexOf('Ranking')>=0)show(j,'🌐 Servidor · todos os jogadores')}).catch(()=>{})}catch(x){}}
function mpEmo(e){mpSend({t:'emo',x:e});note('Você: '+e,1)}
function mpChat(){const i=$('#ch'),v=i&&i.value.trim();if(!v)return;mpSend({t:'chat',x:v});MP.log.push('Você: '+v);if(MP.log.length>20)MP.log.shift();A('mp')}
function mpGift(id){if(!ivs||!have(ivs))return;const k=ivs;inv(s.inv,k,-1);if(!have(k)&&s.eq==k)s.eq=null;mpSend({t:'gift',to:id,k,n:1});note('Você deu '+ITEMS[k][0]+'.',1);snd('pick');A('gift')}
