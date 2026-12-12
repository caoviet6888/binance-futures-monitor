function liveMap143(fresh,p,now,band,retest){
 const pos=v=>Number.isFinite(v)&&v>0,raw=[];
 const rows=fresh.filter(([tf,x])=>x.atr>0&&x.span12>0);
 const a=rows.slice().sort((u,v)=>u[1].span12-v[1].span12).slice(0,3).map(z=>z[1].atr).sort((a,b)=>a-b);
 const unit=a[Math.floor(a.length/2)]||null;
 if(!unit)return {unit:null,zones:[],below:[],above:[],overlap:[]};
 const tol=Math.max(p*.000015,Math.min(unit*.18,p*.0003));
 for(const [tf,x] of rows){
  const ctx=x.context08||{},t=Math.floor(now/x.span12)*x.span12;
  function add(v,s,lo,hi,touches,kind,major=false){
   if(!pos(v)||![1,-1].includes(s)||!pos(lo)||!pos(hi)||lo>v||hi<v)return;
   // Wide levels remain visible at their observed center, not merged into a huge phantom zone.
   raw.push({v,side:s,lo,hi,tf,touches:Math.max(1,touches||1),kind,major,atr:x.atr,span:x.span12});
  }
  const fixed=(v,s,touch,k,major=false)=>{if(pos(v)){const pad=Math.min(.15*x.atr,Math.max(tol,.25*unit));add(v,s,v-pad,v+pad,touch,k,major)}};
  const q=band(x,p,t);
  for(const s of [1,-1]){
   const r=retest(q,x,p,s),key=s===1?'supports':'resistances';
   for(const z of r?.[key]||[])if(z.touches>=2||/RETEST|ĐỔI VAI/.test(z.kind||''))add(z.level,s,z.low,z.high,z.touches,z.kind||'TREND',/XA|LỚN|CẤU TRÚC/.test(z.kind||''));
   if(ctx.valid!==false&&!ctx[s===1?'brokenSupport':'brokenResistance'])fixed(ctx[s===1?'majorLow':'majorHigh'],s,1,'CẤU TRÚC CHÍNH',true);
   if(ctx.compressed&&!ctx.expanding)fixed(ctx[s===1?'rangeLow':'rangeHigh'],s,1,'BIÊN TÍCH LŨY');
   for(const i of s===1?[0,1]:[2,3]){const z=x.srR113?.[i];if(z?.touches>=2&&z.struct>=1)fixed(z.price,s,z.touches,i%2?'HT/KC XA':'HT/KC GẦN',!!(i%2))}
   const piv=(x.pivots12||[]).filter(z=>z.side===s&&pos(z.v));
   for(const z of piv){const hits=piv.filter(y=>Math.abs(y.v-z.v)<=tol).length;fixed(z.v,s,hits,'PIVOT',false)}
  }
 }
 const groups=[];
 for(const r of raw.sort((u,v)=>u.v-v.v)){
  let g=groups.at(-1);if(!g||r.v-g[0].v>tol){g=[];groups.push(g)}g.push(r);
 }
 const zones=groups.map(g=>{
  const v=g[Math.floor(g.length/2)].v,sideSet=new Set(g.map(r=>r.side)),tfs=[...new Set(g.map(r=>r.tf))],touches=Math.max(...g.map(r=>r.touches)),major=g.some(r=>r.major),half=Math.max(tol*.5,Math.min(unit*.4,Math.max(...g.map(r=>Math.min(r.v-r.lo,r.hi-r.v)))));
  const lo=Math.min(g[0].v,v-half),hi=Math.max(g.at(-1).v,v+half),side=sideSet.size===1?g[0].side:0;
  return {v,lo,hi,side,tfs,touches,major,strong:touches>=2||tfs.length>=2||major,src:g};
 });
 return {unit,tol,zones,below:zones.filter(z=>z.hi<p).reverse(),above:zones.filter(z=>z.lo>p),overlap:zones.filter(z=>z.lo<=p&&z.hi>=p)};
}

