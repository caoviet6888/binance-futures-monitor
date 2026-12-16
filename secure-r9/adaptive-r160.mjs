// R158 regime-aware opportunity priority, R159 forward sample calibration. No order logic.
export function adaptivePriorityR158(base,brain,side){
 if(!base||!Number.isFinite(base.score)||![1,-1].includes(side))return {...base,strategy:'CHỜ DỮ LIỆU',adjust:0,regime:'UNKNOWN'};
 const regime=brain?.regime||'UNKNOWN',aligned=(regime==='TREND_UP'&&side===1)||(regime==='TREND_DOWN'&&side===-1),opposed=(regime==='TREND_UP'&&side===-1)||(regime==='TREND_DOWN'&&side===1);
 const chart=brain?.chart,sweep=side===1?brain?.sweep==='LOW':brain?.sweep==='HIGH',breakout=side===1?brain?.breakout==='UP':brain?.breakout==='DOWN',bos=chart?.event?.dir===side;
 let strategy='THEO DÕI',adjust=0;
 if(regime==='VOLATILE'){strategy='CHỜ RETEST / BIẾN ĐỘNG CAO';adjust=-6;}
 else if(aligned){strategy=breakout||bos?'BREAKOUT / RETEST':'TIẾP DIỄN / PULLBACK';adjust=breakout||bos?6:4;}
 else if(opposed){strategy=sweep||chart?.event?.type==='CHoCH'&&bos?'ĐẢO CHIỀU CẦN XÁC NHẬN':'NGƯỢC XU HƯỚNG';adjust=sweep?0:-6;}
 else if(regime==='RANGE'){strategy=sweep?'QUÉT THANH KHOẢN / ĐẢO CHIỀU':breakout?'PHÁ BIÊN / RETEST':'GIAO DỊCH TRONG BIÊN';adjust=sweep?5:breakout?1:0;}
 const coverage=Number.isFinite(base.coverage)?Math.max(0,Math.min(100,base.coverage)):0;
 const score=Math.round(Math.max(0,Math.min(100,50+(base.score+adjust-50)*(.5+.5*coverage/100))));
 const tier=score>=75?3:score>=55?2:0;
 return {...base,baseScore:base.score,score,tier,label:tier===3?'ƯU TIÊN CAO':tier===2?'THEO DÕI':'QUÉT ĐỊNH KỲ',strategy,regime,adjust};
}
export function calibrationR159(records,now){
 const groups=new Map(),windowMs=180*86400000,seen=new Set();
 for(const x of Array.isArray(records)?records:[]){
  if(!x||typeof x.id!=='string'||seen.has(x.id)||!['WIN','LOSS','AMBIGUOUS','GAP','TIMEOUT','NO_ENTRY','SUPERSEDED'].includes(x.state)||!Number.isFinite(x.ended)||x.ended>=now||now-x.ended>windowMs)continue;
  if(!x.tf||!['RANGE','TREND_UP','TREND_DOWN','VOLATILE'].includes(x.regime)||![1,-1].includes(x.side)||!/^[0-4]$/.test(x.scoreBand))continue;
  seen.add(x.id);const key=[x.tf,x.regime,x.side,x.scoreBand].join('|');
  if(!groups.has(key))groups.set(key,{tf:x.tf,regime:x.regime,side:x.side,band:Number(x.scoreBand),w:0,l:0,uncertain:0,other:0});
  const g=groups.get(key);if(x.state==='WIN')g.w++;else if(x.state==='LOSS')g.l++;else if(['AMBIGUOUS','GAP','TIMEOUT'].includes(x.state))g.uncertain++;else g.other++;
 }
 return [...groups.values()].map(g=>{
  const n=g.w+g.l,valid=n>=50&&g.uncertain<=n/2;let win=null,lo=null,hi=null;
  if(valid){const p=g.w/n,z=1.96,d=1+z*z/n,mid=(p+z*z/(2*n))/d,half=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;win=Math.round(100*p);lo=Math.max(0,Math.round(100*(mid-half)));hi=Math.min(100,Math.round(100*(mid+half)));}
  return {...g,n,win,lo,hi,reason:valid?'MẪU QUAN SÁT':n<50?'CHƯA ĐỦ 50 MẪU':'NHIỀU MẪU MƠ HỒ'};
 }).sort((a,b)=>b.n-a.n);
}
export function adaptiveSelfTestR160(){
 const base={score:85,coverage:100},b={regime:'TREND_UP',breakout:'UP'};
 if(adaptivePriorityR158(base,b,1).score!==91||adaptivePriorityR158(base,b,-1).score!==79)throw Error('R158 direction');
 if(adaptivePriorityR158({...base,coverage:50},b,1).score>=91||adaptivePriorityR158({score:null,tier:1},null,1).tier!==1)throw Error('R158 coverage');
 const now=1800000000000,s={tf:'3m',regime:'RANGE',side:1,scoreBand:'3',ended:now-1000};
 const hist=Array.from({length:50},(_,i)=>({...s,id:'x'+i,state:i<30?'WIN':'LOSS'}));let q=calibrationR159(hist,now)[0];
 if(q.win!==60||q.lo>=60||q.hi<=60||calibrationR159(hist.slice(0,49),now)[0].win!==null)throw Error('R159 sample');
 if(calibrationR159([...hist,...Array.from({length:26},(_,i)=>({...s,id:'a'+i,state:'AMBIGUOUS'}))],now)[0].win!==null)throw Error('R159 ambiguous');
 if(calibrationR159([...hist,hist[0],{...s,id:'future',ended:now+1,state:'WIN'}],now)[0].n!==50)throw Error('R159 dedupe/no lookahead');
 return true;
}
