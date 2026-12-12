function waveSnapshot150(c){return c.slice(-160).map(k=>({o:+k[1],h:+k[2],l:+k[3],c:+k[4],at:+k[6],v:+k[7],d:2*+k[10]- +k[7]}))}

function waveRead150(bars,span,now){
 const a=bars.filter(b=>b.at<now).slice(-160);
 if(a.length<25||!a.every((b,i)=>[b.o,b.h,b.l,b.c,b.at].every(Number.isFinite)&&b.l>0&&b.h>=Math.max(b.o,b.c)&&b.l<=Math.min(b.o,b.c)&&(!i||b.at-a[i-1].at===span)))return null;
 const tr=a.map((b,i)=>i?Math.max(b.h-b.l,Math.abs(b.h-a[i-1].c),Math.abs(b.l-a[i-1].c)):b.h-b.l);
 const median=v=>v.slice().sort((a,b)=>a-b)[Math.floor(v.length/2)]||0,atr=median(tr.slice(-14));if(!(atr>0))return null;
 const piv=[];
 for(let i=3;i<a.length-3;i++){
  const b=a[i],left=a.slice(i-3,i),right=a.slice(i+1,i+4);
  const hi=left.every(x=>b.h>=x.h)&&right.every(x=>b.h>x.h),lo=left.every(x=>b.l<=x.l)&&right.every(x=>b.l<x.l);
  if(hi===lo)continue;
  const type=hi?1:-1,v=hi?b.h:b.l,threshold=1.1*median(tr.slice(Math.max(0,i-14),i+1)),prev=piv.at(-1),q={type,v,i,at:b.at,confirmed:a[i+3].at};
  if(prev?.type===type){if(type*(v-prev.v)>0)piv[piv.length-1]=q;continue}
  if(prev&&Math.abs(v-prev.v)<threshold)continue;piv.push(q);
 }
 const H=piv.filter(q=>q.type===1),L=piv.filter(q=>q.type===-1),h=H.at(-1),hp=H.at(-2),l=L.at(-1),lp=L.at(-2);
 if(!h||!hp||!l||!lp)return {atr,piv,trend:0,mode:'CHƯA RÕ',span,bars:a,at:a.at(-1).at};
 const width=h.v-l.v,eps=.3*atr,trend=h.v>hp.v+eps&&l.v>lp.v+eps?1:h.v<hp.v-eps&&l.v<lp.v-eps?-1:0;
 const range=!trend&&width>2*atr&&Math.abs(h.v-hp.v)<=Math.max(atr,.18*width)&&Math.abs(l.v-lp.v)<=Math.max(atr,.18*width),last=piv.at(-1),prev=piv.at(-2),leg=Math.abs(last.v-prev.v);
 return {atr,piv,trend,mode:trend?'TREND':range?'RANGE':'CHUYỂN PHA',h,l,hp,lp,last,prev,width,leg,strength:leg/atr,span,bars:a,at:a.at(-1).at};
}

