import {structure162} from './structure-r162.mjs';
const now=600000,span=60000;
const bars=Array.from({length:8},(_,i)=>({o:i===7?102:101,c:i===7?105:102,h:i===7?106:103,l:99,at:now-1-(7-i)*span,v:100,d:10}));
const sr=[{price:115,touches:3,struct:1},{price:100,touches:5,struct:2},{price:140,touches:3,struct:1},{price:160,touches:4,struct:1}];
const w={tf:'1m',span,atr:10,at:now-1,mode:'RANGE',trend:0,bars,flow:8,l:{v:90},h:{v:170},raw162:{atr:10,srR113:sr,liveOpen:now,lines10:[],context08:{majorLow:90,majorHigh:170}}};
const r={phase:'RANGE',lo:95,hi:165};
const run=(w,p=105,s=1,m=new Map())=>structure162(w,r,[w],p,now,s,'TEST',null,m);
let x=run(w);if(x.analysis.source.indexOf('HT XA V190')<0||!x.candidate?.eligible||x.candidate.z.targets[0]>=140) {if(!x.candidate?.eligible||x.candidate.z.targets[0]>140)throw Error('R162 far anchor / first wall '+JSON.stringify(x));}
if(x.analysis.zone.lo!==98.5||x.analysis.zone.hi!==101.5)throw Error('R162 horizontal anchor');
const noFlow=run({...w,flow:-8});if(noFlow.candidate||!noFlow.analysis.preliminary)throw Error('R162 wait without flow');
const far=run(w,135);if(far.candidate||far.analysis.stage!=='CHỜ GIÁ'||!far.analysis.zone)throw Error('R162 distant plan');
const line=run({...w,raw162:{...w.raw162,lines10:[{side:1,t:now,v:102,slope:0,until:now+span,touches:3}]}});if(line.analysis.zone.lo!==x.analysis.zone.lo)throw Error('R162 trendline moved anchor');
const alt=run({...w,raw162:{...w.raw162,srR113:[null,null,null,null]}});if(!alt.analysis.source.includes('đối chứng'))throw Error('R162 fallback label');
const m=new Map();run(w,105,1,m);const broken={...w,at:now, bars:bars.map((b,i)=>i===7?{...b,c:96,at:now}:b)};const b=run(broken,96,1,m);if(b.candidate||!b.analysis.checks.some(t=>t.includes('bị nến đóng xuyên')))throw Error('R162 broken anchor');
const inv={...w,flow:-8,bars:bars.map(b=>({...b,o:260-b.o,c:260-b.c,h:260-b.l,l:260-b.h,d:-b.d})),raw162:{...w.raw162,srR113:[{price:120,touches:3,struct:1},{price:100,touches:4,struct:1},{price:145,touches:3,struct:1},{price:160,touches:5,struct:2}]}};
if(!run(inv,155,-1).candidate?.eligible)throw Error('R162 mirrored short');
console.log('R162 source priority, independent watch plan, flow, trendline invariance, broken zone and mirrored short passed');
