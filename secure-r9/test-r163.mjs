import {pair163,choose163,structure163,flow163} from './adaptive-r163.mjs';
const now=1000000,w={tf:'15m',at:now-1,bars:[{at:now-1,c:47650}]};
const z=v=>({v,src:'HT XA V190',tf:w.tf,touches:4});
for(const [tf,lo,hi,a,far,p,expect] of [['15m',47364.6,47832.8,156.386,46801.7,47650,47364.6],['1h',46363.2,47772.2,382.9268,46387.311,47650,46387.311],['4h',45620.9,51104.4,1127.27735,41701.85,47650,45620.9]]){
 const q=choose163({...w,tf},{phase:'RANGE',lo,hi},p,1,a,z(far),null,null,[],null);
 if(Math.abs(q.anchor?.v-expect)>1e-6)throw Error('R163 screenshot '+tf+' '+JSON.stringify(q));
 if(tf!=='1h'&&!q.reserves.some(v=>v.v===far))throw Error('R163 reserve '+tf);
}
const pair=pair163({l:{v:45620.9,type:-1,at:1},h:{v:51104.4,type:1,at:2}},{valid:true,majorLow:57831,majorHigh:51104.4});
if(!pair.bad||pair.low!==45620.9||pair.high!==51104.4)throw Error('R163 inverted H4 pair');
if(pair163({l:{v:57831,type:-1,at:1},h:{v:51104.4,type:1,at:2}},{valid:true,majorLow:57831,majorHigh:51104.4}).low!==null)throw Error('R163 invalid both pairs');
const r={phase:'RANGE',lo:100,hi:160},base={...w,tf:'1m',span:60000,atr:10,trend:0,mode:'RANGE',flow:8,bars:Array.from({length:8},(_,i)=>({o:i===7?102:101,c:i===7?105:102,h:i===7?106:103,l:99,at:now-1-(7-i)*60000,v:100,d:10})),raw162:{atr:10,srR113:[{price:100,touches:3,struct:1},{price:80,touches:5,struct:1},{price:140,touches:3,struct:1},{price:160,touches:4,struct:1}]}};
const run=(s,p,b=base,m=new Map(),extras={})=>structure163(b,r,[b],p,now,s,'TEST',null,m,extras);
if(!run(1,105).candidate?.eligible)throw Error('R163 active range reaction');
const no=run(1,105,{...base,flow:-8});if(no.candidate||!no.analysis.zone)throw Error('R163 no CVD');
const m=new Map();run(1,105,base,m);
const broken={...base,at:now,bars:base.bars.map((b,i)=>i===7?{...b,c:94,l:93,at:now}:b)};
const lost=run(1,94,broken,m);if(lost.candidate||lost.analysis.stage!=='DỰ PHÒNG · CHỜ CẤU TRÚC MỚI')throw Error('R163 invalidated range '+JSON.stringify(lost));
const flow={sym:'TEST',now,venues:[{name:'A',at:now-1,trades:[{p:100,t:now-2,b:10,s:90}]},{name:'B',at:now-1,trades:[{p:100,t:now-2,b:10,s:90}]}]};
if(!flow163(flow,{lo:98,hi:102},now,'TEST',1)?.opposed||flow163(flow,{lo:98,hi:102},now,'OTHER',1))throw Error('R163 flow scope');
if(run(1,105,base,new Map(),{flow}).candidate)throw Error('R163 opposite executed flow');
const mirror={...base,flow:-8,bars:base.bars.map(b=>({...b,o:260-b.o,c:260-b.c,h:260-b.l,l:260-b.h,d:-b.d})),raw162:{atr:10,srR113:[{price:120,touches:3,struct:1},{price:100,touches:4,struct:1},{price:160,touches:3,struct:1},{price:180,touches:5,struct:1}]}};
if(!run(-1,155,mirror).candidate?.eligible)throw Error('R163 mirrored');
const weak={...base,raw162:{...base.raw162,pivots12:[{side:-1,v:101},{side:-1,v:101.1}]}};if(run(1,105,weak).candidate)throw Error('R163 first weak barrier not bypassed');
console.log('R163 screenshot M15/H1/H4, invalid pair, active range, reserve, CVD, executed flow, mirrored and first barrier passed');