function wavePlan150(w,all,p,now,enabled,sym){
 const out=[],a=w.atr;if(!w.h||!w.l||!(w.width>0))return out;
 for(const s of w.trend?[w.trend]:w.mode==='RANGE'?[1,-1]:[]){
  if(!enabled(s,sym))continue;
  const anchor=s===1?w.l:w.h,opposite=s===1?w.h:w.l,low=anchor.v-.2*a,high=anchor.v+.2*a,sl=anchor.v-s*.65*a,dist=s*(p-anchor.v);
  if(!(sl>0)||s*(p-sl)<=0||s*(opposite.v-p)<=0||dist<-.2*a||dist>Math.min(.38*w.width,Math.max(2*a,.12*w.width)))continue;
  const walls=[{v:opposite.v,tf:w.tf}];
  for(const q of all)if(q.width>=w.width*.6)for(const z of q.piv.slice(-8))if(z.type===s&&s*(z.v-anchor.v)>0)walls.push({v:z.v,tf:q.tf});
  const targets=[],sources=[];
  for(const wall of walls.sort((u,v)=>s*(u.v-v.v))){const v=wall.v-s*.12*a;if(s*(v-anchor.v)<=0||targets.length&&Math.abs(v-targets.at(-1))<.45*a)continue;targets.push(v);sources.push(wall.tf);if(targets.length===3)break}
  if(!targets.length)continue;
  const proofs=[];
  for(const q of all){
   if(q.span>w.span)continue;
   const k=q.bars.at(-1),prev=q.bars.slice(-4,-1),age=now-k.at;if(age<0||age>Math.min(2*q.span,1800000)||prev.length<3)continue;
   const touch=q.bars.slice(-7).some(b=>b.at>=anchor.at&&b.l<=high&&b.h>=low),cv=q.flow,edge=s===1?Math.max(...prev.map(b=>b.h)):Math.min(...prev.map(b=>b.l));
   if(touch&&s*(k.c-edge)>0&&s*(k.c-k.o)>0&&s*(k.c-anchor.v)>0&&k.v>0&&Number.isFinite(k.d)&&s*k.d>0&&Number.isFinite(cv)&&s*cv>0&&k.at>=anchor.confirmed&&Math.abs(p-k.c)<=Math.max(.5*q.atr,.2*a))proofs.push({q,k,cv});
  }
  proofs.sort((u,v)=>v.k.at-u.k.at||u.q.span-v.q.span);
  const proof=proofs[0],eligible=!!proof&&w.last===anchor,entry=eligible?p:anchor.v+s*.2*a,cost=entry*.0014,risk=s*(entry-sl);
  if(!(risk>0)||s*(targets[0]-p)<=cost||s*(targets[0]-entry)<=cost)continue;
  const rrs=targets.map(v=>(s*(v-entry)-cost)/(risk+cost)),weights=targets.length===3?[.5,.3,.2]:targets.length===2?[.6,.4]:[1],basket=rrs.reduce((sum,v,i)=>sum+v*weights[i],0);if(rrs[0]<=0||basket<1)continue;
  const parent=all.filter(q=>q.width>w.width*2&&q.trend&&q.l.v<=p&&p<=q.h.v).sort((u,v)=>v.width-u.width)[0],counter=parent?.trend===-s;
  const micro=all.filter(q=>q.width<w.width*.5&&q.span<w.span),kind=!counter&&w.mode==='TREND'&&micro.length&&(!parent||w.width>=parent.width*.3)?'SWING':'SCALP';
  const score=(eligible?8:0)+(w.trend===s?2:0)+(parent?.trend===s?2:0)-(counter?2:0)+Math.min(3,w.strength/3)+Math.min(2,basket)-Math.abs(p-anchor.v)/w.width;
  out.push({kind,side:s,name:w.mode==='RANGE'?'RANGE':'PULLBACK',tf:w.tf,confirmTF:eligible?proof.q.tf:null,closed:w.at,confirmClosed:eligible?proof.k.at:w.at,flow:eligible?proof.cv:w.flow,flowTF:eligible?proof.q.tf:w.tf,eligible,watch:!eligible,unit:a,near:dist/a,score,regime:w.mode,reason:eligible?'Pivot đã xác nhận; phá cấu trúc nhỏ và CVD cùng chiều':'Chờ phản ứng tại vùng hồi; chưa kích hoạt',z:{feasible:true,entry,sl,low,high,targets,rrs,basket},anchor:anchor.v,sourceTargets:sources});
 }
 return out;
}