function liveBrain143(sym,p,now,fresh,expected,band,retest,enabled,judge){
 const map=liveMap143(fresh,p,now,band,retest);
 const empty=(why)=>({sym,price:p,at:now,count:fresh.length,expected,map,rows:[],why,flow:null,focus:[],context:'CHƯA RÕ'});
 if(!map.unit)return empty('Thiếu ATR hoặc dữ liệu mới');
 const {unit,zones,below,above,overlap}=map,byTF=new Map(fresh);
 // Focus on frames that actually produced the two nearest zones, plus a short observation frame.
 const near=[...overlap,...below.slice(0,2),...above.slice(0,2)],focus=[...new Set(near.flatMap(z=>z.tfs))];
 const sorted=fresh.slice().sort((u,v)=>u[1].span12-v[1].span12),short=sorted[0];
 if(short&&!focus.includes(short[0]))focus.unshift(short[0]);
 const observed=sorted.filter(([tf,x])=>Number.isFinite(x.ind18?.cvPct)).sort((u,v)=>v[1].closedAt-u[1].closedAt||u[1].span12-v[1].span12);
 const flow=observed.length?{tf:observed[0][0],v:observed[0][1].ind18.cvPct,at:observed[0][1].closedAt}:null;
 const local=sorted.filter(([tf,x])=>focus.includes(tf)).slice(0,4);
 const votes=local.map(([tf,x])=>x.context08?.major||x.structure||0).filter(v=>[1,-1].includes(v));
 const sum=votes.reduce((a,b)=>a+b,0),bias=Math.abs(sum)>=Math.max(1,Math.ceil(votes.length/2))?Math.sign(sum):0;
 const context=bias===1?'Cấu trúc gần thiên tăng':bias===-1?'Cấu trúc gần thiên giảm':'Cấu trúc gần giằng co / trái chiều';
 const candidates=[],reject=[];
 for(const s of [1,-1]){
  if(!enabled(s,sym))continue;
  // Never skip a nearer barrier to manufacture a prettier entry.
  const z=overlap.find(v=>v.side===s)|| (s===1?below[0]:above[0]);
  if(!z){reject.push((s===1?'LONG':'SHORT')+': thiếu vùng gần');continue}
  if(z.side!==s||!z.strong||overlap.some(v=>v!==z&&v.side!==s)){reject.push((s===1?'LONG':'SHORT')+': vùng chồng hoặc chưa xác nhận vai trò');continue}
  const src=z.src.filter(r=>r.side===s).sort((u,v)=>Math.abs(u.atr-unit)-Math.abs(v.atr-unit)||v.touches-u.touches)[0];
  const x=byTF.get(src.tf),a=src.atr,entry=z.v,dist=Math.max(0,s*(p-(s===1?z.hi:z.lo)));
  // Relative to the observed local swing, not the ATR of a distant macro zone.
  if(dist>1.5*unit||Math.abs(p-entry)>Math.max(2*unit,z.hi-z.lo)){reject.push((s===1?'LONG':'SHORT')+': vùng cách LIVE quá xa');continue}
  if(s*(p-entry)<-.25*unit){reject.push((s===1?'LONG':'SHORT')+': giá xuyên vùng');continue}
  const wall=zones.filter(v=>v!==z&&s*(v.v-entry)>0).sort((u,v)=>s*(u.v-v.v));
  const first=wall[0];
  if(!first||(s===1?first.lo<=z.hi:first.hi>=z.lo)){reject.push((s===1?'LONG':'SHORT')+': thiếu khoảng trống tới cản đầu');continue}
  const stopPad=Math.max(.35*unit,Math.min(.35*a,unit*.8)),sl=s===1?z.lo-stopPad:z.hi+stopPad,risk=s*(entry-sl),cost=entry*.0014;
  const targets=[],targetZones=[];
  for(const w of wall){const v=s===1?w.lo:w.hi;if(!(s*(v-entry)>0))continue;if(targets.length&&s*(v-targets.at(-1))<=map.tol)continue;targets.push(v);targetZones.push(w);if(targets.length===3)break}
  if(!targets.length||s*(targets[0]-p)<=cost||s*(p-sl)<=0){reject.push((s===1?'LONG':'SHORT')+': TP1 còn quá gần LIVE / đã qua TP1 hoặc SL');continue}
  const rrs=targets.map(v=>(s*(v-entry)-cost)/(risk+cost)),weights=targets.length===3?[.5,.3,.2]:targets.length===2?[.6,.4]:[1],basket=rrs.reduce((sum,v,i)=>sum+v*weights[i],0);
  // Net payoff is not probability; require basket >=1 as conservative pilot rule.
  if(rrs[0]<=0||basket<1){reject.push((s===1?'LONG':'SHORT')+': cản đầu/chi phí, RR tổng dưới 1');continue}
  const checks=sorted.flatMap(([tf,r])=>{
   const k=r.candles12?.at(-1),cv=r.ind18?.cvPct;
   if(!k||k.closeAt!==r.closedAt||now-k.closeAt>Math.min(2*r.span12,1800000)||![k.o,k.c,k.h,k.l,k.closeAt].every(Number.isFinite))return [];
   const touch=k.l<=z.hi&&k.h>=z.lo,react=touch&&s*(k.c-entry)>.05*unit&&s*(k.c-k.o)>0&&s*(targets[0]-k.c)>0;
   return [{tf,r,k,cv,react}];
  });
  const proof=checks.filter(q=>q.react&&Number.isFinite(q.cv)&&s*q.cv>0).sort((u,v)=>v.k.closeAt-u.k.closeAt)[0];
  const state=judge(x,src.tf),reg=state.regime||'',dir=state.side||0;
  const retested=z.src.some(r=>/RETEST|ĐỔI VAI/.test(r.kind));
  const range=/TÍCH LŨY|GIẰNG CO/.test(reg),trend=/XU HƯỚNG/.test(reg)&&dir===s;
  const sweep=/QUÉT THANH KHOẢN|PHÁ GIẢ/.test(reg)&&!!proof;
  const style=retested?'RETEST':trend?'PULLBACK':range?'RANGE':sweep?'REVERSAL':null;
  if(!style||bias===-s&&!proof){reject.push((s===1?'LONG':'SHORT')+': cấu trúc chưa hỗ trợ phương án');continue}
  const macro=z.major&&targetZones.some(w=>w.major)&&z.tfs.length>=2&&bias===s&&!range;
  const kind=macro?'SWING':'SCALP';
  const eligible=!!proof&&(bias!==-s||retested||sweep)&&(!macro||dir===s);
  const watch=!eligible&&bias!==-s&&!!style;
  if(!eligible&&!watch)continue;
  const score=(eligible?5:0)+(bias===s?2:0)+(retested?2:0)+Math.min(z.touches,4)*.3+Math.min(basket,3)-dist/unit;
  const zone={feasible:true,entry,sl,low:z.lo,high:z.hi,targets,rrs,basket};
  candidates.push({kind,side:s,z:zone,name:style,tf:src.tf,confirmTF:proof?.tf||null,closed:x.closedAt,confirmClosed:proof?.r.closedAt||x.closedAt,flow:proof?.cv??flow?.v,flowTF:proof?.tf||flow?.tf,eligible,watch,near:dist/unit,score,regime:reg,reason:eligible?'Nến đóng phản ứng tại vùng và CVD cùng chiều':'Chờ giá phản ứng tại vùng; chưa xác nhận',barriers:targetZones.map(w=>({v:w.v,tfs:w.tfs,touches:w.touches}))});
 }
 candidates.sort((a,b)=>Number(b.eligible)-Number(a.eligible)||a.near-b.near||b.score-a.score);
 let best=candidates[0];if(best&&candidates[1]&&best.side!==candidates[1].side&&best.eligible===candidates[1].eligible&&Math.abs(best.near-candidates[1].near)<.35&&Math.abs(best.score-candidates[1].score)<2)best=null;
 const why=best?best.reason:candidates.length?'Hai hướng chưa phân định · chờ vùng phản ứng':reject.join(' | ')||'Chưa có vùng đủ bằng chứng';
 return {sym,price:p,at:now,count:fresh.length,expected,map,flow,focus,context,rows:best?[{kind:best.kind,candidate:best,status:best.eligible?'XÁC NHẬN NGHIÊN CỨU':'CHỜ ENTRY / PHẢN ỨNG'}]:[],why};
}

