import fs from 'node:fs';
import {brain160,plan160} from './human-r160.mjs';
import {reason161} from './reason-r161.mjs';
const files=process.argv.slice(2);if(!files.length)throw Error('No historical CSV');
for(const file of files){
 const rows=fs.readFileSync(file,'utf8').trim().split(/\r?\n/).map(l=>l.split(',').map(Number)).filter(k=>k.length>=11&&Number.isFinite(k[0])&&k[0]>0&&k[4]>0);
 if(rows.length<1000)throw Error('Historical data incomplete '+file);
 const one=rows.map(k=>({o:k[1],h:k[2],l:k[3],c:k[4],at:k[6],v:k[7],d:2*k[10]-k[7]}));
 if(!one.every((b,i)=>!i||b.at-one[i-1].at===60000))throw Error('Historical data gap '+file);
 const agg=n=>{const a=[];for(let i=0;i+n<=one.length;i+=n){const b=one.slice(i,i+n);a.push({o:b[0].o,h:Math.max(...b.map(q=>q.h)),l:Math.min(...b.map(q=>q.l)),c:b.at(-1).c,at:b.at(-1).at,v:b.reduce((s,q)=>s+q.v,0),d:b.reduce((s,q)=>s+q.d,0)})}return a};
 const sources=[['1m',1,one],['3m',3,agg(3)],['5m',5,agg(5)],['15m',15,agg(15)]];
 const phases={};let scans=0,read=0,up=0,down=0,range=0,watch=0,confirmed=0,invalid=0,afterTP=0,afterSL=0,ambiguous=0,open=0;
 const seen=new Set(),memory=new Map();
 for(let i=160;i<one.length;i+=3){
  const now=one[i-1].at+1,p=one[i-1].c,fresh=sources.flatMap(([tf,n,a])=>{const bars=a.filter(q=>q.at<now).slice(-160);if(bars.length<25)return [];const last=bars.slice(-20),v=last.reduce((s,q)=>s+q.v,0),d=last.reduce((s,q)=>s+q.d,0);return [[tf,{wave150:bars,span12:n*60000,closedAt:bars.at(-1).at,ind18:{cvPct:v>0?100*d/v:null}}]]});
  const s=brain160('REPLAY',p,now,fresh,['1m','3m','5m','15m'],(side,tf)=>tf==='5m'||tf==='15m',null,memory,(w,r,all,p,now,s,sym)=>reason161(w,r,all,p,now,s,sym,plan160(w,r,all,p,now,s,sym)));scans++;for(const r of s.rows){const phase=r.phase?.phase||'UNKNOWN';phases[phase]=(phases[phase]||0)+1;}read+=s.count;if(s.swing?.side===1)up++;else if(s.swing?.side===-1)down++;else if(s.swing?.mode==='RANGE')range++;
  for(const row of s.rows){const c=row.candidate;if(!c)continue;if(c.watch)watch++;if(!c.eligible)continue;
  const key=[c.side,c.tf,c.anchor,c.confirmClosed].join('|');if(seen.has(key))continue;seen.add(key);confirmed++;
  const z=c.z,side=c.side;if(c.confirmClosed>=now||side*(p-z.sl)<=0||side*(z.targets[0]-p)<=p*.0014){invalid++;continue}
  let result='open';for(const b of one.slice(i,i+60)){const tp=side===1?b.h>=z.targets[0]:b.l<=z.targets[0],sl=side===1?b.l<=z.sl:b.h>=z.sl;if(tp||sl){result=tp&&sl?'ambiguous':tp?'tp':'sl';break}}
  if(result==='tp')afterTP++;else if(result==='sl')afterSL++;else if(result==='ambiguous')ambiguous++;else open++;
 }
 }
 if(!scans||!read||invalid)throw Error('Historical replay invalid '+file+' '+invalid);
 console.log('R161 HISTORICAL '+JSON.stringify({file,bars:one.length,scans,phases,read,up,down,range,watch,confirmed,invalid,afterTP,afterSL,ambiguous,open,window:'60 following 1m bars; hypothetical observed levels, not fills or win rate'}));
}