function waveBrain150(sym,p,now,fresh,expected,enabled,heat){
 const all=fresh.flatMap(([tf,x])=>{const w=waveRead150(x.wave150||[],x.span12,now);return w&&w.at===x.closedAt?[{...w,tf,flow:x.ind18?.cvPct}]:[]}),valid=all.filter(w=>w.h&&w.l&&w.width>0);
 const show=w=>w?{tf:w.tf,low:w.l.v,high:w.h.v,side:w.trend,mode:w.mode,phase:w.last.type===1?'TỪ ĐỈNH':'TỪ ĐÁY',strength:w.strength}:null;
 const main=valid.filter(w=>w.l.v<=p&&p<=w.h.v).sort((a,b)=>b.width-a.width)[0]||valid.slice().sort((a,b)=>b.width-a.width)[0],clear=valid.filter(w=>w.mode==='TREND'||w.mode==='RANGE').sort((a,b)=>b.strength-a.strength);
 const options=clear.flatMap(w=>wavePlan150(w,valid,p,now,enabled,sym)).sort((a,b)=>Number(b.eligible)-Number(a.eligible)||b.score-a.score),top=options[0],opp=top&&options.find(q=>q.side!==top.side&&q.eligible===top.eligible),best=opp&&top.score-opp.score<2?null:top;
 const focus=best?valid.find(w=>w.tf===best.tf):clear.find(w=>w.l.v<=p&&p<=w.h.v)||clear[0]||main,flow=all.filter(w=>Number.isFinite(w.flow)).sort((a,b)=>b.at-a.at||a.span-b.span)[0];
 const f=v=>Number.isFinite(v)?Number(v.toPrecision(8)).toString():'—',dir=w=>!w?'CHƯA RÕ':w.trend===1?'TĂNG':w.trend===-1?'GIẢM':w.mode;
 let liquidity='Chưa có dữ liệu sổ lệnh mới';
 if(heat?.latest&&now-heat.latest.at<=25000&&now>=heat.latest.at){const peaks=(heat.peaks||[]).filter(q=>q.n>=3&&q.hits/q.n>=.67&&q.v>0).sort((a,b)=>Math.abs((a.lo+a.hi)/2-p)-Math.abs((b.lo+b.hi)/2-p)).slice(0,2);liquidity=peaks.length?peaks.map(q=>(q.k==='b'?'Mua ':'Bán ')+f(q.lo)+'–'+f(q.hi)+' · '+q.hits+'/'+q.n+' mẫu').join(' | '):'Chưa có cụm lệnh duy trì'}
 const path=focus?'Giữ đáy '+f(focus.l.v)+': quan sát phản ứng tăng; từ chối tại đỉnh '+f(focus.h.v)+': quan sát phản ứng giảm. Vượt biên cần đọc lại sóng.':'Chờ hình thành đỉnh/đáy có xác nhận',pos=focus?(p<focus.l.v?'Dưới biên':p>focus.h.v?'Trên biên':(p-focus.l.v)/focus.width<.25?'Gần đáy':(p-focus.l.v)/focus.width>.75?'Gần đỉnh':'Giữa sóng'):'—';
 return {sym,price:p,at:now,count:all.length,expected,main:show(main),swing:show(focus),position:pos,context:'Chính: '+dir(main)+' | Sóng: '+dir(focus),path,liquidity,flow:flow?{tf:flow.tf,v:flow.flow}:null,focus:[...new Set([best?.confirmTF,focus?.tf,main?.tf].filter(Boolean))],rows:best?[{kind:best.kind,candidate:best,status:best.eligible?'XÁC NHẬN NGHIÊN CỨU':'CHỜ PHẢN ỨNG'}]:[],why:best?best.reason:top?'Hai hướng xung đột, chưa chọn':'Chưa có sóng/điểm hồi đủ điều kiện sau chi phí',waves:valid.map(show)};
}

