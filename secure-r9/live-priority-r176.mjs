export function applyLiveR176(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R176 anchor '+a.slice(0,100)+' '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 // The normal market quote is always preferred, fallback only for the three strategy lanes.
 one("qv=quotes.get(sym),now=Date.now(),mask273=mask274(sym,tf);","now=Date.now(),mask273=mask274(sym,tf),nativeQ176=quotes.get(sym),qv=['smartmacd','smartema','boll'].some(k=>mask273.has(k))?triQuoteR176(sym,now,nativeQ176):nativeQ176;");
 one("waveCrossR164(item,qv,now,mask273)","waveCrossR164(item,nativeQ176,now,mask273)");
 one("quote=quotes.get(item.sym);","quote=triRouteR169(item.type)?triQuoteR176(item.sym,now,quotes.get(item.sym)):quotes.get(item.sym);");
 one("const syms=chooseBatch(universe,radarPinsR166.length?[...pins.slice(0,6),...radarPinsR166,...top298,...custom298]:[...top298,...custom298,...pins],attempted,covered)","const triOnlyR176=botMask249.size>0&&[...botMask249].every(k=>['smartmacd','smartema','boll'].includes(k)),capR176=batchLimitR176(frameUnion273(botMask249,botFrames273).length,scanLastR176,triOnlyR176);const syms=chooseBatch(universe,radarPinsR166.length?[...radarPinsR166,...pins.slice(0,6),...top298,...custom298]:[...top298,...custom298,...pins],attempted,covered,capR176)");
 one("await Promise.all([worker(),worker(),worker()]);if(id!==epoch)return;","await Promise.all([worker(),worker(),worker()]);if(id!==epoch)return;scanLastR176={ms:Date.now()-cycleStart237,error:errors,limited};");
 // Capture actual BOLL gates without changing any detector threshold.
 const start=html.indexOf('function bollSignal266(closed,snap,now,atr){'),end=html.indexOf('function bollLabel266(',start);
 if(start<0||end<=start)throw Error('R176 boll scope');
 let s=html.slice(start,end);const replace=(a,b)=>{if(s.split(a).length!==2)throw Error('R176 boll '+a.slice(0,80));s=s.replace(a,()=>b)};
 replace('function bollSignal266(closed,snap,now,atr){','function bollSignal266(closed,snap,now,atr,diag=()=>{}){');
 replace('closed.length<130||!(atr>0))return null;',"closed.length<130||!(atr>0)){diag('THIẾU NẾN LIVE / ATR');return null}");
 replace("qv<0)return null;","qv<0){diag('NẾN LIVE KHÔNG HỢP LỆ');return null}");
 replace("if(!b||!live||!(b.w>0)||h<=l)return null;","if(!b||!live||!(b.w>0)||h<=l){diag('THIẾU BIÊN / THÂN NẾN');return null}");
 replace("if(widths.length!==100)return null;","if(widths.length!==100){diag('THIẾU MẪU BOLL');return null}");
 replace("if(!neck)return null;","if(!neck){diag('CHƯA ĐỦ CO THẮT');return null}");
 replace("!(live.w>b.w&&bollOpening269(b,live)))return null;","!(live.w>b.w&&bollOpening269(b,live))){diag('CO THẮT · CHỜ MỞ BIÊN');return null}");
 replace("if(!(half>0))return null;","if(!(half>0)){diag('BIÊN KHÔNG HỢP LỆ');return null}");
 replace("if(body<.45*range||body<.08*(neck.u-neck.l))return null;","if(body<.45*range||body<.08*(neck.u-neck.l)){diag('MỞ BIÊN · THÂN NẾN YẾU');return null}");
 replace("if(!long&&!short)return null;","if(!long&&!short){diag('MỞ BIÊN · CHƯA RÕ HƯỚNG');return null}");
 replace("if(!(stop>0&&side*(p-stop)>0))return null;","if(!(stop>0&&side*(p-stop)>0)){diag('SL KHÔNG HỢP LỆ',side);return null}");
 replace("if(!volume)return null;const rv=volume.rv;","if(!volume){diag('MỞ BIÊN · VOLUME CHƯA ĐẠT',side);return null}const rv=volume.rv;diag('TÍN HIỆU KỸ THUẬT',side);");
 html=html.slice(0,start)+s+html.slice(end);
 one("const snap=emaLive265b.get(key);if(!snap||item.lastBoll266===snap.at)return;item.lastBoll266=snap.at;","const snap=emaLive265b.get(key);if(!snap){bollAuditR176(key,'CHỜ WS NẾN LIVE',Date.now());return}if(item.lastBoll266===snap.at)return;item.lastBoll266=snap.at;");
 one("candidate=bollSignal266(item.closed252,snap,now,atr);","candidate=bollSignal266(item.closed252,snap,now,atr,(reason,side)=>bollAuditR176(key,reason,now,side));");
 return html;
}
