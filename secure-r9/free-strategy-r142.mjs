function bot07Pace142(fresh){
 const rates=fresh.filter(([tf,x])=>x.atr>0&&x.span12>0).map(([tf,x])=>({r:x.atr/Math.sqrt(x.span12/60000),m:x.span12/60000}));
 const short=rates.filter(x=>x.m<=60),v=(short.length?short:rates).map(x=>x.r).filter(x=>x>0&&Number.isFinite(x)).sort((a,b)=>a-b);
 return v.length?(v[Math.floor((v.length-1)/2)]+v[Math.floor(v.length/2)])/2:null;
}

function bot07Class142(z,pace){
 if(!(pace>0)||!z?.targets?.length)return null;
 const distance=Math.abs(z.targets.at(-1)-z.entry);
 if(!(distance>0))return null;
 return (distance/pace)**2<=120?'SCALP':'SWING';
}

function bot07Base142(z,s,p){
 return !!z?.feasible&&[1,-1].includes(s)&&[z.entry,z.sl,z.low,z.high,p].every(v=>Number.isFinite(v)&&v>0)&&z.low<=z.entry&&z.high>=z.entry&&s*(z.entry-z.sl)>0&&s*(p-z.sl)>0&&Array.isArray(z.targets)&&z.targets.length>=1&&z.targets.length<=3&&z.targets.every((v,i)=>Number.isFinite(v)&&v>0&&s*(v-(i?z.targets[i-1]:z.entry))>0)&&Array.isArray(z.rrs)&&z.rrs.length===z.targets.length&&z.rrs.every(Number.isFinite)&&z.rrs[0]>0&&Number.isFinite(z.basket)&&z.basket>0;
}

function bot07Collect142(n,zones,x,s,p,parent,judge,fresh,pace,now,geometry){
 const a=x.atr,ctx=x.context08||{},reg=judge.regime||'',structure=ctx.major||x.structure||0,m=x.fxR125?.motion||{},counter=parent.side===-s||parent.mixed;
 if(!(a>0))return [];
 const range=/TÍCH LŨY|GIẰNG CO/.test(reg)&&!/CHUYỂN PHA/.test(reg),trend=/XU HƯỚNG/.test(reg),unstable=/PHÁ GIẢ|CHƯA RÕ|CHUYỂN PHA/.test(reg);
 const k=x.candles12?.at(-1),closed=k?.closeAt===x.closedAt&&[k?.o,k?.h,k?.l,k?.c].every(Number.isFinite);
 const recent=v=>v&&Number.isFinite(v.i)&&Number.isFinite(x.count)&&x.count-1-v.i>=0&&x.count-1-v.i<=3;
 const b=ctx.breakout,sw=ctx.sweep;
 const br=closed&&recent(b)&&b.side===s&&['BREAKOUT','CONFIRMED'].includes(b.kind)&&s*(k.c-b.level)>.05*a;
 const rev=closed&&recent(sw)&&sw.side===s&&s*(k.c-sw.level)>.05*a;
 const rows=[];
 function add(name,z,why){
  if(!bot07Base142(z,s,p))return;
  const kind=bot07Class142(z,pace);if(!kind)return;
  const near=Math.abs(p-z.entry)/a;
  const fit=name==='RANGE'?range:name==='PULLBACK'?trend&&structure===s:name==='BREAKOUT'?br:name==='RETEST'?br&&/ĐÃ RETEST/.test(reg):name==='REVERSAL'?rev&&/QUÉT THANH KHOẢN/.test(reg):false;
  const checks=fresh.flatMap(([tf,r])=>{
   const c=r.candles12?.at(-1),v=r.ind18?.cvPct,ra=r.atr,mom=r.fxR125?.groups?.find(g=>g.name==='Động lượng xu hướng')?.side||0;
   if(!(ra>0)||!c||c.closeAt!==r.closedAt||![c.o,c.h,c.l,c.c,c.closeAt].every(Number.isFinite)||c.h<=c.l||now-c.closeAt>Math.min(kind==='SCALP'?900000:14400000,2*r.span12)||c.closeAt>now)return [];
   const reaction=c.l<=z.high+.05*ra&&c.h>=z.low-.05*ra&&s*(c.c-z.entry)>.05*ra&&s*(c.c-c.o)>0&&s*(z.targets[0]-c.c)>0;
   return [{tf,reaction,flow:v,flowOK:Number.isFinite(v)&&s*v>=1,mom,closed:r.closedAt}];
  });
  const proof=checks.filter(c=>c.reaction&&c.flowOK).sort((u,v)=>Number(v.mom===s)-Number(u.mom===s)||v.closed-u.closed)[0];
  const own=checks.find(c=>c.tf===x.tf),flow=proof?.flow??own?.flow,breakProof=name==='BREAKOUT'&&br&&own?.flowOK&&m.rv5>=1.2;
  const mom=proof?.mom??own?.mom??0,geo=geometry(z,s,p,a),confirmed=!!(fit&&!unstable&&geo&&(proof||breakProof)&&(!counter||kind==='SCALP'&&proof&&mom===s));
  const score=(fit?3:0)+(proof?5:breakProof?3:0)+(mom===s?1:mom===-s?-2:0)+(structure===s?2:structure===-s?-1:0)+(parent.side===s?1:counter?-2:0)+Math.min(5,z.touches||0)*.35+(z.heat==='cụm duy trì'?1:0)-Math.min(5,near)+Math.min(2,z.rrs[0])*.5;
  const watch=!!(geo&&fit&&!unstable&&score>=4&&(!counter||kind==='SCALP')&&s*(z.targets[0]-p)>0);
  const reason=[!fit?'Bối cảnh chưa phù hợp chiến lược':null,!geo?'Chờ hồi/vùng còn xa':null,!proof&&!breakProof?'Chưa có phản ứng và CVD cùng hướng':null,counter?'Xung đột khung lớn':null,unstable?'Cấu trúc chưa ổn định':null].filter(Boolean).join(' · ');
  rows.push({name,z,side:s,kind,tf:x.tf,closed:x.closedAt,confirmTF:proof?.tf||(breakProof?x.tf:null),confirmClosed:proof?.closed??x.closedAt,score,eligible:confirmed&&score>=4,watch,near,counter,flow,regime:reg,reason:reason||why||'Đủ bằng chứng nghiên cứu'});
 }
 for(const plan of n.plans||[])if(plan.name!=='PULLBACK')add(plan.name,plan.z,plan.why);
 for(const z of zones)add('PULLBACK',z,'Vùng hồi cấu trúc');
 return rows;
}

