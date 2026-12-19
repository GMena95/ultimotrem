// ===== MODO DE TESTE (God Mode leve) — liberado por código validado no servidor (GOD_CODE) =====
let GODOK=false,GTAP=0,GTT=0,GT='geral',GSEL='agua';
function tagTap(){const n=Date.now();GTAP=n-GTT>4000?1:GTAP+1;GTT=n;if(GTAP>=7){GTAP=0;godPrompt()}}
function godPrompt(msg){BKN=s?"A('cfg')":'title()';op('<h2>🔐 Acesso</h2><p class="mu">Código de teste</p><input type="text" id="gc" maxlength="40" autocomplete="off" style="-webkit-text-security:disc"><p id="gs" class="no">'+(msg||'')+'</p><button class="bt pr" onclick="godTry()">ENTRAR</button>')}
async function godTry(){const v=($('#gc')||{}).value||'';try{const r=await fetch('/api/god',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:v})}),j=await r.json();
 if(j&&j.ok){GODOK=true;if(s)s.godUnlocked=1;snd('rare');if(s)godMenu();else title()}else godPrompt(j&&j.off?'Desligado neste servidor.':'Código incorreto.')}catch(e){godPrompt('Servidor de teste indisponível.')}}
function godMenu(t){if(!s)return;if(t)GT=t;s.godUsed=1;s.god=s.god||{on:1,inv:0,res:0,ko:0,spd:0};s.god.on=1;BKN="A('pause')";const g=s.god;
 const tg=(k,n)=>`<button class="bt${g[k]?' on':''}" onclick="s.god.${k}=1-s.god.${k};godMenu()">${n}</button>`,bt=(c,n)=>`<button class="bt" onclick="godDo('${c}')">${n}</button>`;
 const NM={geral:'⚙️ Geral',teleporte:'📍 Locais',itens:'🎒 Itens',spawn:'🧟 Infectados'},tabs='<div class="row">'+Object.keys(NM).map(x=>`<button class="bt${GT==x?' on':''}" onclick="godMenu('${x}')">${NM[x]}</button>`).join('')+'</div>';let b='';
 if(GT=='geral')b=`<div class="row">${tg('inv','🛡️ Invulnerável')}${tg('res','♾️ Recursos infinitos')}${tg('ko','💥 Golpe mata')}${tg('spd','⚡ Velocidade ×2')}</div><div class="row">${bt('heal','❤️ Curar tudo')}${bt('lvl','⭐ +1 nível, +3 pontos')}${bt('pila','💰 +500 pila')}${bt('stone','💎 Pedra')}</div><div class="row">${bt('t7','🌅 07:00')}${bt('t12','☀️ 12:00')}${bt('t19','🌇 19:00')}${bt('t3','🌙 03:00')}</div><div class="row">${bt('train','🚂 Completar trem')}${bt('train0','🔧 Zerar trem')}${bt('killall','☠️ Limpar infectados')}</div><div class="row">${bt('die','🪦 Forçar morte')}${bt('diex','🪦 Morte sem Pedra')}</div>`;
 else if(GT=='teleporte')b=`<div class="row">${P.map(p=>`<button class="bt" onclick="godTp('${p.id}')">${MI[p.id]||'📍'} ${MS[p.id]||p.n}</button>`).join('')}</div>`;
 else if(GT=='itens')b=`<div class="grid">${Object.keys(ITEMS).map(k=>`<button class="slot r${RAR[k]|0} ${CAT[k]}${GSEL==k?' sel':''}" onclick="GSEL='${k}';godMenu()" aria-label="${ITEMS[k][0]}">${IC[k]}</button>`).join('')}</div><p class="ac" style="margin:4px 0">${IC[GSEL]} ${ITEMS[GSEL][0]}</p><div class="row"><button class="bt pr" onclick="godGive(1)">+1</button><button class="bt pr" onclick="godGive(5)">+5</button><button class="bt pr" onclick="godGive(20)">+20</button></div>`;
 else b=`<div class="row">${Object.keys(ZT).map(k=>`<button class="bt" onclick="godSpawn('${k}')">${ZT[k].an?(k=='d'?'🐕':k=='o'?'🐑':'🐦'):'🧟'} ${ZT[k].n}</button>`).join('')}</div><p class="mu">Surge ao lado e inicia a batalha.</p>`;
 op(`<h2>⚡ Modo de teste</h2><p class="mu" style="margin:0">Esta partida não entra no ranking.</p>${tabs}${b}<button class="bt" onclick="A('close')">FECHAR</button>`)}
function godHour(h){const d=Math.floor(s.t/1440)*1440;s.t=d+h*60+(s.t%1440>=h*60?1440:0)}
function godDo(c){if(!s)return;
 if(c=='heal'){s.hp=100;s.fome=s.sede=s.en=s.san=100;s.inf=0;s.trt=0}else if(c=='lvl'){s.lv++;s.pts+=3}else if(c=='pila'){s.pila+=500}else if(c=='stone'){inv(s.inv,'pedra',1)}
 else if(c=='t7')godHour(7);else if(c=='t12')godHour(12);else if(c=='t19')godHour(19);else if(c=='t3')godHour(3);
 else if(c=='train'){s.tr={diag:1,peca:4,diesel:6,bat:1,sup:1,rota:3}}else if(c=='train0'){s.tr={diag:0,peca:0,diesel:0,bat:0,sup:0,rota:0}}
 else if(c=='killall'){zl().length=0;if(!sc.ind)s.zs.length=0}
 else if(c=='die'){cls();die('Forçado pelo modo de teste.');return}else if(c=='diex'){delete s.inv.pedra;cls();die('Forçado pelo modo de teste.');return}
 note('⚡ Feito.',1);godMenu()}
function godTp(id){const p=P.find(x=>x.id==id);if(!p)return;cls();toWorld(p.ix+.5,p.iy+1.2)}
function godGive(n){inv(s.inv,GSEL,n);note('+ '+n+' '+ITEMS[GSEL][0],1);snd('pick');godMenu()}
function godSpawn(t){const q=freeSpot(s.x+1,s.y,3),z={id:ZID++,x:q[0],y:q[1],t,cd:0,ph:0};zl().push(z);cls();battle(z)}
