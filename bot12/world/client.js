const W=id=>document.getElementById('w'+id)
const el=(tag,txt,cls)=>{const x=document.createElement(tag);if(txt!=null)x.textContent=txt;if(cls)x.className=cls;return x}
const fmt=v=>v.toLocaleString('en-US',{maximumFractionDigits:5})
const data={...seed},fresh={},attempt={}
let group='Nổi bật',active='XAUUSDT',period=1,busy=false,last=0
const options=['Nổi bật','Vàng','Dầu','CK Mỹ','USD','Tất cả']
const filtered=()=>instruments.filter((x,i)=>group==='Tất cả'||(group==='Nổi bật'?i<8:x[2]===group))
const clock=(t,h)=>h?new Date(t).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'}):new Date(t).toLocaleDateString('vi-VN',{timeZone:'UTC'})
function plot(rows,big){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),line=document.createElementNS(svg.namespaceURI,'polyline')
 const prices=rows.map(y=>y[1]),m=Math.min(...prices),max=Math.max(...prices),w=big?760:220,h=big?120:42
 svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.setAttribute('preserveAspectRatio','none')
 if(big)svg.id='wc'
 line.setAttribute('points',prices.map((v,i)=>[w*i/(prices.length-1),h-4-(v-m)/(max-m||1)*(h-8)].join(',')).join(' '))
 line.setAttribute('stroke',prices.at(-1)>=prices[0]?'#67e0c6':'#ff9f92');line.setAttribute('fill','none');line.setAttribute('stroke-width','2');line.setAttribute('vector-effect','non-scaling-stroke')
 svg.append(line);return svg
}
const refs={hour:[],day:[]},validRefs={hour:false,day:false}
let lastRef=0
async function loadRef(key,tf){
 try{
 let res
 try{res=await fetch('https://fapi.binance.com/fapi/v1/klines?symbol=BTCUSDT&interval='+tf+'&limit=100',{signal:AbortSignal.timeout(13000),credentials:'omit'})
 if(!res.ok)throw Error()}catch{
 if(!document.getElementById('trendPanel'))throw Error()
 res=await fetch('/market?symbol=BTCUSDT&interval='+tf,{signal:AbortSignal.timeout(10000)})}
 if(!res.ok)throw Error()
 const bars=await res.json()
 const pts=bars.filter(r=>+r[6]<Date.now()).map(r=>[+(key==='hour'?r[6]:r[0]),+r[4]])
 if(pts.length<21||pts.some(([t,v],i)=>!Number.isFinite(t+v)||v<=0||i&&t<=pts[i-1][0]))throw Error()
 refs[key]=pts;validRefs[key]=true
 }catch{validRefs[key]=false}
}
function compare(k){
 const h=contract(k),key=h?'hour':'day',step=h?3600000:86400000
 if(!fresh[k]||!validRefs[key]||Date.now()-data[k].at(-1)[0]>(h?7200000:['DTWEXBGS','DEXKOUS'].includes(k)?14*step:7*step))return null
 return relation(data[k],refs[key],step)
}
function labelR(a){
 if(!a)return 'Chờ dữ liệu đối chiếu'
 if(a.r===null)return 'Chưa đủ mẫu hợp lệ ('+a.n+')'
 return 'BTC  r = '+(a.r>0?'+':'')+a.r.toFixed(2)+' · '+a.n+' cặp'
}
function discuss(){
 const groups=[['Vàng',['XAUUSDT']],['Dầu',['CLUSDT','BZUSDT']],['CK Mỹ',['SPYUSDT','QQQUSDT']],['USD',['USDJPYUSDC','EURUSDUSDC']]]
 const main=document.getElementById('chiefGlobal'),box=W('drivers')
 const against=[],aligned=[],weak=[],absent=[]
 box.replaceChildren()
 for(const [name,keys] of groups){
 const eligible=keys.map(k=>[k,compare(k)]).filter(([k,v])=>v&&v.r!==null&&v.time===refs.hour.at(-1)?.[0])
 const pool=eligible.filter(([,v])=>Math.abs(v.r)>=.35&&Math.abs(v.move)>.0001&&Math.abs(v.btc)>.0001)
 const votes=pool.map(([,v])=>Math.sign(v.r*v.move*v.btc))
 let text='Chưa đủ mẫu',c='mute'
 if(!eligible.length)absent.push(name)
 else if(!votes.length||votes.some(v=>v!==votes[0])){weak.push(name);text='Yếu / trái chiều'}
 else if(votes[0]>0){aligned.push(name);text='Phù hợp';c='wpos'}
 else{against.push(name);text='Lệch quan hệ';c='warn'}
 const tile=el('button');tile.append(el('small',name),el('span',text,c),el('small',eligible.length?eligible.map(([k,v])=>k.replace(/USD[TC]$/,'')+' '+v.r.toFixed(2)).join(' · '):'—'))
 tile.onclick=()=>{group=name;active=eligible[0]?.[0]||keys[0];render();W('focus').scrollIntoView({block:'nearest'})}
 box.append(tile)
 }
 const t=[against.length?'Lệch quan hệ gần đây với BTC: '+against.join(', '):'',aligned.length?'Phù hợp: '+aligned.join(', '):'',weak.length?'Chưa rõ: '+weak.join(', '):'',absent.length?'Thiếu mẫu: '+absent.join(', '):''].filter(Boolean).join(' · ')
 if(main){main.textContent='GLOBAL · BTC H1  |  '+t;main.className=against.length?'yellow':'mute'}
}

