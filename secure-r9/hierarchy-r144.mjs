function merge144(raw){
 const groups=[];
 for(const r of [...raw].sort((a,b)=>a.lo-b.lo||a.hi-b.hi)){
  let g=groups.at(-1);
  if(!g||r.lo>g.hi){g={lo:r.lo,hi:r.hi,src:[]};groups.push(g)}
  g.hi=Math.max(g.hi,r.hi);g.src.push(r);
 }
 return groups.map(g=>{
  const sources=g.src,sideSet=new Set(sources.map(r=>r.side)),tfs=[...new Set(sources.map(r=>r.tf))],v=(g.lo+g.hi)/2;
  return {...g,v,side:sideSet.size===1?sources[0].side:0,tfs,touches:Math.max(...sources.map(r=>r.touches||1)),major:sources.some(r=>r.major),strong:sources.some(r=>r.strong),tier:sources.some(r=>r.major)?'CHÍNH':'SÓNG'};
 });
}

function map144(fresh,p,now,band,retest){
 const valid=v=>Number.isFinite(v)&&v>0,rows=fresh.filter(([tf,x])=>valid(x.atr)&&valid(x.span12)).sort((a,b)=>a[1].span12-b[1].span12);
 const units=rows.slice(0,3).map(r=>r[1].atr).sort((a,b)=>a-b),unit=units[Math.floor(units.length/2)]||null;
 if(!unit)return {unit:null,zones:[],below:[],above:[],overlap:[],noise:[],majorZones:[]};
 const tol=Math.max(p*.000015,Math.min(unit*.18,p*.0003)),raw=[];
 const sizes=rows.map(([tf,x])=>{const c=x.context08||{};return {tf,x,width:c.valid&&valid(c.majorHigh)&&valid(c.majorLow)&&c.majorHigh>c.majorLow?c.majorHigh-c.majorLow:0}}).filter(r=>r.width>0);
 const structuralWidths=sizes.map(r=>r.width).sort((a,b)=>a-b),large=structuralWidths[Math.floor(structuralWidths.length*.6)]||Infinity;
 for(const [tf,x] of rows){
  const c=x.context08||{},t=Math.floor(now/x.span12)*x.span12,scale=sizes.find(r=>r.tf===tf),macro=!!scale&&scale.width>=large;
  const add=(v,s,lo,hi,touches,kind,strong,major=false)=>{
   if(![v,lo,hi].every(valid)||lo>v||v>hi||![1,-1].includes(s))return;
   // Preserve observed zone boundaries. Structural and minor levels never share a merge chain.
   raw.push({v,lo,hi,side:s,tf,atr:x.atr,span:x.span12,touches:Math.max(1,touches||1),kind,strong:!!strong,major:!!major});
  };
  const fixed=(v,s,touches,kind,strong,major=false)=>{
   if(!valid(v))return;
   const pad=Math.max(p*.00001,Math.min(.15*x.atr,Math.max(tol,.25*unit)));
   add(v,s,v-pad,v+pad,touches,kind,strong,major);
  };
  const q=band(x,p,t);
  for(const s of [1,-1]){
   const k=s===1?'supports':'resistances',r=retest(q,x,p,s);
   for(const z of r?.[k]||[]){
    const isRet=/RETEST|ĐỔI VAI/.test(z.kind||''),isTrend=/TREND|HT XA|KC XA|CẤU TRÚC/i.test(z.kind||'')||Number.isFinite(z.slope);
    const strong=isRet||z.touches>=3&&isTrend||z.touches>=2&&/XA|CẤU TRÚC/.test(z.kind||'');
    // Trendline is a point at current time; bound the mapping uncertainty, not the source structure zone.
    const pad=Math.min(Math.max(z.level-z.low,z.high-z.level),Math.max(tol,.4*unit));
    if(pad>0)add(z.level,s,z.level-pad,z.level+pad,z.touches,z.kind||'TREND',strong,macro&&/XA|LỚN|CẤU TRÚC/.test(z.kind||''));
   }
   if(c.valid&&!c[s===1?'brokenSupport':'brokenResistance']){
    fixed(c[s===1?'majorLow':'majorHigh'],s,1,'ĐỈNH/ĐÁY CẤU TRÚC',true,macro);
    const z=c[s===1?'supportZone':'resistanceZone'];
    if(z&&valid(z.low)&&valid(z.high)&&z.high>=z.low)add((z.low+z.high)/2,s,z.low,z.high,z.touches||1,'VÙNG CẤU TRÚC',true,macro);
   }
   if(c.valid&&c.compressed&&!c.expanding)fixed(c[s===1?'rangeLow':'rangeHigh'],s,1,'BIÊN TÍCH LŨY',true,false);
   for(const i of s===1?[0,1]:[2,3]){const z=x.srR113?.[i];if(z?.touches>=2&&z.struct>=1)fixed(z.price,s,z.touches,i%2?'HT/KC XA':'HT/KC GẦN',z.touches>=3||i%2===1,macro&&i%2===1)}
   const piv=(x.pivots12||[]).filter(z=>z.side===s&&valid(z.v));
   for(const z of piv){
    const hits=new Set(piv.filter(y=>Math.abs(y.v-z.v)<=tol).map(y=>y.i??y.v)).size;
    fixed(z.v,s,hits,'PIVOT PHỤ',false);
   }
  }
 }
 const core=raw.filter(r=>r.strong||r.major),minor=raw.filter(r=>!r.strong&&!r.major);
 // Weak pivots may overlap a core without extending or bridging two core zones.
 const zones=merge144(core),noise=merge144(minor).filter(n=>!zones.some(z=>z.lo<=n.hi&&n.lo<=z.hi));
 const majorZones=merge144(core.filter(r=>r.major));
 return {unit,tol,zones,noise,majorZones,rawCount:raw.length,below:zones.filter(z=>z.hi<p).reverse(),above:zones.filter(z=>z.lo>p),overlap:zones.filter(z=>z.lo<=p&&z.hi>=p)};
}

