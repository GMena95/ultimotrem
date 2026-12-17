const $=q=>document.querySelector(q),rnd=Math.random,R=(a,b)=>a+rnd()*(b-a),ch=p=>rnd()<p,cl=(v,a=0,b=100)=>Math.max(a,Math.min(b,v)),pk=a=>a[Math.floor(rnd()*a.length)];
let CFG={vm:.8,vmus:.6,vsfx:.8,vamb:.7,dif:1,day:1,fx:1,vib:1};try{Object.assign(CFG,JSON.parse(localStorage.getItem('pm3c')))}catch(e){}
const cfgSave=()=>{try{localStorage.setItem('pm3c',JSON.stringify(CFG))}catch(e){}};
const VER={stage:'Alfa',num:'0.1.0'},VERTXT=VER.stage+' '+VER.num;
