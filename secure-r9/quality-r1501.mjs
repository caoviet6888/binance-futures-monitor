export function qualityR1501(){
 function multi(v,now){
  const keys=['30s','M1','M3','M5'],good=keys.filter(k=>{const f=v?.[k];return f?.complete&&Number.isFinite(f.delta)&&Math.abs(f.delta)<=100&&Number.isFinite(f.last)&&now>=f.last&&now-f.last<=5000;});
  const short=good.filter(k=>k==='30s'||k==='M1'),long=good.filter(k=>k==='M3'||k==='M5');
  const sign=arr=>arr.length&&arr.every(k=>v[k].delta>=15)?1:arr.length&&arr.every(k=>v[k].delta<=-15)?-1:0;
  const s=sign(short),l=sign(long);
  return {text:short.length<2?'thiếu mẫu ngắn':long.length<2?'ngắn hạn '+(s===1?'mua':s===-1?'bán':'hỗn hợp')+'; thiếu M3/M5':s&&l&&s!==l?'hồi ngược dòng dài hơn':s&&s===l?'cùng chiều '+(s===1?'mua':'bán'):'dòng tiền hỗn hợp',coverage:good.length};
 }
 function pairKey(a){if(!a||!['BOT07','BOT08'].includes(a.source)||!Array.isArray(a.targets)||!a.targets.length||![a.entry,a.sl,...a.targets].every(x=>Number.isFinite(x)&&x>0))return null;return JSON.stringify([a.sym,a.tf,a.side,...[a.entry,a.sl,...a.targets].map(x=>Number(x.toPrecision(7)))]);}
 function approach(p,price,atr,now){return Number.isFinite(price)&&Number.isFinite(atr)&&atr>0&&now>=p.now&&now-p.now<=Math.min(900000,p.ttl||900000)&&p.side*(price-p.sl)>0&&p.side*(p.targets[0]-price)>0&&Math.abs(price-p.entry)<=.5*atr;}
 return {multi,pairKey,approach};
}
export function qualitySelfTestR1501(){
 const Q=qualityR1501(),now=1800000000000,fp=delta=>({complete:true,delta,last:now});
 const v={'30s':fp(30),M1:fp(25),M3:fp(-30),M5:fp(-25)};
 if(Q.multi(v,now).text!=='hồi ngược dòng dài hơn'||Q.multi(v,now+6000).coverage!==0)throw Error('R150.1 MTF/stale');
 const a={source:'BOT07',sym:'BTCUSDT',tf:'5m',side:1,entry:100,sl:98,targets:[104],now};
 if(Q.pairKey(a)!==Q.pairKey({...a,source:'BOT08'})||Q.pairKey(a)===Q.pairKey({...a,entry:101})||Q.pairKey({...a,source:'BOT10'})!==null)throw Error('R150.1 pair identity');
 if(!Q.approach(a,100.2,1,now+1000)||Q.approach(a,97,1,now+1000)||Q.approach(a,101,1,now+1000)||Q.approach(a,100,1,now+900001))throw Error('R150.1 approach');
 return true;
}
export function applyQualityR1501(html){
 qualitySelfTestR1501();
 const start=html.indexOf('function bot07StepR119('),end=html.indexOf('function bot07EligibleSyncR119(',start);
 if(start<0||end<start||html.indexOf('function bot07StepR119(',start+1)>=0)throw Error('R150.1 transition markers');
 const orig=html.slice(start,end),anchor='if(samePending&&Number.isFinite(x.at)&&x.at>r.pending.readAt){';
 if(orig.split(anchor).length!==2)throw Error('R150.1 replacement marker');
 const part=orig.replace(anchor,'if(samePending&&Number.isFinite(x.at)&&x.at>r.pending.readAt&&Number.isFinite(x.closedAt)&&Number.isFinite(r.pending.closedAt)&&x.closedAt>r.pending.closedAt){').replace('Ứng viên thay thế · chờ lượt đọc độc lập','Ứng viên thay thế · chờ nến đóng khác').replace('Ứng viên mới qua hai lượt đọc độc lập','Ứng viên mới qua hai nến đóng khác nhau');
 const m=html.indexOf('function bot07SameR119('),n=html.indexOf('function bot07TP3R119(',m);if(m<0||n<m)throw Error('R150.1 same marker');
 const step=new Function(html.slice(m,n)+part+';return bot07StepR119')();
 const x={atr:1,at:1,closedAt:60000,price:103},p={entry:100,tp1:105,sl:98,netRR:2,tf:'5m',side:1,from:{low:99,high:101}},q={...p,entry:101,sl:99,tp1:106};
 let r=step(null,p,x,103,true,1,'');r=step(r,q,{...x,at:2},103,true,2,'');r=step(r,q,{...x,at:3},103,true,3,'');if(r.entry!==100)throw Error('R150.1 same candle replacement');
 r=step(r,q,{...x,at:4,closedAt:360000},103,true,4,'');if(r.entry!==101)throw Error('R150.1 distinct candle replacement');
 r=step(r,null,{...x,at:5},98,true,5,'');if(r.state!=='HẾT HIỆU LỰC')throw Error('R150.1 immediate invalidation');
 return html.slice(0,start)+part+html.slice(end);
}
