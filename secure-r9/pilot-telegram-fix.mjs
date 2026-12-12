function bot07FilterPlanR11Fix(rows,e,x,live,now,sym,phase,fresh,same){
 if(!['loading','reading'].includes(phase)||!e||!x||!live||live.sym!==sym||!Number.isFinite(live.at)||now-live.at>20000||live.at>now+5000||!fresh(x,e.tf,now,sym))return false;
 const r=rows.find(z=>z.tf===e.tf&&z.side===e.side)?.r,p=live.price,s=e.side;
 return !!(r&&r.state==='ĐANG ĐƯỢC BỘ LỌC XÁC NHẬN'&&same(r,e,x.atr)&&[1,-1].includes(s)&&[p,e.entry,e.tp1,e.sl,e.netRR,x.atr].every(v=>Number.isFinite(v)&&v>0)&&e.netRR>=1.5&&s*(e.tp1-p)>0&&s*(p-e.sl)>0&&s*(e.tp1-e.entry)>0&&s*(e.entry-e.sl)>0&&!String(e.status||'').startsWith('ĐÃ TỚI TP1'));
}
export function applyPilotTelegramFix(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('Pilot telegram marker '+a.slice(0,180));html=html.replace(a,()=>b)};
 one('function outsidePaint18(st,entries,projections,frameStates,now,stableRowsR117,con){',bot07FilterPlanR11Fix.toString()+'\nfunction outsidePaint18(st,entries,projections,frameStates,now,stableRowsR117,con){');
 one('if(active&&!ready&&bot07PlanEligibleR5(e,x,price,now,sym))candidates07.push','if(bot07FilterPlanR11Fix(stableRowsR117,e,x,st.priceLive,now,sym,st.phase,bot07Fresh13,bot07SameR119))candidates07.push');
 one("p.msg.replace('\\n',' · BOT 07 · CHỜ ENTRY · CHƯA XÁC NHẬN\\n'+(c.note?c.note+'\\n':'')),'plan',now)","p.msg.replace('\\n',' · BOT 07 · CHỜ ENTRY · CHƯA XÁC NHẬN\\nĐANG ĐƯỢC BỘ LỌC XÁC NHẬN · chỉ là kế hoạch, chờ phản ứng tại Entry; không đuổi giá.\\n'+(c.note?c.note+'\\n':'')),'plan',now)");
 one('BOT 07 · R12.4 · KỊCH BẢN LIVE / TELEGRAM','BOT 07 · PILOT R11 TELEGRAM FIX · KỊCH BẢN LIVE / TELEGRAM');
 return html;
}
export {bot07FilterPlanR11Fix};