function waveTable150(pane,s){
 let root=pane.querySelector(':scope > [data-free142]');if(!root){root=document.createElement('section');root.dataset.free142='1';root.style.cssText='padding:8px;margin:6px 0;border:1px solid #52606d;border-radius:8px';pane.prepend(root)}
 const f=v=>Number.isFinite(v)?Number(v.toPrecision(8)).toString():'—',r=s?.rows?.[0],c=r?.candidate;
 const sig=JSON.stringify([s?.sym,s?.price,s?.count,s?.context,s?.main,s?.swing,s?.position,s?.path,s?.flow,s?.liquidity,s?.why,r,s?.waves]);if(root.dataset.sig===sig)return;root.dataset.sig=sig;
 const opened=root.querySelector('details')?.open;root.replaceChildren();const add=(p,t,v)=>{const e=document.createElement(t);e.textContent=v;p.append(e);return e};
 add(root,'strong',(s?.sym||'BOT 07')+' · R15.0 WAVE INTELLIGENCE');add(root,'div','LIVE '+f(s?.price)+' · '+(s?.count||0)+'/'+(s?.expected||12)+' chuỗi nến mới');
 const t=add(root,'table','');t.style.cssText='width:100%;table-layout:fixed;border-collapse:collapse;font-size:12px';
 function line(a,b,color){const tr=add(t,'tr',''),th=add(tr,'th',a),td=add(tr,'td',b);th.style.cssText='width:38%;text-align:left;white-space:normal;overflow-wrap:normal;word-break:normal;vertical-align:top;padding:6px 4px';td.style.cssText='width:62%;text-align:right;white-space:normal;overflow-wrap:anywhere;vertical-align:top;border-top:1px solid #39434b;padding:6px 4px';if(color)td.style.color=color}
 const sw=w=>w?f(w.low)+'–'+f(w.high)+' · '+w.tf.toUpperCase():'—';
 line('Nhận định',s?.context||'CHỜ DỮ LIỆU');line('Sóng chính',sw(s?.main));line('Sóng giao dịch',sw(s?.swing));line('Vị trí LIVE',s?.position||'—');line('CVD',s?.flow?s.flow.v.toFixed(2)+'% · '+s.flow.tf.toUpperCase():'Thiếu dữ liệu');line('Thanh khoản',s?.liquidity||'—');line('Kết luận',c?r.status+' · '+(c.side===1?'LONG':'SHORT')+' '+c.kind:'CHỜ · CHƯA CÓ ENTRY');
 if(c){line('Vùng phản ứng',f(c.z.low)+'–'+f(c.z.high));line(c.eligible?'Entry tham chiếu':'Entry chờ',f(c.z.entry),'#eab308');c.z.targets.forEach((v,i)=>line('TP'+(i+1),f(v)+' · RR '+c.z.rrs[i].toFixed(2),'#22c55e'));line('SL',f(c.z.sl),'#ef4444');line('RR tổng',c.z.basket.toFixed(2));line('Nguồn / kích hoạt',c.tf.toUpperCase()+' / '+(c.confirmTF||'—').toUpperCase())}
 add(root,'small',s?.why||'Chờ nến đóng').style.display='block';add(root,'small',s?.path||'').style.display='block';const d=add(root,'details','');d.open=!!opened;add(d,'summary','SÓNG ĐÃ ĐỌC / ĐỐI CHỨNG');for(const w of s?.waves||[])add(d,'div',sw(w)+' · '+w.mode+' · '+w.phase);
}

function validWave150(c,p){if(!c?.z||!(p>0&&c.unit>0))return false;const z=c.z,s=c.side;return s*(p-z.sl)>0&&s*(z.targets[0]-p)>p*.0014&&Math.abs(p-z.entry)<=Math.max(.6*c.unit,z.high-z.low)}

function waveFixtures150(){
 const span=60000;
 function series(points){const a=[];for(let j=0;j<points.length-1;j++)for(let k=0;k<6;k++){const c=points[j]+(points[j+1]-points[j])*k/6,o=a.at(-1)?.c??c;a.push({o,h:Math.max(o,c)+.2,l:Math.min(o,c)-.2,c,at:(a.length+1)*span-1,v:100,d:15})}return a}
 const bars=series([100,120,110,140,125,155,140,170,155,180,165,185,175]),now=bars.at(-1).at+1,w=waveRead150(bars,span,now);
 if(w?.trend!==1||w.piv.some(q=>q.confirmed>=now))throw Error('R150 rising wave');
 const inv=bars.map(b=>({...b,o:400-b.o,h:400-b.l,l:400-b.h,c:400-b.c,d:-b.d}));if(waveRead150(inv,span,now)?.trend!==-1)throw Error('R150 falling wave');
 const range=series([100,130,100,130,100,130,100,130,100,130,100,130,100]);if(waveRead150(range,span,range.at(-1).at+1)?.mode!=='RANGE')throw Error('R150 range');
 for(let i=30;i<bars.length;i++){const n=bars[i-1].at+1,a=waveRead150(bars,span,n),b=waveRead150(bars.slice(0,i),span,n);if(JSON.stringify(a?.piv)!==JSON.stringify(b?.piv))throw Error('R150 future leakage')}
 if(waveRead150(bars.slice(0,10),span,now))throw Error('R150 missing data');
 const base={unit:10,side:1,z:{entry:1000,sl:990,targets:[1020],low:995,high:1002}};if(!validWave150(base,1001)||validWave150(base,1020)||validWave150(base,989))throw Error('R150 stale geometry');
 return 'R15.0 synthetic closed-bar replay: rising, falling, range, no future leakage and invalidation passed.';
}

