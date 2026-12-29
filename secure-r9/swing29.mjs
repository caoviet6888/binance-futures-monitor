// Read-only consumer of V26 replay, V27 closed confirmations and V28 structure.
export function swing29(){
 const invalidated=new Set()
 const ratio=z=>(z.rr.toFixed(2)==='-0.00'?'≈ 0 (âm sau phí)':z.rr.toFixed(2))+(z.rr<1.5?' ⚠ R/R dưới 1,5':'')
 const currentAlerts=new Map(),book=new Map(),plots=new Map(),details=new Map(),fmt=x=>Number.isFinite(x)?String(+x.toFixed(2)):'chờ cản'
 const tf=f=>f.at(-1).toUpperCase()+f.slice(0,-1)
 function trend(r){
  const b=r.at(-1),d=Math.sign(b.c-b.e20)
  return d*(b.e20-r.at(-6).e20)>0&&d*(b.c-r.at(-21).c)>0?d:0
 }
 function barrier(rows,s,t2){
  let best
  for(const r of rows)for(let i=r.length-3;i>=Math.max(2,r.length-120);i--){
   const edge=b=>s>0?b.h:b.l,x=edge(r[i])
   if(s*(x-t2)>0&&(best==null||s*(best-x)>0)&&[-2,-1,1,2].every(j=>s*(x-edge(r[i+j]))>=0))best=x
  }
  return best
 }
 // SOS observes locked plans only. It never moves levels or advances the trading state.
 function observe(c,frames,picks,q,now,send){
  if(!q||!Number.isFinite(q.time)||now-q.time>6000||q.time>now+1000||!Number.isFinite(q.price)||q.price<=0)return
  for(const f of frames)for(const s of [1,-1]){
   if(!(picks[c+f]&(s>0?1:2)))continue
   const side=s>0?'LONG':'SHORT',a=book.get(c+f+':'+side)
   if(!a||a.done||a.gap||a.stage>4||a.sosSent||now>=a.end||now-a.last>12000||q.time<=(a.sosTime??-1))continue
   const z=a.z,d=s*(q.price-z.e),prev=a.sosDistance
   const crossed=d<0&&prev>0&&q.time-a.sosTime<=6000
   a.sosTime=q.time;a.sosDistance=d
   if(d!==0&&!crossed||s*(q.price-z.sl)<=0||s*(q.price-a.origin)<=0)continue
   a.sosSent=true
   const msg=(crossed?'XUYÊN ENTRY':'CHẠM ENTRY')+' · LIVE '+fmt(q.price)
   const state=a.stage===4?'V29 đã xác nhận':'V29 chưa xác nhận'
   send({id:['trend14v29',c,f,side,a.start,'sos'].join(':'),text:'BOT 14 V29 · '+c+'USDT · '+tf(f)+' '+side+' · MÔ PHỎNG\n🚨 SOS · '+msg+'\n'+state+'\nEntry '+fmt(z.e)+' · SL '+fmt(z.sl)+'\nTP1 '+fmt(z.t1)+' · TP2 '+fmt(z.t2)+' · TP3 '+fmt(a.t3)+'\n'+new Date(q.time).toISOString()})
  }
 }
 function update(c,frames,picks,view,result,quote,now,send){
  const get=f=>result.get(c+f)?.R||[],price=quote?.price
  const fresh=r=>{
   const b=r.at(-1),dt=b?.T-b?.t+1
   return r.length>=40&&now>b.T&&now-b.T<=dt&&b.T-r.at(-40).T===39*dt
  }
  const [day,h4,h1,m15,m5,m3,m1]=['1d','4h','1h','15m','5m','3m','1m'].map(get)
  const ready=[day,h4,h1,m15,m5,m3,m1].every(fresh)
  const d=ready?trend(day):0,h=ready?trend(h4):0
  const arrow=x=>x>0?'↑':x<0?'↓':'→'
  const context=ready?'D1 '+arrow(d)+' · H4 '+arrow(h)+' · H1 '+arrow(trend(h1)):'Chờ đồng bộ D1 → M1'
  const out=[]
  for(const s of [1,-1]){
   const side=s>0?'LONG':'SHORT',bit=s>0?1:2,rows=[]
   for(const f of frames){
    const k=c+f,key=k+':'+side,v=view.get(k),p=v?.plans28.find(x=>x.s===s),w=v?.plans27.find(x=>x.s===s)
    invalidated.delete(key);details.delete(key);plots.delete(key);currentAlerts.delete(key)
    if(!(picks[k]&bit)){book.delete(key);continue}
    let a=book.get(key)
    const prefix=tf(f)+' '+side
    if(!quote||!v){
     details.set(key,'Chờ dữ liệu LIVE')
     if(a&&!a.done&&now-a.last>12000)a.gap=true
     rows.push({score:-2,text:prefix+' · Chờ LIVE'})
     continue
    }
    const good=z=>z.valid&&!z.backup&&!z.estimated&&z.rr>=1.5&&s*(z.t2-z.e)>=1.5*z.atr&&s*(z.t1-z.e)>.0006*(z.t1+z.e)
    const rank=z=>100*+good(z)+10*z.count+3*+!!z.signal+z.tags.length+(z.n?z.bounces/z.n:0)
    const available=(p?.zones||[]).filter(z=>!z.passed&&!z.backup&&z.valid)
    // A projected retracement can start beyond TP1. Only show it until price returns.
    const near=available.filter(z=>s*(z.t1-price)>0)
    const pool=near.length?near:available.filter(z=>!z.touch&&!z.confirm)
    const candidate=pool.sort((x,y)=>rank(y)-rank(x)||Math.abs(x.e-price)-Math.abs(y.e-price))[0]
    if(a?.done&&w&&w.start>a.start)book.delete(key),a=null
    const x=v.x
    const block=!ready?context:d!==s||h!==s?'D1/H4 chưa cùng hướng':trend(h1)===-s?'H1 còn ngược hướng':
     x.conflict||x.s===-s?'Mẫu hình xung đột':x.s!==s?'Chờ mẫu cùng hướng':''
    if(!a&&near.length&&candidate&&w&&w.fresh&&!block&&good(candidate)&&w.confirmed&&s*(w.tip-w.origin)>=2*w.atr&&candidate.n>=10&&candidate.hits>=3&&candidate.bounces>0){
     a={z:{...candidate},start:w.start,end:w.end,origin:w.origin,last:now,t3:barrier([h4,day],s,candidate.t2),stage:0}
     book.set(key,a)
    }
    const z=a?.z||candidate
    if(!z){
     if(w?.cancel||p?.zones.length)invalidated.add(key)
     const text=prefix+' · '+(w?.cancel?'Phá gốc sóng':p?.zones.some(z=>z.backup)?'Chỉ có Biên 20 · xem V28':'Chờ vùng hồi hợp lệ')
     details.set(key,text);rows.push({score:-1,text});continue
    }
    const current=p?.zones.find(b=>b.e===z.e&&b.name===z.name)
    const distance=s*(price-z.e)
    const aligned=r=>s*(r.at(-1).c-r.at(-1).o)>0
    const money=r=>r.slice(-3).reduce((n,b)=>n+s*b.cv,0)>0
    const flow=ready&&aligned(m15)&&aligned(m5)&&money(m3)&&money(m1)&&p&&!p.flow.against
    const levels='Vùng '+fmt(z.e-z.w)+' – '+fmt(z.e+z.w)+' · '+z.name+(a?'\nEntry ':'\nEntry dự kiến ')+fmt(z.e)+' · SL '+fmt(z.sl)+'\nTP1 '+fmt(z.t1)+' · TP2 '+fmt(z.t2)+' · TP3 '+fmt(a?a.t3:barrier([h4,day],s,z.t2))+'\nR/R ròng TP2 '+ratio(z)
    const evidence=(x.model?x.model+' · '+x.why:'Chờ mẫu')+'\n'+(z.tags.join(' · ')||'Chưa có cụm rõ')+' · '+z.count+' khung\nLịch sử 6 nến · chạm '+z.hits+'/'+z.n+' · bật 1 ATR '+z.bounces+'/'+z.hits
    let state=block||(!good(z)?'Chưa đạt mục tiêu hoặc R/R':!w?.confirmed||s*(w.tip-w.origin)<2*w.atr?'Sóng chưa rõ':'Thiếu mẫu lịch sử hoặc phản ứng')
    if(!a){
     const reasons=[!near.length&&'Chờ hồi',z.rr<1.5&&'R/R dưới 1,5',block].filter(Boolean)
     state='THAM KHẢO · '+(reasons.join(' · ')||state)
    }
    if(a&&!a.done){
     const emit=(stage,msg,done=false)=>{
      if(stage<=a.stage)return
      a.stage=stage;a.state=msg;a.done=done
      send({id:['trend14v29',c,f,side,a.start,stage].join(':'),text:'BOT 14 V29 · '+c+'USDT · '+prefix+' · MÔ PHỎNG\n'+msg+' · LIVE '+fmt(price)+'\n'+context+'\n'+levels+'\n'+new Date(now).toISOString()})
     }
     if(now>=a.end||a.gap||now-a.last>12000)emit(9,now>=a.end?'Hết hạn theo dõi':'DỪNG · gián đoạn LIVE, chưa rõ kết quả',true)
     else if(a.stage===4&&!a.filled){
      if(now>=a.end||s*(price-z.sl)<=0||s*(price-z.t1)>=0||w?.cancel)emit(9,'HỦY · chưa khớp Entry',true)
      else if(distance<=0){a.filled=true;a.state='Đã chạm Entry · mô phỏng'}
     }else if(a.stage>=4){
      if(s*(price-z.sl)<=0)emit(9,'Chạm SL',true)
      else if(a.t3&&s*(price-a.t3)>=0)emit(7,'Chạm TP3',true)
      else if(s*(price-z.t2)>=0)emit(6,'Chạm TP2',!a.t3)
      else if(s*(price-z.t1)>=0)emit(5,'Chạm TP1')
      else if(now>=a.end)emit(9,'Hết thời gian theo dõi',true)
     }else if(now>=a.end||w?.cancel||s*(price-a.origin)<=0||s*(price-z.sl)<=0||s*(price-z.t1)>=0||ready&&(d===-s||h===-s))emit(9,'HỦY · hết hạn, mất cấu trúc hoặc giá đã qua TP1',true)
     else if(!block&&flow&&w?.fresh&&current?.confirm&&now-current.confirm<=(get(w.sub).at(-1).T-get(w.sub).at(-1).t+1)&&Math.abs(distance)<=z.w){
      a.filled=distance<=0;emit(4,a.filled?'XÁC NHẬN · chạm Entry':'XÁC NHẬN · chờ Entry')
     }else if(Math.abs(distance)<=z.w)emit(3,'Chạm vùng · chờ xác nhận')
     else if(distance>=0&&distance<=.65*z.atr)emit(2,'Tiếp cận · chờ xác nhận')
     else emit(1,'Dự kiến · chờ giá hồi')
     if(!a.done&&a.stage>0&&a.stage<=4&&now<a.end&&!a.gap&&!w?.cancel){
      currentAlerts.set(key,{id:['trend14v29',c,f,side,a.start,a.stage].join(':'),text:'BOT 14 V29 · '+c+'USDT · '+prefix+' · MÔ PHỎNG\nKịch bản đang theo dõi · '+a.state+' · LIVE '+fmt(price)+'\n'+context+'\n'+levels+'\n'+new Date(now).toISOString()})
     }
     a.last=now
    }
    if(a)state=a.state+(!a.done&&a.stage<4?' · '+(block||(!current?.confirm?'Chờ phá cấu trúc':!flow?'Chờ M15/M5 và Δ M3/M1':'Chờ về vùng')):'')
    const text=prefix+' · '+state+(a?'\n'+levels:'\nVùng '+fmt(z.e-z.w)+' – '+fmt(z.e+z.w)+' · R/R '+ratio(z))
    const confirmed=a?.stage>=4
    const recent=!!(w?.fresh&&current?.confirm&&get(w.sub).length&&now-current.confirm<=get(w.sub).at(-1).T-get(w.sub).at(-1).t+1)
    const missing=confirmed?[]:[
     !a&&'chưa khóa vùng',!w?.fresh&&'thiếu nến khung nhỏ',block,
     !recent&&'chưa xác nhận phá cấu trúc gần đây',!flow&&'chưa đủ nến M15/M5 và dòng tiền M3/M1',
     Math.abs(distance)>z.w&&'giá ngoài vùng'
    ].filter(Boolean)
    const status=confirmed?'Đã xác nhận':a?'Chờ xác nhận':'Theo dõi'
    const check=status+' · Entry '+(6-missing.length)+'/6'
    const lockReasons=!a?[
     !near.length&&'chờ hồi',!good(z)&&'chưa đạt bộ lọc giá V29',!w?.confirmed&&'sóng chưa xác nhận',
     w&&s*(w.tip-w.origin)<2*w.atr&&'biên sóng dưới 2 ATR',
     !(z.n>=10&&z.hits>=3&&z.bounces>0)&&'chưa đủ 10 mẫu, 3 lần chạm và 1 lần bật'
    ].filter(Boolean):[]
    const explanation=[...missing,...lockReasons].join(' · ')
    if(!a?.done)plots.set(key,{s,rank:{check,explanation,ready,main:d===h?d:0,hour:ready?trend(h1):0,stage:a?.stage||0,quality:good(z)},zones:[z],best:z,groups:[],t3:a?a.t3:barrier([h4,day],s,z.t2),legend:'V29 · '+prefix+' · Mô phỏng · '+state+'\n'+levels})
    details.set(key,'V29 · '+state+'\n'+levels+'\n'+evidence)
    rows.push({score:(a&&!a.done?1000*a.stage:0)+rank(z),text})
   }
   if(rows.length)out.push(rows.sort((a,b)=>b.score-a.score)[0].text)
  }
  return out.length?'V29 · '+c+'USDT · '+context+'\n'+out.join('\n\n'):''
 }
 return {observe,update,details,plots,currentAlerts,invalidated,reset:()=>{invalidated.clear();currentAlerts.clear();plots.clear();book.clear();details.clear()}}
}
