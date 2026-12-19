// ===== ENTRADAS =====
(function(){const js=$('#js'),jt=$('#jt');let id=null;const mv=e=>{const r=js.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(e.clientX-cx)/45,dy=(e.clientY-cy)/45;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}JX=Math.abs(dx)<.15?0:dx;JY=Math.abs(dy)<.15?0:dy;jt.style.transform='translate('+dx*38+'px,'+dy*38+'px)'};
 js.addEventListener('pointerdown',e=>{aInit();id=e.pointerId;js.setPointerCapture(id);mv(e)});js.addEventListener('pointermove',e=>{if(e.pointerId==id)mv(e)});const up=e=>{if(e.pointerId==id){id=null;JX=JY=0;jt.style.transform=''}};js.addEventListener('pointerup',up);js.addEventListener('pointercancel',up);
 const sp=$('#sp');sp.addEventListener('pointerdown',e=>{e.preventDefault();sprint=1});['pointerup','pointerleave','pointercancel'].forEach(v=>sp.addEventListener(v,()=>sprint=0));
 $('#ba').onclick=()=>A('act');
 addEventListener('keydown',e=>{aInit();const k=e.key.length==1?e.key.toLowerCase():e.key,ae=document.activeElement,typ=ae&&ae.type=='text',arr=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'];
 if(MO()||B){const root=crOn()?'#cr':MO()?'#mb':'#bp';if(k=='Escape'){if(CRK=='map')crClose();else if(CRK=='final')finalSkip();else if(CRK=='wiz')wprev();else if($('#md').style.display=='flex'&&!(s&&(s.over||s.dying)))goBack();return}if(typ&&!k.startsWith('Arrow'))return;if(arr.includes(k)){e.preventDefault();navM(root,k)}else if(k=='e'||k==' '){e.preventDefault();navM(root,'act')}else if(k=='q'&&s&&!typ)cycW();return}
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(k))e.preventDefault();keys[k]=1;if(!s||!sc)return;
 if(k=='e'||k==' ')A('act');else if(k=='q')cycW();else if(/^[1-9]$/.test(k)){const L=Object.keys(WEAP).filter(wok);if(L[+k-1])equip(L[+k-1])}else if(k=='Escape')A('pause')});
addEventListener('popstate',()=>{if(MO()){if(CRK=='map')crClose();else if(CRK=='final')finalSkip();else if(CRK=='wiz')wprev();else if(!(s&&(s.over||s.dying)))goBack()}});
addEventListener('keyup',e=>{const k=e.key.length==1?e.key.toLowerCase():e.key;keys[k]=0;if(k==' '&&(MO()||B))e.preventDefault()});
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.bt,.ic,.sw'))snd('click')},true);document.addEventListener('pointerdown',aInit,{once:false,passive:true});
 addEventListener('resize',resize);resize()})();
build();requestAnimationFrame(frame);title();