function bot07Pick142(pool,kind,p){
 const list=pool.filter(c=>c.kind===kind).sort((a,b)=>Number(b.eligible)-Number(a.eligible)||Number(b.watch)-Number(a.watch)||b.score-a.score||Math.abs(a.z.entry-p)-Math.abs(b.z.entry-p));
 const best=list[0];if(!best)return {kind,status:'CHƯA CÓ VÙNG HỢP LỆ',candidate:null};
 const opposed=list.find(c=>c.side!==best.side&&c.eligible);
 if(best.eligible&&opposed&&best.score-opposed.score<2)return {kind,status:'XUNG ĐỘT · CHỜ',candidate:null};
 return {kind,candidate:best,status:best.eligible?'XÁC NHẬN NGHIÊN CỨU':best.watch?'CHỜ ENTRY / XÁC NHẬN':best.near>1?'THEO DÕI XA':'QUAN SÁT'};
}

function bot07Summary142(sym,p,now,pool,fresh,expected){
 return {sym,price:p,at:now,count:fresh.length,expected,contexts:[...new Set(pool.map(c=>c.regime))],rows:['SCALP','SWING'].map(kind=>bot07Pick142(pool,kind,p))};
}

function bot07Table142(pane,s){
 let root=pane.querySelector(':scope > [data-free142]');
 if(!root){root=document.createElement('section');root.dataset.free142='1';root.style.cssText='padding:8px;margin:6px 0;border:1px solid #52606d;border-radius:8px;overflow:auto';pane.prepend(root)}
 const sig=JSON.stringify([s?.sym,s?.price,s?.count,s?.rows,s?.contexts]);if(root.dataset.sig===sig)return;root.dataset.sig=sig;root.replaceChildren();
 const add=(parent,tag,txt)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e};
 const f=v=>Number.isFinite(v)?Number(v.toPrecision(8)).toString():'—';
 add(root,'strong',(s?.sym||'BOT 07')+' · R14.2 FREE STRATEGY BRAIN');
 add(root,'div','LIVE '+f(s?.price)+' · '+(s?.count||0)+'/'+(s?.expected||12)+' khung dữ liệu mới');
 const table=add(root,'table','');table.style.cssText='width:100%;border-collapse:collapse;font-size:12px;white-space:normal';const head=add(table,'tr','');
 for(const name of ['THÔNG SỐ','SCALP','SWING'])add(head,'th',name);
 const rows=s?.rows||[{status:'CHỜ DỮ LIỆU'},{status:'CHỜ DỮ LIỆU'}];
 const fields=[['Trạng thái',r=>r.status],['Hướng',r=>r.candidate?r.candidate.side===1?'LONG':'SHORT':'—'],['Entry',r=>f(r.candidate?.z.entry),'#eab308'],['TP1',r=>f(r.candidate?.z.targets[0]),'#22c55e'],['TP2',r=>f(r.candidate?.z.targets[1]),'#22c55e'],['TP3',r=>f(r.candidate?.z.targets[2]),'#22c55e'],['SL',r=>f(r.candidate?.z.sl),'#ef4444'],['RR tổng',r=>Number.isFinite(r.candidate?.z.basket)?r.candidate.z.basket.toFixed(2):'—'],['Cách LIVE',r=>r.candidate&&s.price>0?(100*Math.abs(r.candidate.z.entry-s.price)/s.price).toFixed(2)+'%':'—'],['Nguồn / xác nhận',r=>r.candidate?r.candidate.tf.toUpperCase()+' / '+(r.candidate.confirmTF||'—').toUpperCase():'—'],['Chiến lược',r=>r.candidate?.name||'—'],['CVD',r=>Number.isFinite(r.candidate?.flow)?r.candidate.flow.toFixed(2)+'%':'—']];
 for(const [name,get,color] of fields){const tr=add(table,'tr','');add(tr,'th',name).style.textAlign='left';for(const r of rows){const td=add(tr,'td',get(r));td.style.cssText='padding:4px 3px;border-top:1px solid #39434b;vertical-align:top;text-align:right';if(color&&r.candidate)td.style.color=color}}
 add(root,'div','KẾT LUẬN: '+(rows.some(r=>r.candidate?.eligible)?'Có kịch bản nghiên cứu xác nhận':rows.some(r=>r.candidate?.watch)?'Theo dõi Entry · chưa xác nhận':'CHỜ · chưa đủ bằng chứng'));
 for(const r of rows)if(r.candidate)add(root,'small',r.kind+': '+r.candidate.reason+'; '+r.candidate.regime).style.display='block';
 add(root,'small','Bối cảnh: '+(s?.contexts?.join(' / ')||'chờ dữ liệu')+'. RR giả định đạt toàn bộ TP, chưa phải kết quả thực tế.').style.display='block';
}

