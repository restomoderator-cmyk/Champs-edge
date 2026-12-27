// короткий замер баланса: node bal.js <страница> [матчей на ячейку]
const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+process.argv[2]);await p.waitForFunction(()=>!!window.__mvp);await p.waitForTimeout(1500);
const N=+process.argv[3]||40;const tot={n:0,shots:0,block:0,goal:0,riv:0,win:0,save:0,wide:0,clean:0,chaser:0,steal:0};
for(const bot of ['human','solid','ace','skater']){for(const id of [3,8,15,19]){
 const r=await p.evaluate(([b,i,N])=>{const a={n:0,shots:0,block:0,goal:0,riv:0,win:0,save:0,wide:0,clean:0,chaser:0,steal:0};for(let k=0;k<N;k++){const r=window.__simRun(i,b,{});if(r.hung)continue;a.n++;a.shots+=r.log.shot||0;a.block+=r.log['miss:block']||0;a.save+=r.log['miss:save']||0;a.wide+=(r.log['miss:wide']||0)+(r.log['miss:post']||0);a.steal+=r.log['miss:steal']||0;a.clean+=(r.log['blk:spread']||0)+(r.log['blk:chaser']||0);a.chaser+=r.log['blk:chaser']||0;a.goal+=r.you;a.riv+=r.riv;a.win+=r.you>r.riv?1:0;}return a;},[bot,id,N]);
 for(const k in tot)tot[k]+=r[k];
 console.log((bot+'/'+id).padEnd(12),'матчей',r.n,'бросков',r.shots,'блоков',r.block,(100*r.block/r.shots).toFixed(1)+'%','голов за матч',(r.goal/r.n).toFixed(1),'пропущено',(r.riv/r.n).toFixed(1),'побед',Math.round(100*r.win/r.n)+'%','блок при чистой линии',r.clean);
}}
console.log('ИТОГО матчей',tot.n,'бросков',tot.shots,'блоков',tot.block,(100*tot.block/tot.shots).toFixed(1)+'%','сейвов',tot.save,'мимо',tot.wide,'отборов',tot.steal,'голов за матч',(tot.goal/tot.n).toFixed(2),'пропущено',(tot.riv/tot.n).toFixed(2),'побед',(100*tot.win/tot.n).toFixed(1)+'%','блок при чистой линии',tot.clean,'из них защитник подъехал после броска',tot.chaser);
await b.close();})();
