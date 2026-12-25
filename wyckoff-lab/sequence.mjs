import {observe} from './phases.mjs';
export function candidate(rows,now,side,flow){
 const closed=rows.filter(r=>Number(r[6])<now).slice(-120);
 if(closed.length<21||closed.some((r,i)=>i&&Number(r[0])-Number(closed[i-1][0])!==900000)||now-Number(closed.at(-1)[6])>901000)return {status:'UNKNOWN'};
 const p=observe(closed,now,side);if(!['B','C','D'].includes(p.phase))return {status:'WATCH',phase:p.phase};
 const keys=['ts','price','previous_delta','delta','spot_delta','volume_ratio','absorption_move','oi_change'];
 if(!keys.every(k=>Number.isFinite(flow?.[k]))||now-flow.ts<0||now-flow.ts>5000||flow.price<=0||['previous_delta','delta','spot_delta'].some(k=>Math.abs(flow[k])>1)||flow.volume_ratio<0)return {status:'UNKNOWN'};
 const s=side==='LONG'?1:-1,level=s===1?p.support:p.resistance,near=Math.abs(flow.price/level-1)<=.003,absorption=s*flow.previous_delta<=-.25&&Math.abs(flow.absorption_move)<=.0005&&flow.volume_ratio>=1.5,turn=s*flow.delta>=.15&&s*flow.spot_delta>=.10;
 let status=near&&absorption?'STOP':'WATCH';if(status==='STOP'&&turn)status='TURN';if(status==='TURN'&&['C','D'].includes(p.phase)&&flow.oi_change>=.002)status='START_CANDIDATE';return {status,phase:p.phase,side,near,absorption,turn,mode:'SHADOW_ONLY'};
}
export class Sequence{
 constructor(){this.states=new Map();this.clock=new Map();}
 feed(symbol,side,rows,now,flow){
 if(!['BTCUSDT','ETHUSDT'].includes(symbol)||!['LONG','SHORT'].includes(side)||!Number.isSafeInteger(now)||now<0)throw Error('identity');
 const key=symbol+':'+side,last=this.clock.get(key)??-1;if(now<=last)return 'IGNORED';this.clock.set(key,now);
 let r;try{r=candidate(rows,now,side,flow);}catch{r={status:'UNKNOWN'};}
 const p=flow?.price,s=side==='LONG'?1:-1,status=r.status;
 if(status==='UNKNOWN'||!Number.isFinite(p)||p<=0||(last>=0&&now-last>5000)){this.states.delete(key);return 'RESET';}
 const st=this.states.get(key);if(st&&(now-st.start>60000||s*(p/st.anchor-1)<-.003||!['B','C','D'].includes(r.phase))){this.states.delete(key);return 'INVALIDATED';}
 if(!st){if(status==='STOP'){this.states.set(key,{stage:'STOP',start:now,anchor:p});return 'STOP';}return 'WATCH';}
 if(st.stage==='STOP'&&['TURN','START_CANDIDATE'].includes(status)){st.stage='TURN';st.turn_price=p;return 'TURN';}
 if(st.stage==='TURN'&&status==='START_CANDIDATE'&&s*(p/st.turn_price-1)>=.0005){st.stage='START';return 'START_CANDIDATE';}
 return st.stage==='START'?'TRACKING':st.stage;
 }
}
