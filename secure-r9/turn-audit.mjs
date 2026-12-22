export function turnAudit(){
 const root=document.createElement('details'),latest=new Map(),history=[]
 root.id='turnAudit23'
 root.style.cssText='grid-column:1/-1;padding:10px;color:#e4effc;background:#122638;border:1px solid #385069;border-radius:11px;min-width:0;font:13px/1.55 system-ui'
 root.innerHTML=`<summary style="color:#80ecd3;cursor:pointer;font-weight:bold">BOT 02 / 03 · Nhật ký tín hiệu Futures</summary>
 <small>02 · MACD ≥ 0,5 ATR và DIF quay đầu<br>03 · EMA ≥ 1 ATR, ≥ 0,3% và EMA9 quay đầu</small>
 <div style="display:flex;gap:4px;flex-wrap:wrap;margin:7px 0"><input type="search" placeholder="BTC, ETH…" aria-label="Mã kiểm tra" style="width:95px">
 <input placeholder="15m, 1h…" aria-label="Khung kiểm tra" style="width:85px"><select aria-label="Bot kiểm tra"><option value="">02 + 03</option><option>02</option><option>03</option></select></div>
 <b>Gần nhất theo mã và khung</b><div data-latest></div>
 <b>Lịch sử thay đổi</b><div data-history></div>
 <small>Giữ 2.000 trạng thái và 1.000 thay đổi trong tab. Mỗi danh sách hiện tối đa 50 dòng. Độ tách là cực đại trong vòng. AI chỉ đánh giá.</small>`
 const [symbol,frame,bot]=root.querySelectorAll('input,select')
 function render(){
  if(!root.open||document.hidden)return
  const term=symbol.value.trim().toUpperCase().replace('/',''),tf=frame.value.trim().replace(/^(m|h|d)(\d+)$/i,'$2$1').replace(/p$/,'m')
  const match=r=>r.sym.includes(term)&&(!tf||r.tf.toLowerCase()===tf.toLowerCase())&&(!bot.value||r.bot===bot.value)
  for(const [name,records] of [['latest',Array.from(latest.values())],['history',history]]){
   const pane=root.querySelector('[data-'+name+']')
   pane.style.cssText='max-height:240px;overflow:auto;margin:5px 0;white-space:pre-line;overflow-wrap:anywhere'
   const rows=records.filter(match).sort((a,b)=>b.time-a.time).slice(0,50)
   pane.textContent=rows.map(r=>new Date(r.time).toLocaleTimeString('vi-VN')+' · B'+r.bot+' '+r.sym+' '+r.tf+' '+r.dir+'\n'+r.reason+r.detail).join('\n\n')||'Chưa ghi nhận lượt quét phù hợp trong tab này.'
  }
 }
 function add(id,key,reason,side,depth,pct){
  const [sym,tf]=key.split(' '),code=id==='macd'?'02':'03',k=code+' '+key
  const old=latest.get(k),time=Date.now()
  const dir=side===1?'LONG':side===-1?'SHORT':''
  const changed=!old||old.reason!==reason||old.dir!==dir
  if(!changed&&time-old.time<1000)return
  const detail=Number.isFinite(depth)?' · '+depth.toFixed(3)+' ATR'+(Number.isFinite(pct)?' · '+pct.toFixed(3)+'%':''):''
  const row={sym,tf,bot:code,dir,reason,time,detail}
  latest.delete(k);latest.set(k,row)
  if(latest.size>2000)latest.delete(latest.keys().next().value)
  if(changed){history.push(row);if(history.length>1000)history.shift()}
 }
 function mount(){
  if(!root.isConnected)document.querySelector('#vr249controls .vr249grid')?.after(root)
 }
 root.oninput=render;root.ontoggle=render
 mount();setInterval(()=>{mount();render()},3000)
 return add
}

export function installTurnAudit(html){
 function swap(from,to){
  if(html.split(from).length!==2)throw Error('Turn audit anchor '+from)
  html=html.replace(from,()=>to)
 }
 const marker='function evalEma265b(key,item,id){'
 swap(marker,`var writeTurn23;
 try{writeTurn23=(${turnAudit.toString()})()}catch{}
 function trackTurn23(id,key,z,diag={},why){
  try{
   if(!writeTurn23)return;
   const [sym,tf]=key.split(' ');
   let reason=why||diag.reason||'Chờ dữ liệu LIVE';
   if(!why&&z){
    const token=['dual-h3-v3',id,sym,tf,z.side,z.waveAt].join(':');
    reason=!dirTFAllowedR44(id,z.side,tf)?'Đang tắt chiều này':
     !route274(id,sym,tf)?'Ngoài nhóm quét':
     !q('vr234tg').checked||!alertPrefs249.has(id)?'Telegram đang tắt':
     !validRelayKey()?'Chưa kết nối Telegram':
     earlySeenR178.has(token)||wasSent237(token)?'Đã báo vòng này':'Đạt kỹ thuật · chờ kiểm tra gửi';
   }
   writeTurn23(id,key,reason,z?.side??diag.side,diag.depth??z?.depth183,id==='ema'?(diag.pct??z?.pct184):null);
  }catch{}
 }
 `+marker)
 swap("if(!snap){count256('EMA',","if(!snap){trackTurn23('ema',key,null,{reason:'Thiếu nến LIVE'});count256('EMA',")
 const ema='const result=emaPreSignal265b(item.closed252,snap,now,atr);'
 swap(ema,ema+"trackTurn23('ema',key,result.out[0],result.diag||{reason:result.audit[0]});")
 const mac='const {out,late}=indicators253(item.closed252,qv,now,tf,atr,false,m,false);'
 swap(mac,mac.replace('out,late','out,late,diag')+"if(m)trackTurn23('macd',key,out[0],diag);")
 for(const [test,reason] of [['if(!qv||now-qv.at>5000||qv.at>now+1000){','Giá LIVE thiếu hoặc cũ'],['if(!liveBar252(item.closed252,qv,now,tf)){','Chờ đồng bộ nến mới']]){
  swap(test+'if(item.selected252)',test+"if(item.selected252&&mask273.has('macd'))trackTurn23('macd',key,null,{reason:'"+reason+"'});if(item.selected252)")
 }
 const send='Promise.resolve().then(()=>sendRelay(key,msg)).then(()=>{\n   earlySeenR178.add(key);'
 swap(send,send.replace('.then(()=>{\n',".then(ack=>{\n   if(x.turn&&typeof trackTurn23==='function')trackTurn23(id,x.z.sym+' '+x.z.tf,x.z,{},ack?.duplicate?'Máy chủ đã báo vòng này':'Máy chủ nhận gửi');\n"))
 const fail="}).catch(e=>{earlyWarningR178.retryUntil=Date.now()+60000;coreFaultR179('TG R182 '+id,e);"
 swap(fail,fail.replace("earlyWarningR178.retryUntil=","if(x.turn&&typeof trackTurn23==='function')trackTurn23(id,x.z.sym+' '+x.z.tf,x.z,{},'Gửi Telegram lỗi · chờ thử lại');earlyWarningR178.retryUntil="))
 return html
}
