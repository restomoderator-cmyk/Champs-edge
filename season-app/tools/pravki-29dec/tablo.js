// Проверки правок 29 декабря. DIR=<папка со сборкой season-next.html>, OUT=<папка снимков, должна существовать>. Баланс и игру не меняют.
const {chromium}=require('playwright');const fs=require('fs');const S=__dirname;
const RU=['МАЛАЯ МЕДВЕДИЦА','ЗВЕЗДА СТОЛИЦЫ','СЕВЕРНЫЙ ВЕТЕР','СТАЛЕВАРЫ','АЙСБЕРГ','БУРОВИКИ','ВЬЮГА','ДОКЕРЫ','КЕДРЫ','КОМЕТЫ','ЛЕДОРУБ','ПОЛЮС','ПРИБОЙ','ПУСТОЙ ЛЁД','РУДОКОПЫ','ТУМАН','УТЁС'];
const src=fs.readFileSync(__dirname+'/../../daily-next.js','utf8');const D=[];src.replace(/^\s*'\d{4}': \['([^']+)', ('(?:[^'\\]|\\.)*'|"[^"]*"), /gm,(m,a,b)=>{D.push(a);D.push(eval(b));});
(async()=>{const b=await chromium.launch();const st=require('../nyrok/volna4a/h.js').BASE;
for(const [W,H] of [[375,667],[375,812],[393,852],[390,844],[360,640]]) for(const lang of ['ru','en']){
 const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,deviceScaleFactor:2});await c.addInitScript(s=>localStorage.setItem('ce-season-mvp-3',s),JSON.stringify(Object.assign({},st,{lang})));
 const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));await p.goto('file://'+(process.env.DIR||S+'/../..')+'/season-next.html');await p.waitForFunction(()=>!!window.__mvp);
 await p.click('.hs[data-act="matches"]');await p.click('.node[data-act="match"][data-m="7"]');for(let i=0;i<60&&!(await p.evaluate(()=>!!document.getElementById('rink')&&!!window.__mvp.g()));i++){const q=await p.$('[data-act="go"],[data-act="decided"],[data-skip5],[data-act="choose"],[data-act="after"]');if(q)await q.click().catch(()=>{});await p.waitForTimeout(150);}
 await p.waitForTimeout(400);
 const names=(lang==='ru'?RU:RU).concat(D);
 const r=await p.evaluate(async names=>{const out=[];const em=document.querySelector('.board em'),b=document.getElementById('sRiv'),bd=document.querySelector('.board'),t=document.getElementById('sTime');const base={};window.__h=window.__h||0;
  const g=window.__mvp.g();g.pause=99;g.pauseHold=true;
  for(const n of names)for(const sc of [0,10,18]){if(sc===0){g.riv=0;b.textContent='0';em.textContent=n;window.dispatchEvent(new Event('resize'));}else{g.riv=sc;b.textContent=sc;}await new Promise(z=>requestAnimationFrame(()=>requestAnimationFrame(z)));await new Promise(z=>requestAnimationFrame(()=>requestAnimationFrame(z)));
   const e=em.getBoundingClientRect(),q=(()=>{const R=document.createRange();R.selectNodeContents(b);return R.getBoundingClientRect();})(),s=em.parentNode.getBoundingClientRect(),tt=t.getBoundingClientRect();
   out.push({n:em.textContent,sc,gap:+(e.left-q.right).toFixed(1),over:+(e.right-s.right).toFixed(1),left:+(q.left-s.left).toFixed(1),h:+bd.getBoundingClientRect().height.toFixed(1),fs:+getComputedStyle(em).fontSize.replace('px',''),two:!!em.querySelector('br')});}
  return out;},names);
 const hs=[...new Set(r.map(x=>x.h))],bad=r.filter(x=>x.over>0.6||x.left<-0.6||x.gap>12||x.gap<0);
 console.log(W+'x'+H,lang,'названий',names.length,'высота шапки',hs.join('/'),'зазор',Math.min(...r.map(x=>x.gap)),Math.max(...r.map(x=>x.gap)),'мельче',new Set(r.filter(x=>x.fs<Math.max(...r.map(y=>y.fs))-.1).map(x=>x.n)).size,'две строки',new Set(r.filter(x=>x.two).map(x=>x.n)).size,'мин шрифт',Math.min(...r.map(x=>x.fs)),'макс',Math.max(...r.map(x=>x.fs)),'ПЛОХО',bad.length,JSON.stringify(bad.slice(0,3)),er.length?er:'');
 if(W===375&&H===812||W===393){ // лист
  const pick=lang==='ru'?['КОМЕТЫ','МАЛАЯ МЕДВЕДИЦА','ЗВЕЗДА СТОЛИЦЫ','СЕВЕРНЫЙ ВЕТЕР','РОДОНАЧАЛЬНИКИ','ПРОФЕССИОНАЛЫ','ШЕСТЬ ДЕСЯТИЛЕТИЙ','КОРОТКОЕ ЗАМЫКАНИЕ']:['МАЛАЯ МЕДВЕДИЦА','ЗВЕЗДА СТОЛИЦЫ',"SOMEONE ELSE'S CUP",'EMERGENCY BACKUP'];let k=0;
  for(const n of pick)for(const sc of [0,12]){await p.evaluate(async([n,sc])=>{window.__mvp.g().riv=sc;document.getElementById('sRiv').textContent=sc;document.querySelector('.board em').textContent=n;window.dispatchEvent(new Event('resize'));await new Promise(z=>setTimeout(z,120));},[n,sc]);const q=await(await p.$('.board')).boundingBox();await p.screenshot({path:`${process.env.OUT||'/tmp/tablo'}/${W}-${lang}-${String(k++).padStart(2,'0')}.png`,clip:{x:0,y:q.y-4,width:W,height:q.height+8}});}}
 await c.close();}
await b.close();})();