function brain144(sym,p,now,fresh,expected,band,retest,enabled,judge,heat){
 const map=map144(fresh,p,now,band,retest),sorted=fresh.filter(([tf,x])=>x.atr>0&&x.span12>0).sort((a,b)=>a[1].span12-b[1].span12),byTF=new Map(sorted),unit=map.unit;
 const valid=v=>Number.isFinite(v)&&v>0,fmt=v=>valid(v)?Number(v.toPrecision(8)).toString():'—',dir=d=>d===1?'TĂNG':d===-1?'GIẢM':'GIẰNG CO / CHƯA RÕ';
 const res={sym,price:p,at:now,count:fresh.length,expected,map,rows:[],why:'Thiếu dữ liệu',focus:[],context:'CHƯA RÕ',path:'CHỜ DỮ LIỆU',flow:null,liquidity:'Chưa có dữ liệu Heatmap phù hợp'};
 if(!unit)return res;
 const structures=sorted.map(([tf,x])=>({tf,x,c:x.context08||{}})).filter(o=>o.c.valid&&valid(o.c.majorHigh)&&valid(o.c.majorLow)&&o.c.majorHigh>o.c.majorLow).map(o=>({...o,width:o.c.majorHigh-o.c.majorLow}));
 const enclosing=structures.filter(o=>o.c.majorLow<=p&&p<=o.c.majorHigh),rank=(enclosing.length?enclosing:structures).sort((a,b)=>b.width-a.width);
 // Main structure selected by measured swing width, not by a predefined timeframe.
 const main=rank[0],macro=main?.c.major||0;
 const local=structures.filter(o=>o!==main&&o.width<=(main?.width||Infinity)).sort((a,b)=>a.width-b.width);
 const swing=local.find(o=>o.c.majorLow<=p&&p<=o.c.majorHigh&&o.width>=2*unit)||local.find(o=>o.width>=2*unit)||main;
 const bias=swing?.c.major||0;
 res.context='Cấu trúc chính: '+dir(macro)+(main?' · '+main.tf.toUpperCase():'')+' | Sóng: '+(macro&&bias&&bias!==macro?'HỒI NGƯỢC CẤU TRÚC':bias&&bias===macro?'CÙNG HƯỚNG '+dir(bias):dir(bias))+(swing?' · '+swing.tf.toUpperCase():'');
 res.main=main?{tf:main.tf,low:main.c.majorLow,high:main.c.majorHigh,side:macro}:null;res.swing=swing?{tf:swing.tf,low:swing.c.majorLow,high:swing.c.majorHigh,side:bias}:null;
 const nearest=[...map.overlap,...map.below.slice(0,1),...map.above.slice(0,1)];
 res.focus=[...new Set([swing?.tf,...nearest.flatMap(z=>z.tfs),sorted[0]?.[0],main?.tf].filter(Boolean))].slice(0,7);
 const flow=sorted.filter(([tf,x])=>Number.isFinite(x.ind18?.cvPct)).sort((a,b)=>b[1].closedAt-a[1].closedAt||a[1].span12-b[1].span12)[0];
 if(flow)res.flow={tf:flow[0],v:flow[1].ind18.cvPct,at:flow[1].closedAt};
 const above=map.above[0],below=map.below[0],inside=map.overlap[0];
 const upper=inside?.hi??above?.hi,lower=inside?.lo??below?.lo;
 res.path='Nếu nến giữ trên '+fmt(upper)+' và retest: theo dõi cản '+fmt((inside?above:map.above[1])?.v)+'. Nếu đóng dưới '+fmt(lower)+' và retest: theo dõi vùng '+fmt((inside?below:map.below[1])?.v)+'. Chưa mặc định phá biên.';
 if(heat?.latest&&now-heat.latest.at<=25000&&now>=heat.latest.at){
  const peaks=(heat.peaks||[]).filter(z=>z.n>=3&&z.hits/z.n>=.67&&valid(z.v)&&Number.isFinite(z.lo)&&Number.isFinite(z.hi)).sort((a,b)=>Math.abs((a.lo+a.hi)/2-p)-Math.abs((b.lo+b.hi)/2-p)).slice(0,2);
  res.liquidity=peaks.length?peaks.map(z=>(z.k==='b'?'Lệnh mua':'Lệnh bán')+' '+fmt(z.lo)+'–'+fmt(z.hi)+' · '+z.hits+'/'+z.n+' mẫu').join(' | '):'Có sổ lệnh, chưa thấy cụm duy trì';
 }
 const candidates=[],reject=[];
 for(const s of [1,-1]){
  if(!enabled(s,sym))continue;
  const label=s===1?'LONG':'SHORT',z=inside||(s===1?below:above);
  if(!z){reject.push(label+': thiếu vùng cấu trúc');continue}
  if(z.side!==s&&z.side!==0){reject.push(label+': chưa đúng vai trò vùng');continue}
  if(z.hi-z.lo>3*unit){reject.push(label+': vùng rộng, cần đọc sóng bên trong');continue}
  const src=z.src.filter(r=>r.side===s).sort((u,v)=>Math.abs(u.atr-unit)-Math.abs(v.atr-unit)||v.touches-u.touches)[0];
  if(!src){reject.push(label+': thiếu nguồn cấu trúc');continue}
  const x=byTF.get(src.tf),entry=s===1?z.hi:z.lo,dist=Math.max(0,s*(p-entry)),a=src.atr,cost=entry*.0014;
  if(!x||dist>1.5*unit||s*(p-entry)<-.25*unit){reject.push(label+': chưa đến vùng hoặc đã xuyên biên');continue}
  const walls=map.zones.filter(w=>w!==z&&s*(w.v-z.v)>0).sort((u,v)=>s*(u.v-v.v));
  const first=walls[0];
  if(!first||(s===1?first.lo<=z.hi:first.hi>=z.lo)){reject.push(label+': thiếu khoảng trống đến cản chính đầu tiên');continue}
  const stopPad=Math.max(.35*unit,Math.min(.35*a,.8*unit)),sl=s===1?z.lo-stopPad:z.hi+stopPad,risk=s*(entry-sl);
  const targets=walls.slice(0,3).map(w=>s===1?w.lo:w.hi);
  if(!(risk>0&&sl>0)||targets.some((v,i)=>s*(v-(i?targets[i-1]:entry))<=0)||s*(targets[0]-p)<=cost||s*(p-sl)<=0){reject.push(label+': TP1 không đủ khoảng trống sau phí hoặc giá vượt SL');continue}
  const rrs=targets.map(v=>(s*(v-entry)-cost)/(risk+cost)),weights=targets.length===3?[.5,.3,.2]:targets.length===2?[.6,.4]:[1],basket=rrs.reduce((sum,v,i)=>sum+v*weights[i],0);
  if(rrs[0]<=0||basket<1){reject.push(label+': RR ròng chưa đủ (TP1 hoặc tổng)');continue}
  const checks=sorted.flatMap(([tf,r])=>{
   const k=r.candles12?.at(-1),cv=r.ind18?.cvPct;
   if(!k||k.closeAt!==r.closedAt||now-k.closeAt>Math.min(2*r.span12,1800000)||k.closeAt>now||![k.o,k.c,k.h,k.l,k.closeAt].every(Number.isFinite))return [];
   const reaction=k.l<=z.hi&&k.h>=z.lo&&s*(k.c-entry)>.05*unit&&s*(k.c-k.o)>0&&s*(targets[0]-k.c)>0;
   const ev=r.context08?.breakout,age=r.count-1-ev?.i;
   const retestOK=ev?.kind==='CONFIRMED'&&ev.side===s&&age>=0&&age<=3&&ev.level>=z.lo-unit*.15&&ev.level<=z.hi+unit*.15;
   return [{tf,r,k,cv,reaction,retestOK}];
  });
  const proof=checks.filter(q=>q.reaction&&Number.isFinite(q.cv)&&s*q.cv>0).sort((a,b)=>Number(b.retestOK)-Number(a.retestOK)||b.k.closeAt-a.k.closeAt)[0];
  const roleConfirmed=z.side===s||!!proof?.retestOK;
  if(!roleConfirmed){reject.push(label+': vùng hai vai trò, chờ phá/retest đúng chiều');continue}
  const j=judge(x,src.tf),reg=j.regime||'',range=/TÍCH LŨY|GIẰNG CO/.test(reg)&&!/CHUYỂN PHA/.test(reg),trend=(bias===s||!bias&&j.side===s)&&!/PHÁ GIẢ/.test(reg),retested=!!proof?.retestOK||z.src.some(r=>/RETEST|ĐỔI VAI/.test(r.kind)&&r.side===s);
  const reversal=!!proof&&/QUÉT THANH KHOẢN|PHÁ GIẢ/.test(reg);
  const style=retested?'RETEST':reversal?'REVERSAL':trend?'PULLBACK':range?'RANGE':null;
  if(!style||bias===-s&&!retested&&!reversal){reject.push(label+': sóng chưa hỗ trợ');continue}
  const kind=macro===s&&z.major&&walls[0].major&&style!=='RANGE'?'SWING':'SCALP';
  const eligible=!!proof&&(bias!==-s||retested||reversal)&&(kind!=='SWING'||macro===s);
  const watch=!eligible&&z.side===s&&bias!==-s&&(trend||range);
  if(!eligible&&!watch)continue;
  const score=(eligible?5:0)+(bias===s?2:0)+(retested?2:0)+Math.min(basket,3)-dist/unit;
  candidates.push({kind,side:s,z:{feasible:true,entry,sl,low:z.lo,high:z.hi,targets,rrs,basket},name:style,tf:src.tf,confirmTF:proof?.tf||null,closed:x.closedAt,confirmClosed:proof?.r.closedAt||x.closedAt,flow:proof?.cv??res.flow?.v,flowTF:proof?.tf||res.flow?.tf,eligible,watch,unit,near:dist/unit,score,regime:reg,reason:eligible?'Nến đóng phản ứng vùng + CVD cùng chiều':'Chờ phản ứng tại vùng cấu trúc',barriers:walls.slice(0,3).map(w=>({v:w.v,tfs:w.tfs,touches:w.touches}))});
 }
 candidates.sort((a,b)=>Number(b.eligible)-Number(a.eligible)||b.score-a.score||a.near-b.near);
 const best=candidates[0],other=candidates[1],tie=best&&other&&best.side!==other.side&&best.eligible===other.eligible&&Math.abs(best.score-other.score)<2;
 if(best&&!tie){res.rows=[{kind:best.kind,candidate:best,status:best.eligible?'XÁC NHẬN NGHIÊN CỨU':'CHỜ ENTRY / PHẢN ỨNG'}];res.why=best.reason}
 else res.why=tie?'Hai hướng chưa phân định':reject.join(' | ')||'Chưa đủ bằng chứng';
 return res;
}