function render(){
 discuss()
 W('filters').replaceChildren(...options.map(g=>{const a=el('button',g);a.setAttribute('aria-pressed',g===group);a.onclick=()=>{group=g;active=filtered()[0][0];render()};return a}))
 const tiles=W('tiles');tiles.replaceChildren()
 for(const [k,name,category,unit] of filtered()){
 const rows=data[k],hourly=contract(k),[t,v]=rows.at(-1),diff=movement(rows,period,hourly)
 const age=Date.now()-t,old=age>(hourly?7200000:['DTWEXBGS','DEXKOUS'].includes(k)?14*86400000:7*86400000)
 const status=!fresh[k]?'Bản lưu':old?'Dữ liệu cũ':'Đã tải'
 const type=hourly?'HĐ '+k:'FRED · '+k
 const change=diff===null?'Thiếu mẫu':(diff>0?'+':'')+diff.toFixed(2)+'% / '+period+(hourly?' giờ':' kỳ')
 const color=diff>0?'wpos':diff<0?'wneg':''
 const relationNow=compare(k)
 const tile=el('button');tile.setAttribute('aria-pressed',active===k);tile.onclick=()=>{active=k;render();W('focus').scrollIntoView({block:'nearest'})}
 tile.append(el('span',name),el('small',type),el('strong',fmt(v)),el('span',change,color),plot(rows,false),el('small',labelR(relationNow)),el('small',status+' · '+clock(t,hourly),status==='Đã tải'?'':'warn'));tiles.append(tile)
 if(k===active){
 const head=el('div',null,'wline'),foot=el('div',null,'wline'),vals=rows.map(y=>y[1])
 head.append(el('strong',name+' · '+fmt(v)+' '+unit),el('span',change,color))
 const link=el('a',type+' ↗');link.target='_blank';link.rel='noopener noreferrer';link.href=hourly?'https://www.binance.com/en/futures/'+k:'https://fred.stlouisfed.org/series/'+k
 foot.append(el('small',rows.length+(hourly?' nến H1':' kỳ')+' · Thấp '+fmt(Math.min(...vals))+' / Cao '+fmt(Math.max(...vals))),link)
 W('focus').replaceChildren(head,el('small',status+' · '+clock(t,hourly)+(hourly?' · Hợp đồng vĩnh cửu':' · Số liệu theo ngày'),status==='Đã tải'?'':'warn'),plot(rows,true),el('small',labelR(relationNow)+(relationNow?.r!=null?(Math.abs(relationNow.r)<.35?' · Tương quan yếu':relationNow.r>0?' · Đồng biến':' · Nghịch biến'):'')),foot)
 }
 }
 const n=instruments.filter(([k])=>fresh[k]).length
 W('status').textContent=(busy?'Đang cập nhật… ':last?'Lần kiểm tra '+new Date(last).toLocaleTimeString('vi-VN')+' · ':'')+n+'/'+instruments.length+' nguồn đã tải. '+(n<instruments.length?'Mục chưa tải dùng bản lưu theo ngày ghi trên thẻ.':'')
}
async function refresh(force=false){
 if(busy||!force&&(document.hidden||!W('auto').checked))return
 const list=instruments.map(x=>x[0]).filter(k=>force||!attempt[k]||Date.now()-attempt[k]>=(contract(k)?300000:3600000))
 if(!list.length){render();return}
 const loads=[]
 if(force||Date.now()-lastRef>=300000){lastRef=Date.now();loads.push(loadRef('hour','1h'),loadRef('day','1d'))}
 busy=true;W('reload').disabled=true;render()
 async function load(){
 while(list.length){
 const k=list.shift(),h=contract(k),local=!document.getElementById('trendPanel'),url=h?'https://fapi.binance.com/fapi/v1/klines?symbol='+k+'&interval=1h&limit=100':local?'https://fred.stlouisfed.org/graph/fredgraph.csv?id='+k:'/global?id='+k
 try{
 const r=await fetch(url,{signal:AbortSignal.timeout(20000),credentials:local||h?'omit':'same-origin'})
 if(!r.ok)throw Error()
 const rows=h?parseHourly(await r.json(),Date.now()):local?parseDaily(await r.text()):await r.json()
 if(!Array.isArray(rows)||rows.length<2||rows.at(-1)[0]<data[k].at(-1)[0]||rows.at(-1)[0]>Date.now())throw Error()
 data[k]=rows;fresh[k]=true
 }catch{
 fresh[k]=false
 if(h&&!local)try{
 const r=await fetch('/global?id='+k,{signal:AbortSignal.timeout(10500)})
 if(r.ok){const rows=await r.json();if(rows.at(-1)[0]>=data[k].at(-1)[0]){data[k]=rows;fresh[k]=true}}
 }catch{}
 }
 attempt[k]=Date.now();render()
 }}
 try{await Promise.all([...loads,...Array.from({length:5},load)])}finally{last=Date.now();busy=false;W('reload').disabled=false;render()}
}
W('reload').onclick=()=>refresh(true);W('span').onchange=()=>{period=Number(W('span').value);render()}
W('auto').onchange=()=>refresh();document.addEventListener('visibilitychange',()=>refresh());setInterval(()=>refresh(),60000)
render();refresh()
