// Port of phases_v74.py; closed candles only.
const median=a=>{a=[...a].sort((x,y)=>x-y);const i=Math.floor(a.length/2);return a.length%2?a[i]:(a[i-1]+a[i])/2;};
export function observe(rows,now,side='LONG'){
 if(!['LONG','SHORT'].includes(side))throw Error('side');
 const s=side==='LONG'?1:-1,d=[];
 for(const r of rows){if(Number(r[6])>=now)continue;const t=Number(r[0]),[o,h,l,c,v]=r.slice(1,6).map(Number);if(![t,o,h,l,c,v].every(Number.isFinite)||!(0<l&&l<=Math.min(o,c)&&Math.max(o,c)<=h&&v>=0))throw Error('candle');if(d.length&&t<=d.at(-1)[0])throw Error('order');d.push([t,s*o,Math.max(s*h,s*l),Math.min(s*h,s*l),s*c,v]);}
 if(d.length<21)return {phase:'UNKNOWN',events:[]};
 let phase='UNKNOWN',events=[],floor=0,ceiling=0,atr=0,vol=0,age=0,test=false,extreme=0;
 for(let i=20;i<d.length;i++){const [t,o,h,l,c,v]=d[i],p=d.slice(i-20,i),a=median(p.map(x=>x[2]-x[3])),b=median(p.map(x=>x[5]));if(a<=0||b<=0)continue;const cl=h>l?(c-l)/(h-l):.5;let event=null;
 if(phase==='UNKNOWN'){if(p.at(-1)[4]<p[0][4]-3*a&&l<Math.min(...p.map(x=>x[3]))&&v>=1.5*b&&cl>=.65){phase='A';event='STOPPING';floor=l;ceiling=h;atr=a;vol=b;age=0;test=false;extreme=l;}}
 else {age++;if(age>80||(['D','E'].includes(phase)&&c<floor)||(['B','C'].includes(phase)&&c<floor-atr)){phase='UNKNOWN';event='INVALID_OR_EXPIRED';}
 else if(phase==='A'){if(l<floor){floor=l;extreme=l;}ceiling=Math.max(ceiling,h);if(age>=5&&ceiling-floor>=2*atr){phase='B';event='RANGE_CANDIDATE';}}
 else if(['B','C'].includes(phase)){if(l<floor&&c>=floor&&cl>=.6){phase='C';event=s===1?'SPRING':'UTAD';extreme=Math.min(extreme,l);test=false;}else if(l>=extreme&&l<=floor+.5*atr&&c>=floor&&v<=.7*vol&&h-l<=atr){phase='C';event='TEST';test=true;}else if(c>ceiling&&v>=1.5*vol&&cl>=.65){phase='D';event=s===1?'SOS':'SOW';test=false;}}
 else if(phase==='D'){if(ceiling-.5*atr<=l&&l<=ceiling+.5*atr&&c>=ceiling&&v<=.7*vol){test=true;event=s===1?'LPS':'LPSY';}else if(test&&c>ceiling+atr&&cl>=.65){phase='E';event='CONTINUATION';}}}
 if(event)events.push({time:t,phase,event});}
 return {phase,side,events,support:phase==='UNKNOWN'?null:Math.min(s*floor,s*ceiling),resistance:phase==='UNKNOWN'?null:Math.max(s*floor,s*ceiling)};
}