function liveTable143(pane,s){
 let root=pane.querySelector(':scope > [data-free142]');
 if(!root){root=document.createElement('section');root.dataset.free142='1';root.style.cssText='padding:8px;margin:6px 0;border:1px solid #52606d;border-radius:8px;overflow:auto';pane.prepend(root)}
 const fmt=v=>Number.isFinite(v)?Number(v.toPrecision(8)).toString():'—',map=s?.map,r=s?.rows?.[0],c=r?.candidate;
 const nearest=[...(map?.overlap||[]),...(map?.below||[]).slice(0,2),...(map?.above||[]).slice(0,2)];
 const sig=JSON.stringify([s?.sym,s?.price,s?.count,s?.why,s?.flow,s?.context,r,nearest.map(z=>[z.v,z.lo,z.hi,z.tfs,z.side]),s?.focus]);if(root.dataset.sig===sig)return;root.dataset.sig=sig;root.replaceChildren();
 const add=(parent,tag,txt)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e};
 add(root,'strong',(s?.sym||'BOT 07')+' · R14.3 LIVE STRUCTURE BRAIN');
 add(root,'div','LIVE '+fmt(s?.price)+' · '+(s?.count||0)+'/'+(s?.expected||12)+' khung mới');
 add(root,'div',s?.context||'CHỜ DỮ LIỆU');
 add(root,'div','CVD '+(s?.flow?((s.flow.v>=0?'+':'')+s.flow.v.toFixed(2)+'% · '+s.flow.tf.toUpperCase()):'chưa có dữ liệu'));
 const table=add(root,'table','');table.style.cssText='width:100%;border-collapse:collapse;font-size:12px;white-space:normal';
 function line(a,b,color){const tr=add(table,'tr','');add(tr,'th',a).style.textAlign='left';const td=add(tr,'td',b);td.style.cssText='padding:5px 3px;border-top:1px solid #39434b;text-align:right';if(color)td.style.color=color}
 const show=z=>z?fmt(z.lo)+'–'+fmt(z.hi)+' · '+z.tfs.map(t=>t.toUpperCase()).join('/')+' · '+z.touches+'C':'—';
 line('Cản phía trên',show(map?.above?.[0]),'#ef4444');line('Vùng giá hiện tại',map?.overlap?.length?map.overlap.map(z=>fmt(z.v)).join(' / '):'Giữa các vùng');line('Cản phía dưới',show(map?.below?.[0]),'#22c55e');
 line('Kết luận',c?r.status+' · '+(c.side===1?'LONG':'SHORT')+' '+c.kind:'CHỜ · KHÔNG CÓ KỊCH BẢN');
 if(c){line('Chiến lược',c.name);line('Entry',fmt(c.z.entry),'#eab308');c.z.targets.forEach((v,i)=>line('TP'+(i+1),fmt(v)+' · RR '+c.z.rrs[i].toFixed(2),'#22c55e'));line('SL',fmt(c.z.sl),'#ef4444');line('RR tổng',c.z.basket.toFixed(2));line('Nguồn / xác nhận',c.tf.toUpperCase()+' / '+(c.confirmTF||'—').toUpperCase());line('CVD đối chứng',Number.isFinite(c.flow)?c.flow.toFixed(2)+'% · '+(c.flowTF||'').toUpperCase():'Thiếu dữ liệu')}
 add(root,'small',s?.why||'Chờ nến mới').style.display='block';
 add(root,'small','Khung trọng tâm: '+(s?.focus?.map(t=>t.toUpperCase()).join(' / ')||'—')+' · Cản là vùng quan sát, không phải Entry.').style.display='block';
 const d=add(root,'details','');add(d,'summary','BẢN ĐỒ VÙNG XA / ĐỐI CHỨNG');for(const z of [...(map?.above||[]).slice(1,7),...(map?.below||[]).slice(1,7)])add(d,'div',show(z)+' · '+(z.side===1?'HT':z.side===-1?'KC':'CHỒNG'));
}

