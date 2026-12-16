// Independent paper research: no order or exchange-account access.
export function plannerR151(){
 const fin=Number.isFinite,pos=x=>fin(x)&&x>0,round=x=>Number(x.toPrecision(7));
 function build(m,side,mode,higher=[]){
  if(!m||![1,-1].includes(side)||!pos(m.price)||!pos(m.atr)||m.closed?.length<34||!Array.isArray(m.closed))return null;
  const a=m.closed,p=m.price,atr=m.atr,points=[],anchors=[],add=(list,price,kind)=>{if(pos(price))list.push({price,kind});};
  function swings(rows,label){for(let i=2;i<rows.length-2;i++){const r=rows[i],n=rows.slice(i-2,i+3).filter((_,j)=>j!==2);if(n.every(z=>r[2]>=z[2])&&n.some(z=>r[2]>z[2]))add(points,r[2],label+' đỉnh');if(n.every(z=>r[3]<=z[3])&&n.some(z=>r[3]<z[3]))add(points,r[3],label+' đáy');}}
  swings(a,m.tf);for(const v of higher)if(v?.closed?.length>=34)swings(v.closed,v.tf);
  for(const n of [12,24,48,90])if(a.length>=n){const rows=a.slice(-n);add(points,Math.max(...rows.map(r=>r[2])),'đỉnh '+n+' nến');add(points,Math.min(...rows.map(r=>r[3])),'đáy '+n+' nến');}
  const protective=side===1?3:2,range=a.slice(-21,-1),last=a.at(-1);
  for(const z of points)if(side*(p-z.price)>=0&&side*(p-z.price)<=3*atr)add(anchors,z.price,z.kind);
  if(mode==='trend'){
   const q=a.slice(-35),ema=q.reduce((v,r)=>v+(r[4]-v)*.2,q[0][4]);add(anchors,ema,'EMA9');
   const pivot=points.filter(z=>z.kind===m.tf+(side===1?' đáy':' đỉnh')).at(-1),idx=pivot?a.findLastIndex(r=>r[protective]===pivot.price):-1;
   const av=a.slice(idx>=0?idx:-20),vol=av.reduce((n,r)=>n+r[5],0);if(vol>0)add(anchors,av.reduce((n,r)=>n+(r[2]+r[3]+r[4])/3*r[5],0)/vol,'AVWAP từ swing');
  }else{add(anchors,side===1?Math.min(...range.map(r=>r[3])):Math.max(...range.map(r=>r[2])),'biên 20 nến');add(anchors,last[4],'đóng nến tín hiệu');}
  const stops=[...points.filter(z=>z.kind===m.tf+(side===1?' đáy':' đỉnh')),...[3,6,10,20].map(n=>({price:side===1?Math.min(...a.slice(-n).map(r=>r[protective])):Math.max(...a.slice(-n).map(r=>r[protective])),kind:'swing '+n+' nến'}))];
  const candidates=[];
  for(const anchor of anchors){
   const e=round(anchor.price),distance=side*(p-e);if(!pos(e)||distance<.03*atr||distance>3*atr)continue;
   const guard=stops.filter(z=>side*(e-z.price)>=.15*atr&&side*(e-z.price)<=3.5*atr).sort((x,y)=>side*(y.price-x.price))[0];if(!guard)continue;
   const sl=round(guard.price-side*.15*atr),risk=side*(e-sl),cost=e*.0014;if(!pos(sl)||risk<.35*atr||risk>3.5*atr||side*(p-sl)<=0)continue;
   const sorted=points.filter(z=>side*(z.price-p)>.05*atr).sort((x,y)=>side*(x.price-y.price)),targets=[],basis=[];let prior=p;
   for(const z of sorted){const v=round(z.price),rr=(side*(v-e)-cost)/(risk+cost);if(rr<1.5||side*(v-prior)<.2*atr)continue;targets.push(v);basis.push(z.kind);prior=v;if(targets.length===3)break;}
   if(!targets.length)continue;
   const rr=(side*(targets[0]-e)-cost)/(risk+cost),grade=(mode==='trend'&&/EMA|AVWAP/.test(anchor.kind)?1:0)+(mode==='structure'&&/biên|đỉnh|đáy/.test(anchor.kind)?1:0);
   candidates.push({entry:e,sl,targets,rr,basis:anchor.kind+' / SL '+guard.kind+' / TP '+basis.join(', '),mode:'LIMIT',grade,distance:distance/atr});
  }
  return candidates.sort((x,y)=>y.grade-x.grade||x.distance-y.distance||y.rr-x.rr)[0]||null;
 }
 function lifecycle(old,candidate,side,m,now,span){
  if(!m||!fin(now)||!pos(span))return {record:old||null,fresh:false};
  const closedAt=m.closed.at(-1)?.[6];if(!fin(closedAt))return {record:old||null,fresh:false};
  if(old?.plan&&!old.ended){
   const p=old.plan,d=old.side,price=m.price,invalid=d*(price-p.sl)<=0||d*(p.targets[0]-price)<=0||now-old.created>=12*span;
   if(!invalid)return {record:old,fresh:false};
   old={...old,ended:true,endedCandle:closedAt};
  }
  if(old?.ended&&closedAt<=old.endedCandle)return {record:old,fresh:false};
  if(!candidate||![1,-1].includes(side))return {record:old||null,fresh:false};
  return {record:{plan:candidate,side,created:now,closedAt,ended:false},fresh:true};
 }
 function key(x){return x?.plan?JSON.stringify([x.side,x.plan.entry,x.plan.sl,...x.plan.targets]):null;}
 return {build,lifecycle,key};
}
export function plannerSelfTestR151(){
 const E=plannerR151(),n=1800000000000,rows=Array.from({length:90},(_,i)=>{const p=100+Math.sin(i*Math.PI/6)*(3+i%17*.2);return [n+i*60000,p,p+.6,p-.6,p,100,n+(i+1)*60000-1,50]});
 const m={tf:'1m',closed:rows,price:100,atr:1.5};
 for(const side of [1,-1])for(const mode of ['trend','structure']){const p=E.build(m,side,mode);if(!p||p.rr<1.5||side*(100-p.entry)<=0||side*(p.entry-p.sl)<=0||p.targets.some((v,i)=>side*(v-(i?p.targets[i-1]:100))<=0))throw Error('R151 plan '+side+' '+mode);const first=E.lifecycle(null,p,side,m,n+6000000,60000),second=E.lifecycle(first.record,{...p,entry:p.entry+.01},side,m,n+6001000,60000);if(!first.fresh||second.fresh||second.record.plan.entry!==p.entry)throw Error('R151 immutable plan');const ended=E.lifecycle(second.record,p,side,{...m,price:p.sl},n+6002000,60000);if(!ended.record.ended||ended.fresh)throw Error('R151 invalidation');}
 if(E.build({...m,closed:[]},1,'trend')!==null)throw Error('R151 missing data');return true;
}
