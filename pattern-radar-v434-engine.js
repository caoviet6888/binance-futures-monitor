/* V43.2 pattern-specific gates; only confirms the newest closed candle */
window.patternRadar434 = function engine(raw,now=Date.now()){
 const a=(Array.isArray(raw)?raw:[]).filter(x=>+x[6]<now).slice(-320).map(x=>({t:+x[0],end:+x[6],o:+x[1],h:+x[2],l:+x[3],c:+x[4],v:+x[7]}));
 const n=a.length-1;if(n<79||a.some((x,i)=>![x.o,x.h,x.l,x.c,x.v].every(Number.isFinite)||x.l<=0||x.h<Math.max(x.o,x.c)||x.l>Math.min(x.o,x.c)||x.v<0||(i&&a[i-1].end+1!==x.t)))return {a,rows:[]};
 const avg=x=>x.reduce((s,v)=>s+v,0)/x.length, hi=(i,j)=>Math.max(...a.slice(i,j+1).map(x=>x.h)),lo=(i,j)=>Math.min(...a.slice(i,j+1).map(x=>x.l));
 const atr=avg(a.slice(-14).map((x,i)=>{const p=a[n-14+i].c;return Math.max(x.h-x.l,Math.abs(x.h-p),Math.abs(x.l-p))}));if(!(atr>0))return {a,rows:[]};
 const tol=Math.max(atr*.60,a[n].c*.0005), rows=new Map();
 const clamp=x=>Math.max(0,Math.min(1,x));const rank={FORMING:0,READY:1,BREAKOUT:2,RETEST:3};
 const fit=p=>{const mx=avg(p.map(x=>x.i)),my=avg(p.map(x=>x.v)),den=p.reduce((s,x)=>s+(x.i-mx)**2,0),m=den?p.reduce((s,x)=>s+(x.i-mx)*(x.v-my),0)/den:0;return {m,b:my-m*mx,err:avg(p.map(x=>Math.abs(x.v-(my+m*(x.i-mx)))))}};
 for(const d of [1,-1]){
 const H=i=>d===1?a[i].h:-a[i].l,L=i=>d===1?a[i].l:-a[i].h,C=i=>d*a[i].c;
 const max=(i,j)=>Math.max(...a.slice(i,j+1).map(x=>d===1?x.h:-x.l)),min=(i,j)=>Math.min(...a.slice(i,j+1).map(x=>d===1?x.l:-x.h));
 const swings=[];for(let i=3;i<=n-3;i++){let h=true,l=true;for(let j=i-3;j<=i+3;j++)if(j!==i){if(H(i)<H(j)||(H(i)===H(j)&&j>i))h=false;if(L(i)>L(j)||(L(i)===L(j)&&j>i))l=false}if(h!==l){const p={i,v:h?H(i):L(i),h};const q=swings.at(-1);if(q?.h===p.h){if(h?p.v>q.v:p.v<q.v)swings[swings.length-1]=p}else swings.push(p)}}
 const flat=v=>Math.max(...v)-Math.min(...v)<=tol*1.7;
 const name=(l,s)=>d===1?l:s;
 function add(label,start,end,pivot,stop,height,quality,lines=[],evidence=null){
  if(start<0||end<start+5||end>n||n-end>22||!Number.isFinite(pivot+stop+height)||height<atr*1.7||pivot-stop<atr*.5||d*pivot<=0||d*stop<=0||d*(pivot+height)<=0)return;
  const family=/Tam giác/.test(label)?'triangle':/Nêm/.test(label)?'wedge':/Pennant/.test(label)?'pennant':/Cờ /.test(label)?'flag':/Darvas/.test(label)?'box':/Kênh/.test(label)?'channel':/VCP/.test(label)?'vcp':/Cốc|Cheat/.test(label)?'cup':/vòng cung/.test(label)?'saucer':/Spring|UTAD/.test(label)?'wyckoff':/Power Play|High-Tight/.test(label)?'power':/AB=CD/.test(label)?'abcd':/Vai|Ba /.test(label)?'triple':'double';
  const rule=({triangle:[5,.10,.50,1.25],wedge:[5,.10,.52,1.25],pennant:[4,.12,.48,1.30],flag:[4,.12,.48,1.30],box:[5,.08,.52,1.25],channel:[4,.12,.50,1.25],vcp:[4,.12,.48,1.25],cup:[2,.12,.45,1.25],saucer:[1,.12,.45,1.20],wyckoff:[3,.12,.50,1.20],power:[2,.12,.45,1.30],abcd:[4,.12,.48,1.20],triple:[5,.12,.50,1.20],double:[3,.12,.48,1.20]})[family];
  const span=end-start+1,pts=swings.filter(x=>x.i>=start&&x.i<=end),line=typeof lines[0]?.m==='number'?lines[0]:null,level=i=>line?pivot+line.m*(i-n):pivot;
  const riskLine=lines[1],lineVal=(l,i)=>l.v+(l.w-l.v)*(i-l.i)/Math.max(1,l.j-l.i);
  // For linear formations require five confirmed, separated swing contacts, at least two per side.
  let geometry,contacts,contraction,prior,contactPoints=[];
  const half=Math.floor(span/2),first=a.slice(start,start+half),second=a.slice(start+half,end+1);
  const barRange=z=>avg(z.map(x=>x.h-x.l)),volRatio=avg(second.map(x=>x.v))/Math.max(1e-12,avg(first.map(x=>x.v)));
  const rangeRatio=barRange(second)/Math.max(1e-12,barRange(first));
  const priorMove=start>=12?(C(start)-C(start-12))/atr:0;
  const reversal=/Hai |Ba |Vai|vòng cung|Spring|UTAD|AB=CD/.test(label);
  const continuation=/VCP|Cốc|Cheat|Power Play|High-Tight|Cờ |Pennant/.test(label);
  prior=continuation?clamp(priorMove/4):reversal?clamp(-priorMove/3):clamp(.35+Math.abs(priorMove)/4);
  if(line&&riskLine){
   const up=pts.filter(p=>p.h&&Math.abs(p.v-lineVal(line,p.i))<=tol),dn=pts.filter(p=>!p.h&&Math.abs(p.v-lineVal(riskLine,p.i))<=tol);
   if(up.length<2||dn.length<2||up.length+dn.length<rule[0]||Math.max(...up.map(p=>p.i))-Math.min(...up.map(p=>p.i))<span*.25||Math.max(...dn.map(p=>p.i))-Math.min(...dn.map(p=>p.i))<span*.25)return;
   contactPoints=[...up,...dn];const residual=avg(contactPoints.map(p=>Math.abs(p.v-lineVal(p.h?line:riskLine,p.i))));
   const violations=a.slice(start,end+1).filter((_,j)=>H(start+j)>lineVal(line,start+j)+tol||L(start+j)<lineVal(riskLine,start+j)-tol).length/span;
   if(violations>rule[1]||residual>tol*.9||lineVal(line,n)-lineVal(riskLine,n)<atr*.35)return;
   geometry=clamp(1-residual/(tol*2)-violations*2);
   contacts=clamp(contactPoints.length/(rule[0]+1))*clamp((Math.max(...contactPoints.map(p=>p.i))-Math.min(...contactPoints.map(p=>p.i)))/(span*.8));
   const w0=lineVal(line,start)-lineVal(riskLine,start),w1=lineVal(line,end)-lineVal(riskLine,end);
   contraction=/Kênh|Darvas|Cờ /.test(label)?clamp(1-Math.abs(w1/w0-1)*.8):clamp((1-w1/w0)/.65);
  }else{
   // Non-linear patterns retain their own structural gates, then grade measurable symmetry / swing prominence.
   const highs=pts.filter(p=>p.h),lows=pts.filter(p=>!p.h);
   contactPoints=pts;
   const spread=z=>z.length>1?Math.max(...z.map(p=>p.v))-Math.min(...z.map(p=>p.v)):0;
   if(/Hai |Ba |Vai/.test(label)){
    const l=/Vai/.test(label)&&lows.length>=3?[lows[0],lows.at(-1)]:lows;
    if(l.length<2||highs.length<1)return;
    geometry=clamp(1-(spread(l)+spread(highs))/(Math.max(tol*3,height*.42)));
    const intervals=pts.slice(1).map((p,i)=>p.i-pts[i].i);
    if(intervals.length)geometry*=.65+.35*Math.min(...intervals)/Math.max(...intervals);
   }else if(/VCP/.test(label)){
    const legs=[];for(let j=1;j<pts.length;j++)if(!pts[j].h&&pts[j-1].h)legs.push(pts[j-1].v-pts[j].v);
    if(legs.length<2)return;
    geometry=clamp(1-spread(highs)/Math.max(height*.65,tol));contraction=clamp(1-legs.at(-1)/legs[0]);
   }else if(/Cốc|Cheat|vòng cung/.test(label)){
    const segment=a.slice(start,end+1).map(x=>d*x.c),m=segment.indexOf(Math.min(...segment));
    geometry=clamp(1-Math.abs(m/(span-1)-.5)*1.5)*clamp(1-Math.abs(segment[0]-segment.at(-1))/Math.max(height*1.5,atr));
   }else if(/Spring|UTAD/.test(label)){
    const floor=lows.filter(p=>p.i<end-3);geometry=clamp(.55+.45*(1-spread(floor)/Math.max(height,tol)));
   }else if(/AB=CD/.test(label)&&pts.length>=4){
    const z=pts.slice(-4),ab=Math.abs(z[1].v-z[0].v),cd=Math.abs(z[3].v-z[2].v);geometry=clamp(1-Math.abs(cd/ab-1)/.25);
   }else geometry=clamp(.6+.4*(1-rangeRatio));
   if(!evidence&&pts.length<rule[0])return;
   contacts=clamp(pts.length/(rule[0]+1));
   if(contraction==null)contraction=clamp((1-rangeRatio)*1.5+.35);
  }
  if(evidence){geometry=clamp(evidence.geometry);contacts=clamp(evidence.contacts);contraction=clamp(evidence.contraction);if(Number.isFinite(evidence.prior))prior=clamp(evidence.prior);if(evidence.points)contactPoints=evidence.points;}
  if(geometry<rule[2]||contacts<.30)return;
  const sl=stop-atr*.18;
  // Only use a breakout occurring AFTER the last necessary swing has been confirmed.
  const known=evidence?Math.max(end,evidence.known??end):Math.max(end,...contactPoints.map(p=>p.i+3));
  let hit=-1,rv=0,body=0;
  for(let i=Math.max(known+1,n);i<=n;i++){
   const lv=level(i),vol=avg(a.slice(i-20,i).map(x=>x.v)),o=a[i],strength=d*(o.c-o.o)/Math.max(atr,o.h-o.l),closePos=(C(i)-L(i))/Math.max(1e-12,H(i)-L(i));
   if(C(i)>lv+atr*.18&&C(i-1)<=level(i-1)+atr*.18&&vol>0&&o.v/vol>=rule[3]&&strength>=.20&&closePos>=.65){hit=i;rv=o.v/vol;body=strength;break}
  }
  const entry=hit>=0?level(hit):pivot,target=entry+height;
  if(d*sl<=0||d*target<=0||entry-sl<=0||height/(entry-sl)<.65)return;
  const unconfirmed=hit<0&&C(n)>pivot+atr*.18&&!!evidence&&C(n)<=pivot+atr*.65;
  let retest=-1;
  if(hit>=0){
   for(let i=hit+1;i<=n;i++){if(L(i)<=sl||H(i)>=target||C(i)<entry-atr*.35)return;if(i>hit&&L(i)<=entry+atr*.25&&L(i)>=entry-atr*.45&&C(i)>=entry+atr*.08&&d*(a[i].c-a[i].o)>0)retest=i}
   if(C(n)<entry-atr*.20)return;
  }else if(C(n)<stop||(C(n)>pivot+atr*.18&&!unconfirmed)||pivot-C(n)>Math.min(height*.85,atr*(evidence?5:3)))return;
  const proximity=clamp(1-Math.abs(C(n)-(hit>=0?entry:pivot))/Math.max(atr*3,height*.5));
  const volScore=hit>=0?clamp(rv/2):clamp((1.25-volRatio)/.65);
  const complete=clamp(span/24)*(.6+.4*proximity);
  const parts=[25*geometry,20*contacts,15*prior,15*volScore,10*contraction,hit>=0?10*clamp(.55+body*.45):0,5*complete];
  const score=Math.round(Math.min(99,parts.reduce((t,v)=>t+v,0)));
  if(!Number.isFinite(score)||score<45)return;
  const state=hit>=0?(retest>=0?'RETEST':'BREAKOUT'):unconfirmed?'FORMING':proximity>=.70&&geometry>=.70&&contacts>=.45?'READY':'FORMING';
  const item={label,family,d,start,end,atr,unconfirmed,requiredRV:rule[3],startTime:a[start].t,endTime:a[end].t,hitTime:hit>=0?a[hit].t:null,hitClose:hit>=0?a[hit].c:null,pivot:d*entry,target:d*target,sl:d*sl,score,state,hit,retest,rv,rr:height/(entry-sl),parts:parts.map(v=>Math.round(v*10)/10),scale:span>=60?'LỚN':span>=30?'VỪA':'NHỎ',touches:contactPoints.length,span,lines:lines.map(x=>({i:x.i,j:x.j,v:d*x.v,w:d*x.w})),last:a[n].t};
  item.swings=contactPoints.map(p=>({i:p.i,v:d*p.v}));
  if(!item.lines.length)item.lines=[{i:start,j:n,v:d*pivot,w:d*pivot},{i:start,j:n,v:d*stop,w:d*stop}];
  const k=label+'|'+d+'|'+item.scale,old=rows.get(k);if(!old||rank[state]*100+score>rank[old.state]*100+old.score)rows.set(k,item);
 }
 // Swing reversals, with neckline and preceding decline in the transformed direction.
 for(let e=Math.max(0,swings.length-7);e<swings.length;e++){
 const p=swings[e];if(p.h)continue;
 for(const count of [3,5]){
 const z=swings.slice(e-count+1,e+1);if(z.length!==count||z[0].h||z.some((x,i)=>i&&x.h===z[i-1].h))continue;
 const lows=z.filter(x=>!x.h),highs=z.filter(x=>x.h),start=z[0].i,end=p.i,neck=Math.max(...highs.map(x=>x.v)),bottom=Math.min(...lows.map(x=>x.v)),depth=neck-bottom;
 if(start<12||max(start-12,start-1)-z[0].v<atr*1.5||depth<atr*2||end-start<8)continue;
 if(flat(lows.map(x=>x.v))&&flat(highs.map(x=>x.v)))add(count===3?name('Hai đáy W','Hai đỉnh M'):name('Ba đáy','Ba đỉnh'),start,end,neck,bottom,depth,72);
 if(count===5&&Math.abs(lows[0].v-lows[2].v)<tol*1.6&&lows[1].v<Math.min(lows[0].v,lows[2].v)-tol&&flat(highs.map(x=>x.v)))add(name('Vai–Đầu–Vai ngược','Vai–Đầu–Vai thuận'),start,end,neck,lows[2].v,depth,78);
 }
 }
 // Horizontal and converging formations; independent lengths and recent completed boundary.
 for(const end of [n-1,n-3,n-5,n-8]){
 for(const len of [16,25,40,60,90]){
 const start=end-len+1;if(start<12)continue;
 const ps=swings.filter(x=>x.i>=start&&x.i<=end),hs=ps.filter(x=>x.h),ls=ps.filter(x=>!x.h);if(hs.length<2||ls.length<2||hs.length+ls.length<4)continue;
 const u=fit(hs),l=fit(ls),U=i=>u.b+u.m*i,D=i=>l.b+l.m*i;
 const width=U(start)-D(start),last=U(end)-D(end);if(width<atr*2||last<atr*.65||u.err>tol||l.err>tol)continue;
 if(a.slice(start,end+1).filter((x,k)=>H(start+k)>U(start+k)+tol||L(start+k)<D(start+k)-tol).length>len*.16)continue;
 const su=u.m*len/width,sd=l.m*len/width,conv=last/width,lines=[{i:start,j:n,v:U(start),w:U(n),m:u.m},{i:start,j:n,v:D(start),w:D(n)}];
 const emit=(label,q,h=width)=>add(label,start,end,U(n),D(n),h,q,lines);
 const flatU=Math.abs(su)<.20,flatL=Math.abs(sd)<.20;
 if(flatU&&flatL&&hs.length>=3&&ls.length>=2&&Math.max(...hs.map(x=>x.v))-Math.min(...hs.map(x=>x.v))<=tol*2)emit(name('Hộp Darvas tăng','Hộp Darvas giảm'),68);
 if(flatU&&sd>.25&&conv<.8)emit(name('Tam giác tăng','Tam giác giảm'),76);
 
 if(su<-.18&&sd>.18&&conv<.78)emit('Tam giác hội tụ',74);
 if(su<-.16&&sd<-.10&&su<sd-.15&&conv<.8)emit(name('Nêm giảm','Nêm tăng'),76);
 
 if(Math.abs(su-sd)<.23&&Math.abs(su)>.25&&conv>.70&&conv<1.35)emit(name('Kênh giá — phá lên','Kênh giá — phá xuống'),69);
 const pole=Math.max(0,C(start)-C(start-10)),poleLow=min(start-10,start);
 if(len<=25&&pole>atr*3&&last<pole*.65&&C(end)>poleLow+pole*.4){
 if(su<.1&&sd<.1&&Math.abs(su-sd)<.35&&conv>.65)emit(name('Cờ tăng','Cờ giảm'),75,pole);
 if(su<-.10&&sd>.10&&conv<.75)emit(name('Pennant tăng','Pennant giảm'),76,pole);
 }
 }
 // VCP: 2–4 sequential contractions, objectively decreasing price depth and pullback volume.
 const ps=swings.filter(x=>x.i>=end-120&&x.i<=end);
 for(const count of [4,3,2]){
 const z=ps.slice(-2*count);if(z.length!==2*count||!z[0].h||z.at(-1).h)continue;
 const legs=Array.from({length:count},(_,i)=>({h:z[2*i],l:z[2*i+1]})),depths=legs.map(x=>x.h.v-x.l.v),vols=legs.map(x=>avg(a.slice(x.h.i,x.l.i+1).map(x=>x.v)));
 const tops=legs.map(x=>x.h.v),res=Math.max(...tops),start=z[0].i;
 if(start<20||depths[0]<atr*2.5||depths.at(-1)<atr*.5||!depths.slice(1).every((v,i)=>v<=depths[i]*.82)||!vols.slice(1).every((v,i)=>v<=vols[i]*.95)||Math.max(...tops)-Math.min(...tops)>depths[0]*.35||C(start)-C(start-20)<atr*2)continue;
 const q=clamp(1-(Math.max(...tops)-Math.min(...tops))/Math.max(depths[0]*.55,tol)),contract=clamp(1-depths.at(-1)/depths[0]),prior=clamp((C(start)-C(start-20))/(atr*5));
 add(name('VCP '+count+'T','VCP giảm '+count+'T'),start,z.at(-1).i,res,z.at(-1).v,depths[0],79,[],{geometry:q,contacts:clamp(z.length/8+.25),contraction:contract,prior,known:z.at(-1).i+3,points:z});
 }
 // Power Play: use the actual initial price denominator. Bull rise >=90%; bearish fall >=45%.
 // Base retracement <=25% of impulse and <=25% of the impulse-end price.
 for(const len of [10,12,15,18,20,25]){
 const start=end-len+1;if(start<40)continue;
 const top=max(start,end),bottom=min(start,end);
 let oi=start-40;for(let i=oi+1;i<start;i++)if(L(i)<L(oi))oi=i;
 const origin=L(oi),advance=top-origin,pct=advance/Math.abs(origin),pull=top-bottom;
 if(!(advance>atr*5&&pct>=(d===1?.90:.45)&&pull<advance*.25&&pull/Math.abs(top)<.25&&C(start)-origin>advance*.72))continue;
 const points=swings.filter(p=>p.i>=start&&p.i<=end);
 if(points.length<2)continue;
 const poleBars=start-oi;if(poleBars<4||poleBars>40)continue;
 const q=clamp(1-pull/advance),contract=clamp(1-pull/(advance*.4)),prior=clamp(pct/(d===1?1:.5));
 add(name('High-Tight Flag / Power Play','Power Play giảm (đối xứng)'),start,end,top,bottom,advance*.5,80,[],{geometry:q,contacts:clamp(.5+points.length*.10),contraction:contract,prior,known:Math.max(end,...points.map(p=>p.i+3)),points});
 }
 }
 // Specialist detectors: measured structure rather than generic swing counts.
 const arg=(i,j,fn,cmp)=>{let k=i;for(let q=i+1;q<=j;q++)if(cmp(fn(q),fn(k)))k=q;return k};
 const top=(i,j)=>arg(i,j,H,(x,y)=>x>y),bot=(i,j)=>arg(i,j,L,(x,y)=>x<y);
 const pp=(i,h)=>({i,v:h?H(i):L(i),h});
 const vol=(i,j)=>avg(a.slice(i,j+1).map(x=>x.v));
 const band=(i,j)=>avg(a.slice(i,j+1).map(x=>x.h-x.l));
 const ev=(geometry,points,contraction,prior,known)=>({geometry,points,contacts:Math.min(1,.45+points.length*.11),contraction,prior,known});
 // Cup / saucer: sample the entire base with five bins; require time spent near the trough, not a sharp V.
 for(const end of [n-1,n-2,n-4,n-6]){
  for(const length of [36,45,55,65,80,100,120]){
   for(const handle of [0,5,8,12]){
    const rimEnd=end-handle,start=rimEnd-length+1;if(start<20)continue;
    const k=Math.max(3,Math.floor(length*.16)),li=top(start,start+k),ri=top(rimEnd-k,rimEnd),bi=bot(start+k,rimEnd-k);
    const left=H(li),right=H(ri),base=L(bi),rim=Math.max(left,right),depth=Math.min(left,right)-base;
    if(depth<atr*3||depth>Math.abs(left)*.48||Math.abs(left-right)>depth*.25||bi-start<length*.24||rimEnd-bi<length*.24)continue;
    const z=Array.from({length:5},(_,j)=>avg(a.slice(start+Math.floor(j*length/5),start+Math.floor((j+1)*length/5)).map(x=>d*x.c)));
    if(!(z[0]>z[1]&&z[1]>z[2]&&z[4]>z[3]&&z[3]>z[2]&&Math.min(z[1],z[3])-z[2]>depth*.08))continue;
    const flatBottom=a.slice(start,rimEnd+1).filter(x=>d*x.c<=base+depth*.27).length/length;
    if(flatBottom<.14)continue;
    const q=clamp(1-Math.abs(left-right)/depth*.9-Math.abs((bi-start)/(length-1)-.5)*.65);
    const points=[pp(li,true),pp(bi,false),pp(ri,true)];
    const prior=clamp((C(start)-C(start-20))/(atr*4));
    if(handle===0){add(name('Đáy đĩa vòng cung','Đỉnh vòng cung'),start,end,rim,base,depth,70,[],ev(q,points,clamp(flatBottom/.35),clamp((C(start-20)-C(start))/(atr*3)),end));continue}
    const hi=top(rimEnd+1,end),lo=bot(rimEnd+1,end),hl=L(lo),hh=H(hi);
    if(lo>=end||hl<base+depth*.52||right-hl<atr*.5||right-hl>depth*.45||hh>rim+tol||C(end)<hl+(right-hl)*.25||prior<.25)continue;
    const hv=vol(rimEnd+1,end)/Math.max(1e-12,vol(start,rimEnd)),hc=clamp((1.25-hv)/.65);
    const evidence=ev(q,[...points,pp(lo,false),pp(hi,true)],hc,prior,end);
    add(name('Cốc tay cầm','Cốc tay cầm ngược'),start,end,rim,hl,depth,79,[],evidence);
    const cheatHigh=top(lo+1,end),cheat=H(cheatHigh);if(cheat<rim-atr*.35&&cheat-hl>=atr*.5)add(name('Cheat Pivot','Cheat Pivot giảm'),start,end,cheat,hl,depth*.8,72,[],ev(q,[...points,pp(lo,false),pp(cheatHigh,true)],hc,prior,end));
   }
  }
 }
 // Spring / UTAD: established range, sweep, re-entry; use recovery high, not the entire range ceiling as pivot.
 for(let sweep=Math.max(42,n-12);sweep<=n-2;sweep++){
  const lows=swings.filter(p=>!p.h&&p.i>=sweep-48&&p.i<sweep-3);
  if(lows.length<2)continue;
  const floor=avg(lows.map(p=>p.v)),start=lows[0].i-3,ceiling=max(start,sweep-1),width=ceiling-floor;
  if(start<12||width<atr*3||Math.max(...lows.map(p=>p.v))-Math.min(...lows.map(p=>p.v))>Math.max(tol*2,width*.12))continue;
  if(L(sweep)>=floor-Math.max(atr*.10,width*.015)||floor-L(sweep)>Math.min(width*.4,atr*4))continue;
  let reclaim=-1;for(let j=sweep;j<=Math.min(n-1,sweep+3);j++)if(C(j)>=floor+atr*.1){reclaim=j;break}
  if(reclaim<0||min(sweep+1,n-1)<L(sweep)-tol*.2)continue;
  const pivot=Math.max(max(reclaim,Math.min(n-1,reclaim+2)),floor+atr*.35),stop=L(sweep),q=clamp(.85-(Math.max(...lows.map(p=>p.v))-Math.min(...lows.map(p=>p.v)))/width);
  const points=[...lows,pp(sweep,false),pp(reclaim,true)].sort((a,b)=>a.i-b.i);
  add(name('Wyckoff Spring','Wyckoff UTAD'),start,Math.min(n-1,reclaim+2),pivot,stop,Math.max(width*.75,pivot-stop),76,[],ev(q,points,clamp(1-band(reclaim,n-1)/Math.max(atr*2,1e-12)),.8,Math.min(n-1,reclaim+2)));
 }
 // Flags / pennants: identify an impulse before consolidation and fit both boundaries independently.
 for(const end of [n-1,n-2,n-4,n-6])for(const len of [12,16,20,24,28,32]){
  const start=end-len+1;if(start<25)continue;
  const origin=bot(start-22,start-3),poleTop=top(start-3,start+2),pole=H(poleTop)-L(origin);
  if(pole<atr*4||poleTop-origin<4||C(start)<L(origin)+pole*.60)continue;
  const ps=swings.filter(p=>p.i>=start&&p.i<=end),hs=ps.filter(p=>p.h),ls=ps.filter(p=>!p.h);if(hs.length<2||ls.length<2)continue;
  const u=fit(hs),l=fit(ls),U=i=>u.b+u.m*i,D=i=>l.b+l.m*i,w=U(start)-D(start),w2=U(end)-D(end);
  if(w<atr*.8||w2<atr*.45||w2>pole*.65||min(start,end)<H(poleTop)-pole*.65||Math.max(u.err,l.err)>tol)continue;
  const su=u.m*len/w,sd=l.m*len/w,ratio=w2/w;
  const flag=su<.15&&sd<.15&&Math.abs(su-sd)<.40&&ratio>.55&&ratio<1.45;
  const pennant=su<-.12&&sd>.12&&ratio<.8;
  if(!flag&&!pennant)continue;
  const lines=[{i:start,j:n,v:U(start),w:U(n),m:u.m},{i:start,j:n,v:D(start),w:D(n)}];
  const violations=a.slice(start,end+1).filter((_,j)=>H(start+j)>U(start+j)+tol||L(start+j)<D(start+j)-tol).length/len;
  if(violations>.12||U(n)-D(n)<atr*.3)continue;
  const q=clamp(1-(u.err+l.err)/(tol*2)-violations*2);
  add(flag?name('Cờ tăng','Cờ giảm'):name('Pennant tăng','Pennant giảm'),start,end,U(n),D(n),pole,76,lines,ev(q,ps,flag?clamp(1-Math.abs(1-ratio)):clamp(1-ratio),clamp(pole/(atr*6)),Math.max(end,...ps.map(p=>p.i+3))));
 }
 // AB=CD: D confirmed by swing, use the first recovery high after D (not D candle high).
 for(let e=Math.max(3,swings.length-6);e<swings.length;e++){
  const z=swings.slice(e-3,e+1);if(!z[0]?.h||z[1].h||!z[2].h||z[3].h)continue;
  const [A,B,Cp,Dp]=z,ab=A.v-B.v,bc=Cp.v-B.v,cd=Cp.v-Dp.v;
  const ratio=bc/ab,sym=cd/ab,time=(B.i-A.i)/(Dp.i-Cp.i);
  if(ab<atr*2||ratio<.382||ratio>.886||sym<.85||sym>1.15||Dp.v>=B.v||time<.55||time>1.8||n-Dp.i>16)continue;
  const confirmed=Dp.i+3;if(confirmed>n-1)continue;
  const pivot=max(Dp.i+1,Math.min(n-1,confirmed+2)),depth=cd*.618,q=clamp(1-Math.abs(1-sym)*2-Math.abs(1-time)*.15);
  add(name('AB=CD tăng','AB=CD giảm'),A.i,Math.min(n-1,confirmed+2),pivot,Dp.v,depth,77,[],ev(q,z,clamp(1-Math.abs(1-sym)*3),1,Math.min(n-1,confirmed+2)));
 }

 }
 const contractions=x=>x.family==='vcp'?+(x.label.match(/([234])T/)?.[1]||0):0;
 const sorted=[...rows.values()].sort((x,y)=>rank[y.state]-rank[x.state]||(x.family==='vcp'&&y.family==='vcp'&&x.d===y.d?contractions(y)-contractions(x):0)||y.score-x.score||y.span-x.span),kept=[];
 for(const x of sorted){if(kept.some(y=>{const overlap=Math.max(0,Math.min(x.end,y.end)-Math.max(x.start,y.start)+1)/Math.min(x.span,y.span);return overlap>=.70&&Math.min(x.span,y.span)/Math.max(x.span,y.span)>=.65&&x.d===y.d&&((x.family===y.family&&!(x.family==='cup'&&x.label!==y.label))||(['triangle','wedge','channel','box','flag','pennant'].includes(x.family)&&['triangle','wedge','channel','box','flag','pennant'].includes(y.family)))&&Math.abs(x.pivot-y.pivot)<=Math.max(atr*2,Math.abs(x.target-x.pivot)*.35)}))continue;kept.push(x)}
 return {a,rows:kept};
};