function bot07Event142(prev,row,fresh,p){
 const c=row?.candidate,nowClosed=c?Math.max(c.closed,c.confirmClosed||0):0;
 if(prev&&!prev.ended){
  const x=fresh.get(prev.tf),k=x?.candles12?.at(-1);
  if(k&&k.closeAt===x.closedAt&&x.closedAt>prev.closed&&Number.isFinite(k.c)){
   if(prev.side*(k.c-prev.sl)<=0)return {type:'SOS',plan:prev,closed:x.closedAt,why:'Nến đóng vượt SL tham chiếu; không xác nhận khớp lệnh'};
   if(prev.side*(k.c-prev.targets[0])>=0)return {type:'CANCEL',plan:prev,closed:x.closedAt,why:'Giá đã qua TP1 tham chiếu; đóng theo dõi, không đuổi giá'};
  }
 }
 if(!c||!(c.eligible||c.watch)||!bot07Base142(c.z,c.side,p)||c.side*(c.z.targets[0]-p)<=0)return null;
 const z=c.z,stage=c.eligible?'CONFIRMED':'WATCH',plan={kind:c.kind,side:c.side,name:c.name,tf:c.tf,confirmTF:c.confirmTF,entry:z.entry,sl:z.sl,targets:z.targets.slice(),rrs:z.rrs.slice(),basket:z.basket,flow:c.flow,regime:c.regime,closed:nowClosed,stage,atr:fresh.get(c.tf)?.atr};
 if(!(plan.atr>0)||!Number.isFinite(nowClosed)||nowClosed<=0)return null;
 if(!prev||prev.ended)return prev?.closed>=nowClosed?null:{type:stage,plan,closed:nowClosed,why:c.reason};
 if(nowClosed<=prev.closed)return null;
 const shift=prev.side!==plan.side||prev.targets.length!==plan.targets.length||[Math.abs(prev.entry-plan.entry),Math.abs(prev.sl-plan.sl),...plan.targets.map((v,i)=>Math.abs(v-(prev.targets[i]??v)))].some(v=>v>=.25*Math.max(prev.atr,plan.atr));
 if(stage==='CONFIRMED'&&prev.stage==='WATCH'&&!shift)return {type:'CONFIRMED',plan,closed:nowClosed,why:c.reason};
 if(shift)return {type:'UPDATE',plan,closed:nowClosed,why:'Vùng/kịch bản thay đổi đáng kể; '+stage};
 return null;
}

