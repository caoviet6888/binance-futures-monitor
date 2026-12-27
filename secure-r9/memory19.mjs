// Closed-bar event stream. Archive timestamps always refer to the bar where information became available.
export function memory19(){
 const dir=s=>s>0?'LONG':s<0?'SHORT':'CHỜ',fmt=v=>v.toFixed(2)
 const fresh=()=>({w:[],zones:[null,null],trades:[null,null],pending:[],events:[],learn:{},n:0,total:0,win:0,miss:0,net:0})
 function roll(st,b,mode='online'){
  const w=st.w
  if(w.length&&b.t!==w.at(-1).T+1)throw Error('Nến gián đoạn')
  const emit=(type,s,y,data={})=>st.events.push({type,s,y,t:b.t,at:b.T,...data})
  if(w.length===20){
   const last=w[19],atr=w.slice(6).reduce((n,a,j)=>n+Math.max(a.h-a.l,Math.abs(a.h-w[j+5].c),Math.abs(a.l-w[j+5].c)),0)/14
   const avg=w.reduce((n,a)=>n+a.v,0)/20
   const rv=avg?b.v/avg:0,d=b.v?b.cv/b.v:0
   for(const q of st.pending){
    const k=q.s>0?'l':'h'
    if(st.n-q.i<=2&&q.s*(b[k]-q.edge)<=0)q.valid=false
    if(st.n-q.i===5){
     const ok=q.valid&&q.s*(b.c-q.price)>=q.atr
     if(mode!=='test'&&mode!=='seed'){
      const bucket=st.learn[q.tag]??=[0,0]
      bucket[0]++;bucket[1]+=+ok
     }
     if(ok&&!q.entered){
      st.miss++;emit('miss',q.s,b.c,{origin:q.t,edge:q.edge})
     }
    }
   }
   st.pending=st.pending.filter(q=>st.n-q.i<5)
   for(const [j,s] of [1,-1].entries()){
    const k=s>0?'l':'h',edge=b[k],wick=s*((s>0?Math.min(b.o,b.c):Math.max(b.o,b.c))-edge)/(b.h-b.l||1)
    const level=s*Math.min(...w.slice(-12).map(a=>s*a[k]))
    const dist=s*(edge-level),delta=s*d,near=dist<=.2*atr
    const tag=[s,+(dist<0),+(wick>=.35),+(rv>=1.2),+(delta>0)].join('/')
    const trade=st.trades[j]
    let busy=!!trade
    if(trade){
     const stop=s*(edge-trade.sl)<=0,target=s*((s>0?b.h:b.l)-trade.tp)>=0
     const gapSL=s*(b.o-trade.sl)<=0,gapTP=s*(b.o-trade.tp)>=0
     if(stop||target||st.n-trade.i>=6){
      const exit=gapSL||gapTP?b.o:stop?trade.sl:target?trade.tp:b.c
      const net=(s*(exit-trade.entry)-.0006*(exit+trade.entry))/Math.abs(trade.entry-trade.sl)
      emit(net>0?'win':'loss',s,exit,{net,origin:trade.t,why:gapSL?'SL':gapTP?'TP':stop?'SL':target?'TP':'6 nến'})
      st.total++;st.win+=+(net>0);st.net+=net;st.trades[j]=null
     }
    }
    if(near&&atr>0&&s*(edge-last[k])<0&&s*(edge-w[18][k])<0)
     st.pending.push({i:st.n,t:b.t,price:b.c,edge,atr,tag,s,valid:true,entered:busy})
    if(busy||!(atr>0))continue
    let z=st.zones[j]
    if(z&&(st.n-z.i>6||s*(b.c-z.level)<-z.a*.65)){
     emit('cancel',s,b.c,{origin:z.t});st.zones[j]=z=null
    }
    if(!z&&dist<=.65*atr&&dist>=-atr&&s*(b.c-level)>=-.65*atr){
     z=st.zones[j]={t:b.t,i:st.n,level,a:atr,stage:1,edge}
     emit('near',s,level)
    }
    if(!z)continue
    const gap=s*(edge-z.level)
    if(z.stage===1&&gap<=.2*z.a){
     z.stage=2;z.touch=b.t;z.edge=edge;emit('touch',s,edge,{level:z.level})
    }
    if(z.stage<2)continue
    if(s*(edge-z.edge)<0){z.edge=edge;z.stage=2}
    if(z.stage===2&&s*(b.c-z.level)>0&&(wick>=.35||gap<0||rv>=1.3&&delta<-.1)){
     z.stage=3;z.tag=tag;z.reaction=b.t;emit('reaction',s,b.c,{origin:z.touch})
    }
    if(z.stage===3&&delta>0&&delta>s*(last.v?last.cv/last.v:0)&&s*(b.c-last.c)>0){
     z.stage=4;z.turn=b.t;z.trigger=s>0?b.h:b.l;emit('turn',s,b.c,{origin:z.touch})
    }
    if(z.stage!==4||s*(b.c-z.trigger)<=0||delta<=0||mode==='seed')continue
    const entry=b.c,sl=z.edge-s*.18*z.a,risk=s*(entry-sl),tp=entry+s*2.5*risk
    const rr=(2.5*risk-.0006*(entry+tp))/(risk+.0006*(entry+sl))
    const [n,h]=st.learn[z.tag]||[0,0]
    if(!(risk>0&&Math.min(sl,tp)>0&&rr>=1.5)){z.reason='R/R thấp';continue}
    if(n>=12&&h/n<.1){z.reason='Mẫu yếu '+h+'/'+n;continue}
    const a=st.trades[j]={i:st.n,t:b.t,entry,sl,tp,rr,n,h,origin:z.touch}
    emit('entry',s,entry,a)
    st.zones[j]=null
    for(const q of st.pending)if(q.s===s&&q.t>=z.touch)q.entered=true
   }
  }
  w.push(b);if(w.length>20)w.shift();st.n++
  if(st.events.length>1200)st.events.splice(0,200)
 }
 function train(rows,cut=Math.floor(.75*rows.length)){
  const a=fresh()
  for(let i=0;i<cut;i++)roll(a,rows[i],'train')
  // Do not carry unresolved labels, prior setups or open trades into the holdout.
  const b=fresh();b.learn=a.learn;b.w=a.w.slice()
  for(let i=cut;i<rows.length;i++)roll(b,rows[i],'test')
  return b
 }
 function raw(rows,step,end){
  if(!Array.isArray(rows))throw Error('Sai định dạng')
  const data=rows.map(r=>({t:+r[0],T:+r[6],o:+r[1],h:+r[2],l:+r[3],c:+r[4],v:+r[5],cv:2*r[9]-r[5]}))
  if(data.some((b,i)=>!Object.values(b).every(Number.isFinite)||b.t!==end-(data.length-i)*step||b.T!==b.t+step-1||b.l<=0||b.l>Math.min(b.o,b.c)||b.h<Math.max(b.o,b.c)||b.v<0||Math.abs(b.cv)>b.v+1e-7))throw Error('Dữ liệu thiếu hoặc lệch giờ')
  return data
 }
 function compact({t,T,o,h,l,c,v,cv}){return {t,T,o,h,l,c,v,cv}}
 const jobs=new Map()
 let db,loading=false,next=0
 function storage(key,val){
  if(!db)db=new Promise((resolve,reject)=>{
   const req=indexedDB.open('viet14.memory19',1)
   req.onupgradeneeded=()=>req.result.createObjectStore('frames')
   req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
  })
  return db.then(d=>new Promise((resolve,reject)=>{
   const tr=d.transaction('frames',val?'readwrite':'readonly'),store=tr.objectStore('frames')
   const r=val?store.put(val,key):store.get(key)
   tr.oncomplete=()=>resolve(r.result);tr.onabort=()=>reject(tr.error)
  }))
 }
 function save(j){
  storage(j.key,{rows:j.rows,state:j.state,report:j.report,start:j.start,limit:j.limit,ended:j.ended}).catch(()=>j.warn='Chỉ lưu trong tab')
 }
 function sync(key,symbol,f,R){
  let j=jobs.get(key)
  if(!j){
   j={key,symbol,f,limit:10000,step:R.at(-1).T+1-R.at(-1).t,rows:[],state:fresh(),ready:false}
   jobs.set(key,j)
   storage(key).then(data=>{if(data?.rows?.length&&data.state?.w)Object.assign(j,data)}).catch(()=>j.warn='Chỉ lưu trong tab').finally(()=>j.ready=true)
  }
  if(!j.ready)return j
  const end=j.rows.at(-1)?.T??-1
  if(j.err==='Chờ đồng bộ nến'&&end<=R.at(-1).T)j.err=null
  if(end===R.at(-1).T&&j.report){j.gap=false;return j}
  const freshRows=R.filter(b=>b.T>end).map(compact)
  if(end>R.at(-1).T){j.err='Chờ đồng bộ nến';return j}
  if(end>=0&&freshRows.length&&freshRows[0].t!==end+1){
   j.gap=true;return j
  }
  j.gap=false
  if(!j.rows.length){
   j.rows=freshRows;j.start=j.rows.at(-1).T+1
   j.report=train(j.rows)
   j.state.w=j.rows.slice(-26,-6)
   j.state.learn=structuredClone(j.report.learn)
   for(const b of j.rows.slice(-6))roll(j.state,b,'seed')
   j.state.pending=[];j.state.events=[];j.state.miss=0
  }else{
   for(const b of freshRows)roll(j.state,b)
   j.rows.push(...freshRows)
   if(j.rows.length>j.limit)j.rows=j.rows.slice(-j.limit)
  }
  if(!j.report)j.report=train(j.rows)
  if(freshRows.length)save(j)
  return j
 }
 async function pump(keys){
  if(loading||Date.now()<next)return
  const j=keys.map(k=>jobs.get(k)).filter(j=>j?.ready&&j.rows.length&&!j.err&&(j.gap||!j.ended&&j.rows.length<j.limit)).sort((a,b)=>(a.last||0)-(b.last||0))[0]
  if(!j)return
  loading=true;j.last=Date.now();j.busy=true
  const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),12000)
  try{
   const first=j.rows[0].t,begin=j.rows.at(-1).T+1
   const gap=j.gap,limit=gap?499:Math.min(499,j.limit-j.rows.length)
   const q=gap?'&startTime='+begin+'&endTime='+(Math.min(Math.floor(Date.now()/j.step)*j.step,begin+limit*j.step)-1):'&endTime='+(first-1)
   const res=await fetch('https://fapi.binance.com/fapi/v1/klines?symbol='+j.symbol+'USDT&interval='+j.f+'&limit='+limit+q,{credentials:'omit',cache:'no-store',signal:ac.signal})
   if(!res.ok){
    if([418,429].includes(res.status))next=Date.now()+Math.max(60000,Number(res.headers.get('retry-after')||0)*1000||0)
    throw Error('HTTP '+res.status)
   }
   const records=await res.json()
   const data=raw(records,j.step,gap?begin+records.length*j.step:first)
   if(gap){
    if(j.rows.at(-1).T+1!==begin)return
    if(!data.length||data.at(-1).T>=Date.now())throw Error('Thiếu nến bù')
    for(const b of data)roll(j.state,b)
    j.rows=j.rows.concat(data).slice(-j.limit);j.gap=false
   }else{
    if(first!==j.rows[0].t)return
    j.rows=data.concat(j.rows).slice(-j.limit)
    j.ended=data.length<limit
    if(j.ended||j.rows.length===j.limit){
     j.report=train(j.rows)
     // Learn only from fully matured historical labels for subsequent live decisions.
     const all=fresh()
     for(const b of j.rows)roll(all,b)
     j.state.learn=all.learn
    }
   }
   save(j)
  }catch(e){j.err=e.message||'Lỗi tải'}finally{clearTimeout(timer);loading=false;j.busy=false;next=Math.max(next,Date.now()+1100)}
 }
 const stages=['','Tiếp cận','Chạm vùng','Có phản ứng','Dòng tiền quay lại']
 function active(j,mask){
  if(!j?.report||j.gap||j.err==='Chờ đồng bộ nến')return 0
  const [l,r]=j.state.trades
  return l&&r?0:l&&(mask&1)?1:r&&(mask&2)?-1:0
 }
 function describe(j,mask){
  if(!j?.report)return 'Đang đọc dữ liệu đã lưu'
  const {state:a,report:b}=j
  const lines=[j.rows.length.toLocaleString('en-US')+' / '+j.limit.toLocaleString('en-US')+' nến · '+(j.err?'Tải lịch sử lỗi · '+j.err:j.gap?'Đang bù khoảng trống':j.busy?'Đang tải':j.ended?'Đã hết lịch sử nguồn':j.rows.length<j.limit?'Chờ tải tiếp':'Đủ dữ liệu'),j.warn]
  if(!j.gap)for(const [i,s] of [[0,1],[1,-1]]){
   if(!(mask&(i+1)))continue
   const z=a.zones[i],p=a.trades[i]
   lines.push(dir(s)+' · '+(p?'Entry '+fmt(p.entry)+' · TP '+fmt(p.tp)+' · SL '+fmt(p.sl):
    z?stages[z.stage]+' '+fmt(z.level)+(z.trigger?' · chờ vượt '+fmt(z.trigger):'')+(z.reason?' · '+z.reason:''):'Chưa tiếp cận'))
  }
  const stats=r=>(r.total?r.win+'/'+r.total+' lãi · '+fmt(r.net)+'R':'chưa đóng mô phỏng')+' · '+r.miss+' bỏ lỡ'
  lines.push('Phát lại '+b.n+' nến đến '+new Date(b.w.at(-1).T+1).toLocaleString('vi-VN')+' · '+stats(b),'Từ khi bật · '+stats(a))
  const miss=[...a.events].reverse().find(e=>e.type==='miss'&&(mask&(e.s>0?1:2)))||[...b.events].reverse().find(e=>e.type==='miss'&&e.at<j.start&&(mask&(e.s>0?1:2)))
  if(miss)lines.push((miss.at<j.start?'Phát lại':'Theo dõi')+' · bỏ lỡ '+dir(miss.s)+' tại '+fmt(miss.edge)+' · biết lúc '+new Date(miss.at+1).toLocaleString('vi-VN'))
  const e=a.events.at(-1)
  if(e)lines.push('Gần nhất · '+new Date(e.at+1).toLocaleString('vi-VN')+' · '+dir(e.s)+' · '+labels[e.type])
  return lines.filter(Boolean).join('\n')
 }
 const labels={near:'Tiếp cận',touch:'Chạm',reaction:'Phản ứng',turn:'Đổi lực',entry:'Xác nhận',win:'Lãi',loss:'Lỗ',miss:'Bỏ lỡ',cancel:'Hủy'}
 function draw(g,j,mask,px,y,top,bottom,right,show=false){
  if(!j?.report)return
  const colors={touch:'#ffda69',entry:'#83ccff',win:'#51edac',loss:'#ff8392',miss:'#cf9cff'}
  g.font='bold 10px system-ui'
  const seen=new Set()
  for(const [r,prefix] of [[j.state,''],[j.report,'~']]){
   for(const e of r.events.slice(-350).reverse()){
    if(!show&&e.type==='touch')continue
    if(!(mask&(e.s>0?1:2))||!colors[e.type])continue
    const u=px(e.t),v=y(e.y)
    if(u<12||u>right||v<top||v>bottom)continue
    if(prefix&&e.t>=j.start)continue
    const id=e.t+':'+e.s+':'+e.type
    if(seen.has(id))continue
    seen.add(id)
    const color=colors[e.type]
    g.strokeStyle=g.fillStyle=color;g.lineWidth=1;g.setLineDash([])
    if(e.type==='miss'){
     g.setLineDash([2,3]);g.beginPath();g.moveTo(px(e.origin),y(e.edge));g.lineTo(u,v);g.stroke()
    }
    g.beginPath();g.arc(u,v,3,0,Math.PI*2);g.fill()
    g.fillText(prefix+({touch:'C',entry:e.s>0?'L':'S',win:'+',loss:'−',miss:'B'})[e.type],u-5,v+(e.s>0?14:-6))
   }
  }
  for(const [i,p] of j.state.trades.entries())if(p&&(mask&(i+1))&&!j.gap){
   for(const [n,value,color] of [['Entry',p.entry,'#82cfff'],['TP',p.tp,'#56efc9'],['SL',p.sl,'#ff8292']]){
    g.strokeStyle=g.fillStyle=color;g.setLineDash([4,3]);g.beginPath();g.moveTo(Math.max(12,px(p.t)),y(value));g.lineTo(right,y(value));g.stroke()
    g.fillText(n+' '+fmt(value),right-98,y(value)-3)
   }
  }
  g.fillStyle='#071626ef';g.fillRect(12,top+1,right-12,23);g.fillStyle='#fff'
  g.fillText('B14 V19 · '+dir(active(j,mask))+' · C chạm · L/S vào · B bỏ lỡ · ~ phát lại',15,top+16,right-20)
 }
 function change(key){
  const j=jobs.get(key)
  if(!j?.report)return
  if(j.err)j.err=null
  else if(!j.ended)j.limit=j.limit===10000?25000:50000
  save(j)
 }
 return {fresh,roll,train,raw,sync,pump,jobs,describe,active,draw,change}
}
