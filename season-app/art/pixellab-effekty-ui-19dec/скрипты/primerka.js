const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs=require('fs'); const path=require('path');
const SAVE = (n, extra) => { n = Math.max(n, 8); const d = {}, st = {}, pre = {}; for (let i = 1; i <= n; i++) { d[i] = true; st[i] = 2; } for (let i = 1; i <= 30; i++) pre[i] = { heat: 0 }; return Object.assign({ pre, reset: { g: 'x', w: 'Здесь' }, short: true, allm: true, mirTaught: true, oneTaught: true, firstTop: true, life: {}, tips: { coreBtn: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, noise: 1, aim: 1, p20: 1, p21: 1, preb: 1, deke5: 1, night5: 1, pd5: 1, rew5: 1, air: 1, duel5: 1 } }, { v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 2, rep: 1, form: 1, lang: 'ru', fast1: true }, extra || {}); };
// Примерка: новые картинки интерфейса надеваются на игру через CSS (border-image) без правки игры. node primerka.js <папка assets> <папка снимков>
const A=process.argv[2], OUT=process.argv[3]; const U=n=>'url(data:image/png;base64,'+fs.readFileSync(path.join(A,n+'.png')).toString('base64')+')';
const D=n=>'data:image/png;base64,'+fs.readFileSync(path.join(A,n+'.png')).toString('base64');
const bi=(n,t,r,b,l)=>`border-style:solid;border-color:transparent;border-width:${t*2}px ${r*2}px ${b*2}px ${l*2}px;border-image:${U(n)} ${t} ${r} ${b} ${l} fill stretch;background:none;box-shadow:none;image-rendering:pixelated;`;
const CSS=`
.btn{${bi('ui_btn',8,8,10,8)}padding:0 2px;min-height:52px}
.btn:active{${bi('ui_btn_down',8,8,10,8)}}
.btn:disabled{${bi('ui_btn_off',8,8,10,8)}}
.btn--ghost{${bi('ui_btn2',10,10,10,10)}}
.panel{${bi('ui_panel',10,10,10,10)}padding:0}
.panel--hot{${bi('ui_panel_hot',10,10,10,10)}}
.opt{${bi('ui_chip',6,6,8,6)}padding:2px 4px}
.opt[aria-pressed="true"]{${bi('ui_chip_on',6,6,8,6)}}
.tag{${bi('ui_tag',4,4,5,4)}padding:0 2px}
.tag--red{${bi('ui_tag_red',4,4,5,4)}} .tag--mute{${bi('ui_tag_mute',4,4,5,4)}}
.hib,.chip{${bi('ui_chip',6,6,8,6)}padding:0}
.hib img{width:24px;height:24px;image-rendering:pixelated;display:block}
.star i{font-size:0;width:30px;height:30px;background:${U('ui_star_off')} center/24px 24px no-repeat;image-rendering:pixelated;display:block}
.star.on i{background-image:${U('ui_star')}}
.gflet{${bi('ui_paper',14,14,14,14)}padding:0 2px 0}
.gfb{background:${U('gf_badge')} left center/16px 16px no-repeat #fee761;padding-left:19px;image-rendering:pixelated}
.gfpk img{image-rendering:pixelated}
`;
(async()=>{const b=await chromium.launch();
const run=async(tag,css)=>{const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});
 await p.route('https://**', r => r.abort());await p.goto('file:///home/user/Champs-edge/season-app/test-next.html');
 await p.evaluate(s=>{localStorage.clear();localStorage.setItem('ce-season-mvp-3',JSON.stringify(s));},SAVE(8,{gift:{on:1,puck:1,seen:1,t:1}}));await p.reload();await p.waitForTimeout(900);
 const dress=async()=>{ if(!css) return; await p.addStyleTag({content:CSS.replace(/(^|\} ?|,)\s*\./g,(m,a)=>a+'\nhtml body #app .')}).catch(()=>{}); await p.evaluate(([g,s,so,pk,pkb])=>{document.querySelectorAll('.hib').forEach(h=>{const a=h.dataset.act; if(a==='settings') h.innerHTML='<img src="'+g+'">'; if(a==='sound') h.innerHTML='<img src="'+(h.getAttribute('aria-pressed')==='false'?so:s)+'">';});
   document.querySelectorAll('.gfpk img').forEach(i=>{i.src=pkb;});},[D('ic_gear'),D('ic_sound'),D('ic_sound_off'),D('puck_gold'),D('puck_gold_big')]); };
 const act=(a,m)=>p.evaluate(([a,m])=>{const e=document.createElement('button');e.setAttribute('data-act',a);if(m)e.setAttribute('data-m',m);e.style.display='none';document.getElementById('app').appendChild(e);e.click();},[a,m||'']);
 const shot=async n=>{await dress();await p.waitForTimeout(150);await p.screenshot({path:path.join(OUT,n+' '+tag+'.png')});};
 await shot('1 главный'); await act('settings');await p.waitForTimeout(300);await shot('2 настройки');
 await act('stars');await p.waitForTimeout(300);await shot('3 шкафчик');
 await p.evaluate(()=>{const s=document.querySelector('.stage');if(s)s.scrollTop=700;});await shot('3б шкафчик ниже');
 await act('gift');await p.waitForTimeout(300);await shot('4 подарок');
 await act('giftletter');await p.waitForTimeout(300);await shot('5 письмо');
 await act('table');await p.waitForTimeout(300);await shot('6 таблица');
 await act('home');await p.waitForTimeout(200);await act('match','5');await p.waitForTimeout(600);await shot('7 сцена');
 await p.close();};
await run('было',false); await run('стало',true); await b.close()})()
