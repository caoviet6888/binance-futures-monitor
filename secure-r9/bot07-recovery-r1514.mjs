// Closed historical swings and role reversals. No projected prices or fabricated targets.
export function rebuildBandR1514(q,x,price,t){
 if(!q||!x||!Number.isFinite(price)||price<=0||!(x.atr>0)||!(x.span12>0)||!Number.isFinite(x.closedAt))return q;
 const a=x.atr,rows=(x.recoveryRows1514||[]).filter(r=>Number.isFinite(r[6])&&r[6]<=x.closedAt),pivots=[];
 if(rows.length>=20)for(let i=5;i<rows.length-5;i++)for(const side of [1,-1]){
  const k=side===1?3:2,v=rows[i][k],near=rows.slice(i-5,i+6).filter((_,j)=>j!==5);
  if(!Number.isFinite(v)||v<=0||!near.every(r=>side*(r[k]-v)>0))continue;
  const left=rows.slice(i-5,i),right=rows.slice(i+1,i+6),opp=side===1?2:3;
  const strength=side===1?Math.min(Math.max(...left.map(r=>r[opp])),Math.max(...right.map(r=>r[opp])))-v:v-Math.max(Math.min(...left.map(r=>r[opp])),Math.min(...right.map(r=>r[opp])));
  if(strength>=.8*a)pivots.push({side,v,t:rows[i+5][6],i});
 }
 const add=(side,v,stamp,kind,touches)=>{
  if(!Number.isFinite(v)||v<=0||side*(price-v)<0||side*(x.price-v)<-.15*a||!Number.isFinite(stamp)||stamp>x.closedAt)return;
  const list=side===1?q.supports:q.resistances;if(!Array.isArray(list)||list.some(z=>Math.abs(z.level-v)<=.15*a))return;
  list.push({side,v,t:stamp,level:v,low:v-.15*a,high:v+.15*a,slope:0,until:t+x.span12,touches,kind,recoveryR1514:true});
 };
 for(const p of pivots){
  const later=rows.slice(p.i+6),at=later.findIndex(r=>p.side*(r[4]-p.v)<-.15*a);
  if(at<0)add(p.side,p.v,p.t,'SWING 5C LỊCH SỬ',1);
  else{
   const after=later.slice(at+1);
   const flip=after.findIndex(r=>p.side*(r[4]-p.v)<-.15*a&&(p.side===1?r[2]>=p.v-.25*a:r[3]<=p.v+.25*a));
   if(flip>=0&&!after.slice(flip+1).some(r=>p.side*(r[4]-p.v)>.15*a))add(-p.side,p.v,after[flip][6],'ĐỔI VAI SAU RETEST',2);
  }
 }
 const choose=(key,list,side)=>{q[list]=q[list].filter(z=>side*(price-z.level)>=0).sort((u,v)=>side*(v.level-u.level)||v.touches-u.touches);if(!q[key]||side*(price-q[key].level)<0||q[list][0]&&side*(q[list][0].level-q[key].level)>.15*a)q[key]=q[list][0]||null;};
 choose('support','supports',1);choose('resistance','resistances',-1);
 const S=q.support,R=q.resistance;q.overlap=!!(S&&R&&S.high>=R.low);q.inside=!!(S&&R&&!q.overlap&&price>=S.low&&price<=R.high);q.pos=q.inside?100*(price-S.level)/(R.level-S.level):null;
 q.status=q.inside?'HT '+S.kind+' / KC '+R.kind:q.overlap?'VÙNG CHỒNG LẤN':'THIẾU BIÊN HỢP LỆ · tiếp tục tìm swing lịch sử';
 return q;
}
export function recoverySelfTestR1514(){
 const n=1800000000000,blank=()=>({supports:[],resistances:[],support:null,resistance:null});
 for(const span of [900000,3600000,14400000]){
  const rows=Array.from({length:41},(_,i)=>{const c=100+6*Math.sin(i*Math.PI/10);return [n+i*span,c,c+.2,c-.2,c,10,n+(i+1)*span-1]});
  const x={atr:2,span12:span,closedAt:rows.at(-1)[6],price:100,recoveryRows1514:rows};
  const q=rebuildBandR1514(blank(),x,100,x.closedAt+1);
  if(!q.support||!q.resistance||!q.inside||q.support.level>=100||q.resistance.level<=100)throw Error('R151.4 swing recovery '+span);
  if(rebuildBandR1514(blank(),{...x,recoveryRows1514:[]},100,x.closedAt+1).inside)throw Error('R151.4 no invented boundaries');
  const mirror=rows.map(r=>[r[0],200-r[1],200-r[3],200-r[2],200-r[4],r[5],r[6]]);
  if(!rebuildBandR1514(blank(),{...x,recoveryRows1514:mirror},100,x.closedAt+1).inside)throw Error('R151.4 mirror');
  const lower=rows.slice(0,21).concat(Array.from({length:20},(_,i)=>{const c=90+2*Math.sin(i*Math.PI/10);return [n+(21+i)*span,c,c+.2,c-.2,c,10,n+(22+i)*span-1]}));
  const y={...x,price:90,recoveryRows1514:lower};const z=rebuildBandR1514(blank(),y,90,y.closedAt+1);
  if(z.support&&z.support.level>90)throw Error('R151.4 broken support reused');
 }
 return true;
}
export function applyRecoveryR1514(html){
 recoverySelfTestR1514();
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R151.4 marker '+a.slice(0,100)+' count '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 one('function bot07BandR116(x,price,t){',rebuildBandR1514.toString()+'\nfunction bot07BandR116(x,price,t){');
 const start=html.indexOf('function bot07BandR116(x,price,t){'),end=html.indexOf('function bot07PlanR116(',start);
 if(start<0||end<=start)throw Error('R151.4 band boundaries');
 let band=html.slice(start,end);if(band.split('return q;').length!==2)throw Error('R151.4 return');band=band.replace('return q;','return rebuildBandR1514(q,x,price,t);');html=html.slice(0,start)+band+html.slice(end);
 one('const walls=refs.filter(p=>side*(p.v-from.level)>.3*atr','const passed1514=p=>{const cs=(x.candles12||[]).filter(k=>Number.isFinite(k.c)&&Number.isFinite(k.closeAt)&&k.closeAt<=x.closedAt).sort((a,b)=>a.closeAt-b.closeAt).slice(-2);return side*(price-p.v)>0&&cs.length===2&&x.span12>0&&cs[1].closeAt-cs[0].closeAt===x.span12&&cs.every(k=>side*(k.c-p.v)>.15*atr);};\n const walls=refs.filter(p=>!passed1514(p)&&side*(p.v-from.level)>.3*atr');
 const snapshot='return {span12:span,candles12,ind18:';
 const n=html.split(snapshot).length-1;if(n<1||n>2)throw Error('R151.4 snapshot count '+n);
 html=html.replaceAll(snapshot,'return {span12:span,recoveryRows1514:c.slice(-250).map(k=>k.slice(0,7).map(Number)),candles12,ind18:');
 const st=html.indexOf('function bot07MemoryLineR119('),en=html.indexOf('function bot07HistoryR119(',st);
 if(st<0||en<=st)throw Error('R151.4 memory boundaries');let mem=html.slice(st,en);if(!mem.includes("if(!r)return '';"))throw Error('R151.4 memory guard');mem=mem.replace("if(!r)return '';","if(!r||r.state==='HẾT HIỆU LỰC')return r?.pending?'ỨNG VIÊN MỚI · chờ nến xác nhận':'';");html=html.slice(0,st)+mem+html.slice(en);
 return html;
}
