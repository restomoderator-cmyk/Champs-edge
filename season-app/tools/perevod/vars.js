const fs=require('fs'),acorn=require('/opt/node-tools/node_modules/acorn');
const code=fs.readFileSync('/home/user/Champs-edge/season-app/check-next.js','utf8');
const ast=acorn.parse(code,{ecmaVersion:'latest'});
const want=new Set(process.argv.slice(2)); const out={};
(function w(n){ if(!n||typeof n.type!=='string')return; if(n.type==='VariableDeclarator'&&want.has(n.id.name)&&n.init&&!out[n.id.name]){ try{ out[n.id.name]=eval('('+code.slice(n.init.start,n.init.end)+')'); }catch(e){ out[n.id.name]='ERR '+code.slice(n.init.start,n.init.start+300);} }
 for(const k in n){ if(k==='start'||k==='end')continue; const v=n[k]; if(Array.isArray(v))v.forEach(w); else if(v&&typeof v.type==='string')w(v);} })(ast);
console.log(JSON.stringify(out,(k,v)=>typeof v==='function'?undefined:v));
