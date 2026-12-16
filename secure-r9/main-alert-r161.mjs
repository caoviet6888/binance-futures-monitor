// R161: MAIN-only notification quality. Does not hide or mutate scan plans.
export function mainAlertQualityR161(p,x,v,now,threshold=75){
 threshold=Number.isInteger(threshold)&&threshold>=50&&threshold<=90&&threshold%5===0?threshold:75;
 const wait=(reason,code)=>({ok:false,reason,code});
 if(!p?.mainOKR156||!x||x.invalidated)return wait('CẤU TRÚC CHƯA XÁC NHẬN','STRUCTURE');
 if(!Number.isFinite(v?.score)||!Number.isFinite(v?.brainAt)||v.brainAt>now+1000||now-v.brainAt>120000||!(v.coverage>=50))return wait('THIẾU DỮ LIỆU AI MỚI','MISSING');
 if(v.score<threshold)return wait('AI DƯỚI NGƯỠNG '+threshold,'SCORE');
 const side=p.side,bias=x.context08?.major||x.structure||0;
 const contrary=p.bias===-side||bias===-side||v.regime===(side===1?'TREND_DOWN':'TREND_UP');
 if(contrary){
  const span=Number(p.tf.slice(0,-1))*({m:60000,h:3600000,d:86400000}[p.tf.slice(-1)]||0),ev=v.chartEvent,cv=x.ind18?.cvPct;
  if(!(span>0&&ev&&['CHoCH','BOS','BREAK'].includes(ev.type)&&ev.dir===side&&Number.isFinite(v.chartAt)&&v.chartAt<=now&&now-v.chartAt<=2*span&&v.chartAt===x.closedAt&&Number.isFinite(cv)&&side*cv>0))return wait('NGƯỢC XU HƯỚNG · CHỜ NẾN ĐÓNG PHÁ CẤU TRÚC + CVD CÙNG HƯỚNG','REVERSAL');
 }
 return {ok:true,code:'PASS',reason:'ĐẠT R163 · '+v.score+'/100 (ngưỡng '+threshold+')'};
}
export function mainAlertCandidateR161(sym,e,kind){
 if(!e?.qualityR161?.ok||!['plan','entry'].includes(kind)||!/^[A-Z0-9_]{2,30}USDT$/.test(sym)||!/^\d+[mhd]$/.test(e.tf)||![1,-1].includes(e.side)||!/^\d+-\d+$/.test(e.lifeR18||''))return null;
 return {id:['main07',kind,sym,e.tf,e.side,e.lifeR18].join(':'),note:''};
}
export function mainMessageR161(msg,e){
 const lines=String(msg).split('\n').filter(l=>!l.startsWith('AI FIRST ')).map(l=>/^(HT|KC) /.test(l)?l.replace(/\s*\([^)]*\)\s*$/,''):l);
 const v=e.aiR156||{},note='R163 · AI '+(Number.isFinite(v.score)?v.score+'/100':'—')+' · dữ liệu '+(v.coverage??0)+'% · '+(e.qualityR161?.ok?'ĐẠT LỌC':'CHỜ');
 const pos=lines.findIndex(l=>/^(Chỉ tham chiếu|Tham chiếu)/i.test(l));lines.splice(pos<0?lines.length:pos,0,note);
 return lines.join('\n');
}
export function mainAlertSelfTestR161(){
 const now=1800000000000,p={mainOKR156:true,side:1,tf:'15m',bias:1,lifeR18:'1800000000000-1799999999999'},x={closedAt:now-1,ind18:{cvPct:2}},v={score:75,coverage:75,brainAt:now,regime:'TREND_UP'};
 if(!mainAlertQualityR161(p,x,v,now).ok||!mainAlertQualityR161(p,x,{...v,score:50},now,50).ok||mainAlertQualityR161(p,x,{...v,score:74},now,99).ok||mainAlertQualityR161(p,x,v,now,90).ok)throw Error('R163 threshold');
 for(const patch of [{score:48},{score:65},{score:74},{score:null},{brainAt:now-120001},{coverage:0}])if(mainAlertQualityR161(p,x,{...v,...patch},now).ok)throw Error('R161 low or stale');
 if(mainAlertQualityR161({...p,mainOKR156:false},x,v,now).ok)throw Error('R161 invalid structure');
 const rev={...p,bias:-1};
 if(mainAlertQualityR161(rev,x,v,now).ok||!mainAlertQualityR161(rev,x,{...v,chartAt:x.closedAt,chartEvent:{dir:1,type:'CHoCH'}},now).ok)throw Error('R161 reversal');
 const short={...p,side:-1,bias:1},sv={...v,regime:'TREND_DOWN',chartAt:x.closedAt,chartEvent:{dir:-1,type:'BOS'}};
 if(mainAlertQualityR161(short,x,sv,now).ok||!mainAlertQualityR161(short,{...x,ind18:{cvPct:-2}},sv,now).ok)throw Error('R161 short reversal');
 const ok={...p,qualityR161:{ok:true},aiR156:v};
 const id=mainAlertCandidateR161('BTCUSDT',ok,'plan');
 if(!id||id.id!==mainAlertCandidateR161('BTCUSDT',ok,'plan')?.id||id.id===mainAlertCandidateR161('BTCUSDT',ok,'entry')?.id||mainAlertCandidateR161('BTCUSDT',{...ok,qualityR161:{ok:false}},'plan'))throw Error('R161 identity');
 const msg=mainMessageR161('BTCUSDT · 15M · LONG\nENTRY: 🟡 100\nTP1: 🟢 110 (+10%)\nSL: 🔴 95 (-5%) | RR ròng 1:2\nHT 99–101 · 2 chạm (PIVOT)\nKC 109–111 · 2 chạm (PIVOT)\nCVD20 DƯƠNG +2%\nAI FIRST OLD\nTham chiếu · chưa xác nhận khớp lệnh.',ok);
 if(!msg.includes('\nENTRY: 🟡 100\n')||!msg.includes('\nHT ')||!msg.includes('\nKC ')||!msg.includes('\nCVD20 ')||!msg.includes('R163 · AI 75/100')||msg.includes('AI FIRST OLD'))throw Error('R161 protocol');
 return true;
}
