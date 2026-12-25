// Experimental, no execution or MM attribution.
export function earlyWarning({pattern,spot,futures,volumeRatio,now=Date.now(),closed=false}={}){
 const side=pattern==='SPRING'?1:pattern==='UPTHRUST'?-1:0;
 const missing=[], conflicts=[];
 const valid=x=>x&&Number.isFinite(x.delta)&&Math.abs(x.delta)<=100&&Number.isFinite(x.timestamp)&&now-x.timestamp>=0&&now-x.timestamp<=10000&&x.coverage>=15&&x.notional>0;
 if(!valid(spot))missing.push('Spot LIVE 15s');
 if(!valid(futures))missing.push('Futures LIVE 15s');
 if(!Number.isFinite(volumeRatio))missing.push('Volume');
 if(side&&valid(spot)&&side*spot.delta<15)conflicts.push('Spot chưa đảo chiều');
 if(side&&valid(futures)&&side*futures.delta<10)conflicts.push('Futures chưa xác nhận');
 if(Number.isFinite(volumeRatio)&&volumeRatio<1.5)conflicts.push('Volume chưa đạt');
 const state=!side?'WAIT':missing.length||conflicts.length?'WATCH_'+(side>0?'LONG':'SHORT'):(closed?'CONFIRMED_':'EARLY_')+(side>0?'LONG':'SHORT');
 return {state,missing,conflicts,pattern:pattern||null,timestamp:now,provisional:!closed,trade:false};
}
export function recordTransition(log,event,key,limit=500){
 const previous=log.find(x=>x.key===key);
 if(previous&&previous.state===event.state)return log;
 return [{...event,key},...log].slice(0,limit);
}