function bot07Text142(sym,e){
 const p=e.plan,f=v=>Number.isFinite(v)?Number(v.toPrecision(8)).toString():'—';
 return sym+'\nR14.2 · '+p.kind+' · '+e.type+' · '+p.tf.toUpperCase()+(p.confirmTF?' / '+p.confirmTF.toUpperCase():'')+'\n'+(p.side===1?'🟢 LONG':'🔴 SHORT')+' · '+p.name+'\n🟡 Entry '+f(p.entry)+'\n'+p.targets.map((v,i)=>'🟢 TP'+(i+1)+' '+f(v)+' · RR '+p.rrs[i].toFixed(2)).join('\n')+'\n🔴 SL '+f(p.sl)+'\nRR tổng '+p.basket.toFixed(2)+' · CVD '+(Number.isFinite(p.flow)?p.flow.toFixed(2)+'%':'—')+'\n'+e.why+'\nCảnh báo nghiên cứu · không xác nhận khớp lệnh.';
}

function bot07Id142(sym,e){return ['bot07','research142',sym,e.plan.kind,e.plan.side,e.type,e.closed].join(':')}

function bot07Read142(store,sym){try{const m=JSON.parse(store.getItem('b07Research142:'+sym)||'{}');return new Map(Object.entries(m).filter(([k,p])=>['SCALP','SWING'].includes(k)&&p.kind===k&&[1,-1].includes(p.side)&&Number.isFinite(p.closed)&&p.atr>0&&p.entry>0&&p.sl>0&&Array.isArray(p.targets)&&p.targets.length&&p.targets.every(Number.isFinite)&&Array.isArray(p.rrs)&&p.rrs.length===p.targets.length&&p.rrs.every(Number.isFinite)&&Number.isFinite(p.basket)))}catch{return new Map()}}

function bot07Ack142(e){return {...e.plan,closed:e.closed,ended:['SOS','CANCEL'].includes(e.type)}}

