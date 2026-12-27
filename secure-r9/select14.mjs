// Recompute an isolated provisional bar. Never append it to the historical series.
export function select14(R,d,now,study,refs,match,bank,tf="5m"){
 const k=d?.k
 if(!R?.length||!k||k.x!==false||k.i!==tf||k.t!==R.at(-1).T+1||k.T!==k.t+R.at(-1).T-R.at(-1).t||now<k.t||now>k.T||
    !Number.isFinite(d.E)||d.E<k.t||now-d.E>6000||d.E>now+1000)return null
 const [o,h,l,c,v,b]=[k.o,k.h,k.l,k.c,k.v,k.V].map(Number)
 if(![o,h,l,c,v,b].every(Number.isFinite)||l<=0||h<Math.max(o,c)||l>Math.min(o,c)||v<=0||b<0||b>v)return null
 const rows=study([...R.map(a=>[a.t,a.o,a.h,a.l,a.c,a.v,a.T,(a.v+a.cv)/2]),[k.t,o,h,l,c,v,k.T,b]])
 const z=rows.at(-1),p=R.at(-1),sg=Math.sign,X=z.X,body=sg(c-o),mom=sg(z.hist),trend=z.bias
 let nearest=null,best=13,nBars=16,line=rows.slice(-16).map(z=>[z.t,z.c])
 for(const n of [16,32,48]){
  const a=rows.slice(-n),w=n/16,y=Array.from({length:16},(_,i)=>a.slice(i*w,i*w+w).reduce((s,x)=>s+(x.c+x.o)/2,0)/w)
  const min=Math.min(...y),span=Math.max(...y)-min
  if(!span)continue
  for(const [id,path] of refs.paths){
   const dist=Math.sqrt(path.reduce((s,x,i)=>s+(x-100*(y[i]-min)/span)**2,0)/16)
   if(dist<best){best=dist;nearest=id;nBars=n;line=path.map((u,j)=>[a[j*w].t+(w-1)*(k.T-k.t+1)/2,min+span*u/100])}
  }
 }
 const candidates=[]
 function add(i,s,why,rank){
  if(!s)return
  const [name,ids]=refs.groups[i],hit=ids.includes(nearest)
  candidates.push({name,s,why,rank:rank+Number(hit),id:hit?nearest:ids[0]})
 }
 const dir=sg(z.r-50),retest=l<=z.e20&&h>=z.e20&&sg(c-z.e20)===body
 add(0,X[2],'EMA 5 cắt EMA 20 cùng Supertrend',5)
 add(1,z.fan===z.touch&&z.touch,'Dải EMA cùng chiều vùng OB thử lại',5)
 add(2,z.fan===body&&z.fan,'Dải EMA xếp thứ tự cùng thân nến',2)
 add(3,trend===dir&&trend,'EMA 20/50 + Supertrend cùng RSI so với 50',2)
 add(4,z.hist*p.hist<=0?mom:X[25],'MACD cắt Signal hoặc phân kỳ',4)
 add(5,z.dbl||X[24],'Phá kép hoặc phân kỳ RSI',4)
 add(6,Math.abs(X[8])===1&&sg(z.flow)===body&&body,'Chạm biên Bollinger cùng Δ 10 nến',3)
 add(7,z.bias===p.bias&&z.bias,'Xu hướng duy trì qua hai nến',1)
 add(8,retest&&trend===body&&body,'Thử lại EMA 20 theo xu hướng',4)
 add(9,Math.abs(X[22])>.55&&sg(X[22])===body&&body,'Râu từ chối giá cùng thân nến',3)
 add(10,X[23],'Nến nhấn chìm',4)
 add(11,z.bos,'Vượt biên 20 nến',5)
 add(12,z.sweep,'Quét rồi quay lại trong biên 20 nến',5)
 add(13,z.touch||X[21],z.touch?'Thử lại OB':'Tạo FVG',3)
 add(14,z.sweep>0&&X[24]>0&&1,'Quét đáy cùng phân kỳ RSI',6)
 add(15,z.sweep<0&&X[24]<0&&-1,'Quét đỉnh cùng phân kỳ RSI',6)
 add(16,z.bos===trend&&trend===mom&&trend,'Phá biên cùng xu hướng và MACD',6)
 const hits=[];match(rows,bank,hits)
 if(body&&hits[0])candidates.push({name:'Hình giá',s:body,why:hits[0],rank:1,id:+hits[0].match(/ảnh ([0-9]+)/)[1]})
 candidates.sort((a,b)=>b.rank-a.rank)
 const top=candidates[0],conflict=top&&candidates.some(x=>x.s!==top.s&&x.rank>=Math.min(top.rank,4))
 const anchor=rows.at(-3),zone=z.tested?{...z.tested,name:'OB'}:X[21]?{name:'FVG',t:anchor.t,l:X[21]>0?anchor.h:h,h:X[21]>0?l:anchor.l}:null
 return {zone,s:conflict?0:top?.s||0,conflict,model:top?.name||'',why:top?.why||'',id:top?.id,nearest,n:nBars,path:line,c,o,t:k.t,event:d.E,rsi:z.r,hist:z.hist,macd:z.m}
}