function table144(pane,s){
 let root=pane.querySelector(':scope > [data-free142]');
 if(!root){root=document.createElement('section');root.dataset.free142='1';root.style.cssText='padding:8px;margin:6px 0;border:1px solid #52606d;border-radius:8px;overflow:auto';pane.prepend(root)}
 const fmt=v=>Number.isFinite(v)?Number(v.toPrecision(8)).toString():'—',map=s?.map,r=s?.rows?.[0],c=r?.candidate;
 const show=z=>z?fmt(z.lo)+'–'+fmt(z.hi)+' · '+z.tfs.map(t=>t.toUpperCase()).join('/')+' · '+z.touches+'C'+(z.side===0?' · HAI VAI TRÒ':''):'—';
 const sig=JSON.stringify([s?.sym,s?.price,s?.count,s?.why,s?.context,s?.path,s?.flow,s?.liquidity,s?.main,s?.swing,r,map?.zones?.map(z=>[z.lo,z.hi,z.side,z.tfs,z.touches]),map?.noise?.length]);if(root.dataset.sig===sig)return;root.dataset.sig=sig;
 const expanded=root.querySelector('details')?.open;root.replaceChildren();
 const add=(parent,tag,txt)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e};
 add(root,'strong',(s?.sym||'BOT 07')+' · R14.4 STRUCTURE HIERARCHY BRAIN');
 add(root,'div','LIVE '+fmt(s?.price)+' · '+(s?.count||0)+'/'+(s?.expected||12)+' khung mới');
 const t=add(root,'table','');t.style.cssText='width:100%;border-collapse:collapse;font-size:12px;white-space:normal';
 function line(a,b,color){const tr=add(t,'tr','');add(tr,'th',a).style.textAlign='left';const td=add(tr,'td',b);td.style.cssText='padding:5px 3px;border-top:1px solid #39434b;text-align:right';if(color)td.style.color=color}
 line('Cấu trúc / sóng',s?.context||'CHỜ DỮ LIỆU');
 line('Biên chính',s?.main?fmt(s.main.low)+'–'+fmt(s.main.high)+' · '+s.main.tf.toUpperCase():'—');
 line('Biên sóng',s?.swing?fmt(s.swing.low)+'–'+fmt(s.swing.high)+' · '+s.swing.tf.toUpperCase():'—');
 line('Cản trên',show(map?.above?.[0]),'#ef4444');line('Vùng LIVE',show(map?.overlap?.[0]));line('Cản dưới',show(map?.below?.[0]),'#22c55e');
 line('CVD',s?.flow?(s.flow.v>=0?'+':'')+s.flow.v.toFixed(2)+'% · '+s.flow.tf.toUpperCase():'Thiếu dữ liệu');
 line('Thanh khoản',s?.liquidity||'Chưa có dữ liệu');
 line('Kịch bản tiếp theo',s?.path||'Chờ dữ liệu');
 line('Kết luận',c?r.status+' · '+(c.side===1?'LONG':'SHORT')+' '+c.kind:'CHỜ · CHƯA CÓ ENTRY');
 if(c){line('Chiến lược',c.name);line('Entry',fmt(c.z.entry),'#eab308');c.z.targets.forEach((v,i)=>line('TP'+(i+1),fmt(v)+' · RR '+c.z.rrs[i].toFixed(2),'#22c55e'));line('SL / vô hiệu',fmt(c.z.sl),'#ef4444');line('RR tổng',c.z.basket.toFixed(2));line('Nguồn / xác nhận',c.tf.toUpperCase()+' / '+(c.confirmTF||'—').toUpperCase());line('CVD đối chứng',Number.isFinite(c.flow)?c.flow.toFixed(2)+'% · '+(c.flowTF||'').toUpperCase():'Thiếu dữ liệu')}
 add(root,'small',s?.why||'Chờ nến mới').style.display='block';
 add(root,'small','Khung trọng tâm: '+(s?.focus?.map(t=>t.toUpperCase()).join(' / ')||'—')+' · '+(map?.zones?.length||0)+' vùng cấu trúc / '+(map?.noise?.length||0)+' vùng phụ · C là số chạm tối đa từ nguồn, không cộng dồn.').style.display='block';
 const d=add(root,'details','');d.open=!!expanded;add(d,'summary','BẢN ĐỒ CẤU TRÚC / VÙNG PHỤ');for(const z of [...(map?.majorZones||[]).slice(0,8),...(map?.above||[]).slice(1,5),...(map?.below||[]).slice(1,5)])add(d,'div',z.tier+' · '+show(z));for(const z of (map?.noise||[]).slice().sort((a,b)=>Math.abs(a.v-s.price)-Math.abs(b.v-s.price)).slice(0,8))add(d,'div','PHỤ · '+show(z));
}

