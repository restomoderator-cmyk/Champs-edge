// Проверки правок 29 декабря. DIR=<папка со сборкой season-next.html>, OUT=<папка снимков, должна существовать>. Баланс и игру не меняют.
process.env.OUT=process.env.OUT||'/tmp/pravki-29dec';const H=require('../nyrok/volna4a/h.js');
const L=process.env.LG||'ru',W=(process.env.WHAT||'five,mir').split(','),V={w:390,h:844,dpr:1,touch:true};
(async()=>{const br=await H.chromium.launch();
const open=async(id,st)=>{const T=await H.open(br,{view:V,locale:L==='en'?'en-US':'ru-RU',state:Object.assign({lang:L},st||{})});await T.start(id);await T.wait(200);return T;};
if(W.includes('five')){const T=await open(+(process.env.M||7),{cele:'jump'});let i=0;
  await T.G(()=>{const g=window.__mvp.g();g.px=170;g.py=250;g.five0=g.five||0;g.cele={n:0,w5:1};g.celK='knee';g.celA=0;g.celD=1.9;g.bump=[0,0,0,0,0,0,0,0,0,0];g.puck={s:'in',t:2.7,cut:true};window.__lg=[];const t0=performance.now();let last=-1;(function f(){const g=window.__mvp.g();if(g){if(g.pause>0){g.pauseHold=false;g.pause=0.01;}g.tip=null;g.tipQ=[];g.fightDone=true;const n=g.cele?g.cele.n:-9;if(n!==last){last=n;window.__lg.push([n,Math.round(g.px),Math.round(g.py),+((performance.now()-t0)/1000).toFixed(2)]);}}if(performance.now()-t0<5000)requestAnimationFrame(f);})();});
  const el=await T.p.$('#rink');for(;i<26;i++){await T.p.screenshot({path:H.OUT+'/five-'+L+'-'+String(i).padStart(2,'0')+'.png'});}
  await T.wait(500);console.log('пятюни',JSON.stringify(await T.G(()=>({five:window.__mvp.g().five,p:window.__mvp.g().pause,ps:window.__mvp.g().puck,ex:(document.getElementById('rink').width-320)/2,lg:window.__lg}))),T.errs);await T.close();}
if(W.includes('mir')){for(const id of (process.env.IDS||'12,22,30,39,44,49,55,58,60').split(',')){const T=await open(+id,{});await T.ready();const q=await T.G(()=>{const g=window.__mvp.g();const own=!!g.mir;if(!g.mir)g.mir={heat:.5,k:1,said:0};g.mir.heat=.5;g.bark=null;g.dedT=0;return [own,g.pl2Ar,document.querySelector('.hud__t')?document.querySelector('.hud__t').textContent:''];});
  for(const [n,py] of [['top',150],['mid',330],['low',420]]){await T.G(py=>{window.__py=py;if(!window.__hold){window.__hold=setInterval(()=>{const g=window.__mvp.g();if(!g)return;g.py=window.__py;g.px=200;g.vx=g.vy=0;g.press=0;g.heat=0;g.bark=null;g.barkQ=[];g.dedT=0;g.clock=9;g.defs.forEach(d=>{d.x=250;d.y=300;});if(g.mir)g.mir.heat=.5;g.tip=null;if(g.pause>0&&!g.done){g.pauseHold=false;g.pause=.01;}},10);}},py);await T.wait(900);await T.shot('mir-'+L+'-'+id+'-'+n);}
  console.log(id,JSON.stringify(q),T.errs,T.cons.slice(0,2),T.leaks.slice(0,3));await T.close();}}
await br.close();})();