async function dispatch141(){
 const now=Date.now();if(busy141||now<after141||!alive()||testBusy07||!fxAutoR125.checked||!window.bot07Relay18?.enabled()||!states.length)return;
 for(let j=0;j<states.length;j++){
  const idx=(cursor141+j)%states.length,st=states[idx],sym=st.p.symbol.value,live=st.priceLive;
  if(!['loading','reading','watch'].includes(st.phase)||!tgSelected07(st)||live?.sym!==sym||!Number.isFinite(live.at)||now-live.at>10000||live.at>now+1000)continue;
  if(st.researchSym142!==sym){let store=null;try{store=localStorage}catch{}st.researchMem142=bot07Read142(store,sym);st.researchSym142=sym}
  const mem=st.researchMem142,save=()=>{try{localStorage.setItem('b07Research142:'+sym,JSON.stringify(Object.fromEntries(mem)))}catch{}};
  const fresh=contextRows13(st);for(const [tf,x] of st.zones)if(bot07Fresh13(x,tf,now,sym))fresh.set(tf,x);
  for(const [tf,x] of fresh)if(!bot07Fresh13(x,tf,now,sym))fresh.delete(tf);
  const cache=st.summary142,valid=cache?.sym===sym&&now-cache.at<=8000;
  for(const kind of ['SCALP','SWING']){
   if(!on141(kind))continue;
   const prev=mem.get(kind);let row=valid?cache.rows.find(r=>r.kind===kind):null,c=row?.candidate;
   if(c&&(!window.b07Direction142?.(c.side,sym)||fresh.get(c.tf)?.closedAt!==c.closed||(c.confirmTF&&fresh.get(c.confirmTF)?.closedAt!==c.confirmClosed)||Math.abs(live.price-cache.price)>.25*fresh.get(c.tf).atr||!bot07Geometry141(c.z,c.side,live.price,fresh.get(c.tf).atr)))row=null;
   const e=bot07Event142(prev,row,fresh,live.price);
   if(!e||(e.type==='SOS'&&!on141('SOS'))||(['UPDATE','CANCEL'].includes(e.type)&&!on141('UPDATE')))continue;
   busy141=true;cursor141=(idx+1)%states.length;
   try{const result=await window.bot07Relay18.send(bot07Id142(sym,e),bot07Text142(sym,e));if(result==='SENT'||result==='DUP'){mem.set(kind,bot07Ack142(e));save();researchStatus141.textContent='R14.2 · '+sym+' '+kind+' '+e.type+' · '+(result==='SENT'?'ĐÃ GỬI':'CHỐNG TRÙNG');after141=Date.now()+2000}}
   catch(err){researchStatus141.textContent='R14.2 · lỗi gửi · thử lại sau';after141=Date.now()+15000}finally{busy141=false}return;
  }
 }
}

