// Monta public/index.html a partir de src/ (template + CSS + módulos JS em ordem numérica).
const fs=require('fs'),path=require('path');
const dir=path.join(__dirname,'src'),read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const js=fs.readdirSync(path.join(dir,'js')).filter(f=>f.endsWith('.js')).sort().map(f=>read('js/'+f)).join('');
const out=read('index.template.html').replace('/*{{CSS}}*/\n',()=>read('style.css')).replace('/*{{JS}}*/\n',()=>js);
fs.mkdirSync(path.join(__dirname,'public'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'public','index.html'),out);
console.log('public/index.html gerado ('+Math.round(out.length/1024)+' KB)');
