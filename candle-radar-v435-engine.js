/* V43.5 candlestick geometry and causal context filtering */
window.candleShapes435 = function shapes(a,i,A){
 const x=a[i],p=a[i-1],q=a[i-2],m=a[i-3];if(!x||!p||!q||!m||!(A>0))return [];
 const f=z=>{const r=z.h-z.l,b=Math.abs(z.c-z.o);return {r,b,u:z.h-Math.max(z.o,z.c),l:Math.min(z.o,z.c)-z.l,dir:Math.sign(z.c-z.o),pos:r?(z.c-z.l)/r:.5}};
 const X=f(x),P=f(p),Q=f(q),M=f(m),out=[];
 const add=(id,name,d,len,type,quality)=>out.push({id,name,d,len,type,quality});
 if(X.r>=A*.65&&X.b>=X.r*.1&&X.b<=X.r*.4&&X.l>=2*X.b&&X.u<=X.r*.18&&X.pos>=.65)add("hammer","Hammer / Búa",1,1,"REV",X.l/X.r);
 if(X.r>=A*.65&&X.b>=X.r*.1&&X.b<=X.r*.4&&X.u>=2*X.b&&X.l<=X.r*.18&&X.pos<=.35)add("shoot","Shooting Star",-1,1,"REV",X.u/X.r);
 if(X.r>=A*.7&&X.b<=X.r*.1&&X.l>=X.r*.7&&X.u<=X.r*.15)add("dragon","Doji Chuồn chuồn",1,1,"REV",X.l/X.r);
 if(X.r>=A*.7&&X.b<=X.r*.1&&X.u>=X.r*.7&&X.l<=X.r*.15)add("grave","Doji Bia mộ",-1,1,"REV",X.u/X.r);
 if(X.r>=A*.9&&X.b>=X.r*.88&&X.dir)add(X.dir>0?"maruL":"maruS",X.dir>0?"Marubozu tăng":"Marubozu giảm",X.dir,1,"CONT",X.b/X.r);
 for(const d of [1,-1]){
 const n=(l,s)=>d===1?l:s, T=z=>d*z.c,O=z=>d*z.o,H=z=>d===1?z.h:-z.l,L=z=>d===1?z.l:-z.h;
 if(P.dir===-d&&X.dir===d&&P.b>=A*.25&&X.b>=Math.max(P.b*1.05,A*.5)&&O(x)<=T(p)+A*.03&&T(x)>=O(p))add(n("engL","engS"),n("Engulfing tăng","Engulfing giảm"),d,2,"REV",Math.min(1,X.b/P.b/1.8));
 if(P.dir===-d&&X.dir===d&&P.b>=A*.5&&X.b>=A*.35&&O(x)<=T(p)+A*.12&&T(x)>(T(p)+O(p))/2&&T(x)<O(p))add(n("pierce","cloud"),n("Piercing / Xuyên thấu","Dark Cloud / Mây đen"),d,2,"REV",Math.min(1,(T(x)-T(p))/P.b));
 if(Q.dir===-d&&Q.b>=A*.55&&P.b<=Q.b*.4&&X.dir===d&&X.b>=A*.45&&T(x)>(T(q)+O(q))/2&&Math.max(O(p),T(p))<=T(q)+Q.b*.35)add(n("morning","evening"),n("Morning Star","Evening Star"),d,3,"REV",Math.min(1,(T(x)-T(q))/Q.b));
 if([X,P,Q].every(z=>z.dir===d&&z.b>=A*.4&&z.b>=z.r*.55&&(d===1?z.u:z.l)<=z.r*.25)&&T(x)>T(p)&&T(p)>T(q)&&O(x)>=O(p)-A*.08&&O(x)<=T(p)+A*.10&&O(p)>=O(q)-A*.08&&O(p)<=T(q)+A*.10)add(n("soldiers","crows"),n("Ba Lính Trắng","Ba Quạ Đen"),d,3,"BOTH",Math.min(1,(X.b+P.b+Q.b)/(A*2.4)));
 // Mother bar, inside bar, false break through mother boundary, then close beyond inside bar in opposite direction.
 if(p.h<q.h&&p.l>q.l&&Q.r>=A*.65&&L(x)<L(q)-A*.04&&T(x)>H(p)&&X.dir===d&&X.r>=A*.65)add(n("fakeyL","fakeyS"),n("Fakey tăng","Fakey giảm"),d,3,"TRAP",Math.min(1,X.b/X.r+.3));
 // Four-bar variant: sweep closes back inside mother, next candle confirms recovery.
 if(q.h<m.h&&q.l>m.l&&M.r>=A*.65&&L(p)<L(m)-A*.04&&T(p)>L(m)&&T(p)<H(m)&&T(x)>H(q)&&X.dir===d&&X.b>=A*.35)add(n("fakeyL","fakeyS"),n("Fakey tăng","Fakey giảm"),d,4,"TRAP",Math.min(1,X.b/A));
 if(P.dir===-d&&P.b>=A*.6&&X.b<=P.b*.45&&Math.max(x.o,x.c)<Math.max(p.o,p.c)&&Math.min(x.o,x.c)>Math.min(p.o,p.c)&&X.dir===d)add(n("haramiL","haramiS"),n("Harami tăng","Harami giảm"),d,2,"REV",.7);
 if(Math.abs((d===1?x.l:x.h)-(d===1?p.l:p.h))<=A*.10&&P.dir===-d&&X.dir===d&&P.b>=A*.3&&X.b>=A*.3)add(n("tweezerL","tweezerS"),n("Tweezer Bottom","Tweezer Top"),d,2,"REV",.75);
 }
 return out;
};
window.candleRadar435 = function engine(raw,now=Date.now(),options={}){
 const a=(Array.isArray(raw)?raw:[]).filter(x=>Array.isArray(x)&&+x[6]<now).slice(-350).map(x=>({t:+x[0],end:+x[6],o:+x[1],h:+x[2],l:+x[3],c:+x[4],v:x[7]==null?NaN:+x[7],buy:x[10]==null?NaN:+x[10]}));
 if(a.length<65||a.some((x,i)=>![x.t,x.end,x.o,x.h,x.l,x.c,x.v].every(Number.isFinite)||x.l<=0||x.h<Math.max(x.o,x.c)||x.l>Math.min(x.o,x.c)||x.v<0||x.end<x.t||(i&&x.t!==a[i-1].end+1)))return {rows:[],valid:false};
 const avg=z=>z.reduce((s,v)=>s+v,0)/Math.max(1,z.length),clamp=x=>Math.max(0,Math.min(1,x)),n=a.length;
 const ema=(p)=>{let v=a[0].c;return a.map(x=>v+=(x.c-v)*2/(p+1))},e20=ema(20),e50=ema(50);
 let gain=0,loss=0,atr=0;const A=[],R=[],S=[],ER=[];
 for(let i=0;i<n;i++){const x=a[i],p=a[i-1]||x,delta=x.c-p.c,tr=Math.max(x.h-x.l,Math.abs(x.h-p.c),Math.abs(x.l-p.c));if(i===0){atr=tr}else if(i<=14){gain=(gain*(i-1)+Math.max(delta,0))/i;loss=(loss*(i-1)+Math.max(-delta,0))/i;atr=(atr*(i-1)+tr)/i}else{gain=(gain*13+Math.max(delta,0))/14;loss=(loss*13+Math.max(-delta,0))/14;atr=(atr*13+tr)/14}A.push(atr);R.push(loss===0?(gain===0?50:100):100-100/(1+gain/loss));S.push(avg(a.slice(Math.max(0,i-19),i+1).map(x=>x.c)));const v=a.slice(Math.max(0,i-12),i+1);ER.push(Math.abs(v.at(-1).c-v[0].c)/Math.max(1e-12,v.slice(1).reduce((z,c,j)=>z+Math.abs(c.c-v[j].c),0)))}
 const rows=[];for(let i=Math.max(60,n-(options.history||100));i<n;i++){
 const B=A[i-1];if(!(B>0))continue;let candidates=window.candleShapes435(a,i,B);
 for(const z of candidates){
 const j=i-z.len+1,b=j-1,d=z.d,T=A[b];if(b<50||!(T>0))continue;
 const base=a.slice(b-19,b+1),mean=avg(base.map(x=>x.v)),cluster=a.slice(j,i+1),rv=mean>0?avg(cluster.map(x=>x.v))/mean:0,rvLast=mean>0?a[i].v/mean:0;
 const slope=(e20[b]-e20[b-5])/T,spread=(e20[b]-e50[b])/T,smSlope=(S[b]-S[b-5])/T,rsi=R[b],eff=ER[b],p=a[b].c;
 const trendUp=slope>.28&&spread>.2&&smSlope>.12,trendDown=slope<-.28&&spread<-.2&&smSlope<-.12;
 const prior=d===1?trendDown:trendUp,aligned=d===1?trendUp:trendDown,extreme=d===1?rsi<=42:rsi>=58;
 const hi=Math.max(...cluster.map(x=>x.h)),lo=Math.min(...cluster.map(x=>x.l)),priorLo=Math.min(...base.map(x=>x.l)),priorHi=Math.max(...base.map(x=>x.h));
 const edge=d===1?lo<=priorLo+T*.35:hi>=priorHi-T*.35;
 const chop=(!trendUp&&!trendDown)&&(eff<.30||Math.abs(spread)<.22);
 const rangeBreak=d===1?a[i].c>priorHi+T*.1:a[i].c<priorLo-T*.1;
 const q=a[i],flowOK=Number.isFinite(q.buy)&&q.buy>=0&&q.buy<=q.v&&q.v>0;const flow=flowOK?(d===1?q.buy/q.v:1-q.buy/q.v):null;
 let context=false;
 if(z.type==="REV")context=prior&&(extreme||edge)&&Math.max(rv,rvLast)>=1.15&&!chop;
 else if(z.type==="CONT")context=(aligned||rangeBreak)&&rvLast>=1.6&&(!chop||rangeBreak)&&(!flowOK||flow>=.55);
 else if(z.type==="TRAP")context=edge&&Math.max(rv,rvLast)>=1.3&&(!chop||rvLast>=1.7);
 else context=(prior&&extreme||aligned)&&Math.max(rv,rvLast)>=1.2&&!chop;
 if(!context)continue;
 const trigger=d===1?hi+T*.05:lo-T*.05,sl=d===1?lo-T*.12:hi+T*.12;if(sl<=0||trigger<=0)continue;
 const score=Math.round(Math.min(99,35*clamp(z.quality)+20*(prior||aligned?1:.65)+15*(extreme||rangeBreak?1:.6)+20*clamp(Math.max(rv,rvLast)/2)+10*(edge||rangeBreak?1:.5)));
 if(score<(options.minScore||60))continue;
 let state="WATCH",activation=null,last=i;
 for(let k=i+1;k<=Math.min(n-1,i+5);k++){last=k;const y=a[k];const stop=d===1?y.l<=sl:y.h>=sl;if(stop){state="FAILED";break}if(d*(y.c-trigger)>0){state="TRIGGERED";activation=y.t;break}}
 if(state==="WATCH"&&n-1-i>=5)state="EXPIRED";
 if(state==="TRIGGERED")for(let k=last+1;k<n;k++){if(d===1?a[k].l<=sl:a[k].h>=sl){state="FAILED";break}}
 rows.push({...z,score,state,trigger,sl,activation,time:a[i].t,startTime:a[j].t,age:n-1-i,rv,rvLast,rsi,ema20:e20[b],sma20:S[b],ema50:e50[b],flow,trend:trendUp?"UP":trendDown?"DOWN":"SIDE",edge});
 }
 }
 // One best signal per candle and side; retain alternate names for audit.
 const group=new Map();for(const x of rows.sort((a,b)=>b.score-a.score||b.len-a.len)){const k=x.time+"|"+x.d,old=group.get(k);if(old){old.alternates.push(x.name);continue}group.set(k,{...x,alternates:[]})}return {valid:true,rows:[...group.values()].sort((a,b)=>b.time-a.time||b.score-a.score)};
};
