import fs from 'node:fs';
import {waveRead150} from './wave-r150.mjs';
import {regime151} from './regime-r151.mjs';
import {structure163 as structure162} from './adaptive-r163.mjs';
const source=fs.readFileSync('robot-v1323-main07-r10.html','utf8');
const a=source.indexOf('function levels(a){',source.indexOf('<script id="sr162">')),b=source.indexOf('window.sr166Scale=function',a);
if(a<0||b<a)throw Error('V190 SR reader missing');
const sr=new Function('rows','now',source.slice(a,b).replaceAll('Date.now()','now')+';return levels(rows).map(z=>z?{price:z.v,touches:z.pts.length,struct:z.struct}:null)');
const c=source.indexOf('function bot07Profile15(c){'),d=source.indexOf('function bot07Filter15',c);
const vp=new Function('rows',source.slice(c,d)+';return bot07Profile15(rows)');
for(const file of process.argv.slice(2)){
 const one=fs.readFileSync(file,'utf8').trim().split(/\r?\n/).map(l=>l.split(',').map(Number)).filter(k=>k.length>=11&&k[0]>0&&k[4]>0).map(k=>({o:k[1],h:k[2],l:k[3],c:k[4],at:k[6],v:k[7],d:2*k[10]-k[7]}));
 if(one.length<1000||!one.every((b,i)=>!i||b.at-one[i-1].at===60000))throw Error('Incomplete archive');
 const agg=n=>{const a=[];for(let i=0;i+n<=one.length;i+=n){const b=one.slice(i,i+n);a.push({o:b[0].o,h:Math.max(...b.map(q=>q.h)),l:Math.min(...b.map(q=>q.l)),c:b.at(-1).c,at:b.at(-1).at,v:b.reduce((s,q)=>s+q.v,0),d:b.reduce((s,q)=>s+q.d,0)})}return a};
 const sources=[['1m',1,one],['3m',3,agg(3)],['5m',5,agg(5)],['15m',15,agg(15)]],memory=new Map(),seen=new Set();
 let scans=0,plans=0,far=0,confirmed=0,tp=0,sl=0,open=0,ambiguous=0;
 for(let i=160;i<one.length;i+=3){
  const now=one[i-1].at+1,p=one[i-1].c,all=[];
  for(const [tf,n,bars0] of sources){const bars=bars0.filter(q=>q.at<now).slice(-240),w=waveRead150(bars,n*60000,now);if(!w)continue;const rows=bars.map(q=>[q.at-n*60000+1,q.o,q.h,q.l,q.c,0,q.at,q.v,0,0,(q.d+q.v)/2]),last=bars.slice(-20),v=last.reduce((s,q)=>s+q.v,0),delta=last.reduce((s,q)=>s+q.d,0);all.push({...w,tf,flow:v>0?100*delta/v:null,raw162:{atr:w.atr,srR113:sr(rows,now),profile15:vp(rows)}})}
  scans++;
  for(const w of all.filter(w=>['5m','15m'].includes(w.tf)))for(const s of [1,-1]){
   const r=structure162(w,regime151(w,p),all,p,now,s,'REPLAY',null,memory);if(r.analysis.zone){plans++;if(r.analysis.source?.includes('XA V190'))far++}
   const c=r.candidate;if(!c?.eligible)continue;const key=[w.tf,s,c.anchor,c.confirmClosed].join('|');if(seen.has(key))continue;seen.add(key);confirmed++;
   if(c.confirmClosed>=now||s*(p-c.z.sl)<=0||s*(c.z.targets[0]-p)<=p*.0014)throw Error('Invalid reference');
   let result='open';for(const b of one.slice(i,i+60)){const t=s===1?b.h>=c.z.targets[0]:b.l<=c.z.targets[0],l=s===1?b.l<=c.z.sl:b.h>=c.z.sl;if(t||l){result=t&&l?'ambiguous':t?'tp':'sl';break}}if(result==='tp')tp++;else if(result==='sl')sl++;else if(result==='ambiguous')ambiguous++;else open++;
  }
 }
 console.log('R163 HISTORICAL '+JSON.stringify({file,scans,plans,far,confirmed,tp,sl,open,ambiguous,limitation:'V190 SR/VPVR from closed archive; no historical order book, live trendlines or fill simulation'}));
}