export function applyR144(html){
 const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('R144 marker '+a.slice(0,120));return s.replace(a,()=>b)};
 const runtime=[merge144,map144,brain144,table144].map(f=>f.toString()).join('\n');
 html=one(html,'function liveMap143(fresh,p,now,band,retest){',runtime+'\nfunction liveMap143(fresh,p,now,band,retest){');
 const call="st.summary142=liveBrain143(sym,live.price,now,fresh,BOT07_FRAMES13.length,bot07BandR116,bot07Retest138,(s,code)=>window.b07Direction142(s,code),(x,tf)=>{const {parent,heat}=adaptiveContextR127(st,tf,now);return bot07AdaptiveR127(x,parent,heat,null,live.price)});";
 html=one(html,call,call.replace('liveBrain143(','brain144(').replace(')});',')},adaptiveContextR127(st,fresh[0]?.[0]||"1m",now).heat);'));
 html=one(html,'liveTable143(pane,st.summary142||{sym:st.p.symbol.value,expected:BOT07_FRAMES13.length});','table144(pane,st.summary142||{sym:st.p.symbol.value,expected:BOT07_FRAMES13.length});');
 // Suppress stale labels inside the expanded research report only; old calculations are not a live signal source.
 const a=html.indexOf('function smartPanel135(st,now){'),b=html.indexOf('function strategyPanelR130(st,now){',a);
 if(a<0||b<a)throw Error('R144 panel');
 let panel=html.slice(a,b).replaceAll('R14.1 · ','ĐỐI CHỨNG · ').replaceAll('Telegram: luồng R13.3 riêng','Đối chứng bộ cũ (không gửi Telegram)').replaceAll('cảnh báo R14.3 dùng bảng tổng hợp','cảnh báo R14.4 dùng bảng tổng hợp');
 html=html.slice(0,a)+panel+html.slice(b);
 html=html.replaceAll('R14.3 LIVE STRUCTURE BRAIN DEV','R14.4 STRUCTURE HIERARCHY BRAIN DEV').replaceAll('R14.3 · LIVE STRUCTURE BRAIN','R14.4 · STRUCTURE HIERARCHY BRAIN').replaceAll('R14.3 · Bật SCALP / SWING / SOS / UPDATE','R14.4 · Bật SCALP / SWING / SOS / UPDATE').replaceAll('R14.3 tự đọc 12 khung','R14.4 tự đọc 12 khung').replaceAll('R14.3 · lỗi gửi','R14.4 · lỗi gửi').replaceAll("R14.3 · '+sym","R14.4 · '+sym").replaceAll("R14.3 · '+p.kind","R14.4 · '+p.kind").replaceAll("R14.3 '+kind","R14.4 '+kind").replaceAll("'research143',sym","'research144',sym").replaceAll("'b07Research143:'","'b07Research144:'");
 // Synthetic regression: overlapping intervals from screenshot, independent minor bridges, first wall and mirrored entries.
 const z=(lo,hi,side=1,strong=true,major=false,tf='3m')=>({lo,hi,v:(lo+hi)/2,side,strong,major,tf,touches:3});
 const merged=merge144([z(47432.022,47475.655),z(47428.515,47451.485),z(47422.065,47449.335),z(47521.865,47549.135,-1),z(47536.015,47558.985,-1)]);
 if(merged.length!==2||merged[0].lo!==47422.065||merged[0].hi!==47475.655||merged[1].hi!==47558.985)throw Error('R144 interval union');
 if(merge144([z(1,3),z(2,4,-1)])[0].side!==0)throw Error('R144 disputed role');
 const now=120000,p=1000,X=(tf,span,atr,s=1)=>({tf,span12:span,atr,closedAt:now-1,liveOpen:now,structure:s,context08:{valid:true,major:s,majorLow:900,majorHigh:1100},ind18:{cvPct:3*s},candles12:[{closeAt:now-1,o:1000-s*3,l:994,h:1006,c:1000}]});
 const Q=(v,s,touches=4)=>({level:v,low:v-.4,high:v+.4,touches,kind:'TREND',side:s}),ret=q=>q,en=()=>true;
 for(const s of [1,-1]){
  const rows=[['1m',X('1m',60000,10,s)],['5m',X('5m',300000,12,s)]];
  const band=()=>s===1?{supports:[Q(995,1)],resistances:[Q(1020,-1),Q(1035,-1),Q(1001,-1,1)]}:{supports:[Q(980,1),Q(965,1),Q(999,1,1)],resistances:[Q(1005,-1)]};
  const j=()=>({side:s,regime:'XU HƯỚNG / HỒI'});
  const m=brain144('TEST',p,now,rows,12,band,ret,en,j,null);
  if(m.map.noise.length!==1||m.rows.length!==1||m.rows[0].candidate.side!==s||!m.rows[0].candidate.eligible||Math.abs(m.rows[0].candidate.z.targets[0]-(1000+s*20))>1)throw Error('R144 local path '+s+' '+JSON.stringify(m.rows));
  const block=()=>s===1?{supports:[Q(995,1)],resistances:[Q(1001,-1),Q(1035,-1)]}:{supports:[Q(999,1),Q(965,1)],resistances:[Q(1005,-1)]};
  if(brain144('TEST',p,now,rows,12,block,ret,en,j,null).rows.length)throw Error('R144 strong first barrier '+s);
  if(brain144('TEST',p,now,rows.map(([tf,x])=>[tf,{...x,ind18:{}}]),12,band,ret,en,j,null).rows.some(r=>r.candidate.eligible))throw Error('R144 missing CVD');
 }
 console.log('R14.4 interval union, disputed role, minor vs structural barrier, mirrored LONG/SHORT and CVD fixtures passed.');
 return html;
}
