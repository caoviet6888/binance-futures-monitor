;(()=>{
 const wide=matchMedia('(min-width:1100px)'),doc=document.documentElement
 const by=id=>document.getElementById(id)
 const read=k=>{try{return localStorage.getItem('vr.pc1.'+k)}catch{return null}}
 const save=(k,v)=>{try{localStorage.setItem('vr.pc1.'+k,v)}catch{}}
 const bar=document.createElement('header')
 bar.id='pcDesk'
 bar.innerHTML=`<div class="pcLine"><strong><svg width="27" height="27" viewBox="0 0 28 28" aria-hidden="true"><path d="M5 4v20m9-18v15m9-20v17" stroke="currentColor" stroke-width="2"/><path d="M5 10v10m9-11v7m9-11v6" stroke="currentColor" stroke-width="6"/></svg>VIET ROBOT <small>PC V1.1</small></strong>
 <form><input aria-label="Mã hợp đồng PC" maxlength="26" autocomplete="off" spellcheck="false" required><select aria-label="Khung biểu đồ PC"></select><button class="pcAccent">Mở biểu đồ</button></form>
 <div class="pcQuick"></div><span class="pcSpace"></span>
 <button data-expand>Phóng to</button><button data-grid>Chỉ xem bot</button><button data-lockpc>Khóa</button></div>
 <nav aria-label="Điều hướng BOT"><button data-go="top">Tổng quan</button><span>BOT</span></nav>
 <output hidden></output>`
 const $=s=>bar.querySelector(s),nav=$('nav'),input=$('input'),tf=$('select')
 const rail=document.createElement('div')
 rail.id='pcDivider';rail.tabIndex=0;rail.role='separator'
 rail.setAttribute('aria-label','Độ rộng bảng bot');rail.setAttribute('aria-orientation','vertical')
 const boot=()=>{document.body.append(bar,rail)}
 boot()
 const frames=['1m','3m','5m','15m','30m','1h','2h','4h','6h','8h','12h','1d']
 frames.forEach(x=>tf.add(new Option(x,x)))
 tf.value=frames.includes(read('tf'))?read('tf'):'15m'
 const symbol=s=>/^[A-Z0-9_]{2,22}(?:USDT)?$/.test(s)?s.endsWith('USDT')?s:s+'USDT':''
 input.value=symbol(read('coin')||'')||'BTCUSDT'
 let messageTimer
 function message(s){
  clearTimeout(messageTimer);$('output').textContent=s;$('output').hidden=false
  messageTimer=setTimeout(()=>$('output').hidden=true,3300)
 }
 const targets={...Object.fromEntries(['01','02','03','04','05','06','07'].map(k=>[k,'[data-bot-r46="'+k+'"]'])),
 '09':'#vrBot09TradFi52','10':'#vietBot10R148','13':'#vietBot13','14':'#vietBot14','Kết quả':'#main07R1Results','Dòng tiền':'#vietFlowAudit'}
 function add(parent,text,click){
  const button=document.createElement('button');button.type='button';button.textContent=text
  button.onclick=click;parent.append(button);return button
 }
 function jump(id){
  const el=id==='top'?null:document.querySelector(targets[id])
  if(id!=='top'&&!el)return message('Chưa tải mục '+id)
  expand(false)
  if(el?.closest('[data-fold1321="1"]'))by('vr1321fold')?.click()
  for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-current',String(b.dataset.go===id))
  if(!el){window.scrollTo(0,0);return}
  if(el.matches('details'))el.open=true
  requestAnimationFrame(()=>{
   if(!el.getClientRects().length)return message('Mục này đang ẩn trong cấu hình bot')
   window.scrollTo(0,window.scrollY+el.getBoundingClientRect().top-111)
   el.animate([{outline:'2px solid #5ee7bc'},{outline:'2px solid transparent'}],{duration:1200})
  })
 }
 for(const id of ['01','02','03','04','05','06','07','09','10','13','14','Kết quả','Dòng tiền'])
  add(nav,id,()=>jump(id)).dataset.go=id
 $('[data-go="top"]').onclick=()=>jump('top')
 const status=document.createElement('span')
 status.className='pcState';nav.append(status)
 function mark(){
  const txt=by('vr249state')?.textContent||''
  const bot=by('vietBot14')?.querySelector('[data-state36]')?.textContent
  status.textContent=bot?'B14 · '+bot:txt.slice(0,42)
  status.title=txt
 }
 setInterval(()=>{if(wide.matches&&!document.hidden)mark()},2000)
 function expand(full){
  doc.classList.toggle('pcFull',full)
  $('[data-expand]').textContent=full?'Chia đôi':'Phóng to'
 }
 function open(){
  const coin=symbol(input.value.trim().toUpperCase().replace(/[ /-]/g,''))
  if(!coin)return message('Nhập mã như BTCUSDT')
  if(!window.r148IndependentViewer?.open(coin,tf.value))return message('Chưa mở được V190. Hãy thử lại.')
  input.value=coin;save('coin',coin);save('tf',tf.value);save('layout','chart')
 }
 $('form').onsubmit=e=>{e.preventDefault();open()}
 for(const sym of ['BTC','ETH','XAU'])add($('.pcQuick'),sym,()=>{input.value=sym;open()})
 $('[data-lockpc]').onclick=()=>by('vrGlobalLockBarR6')?.querySelector('[data-lock]')?.click()
 $('[data-expand]').onclick=()=>{
  if(!by('r148IndependentChart'))open()
  if(by('r148IndependentChart'))expand(!doc.classList.contains('pcFull'))
 }
 $('[data-grid]').onclick=()=>{
  if(by('r148IndependentChart')){window.r148IndependentViewer.close();save('layout','bots')}
  else open()
 }
 function sync(){
  const shown=!!by('r148IndependentChart')?.open
  if(!shown)expand(false)
  doc.classList.toggle('pcChart',shown)
  $('[data-grid]').textContent=shown?'Chỉ xem bot':'Chia đôi'
 }
 new MutationObserver(sync).observe(document.body,{childList:true})
 let width=Number(read('widthV11'))||0
 function size(w,commit=false){
  const min=370,max=Math.max(min,Math.min(innerWidth*.59,innerWidth-580))
  width=Math.round(Math.min(max,Math.max(min,w||Math.min(480,innerWidth*.27))))
  doc.style.setProperty('--pc-left',width+'px')
  for(const [k,n] of Object.entries({min,max:Math.floor(max),now:width}))rail.setAttribute('aria-value'+k,n)
  if(commit)save('widthV11',width)
 }
 rail.onpointerdown=e=>rail.setPointerCapture(e.pointerId)
 rail.onpointermove=e=>{if(rail.hasPointerCapture(e.pointerId))size(e.clientX)}
 rail.onpointerup=e=>{size(e.clientX,true);rail.releasePointerCapture(e.pointerId)}
 rail.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();size(width+(e.key==='ArrowLeft'?-24:24),true)}}
 rail.ondblclick=()=>size(0,true)
 addEventListener('resize',()=>size(Number(read('widthV11'))||0))
 function init(){
  size(width)
  const v=window.r148IndependentViewer
  if(!v)return
  const pane=v.panes()[0],host=by('r148IndependentChart')
  if(host&&host.matches(':modal')===wide.matches){
   input.value=pane?.symbol.value||input.value;tf.value=pane?.tf.value||tf.value;v.close()
   if(!wide.matches)open()
  }
  if(wide.matches&&!by('r148IndependentChart')&&read('layout')!=='bots'&&!doc.classList.contains('vrPasswordModalR6'))open()
  sync();mark()
 }
 wide.addEventListener('change',init)
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init()
})()
;(()=>{
 const wide=matchMedia('(min-width:1100px)')
 const find=(root,sel)=>root.querySelector(sel)
 function setup(cell){
  const run=find(cell,'.vr274run')
  if(!run||find(cell,'.pcPick'))return
  const main=cell.dataset.botR46==='01'
  const quick=document.createElement('button')
  quick.type='button';quick.className='pcPick';quick.hidden=true
  run.after(quick)
  function sides(){
   return ['long','short'].map((side,i)=>{
    const toggle=find(cell,main?'[data-toggle="'+side+'"]':'.vr267direction[data-side="'+(i?-1:1)+'"]')
    const grid=find(cell,(main?'[data-main-r3-directions] details':'.r46side')+'[data-side="'+side+'"]')
    const buttons=grid?[...grid.querySelectorAll('button[aria-pressed]:not([data-toggle])')]:[]
    return {side,grid,btn:buttons.find(b=>b.dataset.tf==='15m'||b.textContent.trim()==='M15'),picked:buttons.some(b=>b.getAttribute('aria-pressed')==='true'),enabled:toggle?.getAttribute('aria-pressed')==='true'}
   }).filter(x=>x.enabled)
  }
  function refresh(){
   const rows=sides()
   const visible=wide.matches&&run.dataset.running==='false'&&run.dataset.ready==='false'&&rows.length&&rows.every(x=>x.btn&&!x.picked)
   quick.hidden=!visible
   const label='Chọn M15 cho '+rows.map(x=>x.side.toUpperCase()).join(' + ')
   if(quick.textContent!==label)quick.textContent=label
  }
  quick.onclick=()=>{
   const rows=sides()
   if(run.dataset.running==='true'||rows.some(x=>x.picked||!x.btn))return
   for(const row of rows)row.btn.click()
   refresh()
   run.focus({preventScroll:true})
  }
  run.addEventListener('click',()=>{
   if(!wide.matches||run.dataset.running==='true'||run.dataset.ready==='true')return
   const config=find(cell,'.vr1321config')
   if(!config)return
   if(cell.closest('[data-fold1321="1"]'))document.getElementById('vr1321fold')?.click()
   config.open=true
   const missing=find(cell,'.vr276status')?.textContent||''
   for(const el of cell.querySelectorAll('.vr273frames'))el.open=el.matches('.vr274groupPicker')?missing.includes('nhóm mã'):true
   const rows=sides()
   for(const row of rows)if(row.grid&&!row.picked)row.grid.open=true
   if(!rows.length&&main)for(const box of cell.querySelectorAll('[data-main-r3-directions] details'))box.open=true
   cell.scrollIntoView({block:'start'})
  })
  const changes=new MutationObserver(records=>{
   if(records.some(r=>r.oldValue!==r.target.getAttribute(r.attributeName)))refresh()
  })
  changes.observe(cell,{subtree:true,attributes:true,attributeOldValue:true,attributeFilter:['data-ready','data-running','aria-pressed']})
  wide.addEventListener('change',refresh)
  refresh()
 }
 document.addEventListener('click',e=>{
  if(wide.matches&&e.target.closest?.('#bot07StartDock')&&window.b07CanStart1322?.()===false){
   const dock=document.getElementById('bot07LaunchDock')
   const first=dock?.querySelector('.b1320pick details')
   if(first){first.open=true;dock.scrollIntoView({block:'start'})}
  }
 },true)
 function init(){
  const root=document.getElementById('vr249controls')
  if(!root||root.inert||!find(root,'[data-main-r3-directions]'))return false
  root.querySelectorAll('.vr267botCell[data-bot-r46]').forEach(setup)
  return true
 }
 if(!init()){
  const observer=new MutationObserver(()=>{if(init())observer.disconnect()})
  observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['inert']})
 }
})()