export function applyR142(html){
 const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('R142 marker '+a.slice(0,100));return s.replace(a,()=>b)};
 html=one(html,"window.b07Frames1320=sym=>sym?union(cfg[sym]||normalize(null,null,[])):frames.filter(tf=>symbols.some(s=>union(cfg[s]).includes(tf)));","window.b07Direction142=(side,sym)=>!!cfg[sym]?.[side===1?'longOn':'shortOn'];\nwindow.b07Frames1320=sym=>(sym?(window.b07Direction142(1,sym)||window.b07Direction142(-1,sym)):symbols.some(s=>window.b07Direction142(1,s)||window.b07Direction142(-1,s)))?frames.slice():[];");
 html=one(html,"window.b07CanStart1322=sym=>sym?!!cfg[sym]&&union(cfg[sym]).length>0:symbols.some(s=>union(cfg[s]).length>0);","window.b07CanStart1322=sym=>window.b07Frames1320(sym).length>0;");
 const start=html.indexOf('function smartPanel135(st,now){'),end=html.indexOf('function strategyPanelR130(st,now){',start);
 if(start<0||end<start)throw Error('R142 panel missing');
 let p=html.slice(start,end);
 p=one(p,'st.research141=new Map();','st.research141=new Map();st.summary142=null;');
 p=one(p,'for(const tf of st.selected){','const pool142=[],pace142=bot07Pace142(fresh);\n for(const [tf,x142] of fresh){');
 p=one(p,'const x=st.zones.get(tf);','const x=x142;');
 p=one(p,'if(!window.b07Allowed1320?.(side,tf,sym))continue;','if(!window.b07Direction142?.(side,sym))continue;');
 p=p.replaceAll('bot07WallsR132(','bot07Walls142(');
 const call='strategyGroups141.push(bot07Select141(nav141,zones,x,side,live.price,parent,judge));';
 p=one(p,call,call+'pool142.push(...bot07Collect142(nav141,zones,x,side,live.price,parent,judge,fresh,pace142,now,bot07Geometry141));');
 p=one(p,"return out.join('\\n\\n');","st.summary142=bot07Summary142(sym,live.price,now,pool142,fresh.filter(([tf,x])=>x.fxR125),BOT07_FRAMES13.length);return out.join('\\n\\n');");
 html=html.slice(0,start)+p+html.slice(end);
 const wallStart=html.indexOf('function bot07WallsR132('),wallEnd=html.indexOf('function bot07ReviewR132(',wallStart);
 if(wallStart<0||wallEnd<wallStart)throw Error('R142 wall source');
 let walls=html.slice(wallStart,wallEnd).replace('function bot07WallsR132(','function bot07Walls142(');
 walls=one(walls,'if(!(r.span12>=span/4&&r.span12<=span*8))continue;','if(!(r.span12>0))continue;');
 const runtime=[bot07Pace142,bot07Class142,bot07Base142,bot07Collect142,bot07Pick142,bot07Summary142,bot07Table142,bot07Event142,bot07Text142,bot07Id142,bot07Read142,bot07Ack142].map(f=>f.toString()).join('\n')+'\n'+walls;
 html=one(html,'function bot07DecisionR129(e,x,price,ctx){',runtime+'\nfunction bot07DecisionR129(e,x,price,ctx){');
 html=one(html,'if(unified136&&!unified136.dataset.unified136){unified136.dataset.unified136=', 'bot07Table142(pane,st.summary142||{sym:st.p.symbol.value,expected:BOT07_FRAMES13.length});if(unified136&&!unified136.dataset.unified136){unified136.open=false;unified136.dataset.unified136=');
 html=one(html,"unified136.dataset.unified136='1';unified136.open=true;","unified136.dataset.unified136='1';");
 const a=html.indexOf('async function dispatch141(){'),b=html.indexOf('function dispatchR124(){',a);
 if(a<0||b<a)throw Error('R142 dispatch missing');
 html=html.slice(0,a)+dispatch141.toString()+'\n '+html.slice(b);
 html=html.replaceAll('R14.1 ADAPTIVE STRATEGY BRAIN DEV','R14.2 FREE STRATEGY BRAIN DEV').replaceAll('BOT 07 · R14.1 · ADAPTIVE STRATEGY BRAIN','BOT 07 · R14.2 · FREE STRATEGY BRAIN').replaceAll('R14.1 · Cảnh báo nghiên cứu Telegram (bật từng loại) · không đặt lệnh','R14.2 · Bật SCALP / SWING / SOS / UPDATE · không đặt lệnh').replaceAll('Chỉnh LONG / SHORT riêng từng mã ở bảng BOT 07 phía trên.','R14.2 tự đọc 12 khung khi LONG/SHORT được bật; chọn khung cũ chỉ áp dụng cảnh báo legacy.').replaceAll('UNIFIED SUPER BRAIN · cảnh báo nghiên cứu R14.1 tùy chọn Telegram','CHI TIẾT ĐA KHUNG · cảnh báo R14.2 dùng bảng tổng hợp');
 html=one(html,"research141.append(label);","research141.append(label);if(name==='INTRADAY')label.hidden=true;");
 const z={feasible:true,entry:1000,sl:990,low:998,high:1002,targets:[1012,1025],rrs:[.9,2],basket:1.45,touches:4};
 if(bot07Class142(z,5)!=='SCALP'||bot07Class142(z,1)!=='SWING'||bot07Base142({...z,rrs:[-1,2]},1,1001))throw Error('R142 horizon or net geometry');
 const c={kind:'SCALP',tf:'4h',confirmTF:'3m',closed:100,confirmClosed:110,side:1,z,name:'PULLBACK',score:6,eligible:true,near:.1,flow:2,regime:'XU HƯỚNG',reason:'fixture'};
 if(bot07Pick142([c],'SCALP',1001).candidate!==c||bot07Pick142([c,{...c,side:-1,score:5}],'SCALP',1001).candidate)throw Error('R142 strategy selection');
 const fresh=new Map([['4h',{atr:10,closedAt:100}],['3m',{atr:3,closedAt:110}]]),row={candidate:c};
 const ev=bot07Event142(null,row,fresh,1001);
 if(ev?.type!=='CONFIRMED'||bot07Event142(bot07Ack142(ev),row,fresh,1001)||!bot07Id142('BTCUSDT',ev).includes(':SCALP:')||!bot07Text142('BTCUSDT',ev).startsWith('BTCUSDT\nR14.2'))throw Error('R142 event');
 console.log('R14.2 free horizon, geometry, opposing candidate and alert identity fixtures passed.');
 return html;
}
