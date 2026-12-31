// Проверка счёта Малого v5.2 без браузера: node tools/pesochnica/proverka-maloy.js. Сверяет каждый такт обоих кругов с timeline.csv пакета, цикл при разных кадрах в секунду, живые развороты.
const fs=require('fs'),A=require('path').join(__dirname,'..','..')+'/',R=A+'art/maloy-katanie-v52/';
const MAL=require(A+'tools/pesochnica/maloy.js');
const order=JSON.parse(fs.readFileSync(R+'bridges/order.json')),C=JSON.parse(fs.readFileSync(R+'contacts/blade_contacts_v1.json'));
const feet={};C.frames.forEach(f=>{(feet[f.dir]=feet[f.dir]||[])[f.phase-1]=['L','R'].map(k=>f[k].on_ice&&!f[k].lift_off?[...f[k].contact_xy,f.preliminary?1:0]:null)});
const mk=()=>MAL({order,feet,oldAx:{e:29,ne:32,n:32,nw:32,w:35,sw:32,s:32,se:32}});
const TL=fs.readFileSync(R+'timeline.csv','utf8').trim().split('\n').slice(1).map(l=>l.split(','));
for(const [m,off] of [['cw',0],['ccw',192]]){const X=mk();X.setMode(m);let bad=0,pb=0;for(let n=0;n<192;n++){if(n)X.step1();const s=X.state(),t=TL[off+n],d=X.draw(1);const ex=[t[4],t[5],t[6]].join();const go=[s.phase,s.pair,s.step].join();
 if(ex!==go){bad++;if(bad<6)console.log(m,n,'жду',ex,'есть',go)}
 const pu=[+t[9]-+t[7],+t[10]-+t[8]];if(pu[0]!==d.puck[0]||pu[1]!==d.puck[1]){pb++;if(pb<5)console.log('шайба',n,pu,d.puck)}
 const w=[s.x,s.y+103-222];if(Math.abs(w[0]-t[7])>0.6||Math.abs(w[1]-t[8])>0.6)console.log('место',n,w,t[7],t[8])}
 console.log(m,'тактов 192, расхождений поз',bad,'шайбы',pb)}
// цикл при разных кадрах
for(const fps of [24,30,60,144]){const X=mk();X.setMode('cw');X.M.log=[];for(let i=0;i<fps*10;i++)X.advance(1/fps);const L=X.M.log;let st=[];for(let i=1;i<L.length;i++)if(L[i].phase===1&&L[i-1].phase===16)st.push(L[i].tick);console.log(fps,'к/с: тактов за 10 с',X.M.tick,'циклы, тактов:',[...new Set(st.slice(1).map((v,i)=>v-st[i]))].join())}
// живой ввод: случайные развороты; соседние позы обязаны быть рядом по кольцу, не дальше 4 строк
{const X=mk();X.setMode('free');let sd=1,rn=()=>(sd=(sd*16807)%2147483647)/2147483647,mx=0,pu=X.M.u,far=0,lag=[],at=0;for(let n=0;n<200000;n++){if(rn()<0.06){X.M.inp=rn()<0.15?null:[(rn()*2-1)*Math.PI,rn()];}const t0=X.M.tgt;X.step1();if(X.M.tgt!==t0)at=n;const d=Math.abs(X.M.u-pu),e=Math.min(d,X.RING.length-d);mx=Math.max(mx,e);pu=X.M.u;if(X.M.u===X.NODE[X.M.tgt]&&at>=0){lag.push(n-at+1);at=-1}}console.log('живой ввод: шаг по кольцу не больше',mx,'строк; поворот завершён максимум за',Math.max(...lag),'тактов')}
{const X=mk();for(const [a,b] of [['E','W'],['N','S'],['E','SE'],['W','SW'],['E','N'],['NE','SW']]){X.setMode('free');X.M.tgt=a;X.M.u=X.NODE[a];X.aim(b);let n=0;while(X.M.u!==X.NODE[b]){X.turn();n++}console.log(a+'→'+b,n,'тактов,',(n/32).toFixed(2),'с')}}
{const X=mk();X.setMode('snap');X.M.log=[];for(let i=0;i<420;i++)X.step1();let o='';X.M.log.forEach((s,i,L)=>{const k=s.pair==='-'?s.body:s.pair+(s.back?'<':'>');if(!i||k!==(L[i-1].pair==='-'?L[i-1].body:L[i-1].pair+(L[i-1].back?'<':'>')))o+=s.tick+':'+k+' '});console.log(o)}
{const X=mk();X.setMode('eight');for(let i=0;i<300;i++)X.step1();console.log('следов',X.M.marks.length)}
// плавность: опора между кадрами (60 к/с) движется с той же скоростью, входы и выходы из переходов её не сдвигают
for(const m of ['cw','ccw','eight']){const X=mk();X.setMode(m);let q=null,v=null,mx=0;for(let i=0;i<1200;i++){X.advance(1/60);const d=X.draw();if(q){const w=[d.x-q[0],d.y-q[1]];if(v&&i>6)mx=Math.max(mx,Math.hypot(w[0]-v[0],w[1]-v[1]));v=w}q=[d.x,d.y]}console.log(m,'скачок опоры между кадрами не больше',mx.toFixed(3),'точки')}