function validLive143(c,p){
 if(!c||!c.z||!(p>0))return false;
 const z=c.z,s=c.side;
 return s*(p-z.sl)>0&&s*(z.targets[0]-p)>z.entry*.0014&&s*(p-z.entry)>=-.25*(c.unit||Math.abs(z.entry-z.sl))&&Math.abs(p-z.entry)<=Math.max(2*(c.unit||Math.abs(z.entry-z.sl)),z.high-z.low);
}

export function applyR143(html){
 const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('R143 marker '+a.slice(0,120));return s.replace(a,()=>b)};
 const runtime=[liveMap143,liveBrain143,liveTable143,validLive143].map(f=>f.toString()).join('\n');
 html=one(html,'function bot07Pace142(fresh){',runtime+'\nfunction bot07Pace142(fresh){');
 // R14.2 calculations are removed from the main decision path; existing research output remains accessible.
 const a=html.indexOf('function smartPanel135(st,now){'),b=html.indexOf('function strategyPanelR130(st,now){',a);
 if(a<0||b<a)throw Error('R143 panel missing');
 let panel=html.slice(a,b);
 panel=one(panel,'const pool142=[],pace142=bot07Pace142(fresh);','');
 panel=one(panel,'pool142.push(...bot07Collect142(nav141,zones,x,side,live.price,parent,judge,fresh,pace142,now,bot07Geometry141));','');
 panel=one(panel,'st.summary142=bot07Summary142(sym,live.price,now,pool142,fresh.filter(([tf,x])=>x.fxR125),BOT07_FRAMES13.length);','st.summary142=liveBrain143(sym,live.price,now,fresh,BOT07_FRAMES13.length,bot07BandR116,bot07Retest138,(s,code)=>window.b07Direction142(s,code),(x,tf)=>{const {parent,heat}=adaptiveContextR127(st,tf,now);return bot07AdaptiveR127(x,parent,heat,null,live.price)});for(const r of st.summary142.rows)if(r.candidate)r.candidate.unit=st.summary142.map.unit;');
 html=html.slice(0,a)+panel+html.slice(b);
 html=one(html,'bot07Table142(pane,st.summary142||{sym:st.p.symbol.value,expected:BOT07_FRAMES13.length});','liveTable143(pane,st.summary142||{sym:st.p.symbol.value,expected:BOT07_FRAMES13.length});');
 html=one(html,'bot07PaintPricesR5(live,main);','live.hidden=true;let old=pane.querySelector(":scope > details[data-legacy143]");if(!old){old=document.createElement("details");old.dataset.legacy143="1";const h=document.createElement("summary");h.textContent="KẾT QUẢ CŨ · CHỈ ĐỐI CHỨNG";old.append(h,document.createElement("div"));pane.append(old)}bot07PaintPricesR5(old.lastElementChild,main);');
 // Keep sudden-move SOS but stop legacy entry/plan dispatch in BOT07.
 html=one(html,"void fairDispatchR124(states,Date.now(),pickR124,(st,now,sosOnly)=>flush18(st,st.validR124||new Set(),now,sosOnly)).then(()=>dispatch141()).catch(e=>console.warn('BOT07 Telegram dispatch',e));","for(const st of states)for(const [id,a] of st.alerts18)if(a.kind!=='sos')st.alerts18.delete(id);void fairDispatchR124(states,Date.now(),(st,now)=>pickR124(st,now)===3?3:0,(st,now)=>flush18(st,new Set(),now,true)).then(()=>dispatch141()).catch(e=>console.warn('BOT07 Telegram dispatch',e));");
 html=one(html,'!bot07Geometry141(c.z,c.side,live.price,fresh.get(c.tf).atr)','!validLive143(c,live.price)');
 html=one(html,"if(!e||(e.type==='SOS'&&!on141('SOS'))","if(!e||(e.type==='WATCH'&&!planToggle07.checked)||(e.type==='SOS'&&!on141('SOS'))");
 html=one(html,"mem.set(kind,bot07Ack142(e));save();researchStatus141.textContent=","mem.set(kind,bot07Ack142(e));save();if(result==='SENT')st.sent07=(st.sent07||0)+1;else st.dup07=(st.dup07||0)+1;st.lastTgR124={id:bot07Id142(sym,e),at:Date.now(),result};st.tgStatus18='R14.3 '+kind+' '+e.type;researchStatus141.textContent=");
 // Schedule the most pertinent frames first at each cycle boundary; other frames still refreshed.
 const target='switchTo(st,st.selected[st.idx],now);';
 if(html.split(target).length===2)html=one(html,target,'if(st.idx===0&&st.summary142?.focus?.length){const fs=st.summary142.focus;st.selected=[...st.selected].sort((a,b)=>(fs.includes(a)?fs.indexOf(a):999)-(fs.includes(b)?fs.indexOf(b):999))}'+target);
 else console.log('R143 focus scheduler marker not unique; kept original refresh sequence.');
 html=html.replaceAll('R14.2 FREE STRATEGY BRAIN DEV','R14.3 LIVE STRUCTURE BRAIN DEV').replaceAll('R14.2 · FREE STRATEGY BRAIN','R14.3 · LIVE STRUCTURE BRAIN').replaceAll('R14.1 · ADAPTIVE STRATEGY BRAIN','CHI TIẾT ĐA KHUNG · ĐỐI CHỨNG').replaceAll('R14.2 · Bật SCALP / SWING / SOS / UPDATE','R14.3 · Bật SCALP / SWING / SOS / UPDATE').replaceAll('R14.2 tự đọc 12 khung','R14.3 tự đọc 12 khung').replaceAll('cảnh báo R14.2 dùng bảng tổng hợp','cảnh báo R14.3 dùng bảng tổng hợp').replaceAll('R14.2 · lỗi gửi','R14.3 · lỗi gửi').replaceAll("R14.2 · '+sym","R14.3 · '+sym").replaceAll("R14.2 · '+p.kind","R14.3 · '+p.kind").replaceAll("'research142',sym","'research143',sym").replaceAll("'b07Research142:'","'b07Research143:'");
 // Fixtures explicitly reproduce the stale-target and far-zone failure modes.
 const now=120000,p=1000;
 const X=(tf,span,atr,cv,side=1)=>({tf,span12:span,atr,closedAt:now-1,liveOpen:now,structure:side,context08:{major:side},ind18:{cvPct:cv},candles12:[{closeAt:now-1,o:998,l:994,h:1002,c:1000}]});
 const rows=[['1m',X('1m',60000,10,3)],['5m',X('5m',300000,12,2)]];
 const Q=(v,s)=>({level:v,low:v-.4,high:v+.4,touches:4,kind:'TREND',side:s});
 const band=(x,p,t)=>({supports:[Q(995,1)],resistances:[Q(1020,-1),Q(1035,-1)]}),ret=q=>q,en=()=>true,j=()=>({side:1,regime:'XU HƯỚNG / HỒI'});
 const m=liveBrain143('TEST',p,now,rows,12,band,ret,en,j);
 if(m.map.below[0]?.v!==995||m.map.above[0]?.v!==1020||m.rows.length!==1||m.rows[0].candidate.side!==1||!m.rows[0].candidate.eligible||m.rows[0].candidate.z.targets[0]>=1020)throw Error('R143 local path fixture '+JSON.stringify(m.rows));
 const far=liveBrain143('TEST',p,now,rows,12,()=>({supports:[Q(800,1)],resistances:[Q(1200,-1)]}),ret,en,j);
 if(far.rows.length)throw Error('R143 distant zone incorrectly promoted');
 const narrow=liveBrain143('TEST',p,now,rows,12,()=>({supports:[Q(995,1)],resistances:[Q(1001,-1),Q(1035,-1)]}),ret,en,j);
 if(narrow.rows.length)throw Error('R143 must not skip first barrier');
 const noflow=liveBrain143('TEST',p,now,rows.map(([tf,x])=>[tf,{...x,ind18:{}}]),12,band,ret,en,j);
 if(noflow.rows.some(r=>r.candidate.eligible))throw Error('R143 missing flow confirmed');
 const mirror=rows.map(([tf,x])=>[tf,{...x,structure:-1,context08:{major:-1},ind18:{cvPct:-3},candles12:[{closeAt:now-1,o:1002,l:998,h:1006,c:1000}]}]);
 const sh=liveBrain143('TEST',p,now,mirror,12,()=>({supports:[Q(980,1),Q(965,1)],resistances:[Q(1005,-1)]}),ret,en,()=>({side:-1,regime:'XU HƯỚNG / HỒI'}));
 if(sh.rows.length!==1||sh.rows[0].candidate.side!==-1||!sh.rows[0].candidate.eligible||sh.rows[0].candidate.z.targets[0]<=980)throw Error('R143 SHORT mirror');
 if(validLive143(m.rows[0].candidate,1030))throw Error('R143 passed TP1');
 console.log('R14.3 LIVE map, local reaction, first barrier, far entry, missing flow and stale TP fixtures passed.');
 return html;
}