export function applyR150(html){
 const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('R150 marker '+a.slice(0,100));return s.replace(a,()=>b)};
 const runtime=[waveSnapshot150,waveRead150,wavePlan150,waveBrain150,waveTable150,validWave150].map(f=>f.toString()).join('\n');
 html=one(html,'function bot07SnapshotR7(st,now,ms,f,dir){',runtime+'\nfunction bot07SnapshotR7(st,now,ms,f,dir){');
 html=one(html,'return {span12:span,candles12,','return {span12:span,candles12,wave150:waveSnapshot150(c),');
 const wrap=`function wavePanel150(st,now,pane){
 const sym=st.p.symbol.value,live=st.priceLive;let s=null;
 if(live?.sym===sym&&Number.isFinite(live.price)&&live.price>0&&now-live.at<=20000&&now>=live.at){
  const m=contextRows13(st);for(const [tf,x] of st.zones)if(bot07Fresh13(x,tf,now,sym))m.set(tf,x);
  const fresh=[...m].filter(([tf,x])=>bot07Fresh13(x,tf,now,sym));
  try{s=waveBrain150(sym,live.price,now,fresh,BOT07_FRAMES13.length,(side,code)=>window.b07Direction142(side,code),adaptiveContextR127(st,fresh[0]?.[0]||'1m',now).heat)}catch(e){s={sym,price:live.price,at:now,count:0,expected:BOT07_FRAMES13.length,rows:[],why:'LỖI BỘ ĐỌC SÓNG: '+String(e?.message||e).slice(0,150)}}
 }
 let detail='Bộ cũ chỉ tính khi mở đối chứng. Không tham gia lựa chọn Entry hoặc cảnh báo R15.0.';
 if(pane.querySelector(':scope > details[data-smart-r135]')?.open)try{detail=smartPanel135(st,now)}catch(e){detail+=' Lỗi đối chứng: '+String(e?.message||e).slice(0,100)}
 st.summary142=s;return detail;
 }
 `;
 html=one(html,'function smartPanel135(st,now){',wrap+'function smartPanel135(st,now){');
 html=one(html,'smartPanel135(st,now));','wavePanel150(st,now,pane));');
 html=one(html,'table144(pane,st.summary142||{sym:st.p.symbol.value,expected:BOT07_FRAMES13.length});','waveTable150(pane,st.summary142||{sym:st.p.symbol.value,expected:BOT07_FRAMES13.length});');
 html=one(html,'!validLive143(c,live.price)','!validWave150(c,live.price)');
 html=html.replaceAll('R14.4 STRUCTURE HIERARCHY BRAIN DEV','R15.0 WAVE INTELLIGENCE DEV').replaceAll('R14.4 · STRUCTURE HIERARCHY BRAIN','R15.0 · WAVE INTELLIGENCE').replaceAll('R14.4 · Bật SCALP / SWING / SOS / UPDATE','R15.0 · Bật SCALP / SWING / SOS / UPDATE').replaceAll('R14.4 tự đọc 12 khung','R15.0 tự đọc 12 khung').replaceAll('cảnh báo R14.4 dùng bảng tổng hợp','cảnh báo R15.0 dùng bảng sóng').replaceAll('R14.4 · lỗi gửi','R15.0 · lỗi gửi').replaceAll("R14.4 · '+sym","R15.0 · '+sym").replaceAll("R14.4 · '+p.kind","R15.0 · '+p.kind").replaceAll("R14.4 '+kind","R15.0 '+kind").replaceAll("'research144',sym","'research150',sym").replaceAll("'b07Research144:'","'b07Research150:'");
 console.log(waveFixtures150());return html;
}
export {waveRead150,wavePlan150,waveBrain150};
