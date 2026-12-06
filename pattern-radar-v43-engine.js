/* V43 experimental closed-candle geometric pattern detector */
window.patternRadar43 = function engine(raw,now=Date.now()){
 const a=raw.filter(x=>+x[6]<now).slice(-320).map(x=>({t:+x[0],end:+x[6],o:+x[1],h:+x[2],l:+x[3],c:+x[4],v:+x[7]}));
 const n=a.length-1;if(n<79||a.some((x,i)=>![x.o,x.h,x.l,x.c,x.v].every(Number.isFinite)||x.l<=0||x.h<Math.max(x.o,x.c)||x.l>Math.min(x.o,x.c)||x.v<0||(i&&a[i-1].end+1!==x.t)))return {a,rows:[]};
 const avg=x=>x.reduce((s,v)=>s+v,0)/x.length, hi=(i,j)=>Math.max(...a.slice(i,j+1).map(x=>x.h)),lo=(i,j)=>Math.min(...a.slice(i,j+1).map(x=>x.l));
 const atr=avg(a.slice(-14).map((x,i)=>{const p=a[n-14+i].c;return Math.max(x.h-x.l,Math.abs(x.h-p),Math.abs(x.l-p))}));if(!(atr>0))return {a,rows:[]};
 const tol=Math.max(atr*.65,a[n].c*.002), rows=new Map();
 const fit=p=>{const mx=avg(p.map(x=>x.i)),my=avg(p.map(x=>x.v)),den=p.reduce((s,x)=>s+(x.i-mx)**2,0),m=den?p.reduce((s,x)=>s+(x.i-mx)*(x.v-my),0)/den:0;return {m,b:my-m*mx,err:avg(p.map(x=>Math.abs(x.v-(my+m*(x.i-mx)))))}};
 for(const d of [1,-1]){
 const H=i=>d===1?a[i].h:-a[i].l,L=i=>d===1?a[i].l:-a[i].h,C=i=>d*a[i].c;
 const max=(i,j)=>Math.max(...a.slice(i,j+1).map(x=>d===1?x.h:-x.l)),min=(i,j)=>Math.min(...a.slice(i,j+1).map(x=>d===1?x.l:-x.h));
 const swings=[];for(let i=3;i<=n-3;i++){let h=true,l=true;for(let j=i-3;j<=i+3;j++)if(j!==i){if(H(i)<=H(j))h=false;if(L(i)>=L(j))l=false}if(h!==l){const p={i,v:h?H(i):L(i),h};const q=swings.at(-1);if(q?.h===p.h){if(h?p.v>q.v:p.v<q.v)swings[swings.length-1]=p}else swings.push(p)}}
 const flat=v=>Math.max(...v)-Math.min(...v)<=tol*1.7;
 const name=(l,s)=>d===1?l:s;
 function add(label,start,end,pivot,stop,height,quality,lines=[],sweep=false){
  if(start<0||end<start+5||end>n||n-end>22||!Number.isFinite(pivot+stop+height)||height<atr*1.2||pivot-stop<atr*.4||d*pivot<=0||d*stop<=0||d*(pivot+height)<=0)return;
  const line=typeof lines[0]?.m==='number'?lines[0]:null, level=i=>line?pivot+line.m*(i-n):pivot;
  let hit=-1,rv=0;for(let i=Math.max(end+1,n-4);i<=n;i++){const lv=level(i),vol=avg(a.slice(i-20,i).map(x=>x.v));if(C(i)>lv+atr*.12&&C(i-1)<=level(i-1)+atr*.12&&vol>0&&a[i].v/vol>=1.15){hit=i;rv=a[i].v/vol;break}}
  const broken=hit>=0&&a.slice(hit+1).some((_,j)=>C(hit+1+j)<level(hit+1+j)-atr*.3);
  if(broken||C(n)<stop||hit<0&&(C(n)>pivot+atr*.12||pivot-C(n)>Math.max(height*.8,atr*4)))return;
  if(hit>=0&&C(n)<level(n)-atr*.3)return;
  const entry=hit>=0?level(hit):pivot, target=entry+height, sl=stop-atr*.18;
  if(d*sl<=0||d*target<=0||entry-sl<=0)return;
  const score=Math.round(Math.min(99,Math.max(0,quality+(hit>=0?12+Math.min(7,(rv-1)*4):0)+(Math.abs(C(n)-pivot)<atr?4:0))));
  const item={label,d,start,end,pivot:d*entry,target:d*target,sl:d*sl,score,state:hit>=0?'BREAKOUT':'FORMING',hit,rv,rr:height/(entry-sl),lines:lines.map(x=>({i:x.i,j:x.j,v:d*x.v,w:d*x.w})),last:a[n].t};
  if(!item.lines.length)item.lines=[{i:start,j:n,v:d*pivot,w:d*pivot},{i:start,j:n,v:d*stop,w:d*stop}];
  const k=label+'|'+d,old=rows.get(k);if(!old||((item.state==='BREAKOUT'?100:0)+score)>((old.state==='BREAKOUT'?100:0)+old.score))rows.set(k,item);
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
 for(const end of [n-1,n-3,n-5]){
 for(const len of [16,25,40,60,90]){
 const start=end-len+1;if(start<12)continue;
 const ps=swings.filter(x=>x.i>=start&&x.i<=end),hs=ps.filter(x=>x.h),ls=ps.filter(x=>!x.h);if(hs.length<2||ls.length<2)continue;
 const u=fit(hs),l=fit(ls),U=i=>u.b+u.m*i,D=i=>l.b+l.m*i;
 const width=U(start)-D(start),last=U(end)-D(end);if(width<atr*2||last<atr*.65||u.err>tol||l.err>tol)continue;
 if(a.slice(start,end+1).filter((x,k)=>H(start+k)>U(start+k)+tol||L(start+k)<D(start+k)-tol).length>len*.16)continue;
 const su=u.m*len/width,sd=l.m*len/width,conv=last/width,lines=[{i:start,j:n,v:U(start),w:U(n),m:u.m},{i:start,j:n,v:D(start),w:D(n)}];
 const emit=(label,q,h=width)=>add(label,start,end,U(n),D(n),h,q,lines);
 const flatU=Math.abs(su)<.20,flatL=Math.abs(sd)<.20;
 if(flatU&&flatL&&hs.length>=3&&ls.length>=2&&Math.max(...hs.map(x=>x.v))-Math.min(...hs.map(x=>x.v))<=tol*2)emit(name('Hộp Darvas tăng','Hộp Darvas giảm'),68);
 if(flatU&&sd>.25&&conv<.8)emit(name('Tam giác tăng','Tam giác giảm'),76);
 if(su<-.25&&flatL&&conv<.8)emit(name('Tam giác giảm — phá ngược','Tam giác tăng — phá ngược'),65);
 if(su<-.18&&sd>.18&&conv<.78)emit('Tam giác hội tụ',74);
 if(su<-.16&&sd<-.10&&su<sd-.15&&conv<.8)emit(name('Nêm giảm','Nêm tăng'),76);
 if(su>.10&&sd>.16&&sd>su+.15&&conv<.8)emit(name('Nêm tăng — phá ngược','Nêm giảm — phá ngược'),64);
 if(Math.abs(su-sd)<.23&&Math.abs(su)>.25&&conv>.70&&conv<1.35)emit(name('Kênh giá — phá lên','Kênh giá — phá xuống'),69);
 const pole=Math.max(0,C(start)-C(start-10)),poleLow=min(start-10,start);
 if(len<=25&&pole>atr*3&&last<pole*.65&&C(end)>poleLow+pole*.4){
 if(su<.1&&sd<.1&&Math.abs(su-sd)<.35&&conv>.65)emit(name('Cờ tăng','Cờ giảm'),75,pole);
 if(su<-.10&&sd>.10&&conv<.75)emit(name('Pennant tăng','Pennant giảm'),76,pole);
 }
 }
 // VCP 2–4 contractions, volatility AND volume contraction, near resistance.
 const ps=swings.filter(x=>x.i>=end-110&&x.i<=end);
 for(const count of [2,3,4]){
 const z=ps.slice(-2*count);if(z.length!==2*count||!z[0].h||z.at(-1).h)continue;
 const legs=Array.from({length:count},(_,i)=>({h:z[2*i],l:z[2*i+1]})),depths=legs.map(x=>x.h.v-x.l.v),vols=legs.map(x=>avg(a.slice(x.h.i,x.l.i+1).map(x=>x.v)));
 const tops=legs.map(x=>x.h.v),res=Math.max(...tops),start=z[0].i;
 if(start<20||depths[0]<atr*2.5||!depths.slice(1).every((v,i)=>v<depths[i]*.82)||!vols.slice(1).every((v,i)=>v<vols[i]*1.05)||Math.max(...tops)-Math.min(...tops)>depths[0]*.40||C(start)-C(start-20)<atr*2)continue;
 add(name('VCP '+count+'T','VCP giảm '+count+'T'),start,z.at(-1).i,res,z.at(-1).v,depths[0],79);
 }
 // Cup/rounded base: rim symmetry, central trough, curvature sampled in thirds.
 for(const length of [45,65,90,120]){
 const start=end-length+1;if(start<15)continue;
 const cupEnd=end-8, span=cupEnd-start, left=max(start,start+Math.floor(span*.17)),right=max(cupEnd-Math.floor(span*.17),cupEnd),base=min(start,cupEnd),depth=Math.min(left,right)-base;
 if(depth<atr*3||Math.abs(left-right)>depth*.23||depth>Math.abs(left)*.45)continue;
 const means=Array.from({length:5},(_,j)=>avg(a.slice(start+Math.floor(j*(span+1)/5),start+Math.floor((j+1)*(span+1)/5)).map(x=>d*x.c)));
 if(!(means[0]>means[1]&&means[1]>means[2]&&means[4]>means[3]&&means[3]>means[2]&&Math.min(means[1],means[3])-means[2]>depth*.08))continue;
 const handleLow=min(cupEnd+1,end),handleHigh=max(cupEnd+1,end);
 if(handleLow>base+depth*.5&&right-handleLow<depth*.45&&right-handleLow>atr*.35&&handleHigh<=Math.max(left,right)+tol&&C(start)-C(start-15)>atr){
 add(name('Cốc tay cầm','Cốc tay cầm ngược'),start,end,Math.max(left,right),handleLow,depth,79);
 if(handleHigh<Math.max(left,right)-atr*.25)add(name('Cheat Pivot','Cheat Pivot giảm'),start,end,handleHigh,handleLow,depth*.8,72);
 }
 const m=end-length+1, thirds=[avg(a.slice(m,m+Math.floor(length/3)).map(x=>d*x.c)),avg(a.slice(m+Math.floor(length/3),m+Math.floor(2*length/3)).map(x=>d*x.c)),avg(a.slice(m+Math.floor(2*length/3),end+1).map(x=>d*x.c))];
 if(thirds[0]-thirds[1]>depth*.15&&thirds[2]-thirds[1]>depth*.15)add(name('Đáy đĩa vòng cung','Đỉnh vòng cung'),start,end,Math.max(left,right),base,depth,70);
 }
 // High tight flag: explicit classic 90% advance in <=40 bars; bearish mirror has a separate label.
 for(const len of [10,15,20,25]){
 const start=end-len+1;if(start<40)continue;
 const top=max(start,end),bottom=min(start,end),origin=min(start-40,start-1),advance=top-origin;
 const pct=d===1?advance/origin:advance/Math.abs(origin);
 if(advance>atr*5&&pct>=(d===1?.90:.45)&&(top-bottom)<advance*.25&&(top-bottom)/Math.abs(top)<.25&&C(start)-origin>advance*.72)add(name('High-Tight Flag / Power Play','Power Play giảm (đối xứng)'),start,end,top,bottom,advance*.5,80);
 }
 // Wyckoff spring / UTAD: sweep and close back into established range, then test of range edge.
 for(let sweep=Math.max(35,end-9);sweep<=end;sweep++){
 const p=swings.filter(x=>!x.h&&x.i>=sweep-45&&x.i<sweep-2);if(p.length<2)continue;
 const floor=Math.min(...p.map(x=>x.v)),ceiling=max(sweep-35,sweep-1);
 if(!flat(p.map(x=>x.v))||ceiling-floor<atr*3||L(sweep)>floor-atr*.25||C(sweep)<floor+atr*.1||L(sweep)<floor-atr*2.5)continue;
 if(end>sweep&&min(sweep+1,end)<L(sweep))continue;
 add(name('Wyckoff Spring','Wyckoff UTAD'),sweep-35,end,Math.max(H(sweep),floor+atr*.3),L(sweep),ceiling-floor,76);
 }
 }
 // AB=CD completion and reversal confirmation by recent swing high.
 for(let e=Math.max(3,swings.length-5);e<swings.length;e++){
 const z=swings.slice(e-3,e+1);if(z[0].h!==true||z[1].h||!z[2].h||z[3].h)continue;
 const [A,B,Cp,Dp]=z,ab=A.v-B.v,bc=Cp.v-B.v,cd=Cp.v-Dp.v;
 if(ab<atr*2||bc/ab<.382||bc/ab>.886||cd/ab<.85||cd/ab>1.15||Dp.v>=B.v||Math.abs((B.i-A.i)/(Dp.i-Cp.i)-1)>.65)continue;
 const p=H(Dp.i);add(name('AB=CD tăng','AB=CD giảm'),A.i,Dp.i,p,Dp.v,cd*.618,77);
 }
 }
 return {a,rows:[...rows.values()].sort((x,y)=>(y.state==='BREAKOUT')-(x.state==='BREAKOUT')||y.score-x.score)};
};
