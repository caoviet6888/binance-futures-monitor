
function keepRelayAndTimeR495(html){
 const one=(a,b)=>{const n=html.split(a).length-1;if(n!==1)throw Error('R495 relay marker '+a.slice(0,100)+' count '+n);html=html.replace(a,()=>b)};
 // Private relay: never bypass server verification; don't erase an unrelated channel when an enable attempt fails.
 one("let key='',on=false,sos=false,busy=false,after=0,verified=false;","let key='',on=false,sos=false,busy=false,after=0,verified=false,blocked=false;const rev={trade:0,sos:0};");
 one("verified=false;on=false;sos=false;persist()}throw Error(x.error||'HTTP '+r.status)","verified=false;blocked=true}throw Error(x.error||'HTTP '+r.status)");
 one("key=next;on=false;sos=false;verified=false","key=next;on=false;sos=false;verified=false;blocked=false;rev.trade++;rev.sos++");
 one("disable(kind='trade'){if(kind==='sos')sos=false;else on=false;","disable(kind='trade'){rev[kind]++;if(kind==='sos')sos=false;else on=false;");
 one("async enable(kind='trade'){if(!valid())return 'Relay Key 07 cần 64 ký tự hex';await request('status',{});if(kind==='sos')sos=true;else on=true;verified=true;persist();return (kind==='sos'?'SOS':'Entry/TP/SL')+' BẬT'},","async enable(kind='trade'){if(!valid())throw Error('Nhập và lưu Relay Key 07 gồm 64 ký tự hex');const epoch=++rev[kind];await request('status',{});if(epoch!==rev[kind])return 'Đã hủy bật '+kind;blocked=false;verified=true;if(kind==='sos')sos=true;else on=true;persist();return (kind==='sos'?'SOS':'Entry/TP/SL')+' BẬT · đã xác minh máy chủ'},");
 one("async send(id,body){if(!valid()||(/^bot07:sos:/.test(id)?!sos:","async send(id,body){if(blocked||!valid()||(/^bot07:sos:/.test(id)?!sos:");
 one("status:()=>!valid()?'Telegram 07 thiếu Relay Key riêng':(!on&&!sos)?","status:()=>!valid()?'Telegram 07 thiếu Relay Key riêng':blocked?'Telegram 07 bị máy chủ từ chối · kiểm tra Secret / Relay Key':(!on&&!sos)?");
 one("let testBusy07=false,relayStatus07='',switchBusy07=false;","let testBusy07=false,relayStatus07='';const switchBusy07={trade:false,sos:false};");
 one("b.disabled=switchBusy07||selected;if(b.dataset.selected!==String(selected))","b.disabled=b===onBtn&&switchBusy07[kind];if(b.dataset.selected!==String(selected))");
 one("async function change07(kind,on){if(switchBusy07)return;switchBusy07=true;button07();try{relayStatus07=on?await privateRelay07R4.enable(kind):privateRelay07R4.disable(kind);if(!on)for(const st of states)for(const [id,a] of st.alerts18)if((a.kind==='sos')===(kind==='sos'))st.alerts18.delete(id)}catch(e){relayStatus07='Lỗi: '+e.message}finally{switchBusy07=false;status07()}}","async function change07(kind,on){if(on&&switchBusy07[kind])return;if(on)switchBusy07[kind]=true;relayStatus07=on?'Đang xác minh '+(kind==='sos'?'SOS':'Entry/TP/SL')+'…':'Đang tắt…';status07();try{relayStatus07=on?await privateRelay07R4.enable(kind):privateRelay07R4.disable(kind);if(!on)for(const st of states)for(const [id,a] of st.alerts18)if((a.kind==='sos')===(kind==='sos'))st.alerts18.delete(id)}catch(e){relayStatus07='Lỗi '+(kind==='sos'?'SOS':'Entry/TP/SL')+': '+e.message}finally{if(on)switchBusy07[kind]=false;status07()}}");
 one("if(e.textContent!==t)e.textContent=t;let d=outside18.querySelector('[data-tg-diag-r124]')","if(e.textContent!==t)e.textContent=t;const inline=outside18.querySelector('[data-r48-relay-status]');if(inline&&inline.textContent!==t)inline.textContent=t;let d=outside18.querySelector('[data-tg-diag-r124]')");
 one('<button type="button" data-sos-off45>TẮT</button></div>','<button type="button" data-sos-off45>TẮT</button><small data-r48-relay-status role="status"></small></div>');
 // Main group: keep both switches clickable and display exact transport readiness beside them.
 one("b.disabled=selected}}const q=p.querySelector('[data-state]')","b.disabled=false}}const q=p.querySelector('[data-state]')");
 one("if(a.textContent!==t)a.textContent=t;const stats='Kịch bản hiện tại","if(a.textContent!==t)a.textContent=t;const inline=p.querySelector('[data-r48-main-status]');if(inline&&inline.textContent!==t)inline.textContent=t;const stats='Kịch bản hiện tại");
 one('<button type="button" data-main-sos-off45>TẮT</button></div>','<button type="button" data-main-sos-off45>TẮT</button><small data-r48-main-status role="status"></small></div>');
 const compact=compactTelegramR49.toString()+'\n';
 one("function telegramSymbolFirstR6(id,body){",compact+"function telegramSymbolFirstR6(id,body){");
 one("text:telegramSymbolFirstR6(id,text)","text:compactTelegramR49(id,telegramSymbolFirstR6(id,text))");
 one("function makePrivateRelay07(){",compact+"function makePrivateRelay07(){");
 one("request('alert',{id,text:msg.slice(0,3500)})","request('alert',{id,text:compactTelegramR49(id,msg).slice(0,3500)})");
 // Only modify the dedicated R119 display functions, not older variants.
 const a=html.indexOf('function bot07MemoryLineR119('),b=html.indexOf('function bot07DpR119(',a);if(a<0||b<a)throw Error('R49 memory range');
 let block=html.slice(a,b);const stamp="(Number.isFinite(r.firstAt)?new Date(r.firstAt).toLocaleString('vi-VN'):'chưa có mốc')";
 block=block.replace("return 'Ghi nhớ '+","return 'Tạo: '+"+stamp+"+(Number.isFinite(r.savedAtR49)?' · Mốc lưu trước: '+new Date(r.savedAtR49).toLocaleString('vi-VN'):'')+' · Ghi nhớ '+");
 block=block.replace("+p.state+'\\nEntry '","+p.state+' · Tạo: '+(Number.isFinite(p.firstAt)?new Date(p.firstAt).toLocaleString('vi-VN'):'chưa có mốc')+'\\nEntry '");
 html=html.slice(0,a)+block+html.slice(b);
 one("function paintCompact246(key,data){const n=compact246.get(key);if(!n)return;setText246(n.status,data.status);","function paintCompact246(key,data){const n=compact246.get(key);if(!n)return;const signal=crossHits248.get(key),at=signal?.lockedAt;setText246(n.status,(Number.isFinite(at)?'Tạo: '+new Date(at).toLocaleString('vi-VN')+' · ':'')+data.status);");
 one("if(old.invalid&&match(r)&&r.state!=='HẾT HIỆU LỰC')return {...r,state:'HẾT HIỆU LỰC',why:'Vòng đời Telegram đã đóng: '+old.invalid,pending:r.pending};","if(match(r)&&Number.isFinite(old.at)&&old.at>0&&old.at<r.firstAt)r={...r,savedAtR49:old.at};if(old.invalid&&match(r)&&r.state!=='HẾT HIỆU LỰC')return {...r,state:'HẾT HIỆU LỰC',why:'Vòng đời Telegram đã đóng: '+old.invalid,pending:r.pending};");

 return html;
}

function radarVisibleR4910(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error("R4910 marker "+a.slice(0,120));html=html.replace(a,()=>b)};
 html=html.replaceAll("V4.9.9 UI SAFE","V4.9.10 RADAR SAFE").replaceAll("V4.9.9 · nhật ký khởi chạy","V4.9.10 · nhật ký khởi chạy");
 one("m1TitleR495.textContent='RADAR M1 · BTC / ETH / XAU';m1R495.append(m1TitleR495,radarPanelR11);outside18.append(m1R495);","m1R495.id='b07RadarDockR4910';m1R495.open=true;m1TitleR495.textContent='RADAR M1 · PHẢN ỨNG NHANH · BTC / ETH / XAU';m1R495.append(m1TitleR495,radarPanelR11);outside18.querySelector('b').after(m1R495);");
 one("if(!radarPanelR11.isConnected||!m1R495.open||document.hidden||now-lastRadarPaintR4<1000)return;lastRadarPaintR4=now;","if(!radarPanelR11.isConnected||document.hidden||now-lastRadarPaintR4<1000)return;lastRadarPaintR4=now;const summaryR4910=['BTCUSDT','ETHUSDT','XAUUSDT'].map(sym=>{const st=states.find(x=>x.p.symbol.value===sym),v=st?radarViewR11(st,now):null;return sym.replace('USDT','')+' '+(v?v.state+' '+v.completed+'/'+v.wakes:'CHƯA CHẠY')}).join(' · ');const titleR4910='RADAR M1 · PHẢN ỨNG NHANH · '+summaryR4910;if(m1TitleR495.textContent!==titleR4910)m1TitleR495.textContent=titleR4910;if(!m1R495.open)return;");
 one("Binance Futures aggTrade · 5/15/30/60s · ngưỡng thích nghi","Binance Futures aggTrade · 5/15/30/60s · ngưỡng thích nghi · đã xử lý/kích hoạt · độc lập khung giao dịch đã chọn");
 return html+'<style id="r4910RadarSafe">html body #bot07Outside18 #b07RadarDockR4910{border:1px solid #4e8277;border-radius:8px;padding:6px;margin:7px 0;overflow-wrap:anywhere}html body #bot07Outside18 #b07RadarDockR4910>summary{color:#a8e4c5;font-weight:700;line-height:1.45;font-size:12px;cursor:pointer}html body #b07RadarMonitorR11{font-size:11px!important;line-height:1.45!important}</style>';
}
function uiFrontR499(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error("R499 marker "+a);html=html.replace(a,()=>b)};
 html=html.replaceAll("V4.9.8 UI SAFE","V4.9.9 UI SAFE").replaceAll("V4.9.8 · nhật ký khởi chạy","V4.9.9 · nhật ký khởi chạy");
 // Choose the correct initial sibling position; do not detach an already mounted result or controls.
 one("host.before(ui);const cap=ui.querySelector('[data-cap]');","host.after(ui);const cap=ui.querySelector('[data-cap]');");
 // A new presentation preference defaults open once; no changes to stored trading settings.
 one("localStorage.getItem('vr1321fold')","localStorage.getItem('vr499fold')");
 one("localStorage.setItem('vr1321fold'","localStorage.setItem('vr499fold'");
 one('<div class="vr249top"><strong>CHỌN BOT CHẠY</strong>','<div class="vr249top"><strong>ĐIỀU KHIỂN 7 BOT</strong>');
 return html;
}
function uiOnlyR498(html){
 html=html.replaceAll("V4.9.7 RECOVERY","V4.9.8 UI SAFE").replaceAll("V4.9.7 · nhật ký khởi chạy","V4.9.8 · nhật ký khởi chạy");
 return html+String.raw`<style id="r498UiSafe">
html body #vr1{--u498-border:#3c5062;--u498-panel:#17232d;--u498-ink:#dbe8ef;--u498-muted:#a7bac8;font-variant-numeric:tabular-nums}
html body #vr1>h2{font-size:17px!important;line-height:1.4;margin:5px 0 9px!important;overflow-wrap:anywhere}
html body #vr249controls{padding:7px!important;border-radius:10px;border-color:var(--u498-border)}
html body #vr249controls .vr249grid{grid-template-columns:minmax(0,1fr)!important;gap:7px!important}
html body #vr249controls .vr267botCell,html body #vr249controls #bot07LaunchDock{--edge498:#6fbd9f;--fill498:#244637;--ink498:#c6f7e1;border:1px solid var(--edge498)!important;border-left-width:3px!important;border-radius:9px!important;background:var(--u498-panel)!important;padding:6px!important;gap:5px!important;align-items:start!important;min-width:0}
html body #vr249controls [data-bot-r46="01"]{--edge498:#67cfa2;--fill498:#234b3b;--ink498:#c8ffe5}
html body #vr249controls [data-bot-r46="02"]{--edge498:#67b8e9;--fill498:#23465e;--ink498:#d0efff}
html body #vr249controls [data-bot-r46="03"]{--edge498:#b49ae9;--fill498:#41355c;--ink498:#e9ddff}
html body #vr249controls [data-bot-r46="04"]{--edge498:#ddc46c;--fill498:#4e4627;--ink498:#fff0bb}
html body #vr249controls [data-bot-r46="05"]{--edge498:#ed9abd;--fill498:#59354a;--ink498:#ffdeec}
html body #vr249controls [data-bot-r46="06"]{--edge498:#65cdd8;--fill498:#1d4850;--ink498:#c5f7fa}
html body #vr249controls #bot07LaunchDock{--edge498:#d9bd70;--fill498:#514522;--ink498:#fff0bc}
html body #vr249controls .vr267botCell>.vr249bot,html body #vr249controls .vr267botCell>strong,html body #vr249controls #bot07LaunchDock>strong{background:var(--fill498)!important;color:var(--ink498)!important;border:1px solid var(--edge498)!important;border-radius:7px;padding:6px!important;font-size:12px!important;line-height:1.4!important;min-width:0;overflow-wrap:anywhere}
html body #vr249controls .vr267botCell>.vr249bot small{font-size:10px!important;line-height:1.3}
html body #vr249controls .vr267botCell>.vr274run{min-height:44px!important;touch-action:manipulation;font-size:11px!important;padding:5px!important;line-height:1.3;max-width:100%}
html body #vr249controls .vr267botCell>.vr276status{font-size:11px!important;color:var(--u498-muted);line-height:1.4;overflow-wrap:anywhere}
html body #vr249controls .vr267botCell>.vr274groupPicker{grid-column:1/-1!important;grid-row:auto!important;width:100%;max-width:100%;margin:0!important}
html body #vr249controls .vr274groupPicker[open]>.vr274groupGrid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:5px!important}
html body #vr249controls .vr274groupPicker button{min-height:44px!important;white-space:normal!important;overflow-wrap:anywhere;touch-action:manipulation}
html body #vr249controls .vr1321config>summary{padding:7px!important;min-height:32px;line-height:1.4;border:1px solid #40576a;border-radius:6px;background:#1c2e3a!important;font-size:11px!important;overflow-wrap:anywhere}
html body #vr249controls .r46side[data-side=long],html body #vr249controls [data-main-r3-directions]>details[data-side=long]{background:#183b30!important;border:1px solid #58ba91!important;border-radius:7px;color:#9aebc7}
html body #vr249controls .r46side[data-side=short],html body #vr249controls [data-main-r3-directions]>details[data-side=short]{background:#422831!important;border:1px solid #d87792!important;border-radius:7px;color:#ffb4c5}
html body #vr249controls .r46side>summary,html body #vr249controls [data-main-r3-directions]>details>summary{font-size:11px!important;min-height:36px;padding:5px!important;line-height:1.4;overflow-wrap:anywhere;touch-action:manipulation}
html body #vr249controls .r46side button,html body #vr249controls [data-main-r3-directions] button,html body #vr249controls .b1320frames button{min-height:44px!important;min-width:0;touch-action:manipulation}
html body #vr249controls [data-main-groups-r104],html body #vr249controls [data-main-micro-r6]{grid-column:1/-1!important;grid-row:auto!important;min-width:0;width:100%;max-width:100%;box-sizing:border-box}
html body #vr249controls #bot07LaunchDock>.b1320pick{grid-column:1/-1!important;grid-row:auto!important;min-width:0}
html body #vr249controls #bot07LaunchDock>strong{grid-column:1/-1!important;grid-row:1!important}
html body #vr249controls #bot07LaunchDock button{min-height:44px!important;font-size:11px!important;line-height:1.3;touch-action:manipulation}
html body #vr249controls #bot07LaunchDock>[data-jump07r497]{grid-column:1/-1!important;background:#233e47!important;color:#c8f5ee!important;border:1px solid #5e9c9e!important}
html body #vr1>#main07R1Results,html body #vr1>#bot07Outside18{border:1px solid #435a6a!important;border-radius:10px!important;padding:8px!important;background:#15202a!important}
html body #main07R1Results>b,html body #bot07Outside18>b{font-size:14px!important;line-height:1.4;color:#f0d38b!important;overflow-wrap:anywhere}
html body #main07R1Results [data-state],html body #main07R1Results [data-tgstats],html body #bot07Outside18 [data-tg-diag-r124]{font-size:11px!important;line-height:1.45;overflow-wrap:anywhere}
html body #main07R1Results .r45switch,html body #bot07Outside18 .r45switch{grid-template-columns:minmax(0,1fr) minmax(55px,auto) minmax(55px,auto)!important;gap:5px!important;align-items:center}
html body #main07R1Results .r45switch span,html body #bot07Outside18 .r45switch span{font-size:11px!important;overflow-wrap:anywhere;min-width:0}
html body #main07R1Results .r45switch button,html body #bot07Outside18 .r45switch button{min-height:44px!important;padding:5px 8px!important;touch-action:manipulation}
html body #main07R1Results .r45switch small,html body #bot07Outside18 .r45switch small{grid-column:1/-1;font-size:11px!important;overflow-wrap:anywhere}
html body #bot07Outside18 [data-tg18]>label,html body #bot07Outside18 [data-sos45]>label{font-size:11px!important;min-height:28px;white-space:normal}
html body #main07R1Results [data-results]>details,html body #bot07Outside18 [data-pane18]{border-radius:7px!important;border-color:#405769!important;overflow-wrap:anywhere}
html body #vr32results .vr231symbol{border-radius:9px!important;padding:7px!important;margin:6px 0!important}
html body #vr32results .vr231title{font-size:14px!important;line-height:1.4!important}
html body #vr32results .vr272saveCode{min-height:40px!important;touch-action:manipulation}
html body #vrConfigSaveR6 button{flex:1 1 100px;min-height:44px!important;font-size:11px!important;touch-action:manipulation}
html body #vr1321fold{min-height:44px!important;touch-action:manipulation}
@media(max-width:700px){html body #vr249controls .vr267botCell{grid-template-columns:minmax(0,1fr) minmax(94px,0.55fr)!important}html body #vr249controls .vr267botCell>.vr274run,html body #vr249controls .vr267botCell:has(>.vr1321config[open])>.vr274run{grid-column:2!important;grid-row:1!important}html body #vr249controls .vr267botCell>.vr1321config,html body #vr249controls .vr267botCell>.vr1321config[open]{grid-column:1/-1!important;grid-row:3!important}html body #vr249controls #bot07LaunchDock{grid-template-columns:minmax(0,1fr)!important}}
@media(min-width:701px){html body #vr249controls .vr267botCell{grid-template-columns:minmax(150px,1fr) minmax(0,2fr) minmax(105px,0.65fr)!important}html body #vr249controls .vr274groupPicker[open]>.vr274groupGrid{grid-template-columns:repeat(4,minmax(0,1fr))!important}}
</style>`;
}
function verifiedGroupsR497(html){
 const one=(a,b)=>{const n=html.split(a).length-1;if(n!==1)throw Error("R497 marker "+a.slice(0,100)+" "+n);html=html.replace(a,()=>b)};
 html=html.replaceAll("V4.9.6 RECOVERY","V4.9.7 RECOVERY").replaceAll("V4.9.5 · nhật ký khởi chạy","V4.9.7 · nhật ký khởi chạy");
 // Preserve official contract metadata. Explicit ordinary perpetual contracts cannot be classified as TradFi by ticker alone.
 html=html.replaceAll("assetType:x.underlyingType,subTypes:x.underlyingSubType||[]","contractType:x.contractType,assetType:x.underlyingType,subTypes:x.underlyingSubType||[]");
 one("function tradfiMeta(m){const base=", "function tradfiMeta(m){const contract=String(m.contractType||'').trim().toUpperCase();if(contract)return contract==='TRADIFI_PERPETUAL'||contract==='TRADFI_PERPETUAL';const base=");
 one("function commodity21(m){return /", "function commodity21(m){return (tradfiMeta(m)&&String(m.assetType||'').toUpperCase()==='COMMODITY')||/");
 // Exclusion applies to every BOT01 group, including custom and explicit BTCETH, without changing stored selections or BOT02–07.
 one("function mainFilterR104(key,raw,picks){return key==='micro'||!Array.isArray(picks[key])?raw:raw.filter(s=>picks[key].includes(s))}","function mainAllowedR497(sym){return !['BTCUSDT','ETHUSDT'].includes(String(sym).toUpperCase())}\nfunction mainFilterR104(key,raw,picks){return (key==='micro'||!Array.isArray(picks[key])?raw:raw.filter(s=>picks[key].includes(s))).filter(mainAllowedR497)}");
 one("groupCounts.push(groupLabel271(key)+' '+selected.length);","groupCounts.push(groupLabel271(key)+' '+selected.length+(raw.some(s=>!mainAllowedR497(s))?' (BTC/ETH dành 07)':''));");
 one("return checkCustom271(rec,raw).syms}return window.vrResolve225(scope,sector,list,25)","return checkCustom271(rec,raw).syms.filter(mainAllowedR497)}return (await window.vrResolve225(scope,sector,list,25)).filter(mainAllowedR497)");
 // Device-only, explicit opt-in. Do not embed key in source, export it or bypass relay authorization.
 one("try{ak.value=sessionStorage.getItem('vr235relayKey')||'';au.value=", "const remember497=document.createElement('input');remember497.type='checkbox';remember497.id='vr497rememberRelay';const rememberLabel497=document.createElement('label');rememberLabel497.append(remember497,document.createTextNode(' Nhớ Relay Key chính trên thiết bị này (chỉ thiết bị riêng)'));(ak.closest('label')||ak).after(rememberLabel497);function readRelayR497(session,local){const valid=s=>/^[a-f0-9]{64}$/i.test(s||'');return valid(session)?session:valid(local)?local:''}\ntry{remember497.checked=localStorage.getItem('vr497rememberRelay')==='1';ak.value=readRelayR497(sessionStorage.getItem('vr235relayKey'),remember497.checked?localStorage.getItem('vr497mainRelayKey'):null);au.value=");
 one("function saveKey(){try{if(validRelayKey())sessionStorage.setItem('vr235relayKey',ak.value.trim());else sessionStorage.removeItem('vr235relayKey')}catch{}}","function saveKey(){try{if(validRelayKey())sessionStorage.setItem('vr235relayKey',ak.value.trim());else sessionStorage.removeItem('vr235relayKey');if(remember497.checked&&validRelayKey()){localStorage.setItem('vr497mainRelayKey',ak.value.trim());localStorage.setItem('vr497rememberRelay','1')}else if(!remember497.checked||!validRelayKey()){localStorage.removeItem('vr497mainRelayKey');localStorage.removeItem('vr497rememberRelay')}}catch{}}\nremember497.onchange=()=>{saveKey();as.textContent=remember497.checked?(validRelayKey()?'Đã nhớ Key trên thiết bị · kiểm tra gửi thử trước khi bật':'Nhập Relay Key cũ hợp lệ để lưu'):'Đã bỏ lưu Key lâu dài · phiên hiện tại không đổi'};");
 // Direct jump to mounted results. Do not change chart lifecycle or scanner.
 one("const outside18=dock18();","const outside18=dock18();\n const launch497=document.getElementById('bot07LaunchDock');if(launch497&&!launch497.querySelector('[data-jump07r497]')){const jump=document.createElement('button');jump.type='button';jump.dataset.jump07r497='1';jump.textContent='XEM KẾT QUẢ BOT 07';jump.onclick=()=>{outside18.dataset.b1320closed='0';const hide=outside18.querySelector('.b1320hide');if(hide)hide.textContent='ẨN BOT 07';try{localStorage.setItem('b1320resultClosed','0')}catch{}outside18.scrollIntoView({block:'start'})};launch497.append(jump)}");
 return html;
}
function scopeFixR496(html){
 const one=(a,b)=>{const n=html.split(a).length-1;if(n!==1)throw Error("R496 marker "+a.slice(0,100)+" "+n);html=html.replace(a,()=>b)};
 html=html.replaceAll("V4.9.5 RECOVERY","V4.9.6 RECOVERY");
 one("function dirTFAllowedR44(id,side,tf){","let activeSideFramesR44=Object.create(null);\nfunction dirTFAllowedR44(id,side,tf){");
 one("legacy277('vrSideFramesR44')),activeSideFramesR44=normalizeSideFramesR44(botIDs249,frames,chosenBotFrames273,chosenSideFramesR44);","legacy277('vrSideFramesR44'));activeSideFramesR44=normalizeSideFramesR44(botIDs249,frames,chosenBotFrames273,chosenSideFramesR44);");
 one("return /^(BABA|APP|PYPL|SPCX|AAPL|IWM|MRK|ACN|AAOI|ASTS|RDDT|AGPU|CXMT|NVDA|MSFT|AMD|SPY|QQQ)$/.test(m.baseAsset||'')||/stock|equity|tradfi|commodity|index|etf|forex|metal|precious|energy/i.test([m.assetType,...(m.subTypes||[])].join(' '))","const base=String(m.baseAsset||'').toUpperCase(),type=String(m.assetType||'').trim().toUpperCase(),tags=(m.subTypes||[]).map(s=>String(s).trim().toUpperCase());return /^(BABA|APP|PYPL|SPCX|AAPL|IWM|MRK|ACN|AAOI|ASTS|RDDT|AGPU|CXMT|NVDA|MSFT|AMD|SPY|QQQ)$/.test(base)||/^(STOCK|EQUITY|TRADFI|ETF|FOREX|COMMODITY|INDEX|METAL|PRECIOUS METAL|ENERGY)$/.test(type)||tags.some(s=>/^(STOCKS?|EQUIT(Y|IES)|TRADFI|ETF|FOREX|TOKENIZED STOCKS?|TRADITIONAL FINANCE)$/.test(s))");
 return html;
}
function recoveryR495(html){
 const one=(a,b)=>{const n=html.split(a).length-1;if(n!==1)throw Error('R495 marker '+a.slice(0,110)+' count '+n);html=html.replace(a,()=>b)};
 html=html.replaceAll('VIET ROBOT MASTER PRO · R12.4 BOT07 TELEGRAM · 7 BOT','VIET ROBOT · V4.9.5 RECOVERY · 7 BOT').replaceAll('VIET ROBOT · R12.4 BOT07 TELEGRAM','VIET ROBOT · V4.9.5 RECOVERY');
 // Restore the pre-compact layout and protect the runtime from incidental UI errors.
 one("function paint249(){paintRun274();","function reportUIR495(where,e){const msg=where+': '+String(e?.message||e);const box=q('vr495diagnostic');if(box&&box.textContent!==msg)box.textContent=msg;console.error(msg,e)}function paint249(){try{paintControlsR495()}catch(e){reportUIR495('Giao diện',e)}}function paintControlsR495(){paintRun274();");
 one("const remain=Math.max(0,Math.ceil((next249-Date.now())/1000)),names=","const remain=Math.max(0,Math.ceil((next249-Date.now())/1000)),names=");
 one("!active?'Robot đang dừng':names+' · '","!active?((window.main07R1?.state().running||window.b07AnyActive1323?.())?'BOT 02–06 dừng · BOT 01: '+(window.main07R1?.state().phase||'TẮT')+' · BOT 07: '+(window.b07Status1320?.()||'TẮT'):'Robot đang dừng'):names+' · '");
 one("const stateTimer1320=setInterval(()=>{if(!stateBoard295.isConnected){clearInterval(stateTimer1320);return}paintBotStatus295();paintCommon1323()},1000);","const stateTimer1320=setInterval(()=>{if(!stateBoard295.isConnected){clearInterval(stateTimer1320);return}try{paintBotStatus295();paintCommon1323()}catch(e){reportUIR495('Trạng thái',e)}const n=q('vr249state');if(n){const m=window.main07R1?.state(),s=window.b07Status1320?.()||'TẮT',v='BOT 01: '+(m?.running?m.phase:'TẮT')+' · BOT 02–06: '+(active?(scanStep251||phase249):'TẮT')+' · BOT 07: '+s;if(n.textContent!==v)n.textContent=v}},1000);");
 one("groupBox.before(controls249);","groupBox.before(controls249);const diag495=document.createElement('small');diag495.id='vr495diagnostic';diag495.setAttribute('role','status');diag495.style.cssText='display:block;color:#f6c787;overflow-wrap:anywhere';diag495.textContent='V4.9.5 · nhật ký khởi chạy';controls249.append(diag495);");
 // isolate scan startup and retain explicit failure instead of a permanent pending spinner.
 one("function startEngine274(){if(active||!requested274.size)return;halt();","function startEngine274(){if(active||!requested274.size)return;try{startAuxR495()}catch(e){active=false;epoch++;clearInterval(uiTimer249);clearInterval(quoteTimer);clearInterval(contextTimer);clearTimeout(timer);ctl?.abort();phase249='error';issue251='Khởi chạy: '+String(e?.message||e);reportUIR495('Khởi chạy BOT 02–06',e);requested274.clear();paint249()}}function startAuxR495(){halt();scanStep251='Khởi tạo bộ quét';");
 one("function canRun274(id){return id!=='main'&&ready277&&chosen249.has(id)&&missing276(id).length===0}","function canRun274(id){return id!=='main'&&ready277&&missing276(id).length===0}");
 one("async function cycle(id){if(!active||id!==epoch)return;","const runningCyclesR495=new Set();async function cycle(id){if(!active||id!==epoch||runningCyclesR495.has(id))return;runningCyclesR495.add(id);try{await cycleAuxR495(id)}catch(e){if(active&&id===epoch){phase249='error';issue251=String(e?.message||e);reportUIR495('Vòng quét',e);clearTimeout(timer);timer=setTimeout(()=>cycle(id),15000);paint249()}}finally{runningCyclesR495.delete(id)}}async function cycleAuxR495(id){if(!active||id!==epoch)return;");
 one("async function resolveGroups(){","async function deadlineR495(work,ms=25000){let timer;try{return await Promise.race([Promise.resolve().then(work),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Quá thời gian tải nhóm')),ms)})])}finally{clearTimeout(timer)}}\nasync function resolveGroups(runEpoch){");
 one("const universe=await resolveGroups();","const universe=await resolveGroups(id);");
 one("results.push(...a)}botUniverse274=new Map(Object.entries(config).map(([id,keys])=>","results.push(...a);if(!active||epoch!==runEpoch)return []}if(!active||epoch!==runEpoch)return [];botUniverse274=new Map(Object.entries(config).filter(([id])=>requested274.has(id)).map(([id,keys])=>");
 one("const raw=scope==='micro'?await resolveMicro280():await window.vrResolve225(scope,sector,q('vrsymbols').value,25);","const raw=await deadlineR495(()=>scope==='micro'?resolveMicro280():window.vrResolve225(scope,sector,q('vrsymbols').value,25));");
 one("const raw=await window.vrResolve225('list','',rec.syms.join(' '),300);if(!Array.isArray(raw))throw Error('Danh mục sai định dạng');","const raw=await deadlineR495(()=>window.vrResolve225('list','',rec.syms.join(' '),300));if(!Array.isArray(raw))throw Error('Danh mục sai định dạng');");
 one("return a.map(m=>m.symbol)};","else if(scope!=='all')throw Error('Nhóm mã không được hỗ trợ: '+scope);return a.map(m=>m.symbol)};");
 // Preserve actual TradFi classifications and display exact group contributions rather than assuming 266 is a bug.
 one("async resolve(){const syms=[],errors=[];for(const key of groups)","async resolve(){const syms=[],errors=[],groupCounts=[];for(const key of groups)");
 one("syms.push(...mainFilterR104(key,raw,picks))","const selected=mainFilterR104(key,raw,picks);groupCounts.push(groupLabel271(key)+' '+selected.length);syms.push(...selected)");
 one("return {syms,errors}}}}","return {syms,errors,groupCounts}}}}");
 one("cfg.resolveWarnings=(result.errors||[]).join(' | ');","cfg.resolveWarnings=[...(result.groupCounts||[]),...(result.errors||[])].join(' | ');");
 one("state.active+'/'+state.total+' mã LIVE'","state.active+'/'+state.allocated+' mã LIVE · '+state.total+' mã danh sách'");
 // Result nodes are mounted once outside the auxiliary repaint tree.
 one("const dock1320=document.getElementById('bot07Outside18');const desired=[...(dock1320?[dock1320]:[]),...cards];","const desired=[...cards];");
 one("const keep07=document.getElementById('bot07Outside18');output.replaceChildren(...(keep07?[keep07]:[]));","output.replaceChildren();");
 one("(document.getElementById('vr32results')||host.parentElement).append(d);","const root495=document.getElementById('vr1');d.dataset.b1320closed='0';(root495||host.parentElement).append(d);");
 one("const outside18=dock18();","const outside18=dock18();\n for(const sym of ['BTCUSDT','ETHUSDT','XAUUSDT']){const pane=document.createElement('section');pane.dataset.pane18=sym;pane.textContent=sym+' · Chờ dữ liệu';outside18.querySelector('[data-out18]').append(pane)}");
 one("function tick(){if(!alive())return;const now=Date.now();for(const st of states){try{","function tick(){if(!alive())return;const root495=document.getElementById('vr1');if(root495&&outside18.parentNode!==root495)root495.append(outside18);const now=Date.now();for(const st of states){try{");
 one("try{out.dataset.b1320closed=localStorage.getItem('b1320resultClosed')==='1'?'1':'0'}catch{}","if(out.dataset.b1320closed===undefined)try{out.dataset.b1320closed=localStorage.getItem('b1320resultClosed')==='1'?'1':'0'}catch{}");
 one("function panel(){if(ui?.isConnected)return ui;const host=document.getElementById('vr284scanAudit')||document.getElementById('vr249controls');if(!host)return null;","function panel(){if(ui?.isConnected)return ui;const host=document.getElementById('vr249controls');if(!host)return null;if(ui){host.after(ui);return ui}");
 one("window.vrMainRefreshR102?.();\n\nwindow.bot07Charts=","window.vrMainRefreshR102?.();\nsetInterval(()=>{try{window.main07R1?.paintRecoveryR495?.()}catch(e){console.warn('BOT01 hiển thị',e)}},2000);\n\nwindow.bot07Charts=");
 one("return {start,stop,state,frames:BOT07_FRAMES13};","return {start,stop,state,frames:BOT07_FRAMES13,paintRecoveryR495:paint};");
 // M1 stays separate and closed by default; no changes to calculations.
 one("const radarRowsR11=new Map();outside18.insertBefore(radarPanelR11,outside18.querySelector('small')||null);","const radarRowsR11=new Map(),m1R495=document.createElement('details'),m1TitleR495=document.createElement('summary');m1TitleR495.textContent='RADAR M1 · BTC / ETH / XAU';m1R495.append(m1TitleR495,radarPanelR11);outside18.append(m1R495);");
 one("if(!radarPanelR11.isConnected||document.hidden||now-lastRadarPaintR4<1000)return;","if(!radarPanelR11.isConnected||!m1R495.open||document.hidden||now-lastRadarPaintR4<1000)return;");
 one("if(st.moneyRadarR11?.sym===st.p.symbol.value){const m=st.moneyRadarR11,v=m.metrics;lines.push('M1 MONEY FLOW RADAR · '+(now-m.last>5000?'DỮ LIỆU CŨ':!v||now-v.received>5000?'ĐANG LẤY MẪU':'LIVE · RVOL '+v.rvol.toFixed(2)+'x · CVD '+v.cvd.toFixed(1)+'% · Δ giá '+v.pct.toFixed(3)+'%')+' · kích hoạt '+m.count)}","/* M1 display is in its separate panel. */");
 return html+'<style id="r495Recovery">html body #vr1>#main07R1Results,html body #vr1>#bot07Outside18{display:block!important;visibility:visible!important;position:relative!important;max-width:100%;min-width:0;box-sizing:border-box}html body #bot07Outside18[data-b1320closed="0"] [data-out18]{display:block!important;min-height:120px;max-height:60vh;overflow:auto!important}</style>';
}
function applySystemR494(html){
 const one=(a,b)=>{const n=html.split(a).length-1;if(n!==1)throw Error('R494 marker '+a.slice(0,100)+' count '+n);html=html.replace(a,()=>b)};
 html=html.replaceAll('VIET ROBOT · ENTRY V4.9.3','VIET ROBOT · ENTRY V4.9.4');
 // Unknown group must never silently become all contracts.
 one("return a.map(m=>m.symbol)};", "else if(scope!=='all')throw Error('Nhóm mã không được hỗ trợ: '+scope);return a.map(m=>m.symbol)};");
 // Restrict broad ambiguous category labels for crypto contracts. Explicit stock/TradFi classifications remain valid.
 one("return /^(BABA|APP|PYPL|SPCX|AAPL|IWM|MRK|ACN|AAOI|ASTS|RDDT|AGPU|CXMT|NVDA|MSFT|AMD|SPY|QQQ)$/.test(m.baseAsset||'')||/stock|equity|tradfi|commodity|index|etf|forex|metal|precious|energy/i.test([m.assetType,...(m.subTypes||[])].join(' '))", "const base=String(m.baseAsset||'').toUpperCase(),type=String(m.assetType||'').trim().toUpperCase(),tags=(m.subTypes||[]).map(s=>String(s).trim().toUpperCase());return /^(BABA|APP|PYPL|SPCX|AAPL|IWM|MRK|ACN|AAOI|ASTS|RDDT|AGPU|CXMT|NVDA|MSFT|AMD|SPY|QQQ)$/.test(base)||/^(STOCK|EQUITY|TRADFI|ETF|FOREX|COMMODITY|INDEX|METAL|PRECIOUS METAL|ENERGY)$/.test(type)||tags.some(s=>/^(STOCKS?|EQUIT(Y|IES)|TRADFI|ETF|FOREX|TOKENIZED STOCKS?|TRADITIONAL FINANCE)$/.test(s))");
 // Main and auxiliary group requests are bounded, including custom groups. Keep original symbol selection logic.
 one("const raw=await window.vrResolve225('list','',rec.syms.join(' '),300);if(!Array.isArray(raw))throw Error('Danh mục sai định dạng');","const raw=await groupDeadlineR493(()=>window.vrResolve225('list','',rec.syms.join(' '),300));if(!Array.isArray(raw))throw Error('Danh mục sai định dạng');");
 one("raw=await window.vrResolve225('list','',rec.syms.join(' '),300);raw=checkCustom271(rec,raw).syms}else if(scope==='micro'){const m=await mainMicroResolveR6(micro);","raw=await groupDeadlineR493(()=>window.vrResolve225('list','',rec.syms.join(' '),300));raw=checkCustom271(rec,raw).syms}else if(scope==='micro'){const m=await groupDeadlineR493(()=>mainMicroResolveR6(micro));");
 one("else raw=await window.vrResolve225(scope,sector,list,25);if(!Array.isArray(raw))throw Error('Danh mục sai');","else raw=await groupDeadlineR493(()=>window.vrResolve225(scope,sector,list,25));if(!Array.isArray(raw))throw Error('Danh mục sai');");
 // Auxiliary scheduler single-flight per epoch. Discard obsolete group resolutions after Stop/restart.
 one("async function resolveGroups(){","async function resolveGroups(runEpoch){");
 one("results.push(...a)}botUniverse274=new Map(Object.entries(config).map(([id,keys])=>","results.push(...a);if(!active||epoch!==runEpoch)return []}if(!active||epoch!==runEpoch)return [];botUniverse274=new Map(Object.entries(config).filter(([id])=>requested274.has(id)).map(([id,keys])=>");
 one("const universe=await resolveGroups();","const universe=await resolveGroups(id);");
 one("async function cycle(id){if(!active||id!==epoch)return;","const auxCyclesR494=new Set();async function cycle(id){if(!active||id!==epoch||auxCyclesR494.has(id))return;auxCyclesR494.add(id);try{await cycleBodyR494(id)}finally{auxCyclesR494.delete(id);if(active&&id===epoch&&phase249==='wait'&&[...requested274].some(bot=>canRun274(bot)&&!botUniverse274.has(bot))){clearTimeout(timer);timer=setTimeout(()=>cycle(id),0)}}}async function cycleBodyR494(id){if(!active||id!==epoch)return;");
 one("return id!=='main'&&ready277&&chosen249.has(id)&&missing276(id).length===0","return id!=='main'&&ready277&&missing276(id).length===0");
 one("phase==='pending'?'Đang chờ tải nhóm mã':","phase==='pending'?'Đang chờ tải nhóm mã · '+(scanStep251||'xếp lượt'):");
 one("count?'Lỗi vòng quét · sẽ thử lại':'Chưa có mã hợp lệ / lỗi nguồn'","count?'Lỗi vòng quét · sẽ thử lại: '+(issue251||'xem chi tiết lỗi'):'Chưa có mã hợp lệ / lỗi nguồn: '+(issue251||groupReport||'đang thử lại')");
 // Status must distinguish actual fresh live data from allocated slots and from auxiliary state.
 one("window.main07R1?.state().running?'ĐANG CHẠY':'TẮT'","window.main07R1?.state().running?(window.main07R1.state().phase==='NGHỈ API'?'NGHỈ API':window.main07R1.state().active>0?'ĐANG CHẠY':'ĐANG QUÉT'):window.main07R1?.state().phase==='LỖI'?'CẢNH BÁO':'TẮT'");
 one("!active?'Robot đang dừng':names+' · '","!active?((window.main07R1?.state().running||window.b07AnyActive1323?.())?'BOT 02–06 đang dừng · BOT 01: '+(window.main07R1?.state().running?window.main07R1.state().phase:'TẮT')+' · BOT 07: '+(window.b07Status1320?.()||'TẮT'):'Robot đang dừng'):names+' · '");
 one("phase=active?phase249:v.sevenAny?'live':'idle'","phase=active?phase249:v.sevenAny||window.main07R1?.state().running?'live':'idle'");
 one("state.active+'/'+state.total+' mã LIVE'","state.active+'/'+state.allocated+' mã LIVE · '+state.total+' mã danh sách'");
 // BOT07 result host is a stable sibling of MAIN, not a child of shared results or hidden chart.
 one("const independent=document.getElementById('vr32results');if(independent)independent.after(d);else (document.getElementById('vr1')||host.parentElement).append(d);","const root494=document.getElementById('vr1'),anchor494=document.getElementById('main07R1Results')||document.getElementById('vr249controls');d.dataset.b1320closed='0';if(root494&&anchor494?.parentNode===root494)anchor494.after(d);else (root494||host.parentElement).append(d);");
 one("const outside18=dock18();","const outside18=dock18();\n function restore07ResultsR494(){const root=document.getElementById('vr1'),anchor=document.getElementById('main07R1Results')||document.getElementById('vr249controls');if(root&&outside18.parentNode!==root){if(anchor?.parentNode===root)anchor.after(outside18);else root.append(outside18)}return outside18.isConnected}\n const resultStatusR494=document.createElement('small');resultStatusR494.setAttribute('role','status');resultStatusR494.style.cssText='display:block;color:#a8e4c5;margin:4px 0';outside18.querySelector('[data-out18]').before(resultStatusR494);for(const sym of ['BTCUSDT','ETHUSDT','XAUUSDT']){const row=document.createElement('section');row.dataset.pane18=sym;row.textContent=sym+' · Chờ dữ liệu đầu tiên';outside18.querySelector('[data-out18]').append(row)}");
 one("function tick(){if(!alive())return;const now=Date.now();for(const st of states){try{","function tick(){if(!alive())return;restore07ResultsR494();const now=Date.now();const lines=states.map(st=>{const sym=st.p.symbol.value,at=st.priceLive?.at||0;return sym.replace(/USDT$/,'')+': '+(!st.selected.length?'TẮT':!['loading','reading','watch'].includes(st.phase)?'TẠM DỪNG':st.priceLive?.sym===sym&&now-at<=20000?'LIVE '+new Date(at).toLocaleTimeString():'CHỜ LIVE')});const text=lines.join(' · ');if(resultStatusR494.textContent!==text)resultStatusR494.textContent=text;for(const st of states){try{");
 one("if(n>0&&n===enabled)return states.some(st=>st.phase==='loading')?'ĐANG QUÉT':'ĐANG CHẠY';","if(n>0&&n===enabled)return states.some(st=>st.selected.length&&(['loading'].includes(st.phase)||st.priceLive?.sym!==st.p.symbol.value||Date.now()-(st.priceLive?.at||0)>20000))?'ĐANG QUÉT':'ĐANG CHẠY';");
 one("try{out.dataset.b1320closed=localStorage.getItem('b1320resultClosed')==='1'?'1':'0'}catch{}","if(out.dataset.b1320closed===undefined)try{out.dataset.b1320closed=localStorage.getItem('b1320resultClosed')==='1'?'1':'0'}catch{}");
 // Provide a way to reopen results on explicit start even if user hid them earlier.
 one("status.textContent='Đang yêu cầu chạy 07 · chờ xác nhận'","status.textContent='Đang yêu cầu chạy 07 · chờ xác nhận';const result494=document.getElementById('bot07Outside18');if(result494?.dataset.b1320closed==='1'){result494.dataset.b1320closed='0';const btn494=result494.querySelector('.b1320hide');if(btn494)btn494.textContent='ẨN BOT 07';try{localStorage.setItem('b1320resultClosed','0')}catch{}}");
 return html+'<style id="r494System">html body #vr1>#bot07Outside18{display:block!important;position:relative!important;visibility:visible!important;grid-column:1/-1!important;min-width:0;max-width:100%;box-sizing:border-box}html body #bot07Outside18[data-b1320closed="0"] [data-out18]{display:block!important;min-height:140px;overflow:auto!important}</style>';
}

function applyResultsR493(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R493 marker '+a.slice(0,100)+' count '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 html=html.replaceAll('VIET ROBOT · ENTRY V4.9.2','VIET ROBOT · ENTRY V4.9.3');
 // Bound UI work, not scan coverage.
 one("let running=false,session=0,cfg=null,slots=[],queue=[],all=[],done=new Set(),reports=new Map(),timer=null,ui=null,phase='DỪNG',note='',pauseUntil=0,sendBusy=false;","let running=false,session=0,cfg=null,slots=[],queue=[],all=[],done=new Set(),reports=new Map(),timer=null,ui=null,phase='DỪNG',note='',pauseUntil=0,sendBusy=false;let pageR493=0,groupCountsR493=[];");
 one('<h3 class="r491heading">KẾT QUẢ THEO MÃ</h3><small data-r491-empty role="status"></small><div data-results role="region" aria-label="Kết quả quét BOT CHÍNH" tabindex="0"></div>', '<h3 class="r491heading">KẾT QUẢ THEO MÃ</h3><small data-r491-empty role="status"></small><small data-r493-groups></small><div class="r493pager"><button type="button" data-r493-prev>◀</button><span data-r493-page></span><button type="button" data-r493-next>▶</button><button type="button" data-r493-live>ĐANG LIVE</button></div><div data-results role="region" aria-label="Kết quả quét BOT CHÍNH" tabindex="0"></div>');
 one("const cap=ui.querySelector('[data-cap]');cap.value=String(maxActive);","ui.querySelector('[data-r493-prev]').onclick=()=>{pageR493=Math.max(0,pageR493-1);paint()};ui.querySelector('[data-r493-next]').onclick=()=>{pageR493++;paint()};ui.querySelector('[data-r493-live]').onclick=()=>{pageR493=0;paint()};const cap=ui.querySelector('[data-cap]');cap.value=String(maxActive);");
 one("const wanted=new Set();for(const sym of all){const st=slots.find(x=>x.sym===sym),report=reports.get(sym);wanted.add(sym);","const groupsUI=p.querySelector('[data-r493-groups]'),groupText=groupCountsR493.map(g=>g.label+' '+g.count+' mã').join(' · ');if(groupsUI.textContent!==groupText)groupsUI.textContent=groupText;const liveSet=new Set(slots.map(s=>s.sym)),ordered=[...all.filter(s=>liveSet.has(s)),...all.filter(s=>!liveSet.has(s))],pages=Math.max(1,Math.ceil(ordered.length/30));pageR493=Math.min(pageR493,pages-1);const pageLabel=p.querySelector('[data-r493-page]'),pageText='Trang '+(pageR493+1)+'/'+pages;if(pageLabel.textContent!==pageText)pageLabel.textContent=pageText;p.querySelector('[data-r493-prev]').disabled=pageR493===0;p.querySelector('[data-r493-next]').disabled=pageR493>=pages-1;const wanted=new Set();for(const sym of ordered.slice(pageR493*30,pageR493*30+30)){const st=slots.find(x=>x.sym===sym),report=reports.get(sym);wanted.add(sym);");
 one("bot07PaintPricesR5(pre,text);bot07ExtraPanelR119(row,'dp-r119'","if(row.open||!pre.textContent)bot07PaintPricesR5(pre,text);if(!row.open)continue;bot07ExtraPanelR119(row,'dp-r119'");
 one("row.open=all.length<=3||host.children.length===1","row.open=all.length<=3||host.children.length===1;row.addEventListener('toggle',()=>{if(row.open)paint()})");
 one("all=[];done.clear();reports.clear();mainMemoryR120.clear();","all=[];pageR493=0;groupCountsR493=[];done.clear();reports.clear();mainMemoryR120.clear();");
 one("cfg.resolveWarnings=(result.errors||[]).join(' | ');all=","cfg.resolveWarnings=(result.errors||[]).join(' | ');groupCountsR493=result.groupCounts||[];all=");
 one("async resolve(){const syms=[],errors=[];for(const key of groups)","async resolve(){const syms=[],errors=[],groupCounts=[];for(const key of groups)");
 one("syms.push(...mainFilterR104(key,raw,picks))","const selected=mainFilterR104(key,raw,picks);groupCounts.push({label:groupLabel271(key),count:selected.length});syms.push(...selected)");
 one("return {syms,errors}}}}","return {syms,errors,groupCounts}}}}");
 // Keep slow group loading from blocking healthy groups forever; failures are visible and retried on subsequent cycles.
 one("async function resolveGroups(){","async function groupDeadlineR493(work,ms=25000){let timer;try{return await Promise.race([Promise.resolve().then(work),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Quá thời gian tải nhóm · thử lại lượt sau')),ms)})])}finally{clearTimeout(timer)}}\nasync function resolveGroups(){");
 one("const raw=scope==='micro'?await resolveMicro280():await window.vrResolve225(scope,sector,q('vrsymbols').value,25);","const raw=await groupDeadlineR493(()=>scope==='micro'?resolveMicro280():window.vrResolve225(scope,sector,q('vrsymbols').value,25));");
 // Main and 07 statuses are derived from actual runtime, not optimistic click messages.
 one("status.textContent='AUTO chạy ẩn · xem kết quả ở bảng ngoài'","status.textContent='Đang yêu cầu chạy 07 · chờ xác nhận'");
 one("const stateTimer1320=setInterval(()=>{if(!stateBoard295.isConnected){clearInterval(stateTimer1320);return}paintBotStatus295();paintCommon1323()},1000);","const stateTimer1320=setInterval(()=>{if(!stateBoard295.isConnected){clearInterval(stateTimer1320);return}paintBotStatus295();paintCommon1323();const dock=document.getElementById('bot07DockStatus');if(dock&&window.b07Status1320){const t='BOT 07 · '+window.b07Status1320();if(dock.textContent!==t)dock.textContent=t}},1000);");
 one("status.textContent='Đã dừng AUTO';panel(6,'Đã dừng LIVE');","status.textContent='BOT 02–06 · Đã dừng quét chung';panel(6,'Đã dừng LIVE');");
 return html+'<style id="r493Results">#main07R1Results .r493pager{display:flex;gap:5px;align-items:center;flex-wrap:wrap;margin:5px 0}#main07R1Results .r493pager button{min-height:38px}#main07R1Results [data-r493-page]{min-width:74px;text-align:center}#main07R1Results [data-r493-groups]{color:#f0d18a;overflow-wrap:anywhere}#main07R1Results [data-results]>details:not([open])>pre{display:none}</style>';
}


function applyIndependentR492(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R492 marker '+a.slice(0,100)+' count '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 html=html.replaceAll('VIET ROBOT · ENTRY V4.9.1','VIET ROBOT · ENTRY V4.9.2');
 // Independent results: auxiliary scanner never removes or reparents the other engines' DOM.
 one("const dock1320=document.getElementById('bot07Outside18');const desired=[...(dock1320?[dock1320]:[]),...cards];","const desired=[...cards];");
 one("const keep07=document.getElementById('bot07Outside18');output.replaceChildren(...(keep07?[keep07]:[]));","output.replaceChildren();");
 one("(document.getElementById('vr32results')||host.parentElement).append(d);","const independent=document.getElementById('vr32results');if(independent)independent.after(d);else (document.getElementById('vr1')||host.parentElement).append(d);");
 // Main panel must live inside the visible scanner root, but outside the auxiliary results.
 one("if(radar){if(host.parentNode===radar)host.after(ui);else radar.append(ui)}else host.after(ui);","const anchor=document.getElementById('vr249controls');if(anchor&&host.contains(anchor))anchor.after(ui);else host.append(ui);");
 one("return {start,stop,state,frames:BOT07_FRAMES13};","return {start,stop,state,frames:BOT07_FRAMES13,paintResults:paint};");
 one("window.vrMainRefreshR102?.();\n\nwindow.bot07Charts=","window.vrMainRefreshR102?.();\nconst mountMainResultsR492=()=>{try{window.main07R1.paintResults()}catch(e){console.warn('BOT01 kết quả',e)}};mountMainResultsR492();setInterval(()=>{if(!document.getElementById('main07R1Results')||!window.main07R1.state().running)mountMainResultsR492()},2000);\n\nwindow.bot07Charts=");
 // Ignore incidental edits to unrelated groups in the main config fingerprint.
 one("key:JSON.stringify([long,short,groups,list,custom,groups.includes('micro')?micro:null,groups.filter(k=>k!=='micro').map(k=>[k,picks[k]??null])])","key:JSON.stringify([long,short,groups,groups.includes('list')?list:null,custom.filter(g=>groups.includes(customKey272(g.id))),groups.includes('micro')?micro:null,groups.filter(k=>k!=='micro').map(k=>[k,picks[k]??null])])");
 // Do not stop a running scanner merely from periodic paint. A real config change is shown and applied on explicit restart.
 one("if(state?.running&&(missing.length||main07ConfigR1().key!==main07KeyR1))main07StopR1();","const changedR492=!!(state?.running&&(missing.length||main07ConfigR1().key!==main07KeyR1));");
 one("+' · ENGINE CŨ KHÓA';if(g.status.textContent!==statusMain)","+ (changedR492?' · Cấu hình mới: dừng/chạy lại để áp dụng':'')+' · ENGINE CŨ KHÓA';if(g.status.textContent!==statusMain)");
 // A manual pause must be intentional; recover an unexpected programmatic chart change.
 one("if(p.tf.value!==st.target){pause(st,'paused');continue}\n  if(!st.macroBusy18)","if(p.tf.value!==st.target){if(st.target&&now-(st.lastRecoverR492||0)>=1500){st.lastRecoverR492=now;st.lastError='Khôi phục khung quét sau thay đổi ngoài dự kiến';switchTo(st,st.target,now)}continue}\n  if(!st.macroBusy18)");
 one("const manual=e=>{if(st.internal||st.box.contains(e.target)||!['loading','reading','watch','inspect14'].includes(st.phase))return;pause(st,'paused')};","const manual=e=>{if(!e.isTrusted||st.internal||st.box.contains(e.target)||!['loading','reading','watch','inspect14'].includes(st.phase))return;if(e.type==='change'&&e.target===st.p.tf){pause(st,'paused');return}if(e.type==='click'&&e.target.closest?.('.vr227chartframes button'))pause(st,'paused')};");
 one("if(e.target===st.p.symbol&&!st.internal){st.selected=loadFrames13","if(e.target===st.p.symbol&&!st.internal&&e.isTrusted){st.selected=loadFrames13");
 // Viewing another chart must not close the live BOT07 chart engine.
 one("window.canvas85Split=()=>{if(bot07Host)window.bot07Close();open(false)};","window.canvas85Split=()=>{if(bot07Host){window.bot07Visibility19?.(true);return}open(false)};");
 // Label actual API backoff separately from manual pause, retain global stop.
 return html+'<style id="r492Independent">html body #vr1 #main07R1Results,html body #vr1 #bot07Outside18{display:block!important;visibility:visible!important;position:relative!important;max-height:none!important;min-width:0;box-sizing:border-box;margin:8px 0}html body #vr1 #main07R1Results [data-results],html body #vr1 #bot07Outside18 [data-out18]{height:clamp(180px,52svh,580px);max-height:62svh;overflow:auto!important;overscroll-behavior:contain}html body #vr1 #main07R1Results [data-r491-empty]{display:block!important}html body #vr1 #bot07Outside18[data-b1320closed="1"] [data-out18]{display:none!important}</style>';
}


function applySplitResultsR491(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R491 marker '+a.slice(0,100)+' count '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 html=html.replaceAll('VIET ROBOT · ENTRY V4.9','VIET ROBOT · ENTRY V4.9.1');
 // Mount the main results independently of scanner audit and the shared, frequently repainted result tree.
 one("function panel(){if(ui?.isConnected)return ui;const host=document.getElementById('vr284scanAudit')||document.getElementById('vr249controls');if(!host)return null;","function panel(){if(ui?.isConnected)return ui;const host=document.getElementById('vr1'),radar=document.getElementById('radarStandalone20');if(!host||!host.parentNode)return null;");
 one("ui.id='main07R1Results';ui.innerHTML='<b>BOT CHÍNH · R12.1 · ENGINE 07 R11.9</b>","ui.id='main07R1Results';ui.innerHTML='<b>BẢNG KẾT QUẢ QUÉT · BOT 01 · ROBOT CHÍNH</b>");
 one("<div data-results></div>';host.before(ui);const cap=ui.querySelector('[data-cap]');","<h3 class=\"r491heading\">KẾT QUẢ THEO MÃ</h3><small data-r491-empty role=\"status\"></small><div data-results role=\"region\" aria-label=\"Kết quả quét BOT CHÍNH\" tabindex=\"0\"></div>';if(radar){if(host.parentNode===radar)host.after(ui);else radar.append(ui)}else host.after(ui);const cap=ui.querySelector('[data-cap]');");
 // Don't require an existing snapshot before showing a resolved symbol. Never present waiting data as live.
 one("const host=p.querySelector('[data-results]'),wanted=new Set();for(const sym of all){const st=slots.find(x=>x.sym===sym),report=reports.get(sym);if(!st&&!report)continue;wanted.add(sym);","const host=p.querySelector('[data-results]'),empty=p.querySelector('[data-r491-empty]'),emptyText=all.length?all.length+' mã · '+slots.length+' đang được cấp lượt · '+reports.size+' có kết quả':phase==='LỖI'?'Lỗi tải nhóm: '+note:running?'Đang xác minh và tải danh sách mã…':'Chưa chạy BOT CHÍNH · chọn cấu hình và khởi chạy';if(empty.textContent!==emptyText)empty.textContent=emptyText;const wanted=new Set();for(const sym of all){const st=slots.find(x=>x.sym===sym),report=reports.get(sym);wanted.add(sym);");
 one("row.open=all.length<=3","row.open=all.length<=3||host.children.length===1");
 one("'CHỜ LƯỢT · kết quả cũ')+' · '+(st?st.initialDone.size","report?'CHỜ LƯỢT · kết quả cũ':'CHỜ LƯỢT · chưa có kết quả')+' · '+(st?st.initialDone.size");
 one("const body=st?.text||report?.text||'Đang tải dữ liệu';const text=(st?'':'KHÔNG THEO DÕI LIVE · KHÔNG PHÁT TÍN HIỆU\\n')+body;","const body=st?.text||report?.text||'Đang chờ cấp lượt quét';const text=(st?'':'KHÔNG THEO DÕI LIVE · KHÔNG PHÁT TÍN HIỆU\\n')+body;");
 // Preserve native scrolling and prevent full panel from disappearing during touch/scroll.
 one("if(!window.vr49InteractionBusy?.()&&now-(mainPaintAtR49||0)>=1000){mainPaintAtR49=now;paint()}","if(now-(mainPaintAtR49||0)>=1000&&(!window.vr49InteractionBusy?.()||now-mainPaintAtR49>=4000)){mainPaintAtR49=now;try{paint()}catch(e){const p=panel(),n=p?.querySelector('[data-r491-empty]');if(n)n.textContent='Lỗi hiển thị kết quả: '+String(e.message||e)}}");
 // Move M1 to its own scroll viewport, below the plans. No M1 data is removed from calculations.
 one("const radarRowsR11=new Map();outside18.insertBefore(radarPanelR11,outside18.querySelector('small')||null);","const radarRowsR11=new Map(),radarDetailsR491=document.createElement('details'),radarSummaryR491=document.createElement('summary');radarDetailsR491.id='b07RadarSeparateR491';radarSummaryR491.textContent='RADAR M1 · DÒNG TIỀN NHANH · BTC / ETH / XAU';radarDetailsR491.append(radarSummaryR491,radarPanelR11);outside18.append(radarDetailsR491);radarDetailsR491.addEventListener('toggle',()=>{if(radarDetailsR491.open){lastRadarPaintR4=0;paintRadarR11(Date.now())}});");
 one("if(!radarPanelR11.isConnected||document.hidden||now-lastRadarPaintR4<1000)return;","if(!radarPanelR11.isConnected||!radarDetailsR491.open||document.hidden||window.vr49InteractionBusy?.()||now-lastRadarPaintR4<1000)return;");
 one("if(st.moneyRadarR11?.sym===st.p.symbol.value){const m=st.moneyRadarR11,v=m.metrics;lines.push('M1 MONEY FLOW RADAR · '+(now-m.last>5000?'DỮ LIỆU CŨ':!v||now-v.received>5000?'ĐANG LẤY MẪU':'LIVE · RVOL '+v.rvol.toFixed(2)+'x · CVD '+v.cvd.toFixed(1)+'% · Δ giá '+v.pct.toFixed(3)+'%')+' · kích hoạt '+m.count)}","// M1 metrics are rendered exclusively in b07RadarSeparateR491.\n  ");
 // Give the stable plans their own bounded scroll area, and keep the actual symbol panes mounted.
 one("<div data-out18></div><details><summary>Nhật ký SOS / Telegram","<h3 class=\"r491heading\">BOT 07 · KẾT QUẢ KỊCH BẢN BTC / ETH / XAU</h3><div data-out18 role=\"region\" aria-label=\"Kịch bản BOT 07\" tabindex=\"0\"></div><details><summary>Nhật ký SOS / Telegram");
 // Avoid computing and repainting hidden supplementary detail until requested (cached string remains available).
 return html+'<style id="r491SplitResults">html body #main07R1Results{display:block!important;visibility:visible!important;position:relative!important;min-width:0;max-width:100%;box-sizing:border-box;margin:8px 0;grid-column:1/-1!important;flex:0 0 auto}html body #main07R1Results [data-results],html body #bot07Outside18 [data-out18]{display:block!important;min-height:140px;max-height:62vh;max-height:62svh;overflow:auto!important;overscroll-behavior:contain;scroll-behavior:auto!important;overflow-anchor:none;contain:layout paint;scrollbar-gutter:stable;border:1px solid #405368;border-radius:8px;padding:5px;box-sizing:border-box}html body #main07R1Results [data-results]>details{margin:4px 0}html body #main07R1Results .r491heading,html body #bot07Outside18 .r491heading{font-size:13px;color:#b6f4d4;margin:10px 0 5px;font-weight:800}html body #b07RadarSeparateR491{display:block!important;box-sizing:border-box;border:1px solid #42665f;border-radius:8px;padding:6px;margin:8px 0;min-width:0}html body #b07RadarSeparateR491>summary{font-size:13px;font-weight:800;color:#a8e4c5;cursor:pointer;min-height:36px;display:list-item}html body #b07RadarSeparateR491:not([open])>#b07RadarMonitorR11{display:none!important}html body #b07RadarMonitorR11{max-height:340px;overflow:auto;overscroll-behavior:contain;overflow-anchor:none;contain:layout paint;font-variant-numeric:tabular-nums}html body #bot07Outside18 [data-out18]>section{min-width:0;overflow-wrap:anywhere}html body #main07R1Results [data-r491-empty]{min-height:20px;color:#b7d5c9}html body #bot07Outside18 [data-out18],html body #main07R1Results [data-results],html body #b07RadarMonitorR11{-webkit-overflow-scrolling:touch}</style>';
}


function compactTelegramR49(id,text){
 const signal=/^(bot07|main07):(plan|entry|sos):/.exec(String(id));if(!signal)return text;
 const kind=signal[2],out=[];
 for(let l of String(text).split('\n')){
  l=l.trim();if(!l)continue;
  if(l.startsWith('ĐANG ĐƯỢC BỘ LỌC XÁC NHẬN · chỉ là kế hoạch')){out.push('Đạt lọc sơ bộ · chờ phản ứng, không đuổi giá.');continue}
  if(l==='CHỜ ENTRY'&&kind==='plan')continue;
  if(l==='Chỉ tham chiếu; không phải lệnh đã khớp.'){out.push('Tham chiếu · chưa xác nhận khớp lệnh.');continue}
  out.push(l.replace(' · CHỜ ENTRY · CHƯA XÁC NHẬN',' · CHỜ ENTRY').replace(' · CHỜ ENTRY (CHƯA XÁC NHẬN)',' · CHỜ ENTRY').replace(' · khoảng cách, không xác nhận khớp lệnh','').replace(/(\d+) điểm chạm/g,'$1 chạm'));
 }
 return out.join('\n');
}
function applyStableR49(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R49 marker '+a.slice(0,100)+' count '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 html=html.replaceAll('VIET ROBOT · ENTRY V4.8.1','VIET ROBOT · ENTRY V4.9');
 const compact=compactTelegramR49.toString()+'\n';
 one("function telegramSymbolFirstR6(id,body){",compact+"function telegramSymbolFirstR6(id,body){");
 one("text:telegramSymbolFirstR6(id,text)","text:compactTelegramR49(id,telegramSymbolFirstR6(id,text))");
 one("function makePrivateRelay07(){",compact+"function makePrivateRelay07(){");
 one("request('alert',{id,text:msg.slice(0,3500)})","request('alert',{id,text:compactTelegramR49(id,msg).slice(0,3500)})");
 one("const box=document.createElement('details'),sum=document.createElement('summary'),toggle=document.createElement('button'),grid=document.createElement('div');box.dataset.side=side;","const box=document.createElement('div'),sum=document.createElement('button'),toggle=document.createElement('button'),grid=document.createElement('div'),body=document.createElement('div');box.className='r49mainSide';box.dataset.side=side;sum.type='button';sum.className='r48open';sum.setAttribute('aria-expanded','false');body.className='r48edit';body.hidden=true;sum.onclick=()=>{body.hidden=!body.hidden;sum.setAttribute('aria-expanded',String(!body.hidden))};");
 one("box.append(sum,toggle,grid);panel.append(box)","body.append(toggle,grid);box.append(sum,body);panel.append(box)");
 one("for(const box of panel.querySelectorAll('details')){const k=box.dataset.side","for(const box of panel.querySelectorAll('.r49mainSide')){const k=box.dataset.side");
 one("const sum=box.querySelector('summary');if(sum.textContent!==label)","const sum=box.querySelector('.r48open');if(sum.textContent!==label)");
 one("b.onclick=()=>{const d=main07GetR3();main07SaveR3({...d,[side]:d[side].includes(tf)?d[side].filter(x=>x!==tf):[...d[side],tf]})};","b.onclick=e=>{e.preventDefault();e.stopPropagation();const d=main07GetR3();main07SaveR3({...d,[side]:d[side].includes(tf)?d[side].filter(x=>x!==tf):[...d[side],tf]})};");
 one("btn.textContent=tf.toUpperCase();btn.onclick=()=>{cfg[sym]=toggleFrame(cfg[sym],k,tf);apply(sym);update.forEach(f=>f())};","btn.textContent=tf.toUpperCase();btn.onclick=e=>{e.preventDefault();e.stopPropagation();cfg[sym]=toggleFrame(cfg[sym],k,tf);apply(sym);update.forEach(f=>f())};");
 one("label.textContent=sym.replace(/USDT$/,'')+' · LONG '+(c.longOn?(c.long.map(fmt).join('/')||'Chưa chọn'):'TẮT')+' · SHORT '+(c.shortOn?(c.short.map(fmt).join('/')||'Chưa chọn'):'TẮT')","const txt=sym.replace(/USDT$/,'')+' · LONG '+(c.longOn?(c.long.map(fmt).join('/')||'Chưa chọn'):'TẮT')+' · SHORT '+(c.shortOn?(c.short.map(fmt).join('/')||'Chưa chọn'):'TẮT');if(label.textContent!==txt)label.textContent=txt");
 one("q('vr249count').textContent=effectiveBots273(chosen249,chosenBotFrames273).size","setText246(q('vr249count'),effectiveBots273(chosen249,chosenBotFrames273).size");
 one("+'/12 chiều';for(const [id,b] of botButtons249)","+'/12 chiều');for(const [id,b] of botButtons249)");
 one("b.lastChild.textContent=running?(on&&configured?'● Đang chạy':'Tắt lượt sau'):on?(configured?(active?'Bật lượt sau':'Đã chọn'):'Chưa chọn khung'):'Đã tắt';","setText246(b.lastChild,running?(on&&configured?'● Đang chạy':'Tắt lượt sau'):on?(configured?(active?'Bật lượt sau':'Đã chọn'):'Chưa chọn khung'):'Đã tắt');");
 one("q('vr249state').textContent=!chosen249.size?","setText246(q('vr249state'),!chosen249.size?");
 one("+(queued?' · Áp dụng lựa chọn ở lượt sau':'')}\nfunction setSideFramesR44","+(queued?' · Áp dụng lựa chọn ở lượt sau':''))}\nfunction setSideFramesR44");
 one("if(r.textContent!==labelRun)r.textContent=labelRun;","if(id!=='main'&&r.textContent!==labelRun)r.textContent=labelRun;");
 one("if(g.status.textContent!==st)g.status.textContent=st;g.status.dataset.warn","if(id!=='main'&&g.status.textContent!==st)g.status.textContent=st;g.status.dataset.warn");
 one("r.textContent=mainUiTest1323?'DỪNG BOT CHÍNH':'▶ KHỞI CHẠY ENGINE 07';","setText246(r,mainUiTest1323?'DỪNG BOT CHÍNH':'▶ KHỞI CHẠY ENGINE 07');");
 one("microBox280.querySelector('summary').textContent=(micro280.locked?'🔒 ':'🔓 ')+'Dưới 10M USD · '+micro280.list.length+'/30 mã';","setText246(microBox280.querySelector('summary'),(micro280.locked?'🔒 ':'🔓 ')+'Dưới 10M USD · '+micro280.list.length+'/30 mã');");
 one("lock280.textContent=micro280.locked?'🔓 Mở khóa / kiểm tra lại':'🔒 Khóa danh sách';","setText246(lock280,micro280.locked?'🔓 Mở khóa / kiểm tra lại':'🔒 Khóa danh sách');");
 one("function bot07PaintPricesR5(el,t){if(el.textContent===t)return;","function bot07PaintPricesR5(el,t){if(el.textContent===t)return;if(window.vr49InteractionBusy?.()&&el.isConnected&&el.childNodes.length)return;");
 one("if(now-(st.lastOutsidePaint19||0)>=3000||st.forceOutside19){","if((now-(st.lastOutsidePaint19||0)>=3000||st.forceOutside19)&&!window.vr49InteractionBusy?.()){");
 one("+(cfg?.resolveWarnings?' · '+cfg.resolveWarnings:'');paint()}\nasync function start(config)","+(cfg?.resolveWarnings?' · '+cfg.resolveWarnings:'');if(!window.vr49InteractionBusy?.()&&now-(mainPaintAtR49||0)>=1000){mainPaintAtR49=now;paint()}}\nasync function start(config)");
 one("let tgStatsR3={sent:0,dup:0,expired:0,errors:0,plans:0},tgLastR3='',tgCursorR3=0,tgTestR3=false;","let tgStatsR3={sent:0,dup:0,expired:0,errors:0,plans:0},tgLastR3='',tgCursorR3=0,tgTestR3=false,mainPaintAtR49=0;");
 // Only modify the dedicated R119 display functions, not older variants.
 const a=html.indexOf('function bot07MemoryLineR119('),b=html.indexOf('function bot07DpR119(',a);if(a<0||b<a)throw Error('R49 memory range');
 let block=html.slice(a,b);const stamp="(Number.isFinite(r.firstAt)?new Date(r.firstAt).toLocaleString('vi-VN'):'chưa có mốc')";
 block=block.replace("return 'Ghi nhớ '+","return 'Tạo: '+"+stamp+"+(Number.isFinite(r.savedAtR49)?' · Mốc lưu trước: '+new Date(r.savedAtR49).toLocaleString('vi-VN'):'')+' · Ghi nhớ '+");
 block=block.replace("+p.state+'\\nEntry '","+p.state+' · Tạo: '+(Number.isFinite(p.firstAt)?new Date(p.firstAt).toLocaleString('vi-VN'):'chưa có mốc')+'\\nEntry '");
 html=html.slice(0,a)+block+html.slice(b);
 one("function paintCompact246(key,data){const n=compact246.get(key);if(!n)return;setText246(n.status,data.status);","function paintCompact246(key,data){const n=compact246.get(key);if(!n)return;const signal=crossHits248.get(key),at=signal?.lockedAt;setText246(n.status,(Number.isFinite(at)?'Tạo: '+new Date(at).toLocaleString('vi-VN')+' · ':'')+data.status);");
 one("if(old.invalid&&match(r)&&r.state!=='HẾT HIỆU LỰC')return {...r,state:'HẾT HIỆU LỰC',why:'Vòng đời Telegram đã đóng: '+old.invalid,pending:r.pending};","if(match(r)&&Number.isFinite(old.at)&&old.at>0&&old.at<r.firstAt)r={...r,savedAtR49:old.at};if(old.invalid&&match(r)&&r.state!=='HẾT HIỆU LỰC')return {...r,state:'HẾT HIỆU LỰC',why:'Vòng đời Telegram đã đóng: '+old.invalid,pending:r.pending};");
 return html+'<style id="r49stableUI">html body #vr249controls .r49mainSide{min-width:0;max-width:100%;border-radius:7px;box-sizing:border-box;overflow:hidden;padding:4px}html body #vr249controls .r49mainSide[data-side=long]{background:#173d30;border:1px solid #4bd39a}html body #vr249controls .r49mainSide[data-side=short]{background:#47262e;border:1px solid #e46d82}html body #vr249controls .r49mainSide>.r48open{display:block;width:100%;min-height:44px;background:transparent!important;border:0!important;text-align:left;font-size:12px!important;white-space:normal;overflow-wrap:anywhere}html body #vr249controls .r49mainSide[data-side=long]>.r48open{color:#78f0bc!important}html body #vr249controls .r49mainSide[data-side=short]>.r48open{color:#ffa7b4!important}html body #vr249controls .r49mainSide>.r48open:after{content:" ▾"}html body #vr249controls .r49mainSide>.r48open[aria-expanded=true]:after{content:" ▴"}html body #vr249controls .r49mainSide .mainR3frames{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important}html body #vr249controls .r49mainSide [data-toggle]{width:100%}html body #vr249controls .r49mainSide[data-side=short] [data-tf][aria-pressed=true]{background:#713342!important;color:#ffd4dd!important;border-color:#ff8d9e!important}html body #vr249controls .r48open,html body #vr249controls .r48edit button,html body #vr249controls #bot07LaunchDock button{touch-action:manipulation;min-height:44px!important}html body #vr249controls .vr249grid{overflow-anchor:none}html body #vr249controls .vr267botCell{contain:layout style;align-items:start!important}html body #vr249controls .vr274run{width:100%;min-width:94px;max-width:150px;justify-self:end}html body #main07R1Results pre,html body #bot07Outside18 pre{font-variant-numeric:tabular-nums;overflow-wrap:anywhere}</style><script id="r49Interaction">(()=>{let pressed=false,last=0;const mark=()=>{last=Date.now()};document.addEventListener("touchstart",()=>{pressed=true;mark()},{passive:true,capture:true});for(const e of ["touchend","touchcancel"])document.addEventListener(e,()=>{pressed=false;mark()},{passive:true,capture:true});document.addEventListener("scroll",mark,{passive:true,capture:true});document.addEventListener("pointerdown",mark,{passive:true,capture:true});window.vr49InteractionBusy=()=>pressed||Date.now()-last<350})();</script>';
}


function applyMainTelegramR481(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R481 marker '+a.slice(0,100)+' count '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 html=html.replaceAll('VIET ROBOT · ENTRY V4.8','VIET ROBOT · ENTRY V4.8.1');
 one("offer(st,['bot07','sos',st.sym,hit.side,Math.floor(now/180000)].join(':')","offer(st,['main07','sos',st.sym,hit.side,Math.floor(now/180000)].join(':')");
 one("let bot07RelayBusy18=false,bot07RelayAfter18=0;","let bot07RelayBusy18=false,bot07RelayAfter18=0,relayAckR481='',relayErrR481='';");
 one("function resetAlertConfig(){q('vr234tg').checked=false;","function resetAlertConfig(){relayAckR481='';relayErrR481='';q('vr234tg').checked=false;");
 one("status(){try{requireRelay();return q('vr234tg').checked?'SẴN SÀNG':'TELEGRAM TỔNG TẮT'","status(){try{requireRelay();return q('vr234tg').checked?(relayErrR481?'LỖI RELAY: '+relayErrR481:relayAckR481?'ĐÃ XÁC NHẬN GỬI · '+relayAckR481:'ĐÃ BẬT · CHƯA XÁC MINH GỬI'):'TELEGRAM TỔNG TẮT'");
 one("return q('vr234tg').checked?'SẴN SÀNG':'TELEGRAM TỔNG TẮT'}catch(e){return e.message}},async send","return this.status()}catch(e){return e.message}},async send");
 one("const result=await sendRelay(id,text.slice(0,3500));rememberAlert(id);","const result=await sendRelay(id,text.slice(0,3500));if(!result.duplicate){relayAckR481=new Date().toLocaleTimeString();relayErrR481=''}rememberAlert(id);");
 one("catch(e){bot07RelayAfter18=Date.now()+15000;throw e}","catch(e){relayErrR481=e.message;relayAckR481='';bot07RelayAfter18=Date.now()+15000;throw e}");
 one("as.textContent='Telegram đã xác nhận gửi tin thử'","relayAckR481=new Date().toLocaleTimeString();relayErrR481='';as.textContent='Telegram đã xác nhận gửi tin thử'");
 one("as.textContent='Gửi thử lỗi: '+err.message","relayErrR481=err.message;relayAckR481='';as.textContent='Gửi thử lỗi: '+err.message");
 one("if((!tg.checked&&!sos45.checked)||!window.bot07Relay18?.enabled())throw Error(tgStatusR3());","if(!window.bot07Relay18?.enabled())throw Error('Bật kết nối Telegram tổng và nhập Relay Key trước khi gửi tin thử');");
 one("NHÓM BOT 01–06 · TÍN HIỆU</span>","BOT 01–06 · ENTRY / TP / SL</span>");
 // SOS has its own fresh live sample; no need to wait for a fresh full-analysis result.
 one("const ready=candidates.filter(st=>fresh(st)&&now>=(st.retryAlert||0)&&st.alerts.size>0);","const ready=candidates.filter(st=>now>=(st.retryAlert||0)&&[...st.alerts.values()].some(a=>a.kind==='sos'?Number.isFinite(st.sampleAt18)&&now-st.sampleAt18>=-1000&&now-st.sampleAt18<5000:fresh(st)));");
 one("const first=[...st.alerts].sort((a,b)=>alertRankR4(b[1])-alertRankR4(a[1]))[0];","const first=[...st.alerts].filter(([,a])=>a.kind==='sos'?Number.isFinite(st.sampleAt18)&&now-st.sampleAt18>=-1000&&now-st.sampleAt18<5000:st.validAtR3&&now-st.validAtR3<=3000).sort((a,b)=>alertRankR4(b[1])-alertRankR4(a[1]))[0];");
 return html;
}


function applyTouchR48(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R48 marker '+a.slice(0,105)+' count '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 html=html.replaceAll('VIET ROBOT · ENTRY V4.7','VIET ROBOT · ENTRY V4.8');
 // Use ordinary explicit buttons and one independent editor per side. Keep the actual scanner state and original direction handlers.
 one("const box=document.createElement('details');box.className='r46side';box.dataset.side=k;const cap=document.createElement('summary');","const box=document.createElement('div');box.className='r46side';box.dataset.side=k;const cap=document.createElement('button');cap.type='button';cap.className='r48open';cap.setAttribute('aria-expanded','false');const body=document.createElement('div');body.className='r48edit';body.hidden=true;cap.onclick=()=>{body.hidden=!body.hidden;cap.setAttribute('aria-expanded',String(!body.hidden))};");
 one("box.append(cap,dirButtons267.get(id+'|'+side));sides46.append(box);","box.append(cap,body);body.append(dirButtons267.get(id+'|'+side));sides46.append(box);");
 one("btn.onclick=()=>{const old=chosenSideFramesR44[id][k];setSideFramesR44(id,k,old.includes(tf)?old.filter(v=>v!==tf):[...old,tf])};","btn.dataset.r48tf=tf;btn.onclick=e=>{e.preventDefault();e.stopPropagation();const old=chosenSideFramesR44[id][k];setSideFramesR44(id,k,old.includes(tf)?old.filter(v=>v!==tf):[...old,tf]);btn.setAttribute('aria-pressed',String(chosenSideFramesR44[id][k].includes(tf)))};");
 one("box.append(grid);const reset=document.createElement('button');reset.type='button';reset.textContent='Bỏ khung '+title;reset.className='vr273clear';reset.onclick=()=>setSideFramesR44(id,k,[]);box.append(reset)","body.append(grid);const reset=document.createElement('button');reset.type='button';reset.textContent='Bỏ khung '+title;reset.className='vr273clear';reset.onclick=e=>{e.preventDefault();e.stopPropagation();setSideFramesR44(id,k,[])};body.append(reset)");
 one("if(box)box.open=true","if(box){box.querySelector('.r48edit').hidden=false;box.querySelector('.r48open').setAttribute('aria-expanded','true')}");
 one("for(const box of botButtons249.get(id).parentElement.querySelectorAll('.r46side'))box.open=false;","for(const box of botButtons249.get(id).parentElement.querySelectorAll('.r46side')){box.querySelector('.r48edit').hidden=true;box.querySelector('.r48open').setAttribute('aria-expanded','false')}");
 // A visible timeframe remains editable even when its direction is off. Show explicit ON/OFF on the original direction control.
 one("d.setAttribute('aria-pressed',String(selected));d.dataset.running=String(live);","d.setAttribute('aria-pressed',String(selected));const sideLabel=(selected?'● BẬT ':'○ TẮT ')+(side===1?'LONG':'SHORT');if(d.textContent!==sideLabel)d.textContent=sideLabel;d.dataset.running=String(live);");
 // Private relay: never bypass server verification; don't erase an unrelated channel when an enable attempt fails.
 one("let key='',on=false,sos=false,busy=false,after=0,verified=false;","let key='',on=false,sos=false,busy=false,after=0,verified=false,blocked=false;const rev={trade:0,sos:0};");
 one("verified=false;on=false;sos=false;persist()}throw Error(x.error||'HTTP '+r.status)","verified=false;blocked=true}throw Error(x.error||'HTTP '+r.status)");
 one("key=next;on=false;sos=false;verified=false","key=next;on=false;sos=false;verified=false;blocked=false;rev.trade++;rev.sos++");
 one("disable(kind='trade'){if(kind==='sos')sos=false;else on=false;","disable(kind='trade'){rev[kind]++;if(kind==='sos')sos=false;else on=false;");
 one("async enable(kind='trade'){if(!valid())return 'Relay Key 07 cần 64 ký tự hex';await request('status',{});if(kind==='sos')sos=true;else on=true;verified=true;persist();return (kind==='sos'?'SOS':'Entry/TP/SL')+' BẬT'},","async enable(kind='trade'){if(!valid())throw Error('Nhập và lưu Relay Key 07 gồm 64 ký tự hex');const epoch=++rev[kind];await request('status',{});if(epoch!==rev[kind])return 'Đã hủy bật '+kind;blocked=false;verified=true;if(kind==='sos')sos=true;else on=true;persist();return (kind==='sos'?'SOS':'Entry/TP/SL')+' BẬT · đã xác minh máy chủ'},");
 one("async send(id,body){if(!valid()||(/^bot07:sos:/.test(id)?!sos:","async send(id,body){if(blocked||!valid()||(/^bot07:sos:/.test(id)?!sos:");
 one("status:()=>!valid()?'Telegram 07 thiếu Relay Key riêng':(!on&&!sos)?","status:()=>!valid()?'Telegram 07 thiếu Relay Key riêng':blocked?'Telegram 07 bị máy chủ từ chối · kiểm tra Secret / Relay Key':(!on&&!sos)?");
 one("let testBusy07=false,relayStatus07='',switchBusy07=false;","let testBusy07=false,relayStatus07='';const switchBusy07={trade:false,sos:false};");
 one("b.disabled=switchBusy07||selected;if(b.dataset.selected!==String(selected))","b.disabled=b===onBtn&&switchBusy07[kind];if(b.dataset.selected!==String(selected))");
 one("async function change07(kind,on){if(switchBusy07)return;switchBusy07=true;button07();try{relayStatus07=on?await privateRelay07R4.enable(kind):privateRelay07R4.disable(kind);if(!on)for(const st of states)for(const [id,a] of st.alerts18)if((a.kind==='sos')===(kind==='sos'))st.alerts18.delete(id)}catch(e){relayStatus07='Lỗi: '+e.message}finally{switchBusy07=false;status07()}}","async function change07(kind,on){if(on&&switchBusy07[kind])return;if(on)switchBusy07[kind]=true;relayStatus07=on?'Đang xác minh '+(kind==='sos'?'SOS':'Entry/TP/SL')+'…':'Đang tắt…';status07();try{relayStatus07=on?await privateRelay07R4.enable(kind):privateRelay07R4.disable(kind);if(!on)for(const st of states)for(const [id,a] of st.alerts18)if((a.kind==='sos')===(kind==='sos'))st.alerts18.delete(id)}catch(e){relayStatus07='Lỗi '+(kind==='sos'?'SOS':'Entry/TP/SL')+': '+e.message}finally{if(on)switchBusy07[kind]=false;status07()}}");
 one("if(e.textContent!==t)e.textContent=t;let d=outside18.querySelector('[data-tg-diag-r124]')","if(e.textContent!==t)e.textContent=t;const inline=outside18.querySelector('[data-r48-relay-status]');if(inline&&inline.textContent!==t)inline.textContent=t;let d=outside18.querySelector('[data-tg-diag-r124]')");
 one('<button type="button" data-sos-off45>TẮT</button></div>','<button type="button" data-sos-off45>TẮT</button><small data-r48-relay-status role="status"></small></div>');
 // Main group: keep both switches clickable and display exact transport readiness beside them.
 one("b.disabled=selected}}const q=p.querySelector('[data-state]')","b.disabled=false}}const q=p.querySelector('[data-state]')");
 one("if(a.textContent!==t)a.textContent=t;const stats='Kịch bản hiện tại","if(a.textContent!==t)a.textContent=t;const inline=p.querySelector('[data-r48-main-status]');if(inline&&inline.textContent!==t)inline.textContent=t;const stats='Kịch bản hiện tại");
 one('<button type="button" data-main-sos-off45>TẮT</button></div>','<button type="button" data-main-sos-off45>TẮT</button><small data-r48-main-status role="status"></small></div>');
 return html+String.raw`
<style id="r48touchFix">
html body #vr249controls .r46sides{align-items:start!important;min-width:0;isolation:isolate}
html body #vr249controls .r46side{position:relative;min-width:0;max-width:100%;box-sizing:border-box;overflow:hidden}
html body #vr249controls .r46side>.r48open{display:block;width:100%;min-height:44px;padding:6px 4px!important;font-size:12px!important;line-height:1.35;white-space:normal;overflow-wrap:anywhere;touch-action:manipulation;cursor:pointer;text-align:left;border:0!important;background:transparent!important}
html body #vr249controls .r46side[data-side=long]>.r48open{color:#78f0bc!important}
html body #vr249controls .r46side[data-side=short]>.r48open{color:#ffa7b4!important}
html body #vr249controls .r46side>.r48open:after{content:' ▾'}
html body #vr249controls .r46side>.r48open[aria-expanded=true]:after{content:' ▴'}
html body #vr249controls .r48edit[hidden]{display:none!important}
html body #vr249controls .r48edit:not([hidden]){display:block!important;position:relative;min-width:0;max-width:100%}
html body #vr249controls .r48edit .vr273frameGrid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:5px!important;min-width:0;max-width:100%}
html body #vr249controls .r48edit button{min-height:44px!important;width:100%;min-width:0;position:relative;touch-action:manipulation;cursor:pointer}
html body #vr249controls .r48edit .vr273frameGrid button[aria-pressed=true]{background:#18583e!important;color:#b6ffda!important;border-color:#4bd39a!important}
html body #vr249controls .r46side[data-side=short] .r48edit .vr273frameGrid button[aria-pressed=true]{background:#713342!important;color:#ffd4dd!important;border-color:#ff8d9e!important}
.r45switch button{min-height:44px!important;touch-action:manipulation;cursor:pointer}
.r45switch [data-r48-relay-status],.r45switch [data-r48-main-status]{grid-column:1/-1;white-space:normal;overflow-wrap:anywhere;color:#ffdf9b!important;font-size:12px!important}
</style>`;
}


function applyCompactR47(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R47 marker '+a.slice(0,100)+' count '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 html=html.replaceAll('VIET ROBOT MASTER PRO · R12.4 BOT07 TELEGRAM · 7 BOT','VIET ROBOT · ENTRY V4.7 · 7 BOT').replaceAll('VIET ROBOT · R12.4 BOT07 TELEGRAM','VIET ROBOT · ENTRY V4.7');
 one("label.textContent='BOT 01 · BOT CHÍNH · ENGINE 07 · CŨ KHÓA · R10.5'","label.textContent='BOT 01 · ROBOT CHÍNH'");
 one("BOT 07 · BTC · ETH · XAU · R8</strong>","BOT 07 · BTC · ETH · XAU</strong>");
 // Move existing real selectors out of nested details. No duplicate state or click handlers.
 one("sides46.className='r46sides';detail.append(sides46);","sides46.className='r46sides';cell.append(sides46);");
 one("box.append(cap);sides46.append(box);","box.append(cap,dirButtons267.get(id+'|'+side));sides46.append(box);");
 one("label=title+' · '+(fs[k].map(labelFrame273).join(' / ')||'chưa chọn')","label=title+' · '+((chosenDirs267[id]&dirBit267(side))?(fs[k].map(labelFrame273).join('/')||'Chưa chọn'):'TẮT')");
 one("d.append(dirs,frames);if(!isMain)d.append(groups);","d.append(dirs,frames);if(!isMain){cell.append(groups);groups.open=false}");
 // Main groups no longer occupy the left half; collapse by default, preserve subsequent UI choice.
 one("groups.open=localStorage.getItem('mainGroupsOpenR122')!=='0'}catch{groups.open=true}","groups.open=localStorage.getItem('mainGroupsOpenR47')==='1'}catch{groups.open=false}");
 one("localStorage.setItem('mainGroupsOpenR122',groups.open?'1':'0')","localStorage.setItem('mainGroupsOpenR47',groups.open?'1':'0')");
 one("const f=frameSummaries273.get(id).parentElement;f.open=true;const outer=f.closest('.vr1321config');if(outer)outer.open=true","const cell=botButtons249.get(id).parentElement;for(const [k,bit] of [['long',1],['short',2]])if((chosenDirs267[id]&bit)&&!chosenSideFramesR44[id]?.[k]?.length){const box=cell.querySelector('.r46side[data-side='+k+']');if(box)box.open=true}");
 one("hint276.delete(id);frameSummaries273.get(id).parentElement.open=false;groupUI274.get(id).summary.parentElement.open=false;requested274.add(id)","hint276.delete(id);for(const box of botButtons249.get(id).parentElement.querySelectorAll('.r46side'))box.open=false;groupUI274.get(id).summary.parentElement.open=false;requested274.add(id)");
 // Visible per-side labels use the familiar M15/H4 notation.
 one("d[k].map(x=>x.toUpperCase()).join('/')","d[k].map(labelFrame273).join('/')");
 one("const c=cfg[sym],on=union(c).length;label.textContent=sym.replace(/USDT$/,'')+' · LONG '+(c.longOn?(c.long.map(x=>x.toUpperCase()).join('/')||'Chưa chọn'):'TẮT')+' · SHORT '+(c.shortOn?(c.short.map(x=>x.toUpperCase()).join('/')||'Chưa chọn'):'TẮT')","const c=cfg[sym],fmt=tf=>tf.slice(-1).toUpperCase()+tf.slice(0,-1);label.textContent=sym.replace(/USDT$/,'')+' · LONG '+(c.longOn?(c.long.map(fmt).join('/')||'Chưa chọn'):'TẮT')+' · SHORT '+(c.shortOn?(c.short.map(fmt).join('/')||'Chưa chọn'):'TẮT')");
 // Group the existing configuration transfer controls, preserve selectors and event handlers.
 one("<button type=\"button\" data-export>⬇ XUẤT CẤU HÌNH HIỆN TẠI</button>","<details class=\"r47advanced\"><summary>Xuất / nhập cấu hình</summary><div><button type=\"button\" data-export>⬇ XUẤT CẤU HÌNH HIỆN TẠI</button>");
 one("<input type=\"file\" data-file accept=\".json,application/json\" hidden>","<input type=\"file\" data-file accept=\".json,application/json\" hidden></div></details>");
 return html+String.raw`
<style id="r47compact">
html body #vr249controls .vr267botCell,html body #vr249controls #bot07LaunchDock{--r47fill:#233744;--r47edge:#63849a;--r47ink:#e8f5ff;display:grid!important;grid-template-columns:minmax(0,1fr) minmax(92px,auto)!important;align-items:center!important;gap:5px!important;padding:7px!important;border:1px solid var(--r47edge)!important;border-left-width:4px!important;border-radius:10px!important;background:#17232d!important;min-width:0}
#vr249controls [data-bot-r46="01"]{--r47fill:#2e5f4f!important;--r47edge:#66d6a6!important;--r47ink:#d8fff0!important}
#vr249controls [data-bot-r46="02"]{--r47fill:#214d66!important;--r47edge:#63bdf2!important;--r47ink:#ddf4ff!important}
#vr249controls [data-bot-r46="03"]{--r47fill:#4a3d73!important;--r47edge:#b89cff!important;--r47ink:#f0e9ff!important}
#vr249controls [data-bot-r46="04"]{--r47fill:#6b5a1f!important;--r47edge:#e6c85e!important;--r47ink:#fff6d5!important}
#vr249controls [data-bot-r46="05"]{--r47fill:#6b3550!important;--r47edge:#f59ac3!important;--r47ink:#ffe5f0!important}
#vr249controls [data-bot-r46="06"]{--r47fill:#185460!important;--r47edge:#59d9e6!important;--r47ink:#ddfbff!important}
#vr249controls [data-bot-r46="07"]{--r47fill:#5a4a1e!important;--r47edge:#e8c96a!important;--r47ink:#fff6cf!important}
html body #vr249controls .vr267botCell>.vr249bot,html body #vr249controls .vr267botCell>strong,html body #vr249controls #bot07LaunchDock>strong{grid-column:1;grid-row:1;background:var(--r47fill)!important;border:1px solid var(--r47edge)!important;color:var(--r47ink)!important;border-radius:7px;padding:7px!important;font-size:13px!important;font-weight:800!important;line-height:1.3;min-width:0;overflow-wrap:anywhere}
html body #vr249controls [data-main-locked1323="1"]>.vr249bot{display:none!important}
html body #vr249controls .vr267botCell>.vr249bot small{display:none!important}
html body #vr249controls .vr267botCell>.vr274run{grid-column:2!important;grid-row:1!important;min-height:44px!important;min-width:0;font-size:11px!important;padding:5px!important}
html body #vr249controls .vr267botCell>.vr1321config{display:none!important}
html body #vr249controls .vr267botCell>.r46sides,html body #vr249controls .vr267botCell>[data-main-r3-directions]{grid-column:1/-1!important;grid-row:2;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:5px!important;align-items:start}
html body #vr249controls .vr267botCell>.vr274groupPicker{grid-column:1/-1!important;grid-row:auto!important;min-width:0;width:100%;max-width:100%;margin:0!important}
html body #vr249controls .vr267botCell>.vr276status{grid-column:1/-1!important;grid-row:auto!important;font-size:11px!important;order:9}
html body #vr249controls .vr267botCell>[data-main-groups-r104],html body #vr249controls .vr267botCell>[data-main-micro-r6]{grid-column:1/-1!important;grid-row:auto!important}
html body #vr249controls .vr267botCell>.vr274groupPicker[open]>.vr274groupGrid{grid-template-columns:repeat(2,minmax(0,1fr))!important;width:100%}
#vr249controls .r46side,#vr249controls [data-main-r3-directions]>details{min-width:0;padding:4px!important;margin:0!important;overflow-wrap:anywhere}
#vr249controls .r46side>summary,#vr249controls [data-main-r3-directions]>details>summary{font-size:12px!important;line-height:1.35;min-height:28px;padding:5px 2px!important;margin:0!important;cursor:pointer}
html body #vr249controls .r46side[data-side=long],html body #vr249controls [data-main-r3-directions]>details[data-side=long]{background:#173d30!important;border:1px solid #4bd39a!important;border-radius:7px}
html body #vr249controls .r46side[data-side=short],html body #vr249controls [data-main-r3-directions]>details[data-side=short]{background:#47262e!important;border:1px solid #e46d82!important;border-radius:7px}
#vr249controls [data-main-r3-directions]>details[data-side=long]>summary{color:#78f0bc!important}
#vr249controls [data-main-r3-directions]>details[data-side=short]>summary{color:#ffa7b4!important}
html body #vr249controls .r46side .vr267direction{width:100%;min-height:38px;margin:4px 0!important}
html body #vr249controls .r46side .vr273frameGrid,html body #vr249controls .mainR3frames{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:4px}
html body #vr249controls .r46side .vr273frameGrid button,html body #vr249controls .mainR3frames button{min-height:38px!important}
html body #vr249controls #bot07LaunchDock>strong{grid-column:1/-1!important;grid-row:1!important}
html body #vr249controls #bot07LaunchDock>.b1320pick{grid-column:1/-1!important;grid-row:2!important;grid-template-columns:1fr!important;gap:3px!important}
html body #vr249controls #bot07LaunchDock>div:not(.b1320pick){grid-column:1/-1!important;grid-row:3;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important}
html body #vr249controls #bot07LaunchDock>small{grid-column:1/-1!important;grid-row:4}
html body #vr249controls #bot07LaunchDock .b1320pick summary{font-size:11px!important;line-height:1.4;padding:3px!important;color:#ffe6a1}
html body #vr249controls #bot07LaunchDock button{min-height:40px!important;font-size:11px!important}
#vrConfigSaveR6 .r47advanced{flex:1 1 100%;padding:3px 0}
#vrConfigSaveR6 .r47advanced>summary{font-size:12px;color:#c3d3e4;cursor:pointer}
#vrConfigSaveR6 .r47advanced>div{display:flex;gap:5px;flex-wrap:wrap;margin-top:5px}
#vrConfigSaveR6 .r47advanced button{flex:1 1 100px}
html body #vrGlobalLockBarR6:not([data-fallback]) [data-state]{flex:1 1 120px}
html body #vrGlobalLockBarR6:not([data-fallback]) [data-lock]{min-height:38px!important;font-size:11px!important}
html body #vr1>h2{font-size:16px!important;line-height:1.3!important}
@media(min-width:700px){html body #vr249controls .vr267botCell{grid-template-columns:minmax(150px,1fr) minmax(0,2fr) minmax(100px,auto)!important}html body #vr249controls .vr267botCell>.r46sides,html body #vr249controls .vr267botCell>[data-main-r3-directions]{grid-column:2!important;grid-row:1}html body #vr249controls .vr267botCell>.vr274run{grid-column:3!important}html body #vr249controls #bot07LaunchDock>.b1320pick{grid-template-columns:repeat(3,minmax(0,1fr))!important}}
</style>`;
}


function applyRowsR46(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R46 marker '+a.slice(0,100)+' count '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 // Keep original names, controls, event handlers and storage. Only add an ordinal to the existing card.
 one("cell.className='vr267botCell';cell.append(b);","cell.className='vr267botCell';cell.dataset.botR46=String(botIDs249.indexOf(id)+1).padStart(2,'0');b.dataset.r46number=cell.dataset.botR46;cell.append(b);");
 one("label.textContent='BOT CHÍNH · ENGINE 07 · CŨ KHÓA", "label.textContent='BOT 01 · BOT CHÍNH · ENGINE 07 · CŨ KHÓA");
 // R167: at least one enabled direction with a selected frame is sufficient; empty directions remain idle.
 one("!chosenBotFrames273[id]?.length?'khung thời gian':null,!validGroups274(id).length?'nhóm mã':null","!(((chosenDirs267[id]&1)&&chosenSideFramesR44[id]?.long?.length)||((chosenDirs267[id]&2)&&chosenSideFramesR44[id]?.short?.length))&&(chosenDirs267[id]&1)?'khung LONG':null,!(((chosenDirs267[id]&1)&&chosenSideFramesR44[id]?.long?.length)||((chosenDirs267[id]&2)&&chosenSideFramesR44[id]?.short?.length))&&(chosenDirs267[id]&2)?'khung SHORT':null,!validGroups274(id).length?'nhóm mã':null");
 one("if(!chosenBotFrames273[id].length)frameSummaries273.get(id).parentElement.open=true;","if(!chosenBotFrames273[id].length||((chosenDirs267[id]&1)&&!chosenSideFramesR44[id]?.long.length)||((chosenDirs267[id]&2)&&!chosenSideFramesR44[id]?.short.length)){const f=frameSummaries273.get(id).parentElement;f.open=true;const outer=f.closest('.vr1321config');if(outer)outer.open=true}");
 // Compact independent selectors, each containing the same existing buttons and reset.
 one("grid273.style.display='none';clear.style.display='none';","grid273.style.display='none';clear.style.display='none';const sides46=document.createElement('div');sides46.className='r46sides';detail.append(sides46);");
 one("const cap=document.createElement('div');cap.style.cssText='font-weight:700;margin:6px 0;color:'+(side===1?'#4de1a7':'#ff858c');detail.append(cap);","const box=document.createElement('details');box.className='r46side';box.dataset.side=k;const cap=document.createElement('summary');cap.style.cssText='font-weight:700;margin:4px 0;color:'+(side===1?'#4de1a7':'#ff858c');box.append(cap);sides46.append(box);");
 one("detail.append(grid);const reset=document.createElement('button');reset.type='button';reset.textContent='Bỏ khung '+title;reset.className='vr273clear';reset.onclick=()=>setSideFramesR44(id,k,[]);detail.append(reset)","box.append(grid);const reset=document.createElement('button');reset.type='button';reset.textContent='Bỏ khung '+title;reset.className='vr273clear';reset.onclick=()=>setSideFramesR44(id,k,[]);box.append(reset)");
 // Outside the collapsed settings show distinct actual selections, including disabled directions.
 one("const remain=Math.max(0,Math.ceil((next249-Date.now())/1000)),names=","for(const [id,fs] of Object.entries(chosenSideFramesR44)){const sum=botButtons249.get(id).parentElement.querySelector('.vr1321config>summary');const label=['long','short'].map((k,i)=>k.toUpperCase()+' '+((chosenDirs267[id]&(1<<i))?(fs[k].map(labelFrame273).join('/')||'Chưa chọn'):'TẮT')).join(' · ');if(sum&&sum.textContent!==label)sum.textContent=label}const remain=Math.max(0,Math.ceil((next249-Date.now())/1000)),names=");
 one("sum.textContent='Cấu hình LONG/SHORT · Khung · Nhóm';","sum.textContent='Cấu hình LONG/SHORT · Khung · Nhóm';if(cell.dataset.botR46!=='01'){const p=frames.querySelector('.r46sides');if(p){const label=[...p.querySelectorAll('summary')].map(x=>x.textContent).filter(Boolean).join(' · ');if(label)sum.textContent=label}}");
 // BOT07 uses its own original per-symbol config, not the auxiliary scanner.
 one("if(dock.parentNode!==g)g.append(dock);","if(dock.parentNode!==g)g.append(dock);dock.dataset.botR46='07';");
 one("label.textContent=sym.replace(/USDT$/,'')+' · '+(on?'LONG '+(c.longOn?c.long.length:0)+' / SHORT '+(c.shortOn?c.short.length:0):'TẮT')+' · '+on+' khung'","label.textContent=sym.replace(/USDT$/,'')+' · LONG '+(c.longOn?(c.long.map(x=>x.toUpperCase()).join('/')||'Chưa chọn'):'TẮT')+' · SHORT '+(c.shortOn?(c.short.map(x=>x.toUpperCase()).join('/')||'Chưa chọn'):'TẮT')");
 return html+'<style id="r46horizontalRows">'+
 'html body #vr249controls .vr249grid{grid-template-columns:minmax(0,1fr)!important;gap:6px!important;align-items:start!important}'+
 'html body #vr249controls .vr267botCell{display:grid!important;grid-template-columns:minmax(112px,1fr) minmax(0,2fr) minmax(100px,0.8fr);align-items:center;gap:6px!important;min-width:0}'+
 '#vr249controls .vr267botCell>.vr249bot,#vr249controls .vr267botCell>strong{grid-column:1;grid-row:1;min-width:0;overflow-wrap:anywhere}'+
 '#vr249controls .vr267botCell>.vr249bot:before{content:"BOT " attr(data-r46number) " · ";font-weight:800}'+
 '#vr249controls .vr267botCell>.vr1321config{grid-column:2;grid-row:1;min-width:0;overflow-wrap:anywhere}'+
 '#vr249controls .vr267botCell>.vr274run{grid-column:3;grid-row:1;min-width:0;width:100%;white-space:normal;font-size:11px!important}'+
 '#vr249controls .vr267botCell>.vr276status{grid-column:1/-1;grid-row:2;margin:0!important}'+
 '#vr249controls .vr267botCell>.vr1321config[open]{grid-column:1/-1;grid-row:3}'+
 '#vr249controls .vr267botCell:has(>.vr1321config[open])>.vr274run{grid-column:3}'+
 '#vr249controls .vr267botCell>[data-main-r3-directions],#vr249controls .vr267botCell>[data-main-groups-r104],#vr249controls .vr267botCell>[data-main-micro-r6]{grid-column:1/-1}'+
 'html body #vr249controls [data-main-r3-directions],#vr249controls .r46sides{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px;min-width:0}'+
 '#vr249controls .r46side{border:1px solid #405368;border-radius:6px;padding:5px;min-width:0;overflow-wrap:anywhere}'+
 '#vr249controls .r46side[data-side=long]{border-color:#388e72}#vr249controls .r46side[data-side=short]{border-color:#a95563}'+
 '#vr249controls .r46side[data-side=short] .vr273frameGrid button[aria-pressed=true]{background:#47262e!important;border-color:#e86b7b!important;color:#ff9ba4!important}'+
 'html body #vr249controls #bot07LaunchDock{grid-column:1/-1!important;display:grid!important;grid-template-columns:minmax(110px,1fr) minmax(0,2fr);align-items:start}'+
 '#vr249controls #bot07LaunchDock>strong{grid-column:1;grid-row:1;overflow-wrap:anywhere}'+
 'html body #vr249controls #bot07LaunchDock>.b1320pick{grid-column:2;grid-row:1;display:grid;grid-template-columns:1fr!important;min-width:0}'+
 '#vr249controls #bot07LaunchDock>div:not(.b1320pick),#vr249controls #bot07LaunchDock>small{grid-column:1/-1}'+
 '#vr249controls #bot07LaunchDock .b1320pick summary{overflow-wrap:anywhere;white-space:normal}'+
 '@media(min-width:700px){html body #vr249controls #bot07LaunchDock .b1320pick{grid-template-columns:repeat(3,minmax(0,1fr))!important}}'+
 '@media(max-width:500px){html body #vr249controls .vr267botCell{grid-template-columns:minmax(0,1fr) minmax(90px,0.65fr)}#vr249controls .vr267botCell>.vr274run,#vr249controls .vr267botCell:has(>.vr1321config[open])>.vr274run{grid-column:2;grid-row:1}#vr249controls .vr267botCell>.vr1321config,#vr249controls .vr267botCell>.vr1321config[open]{grid-column:1/-1;grid-row:3}#vr249controls .r46side .vr273frameGrid{grid-template-columns:repeat(2,minmax(0,1fr))!important}html body #vr249controls #bot07LaunchDock{grid-template-columns:1fr}#vr249controls #bot07LaunchDock>strong,html body #vr249controls #bot07LaunchDock>.b1320pick{grid-column:1;grid-row:auto}}'+
 '</style>';
}


function applySOSR45(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R45 marker '+a.slice(0,110)+' count '+(html.split(a).length-1));html=html.replace(a,()=>b)};
 // BOT07 transport: per-kind independent authorization, same private endpoint.
 one("const storageKey='vrPrivateRelay07.v4',flagKey='vrPrivateRelay07.enabled.v4';","const storageKey='vrPrivateRelay07.v4',flagKey='vrPrivateRelay07.enabled.v4',sosKey='vrPrivateRelay07.sos.v45';");
 one("let key='',on=false,busy=false,after=0,verified=false;","let key='',on=false,sos=false,busy=false,after=0,verified=false;");
 one("on=localStorage.getItem(flagKey)==='1'","on=localStorage.getItem(flagKey)==='1';const v=localStorage.getItem(sosKey);sos=v===null?on:v==='1'");
 one("localStorage.setItem(flagKey,on?'1':'0');","localStorage.setItem(flagKey,on?'1':'0');localStorage.setItem(sosKey,sos?'1':'0');");
 one("verified=false;on=false;persist()","verified=false;on=false;sos=false;persist()");
 one("enabled:()=>on&&valid(),status:()=>!valid()?'Telegram 07 thiếu Relay Key riêng':!on?'Telegram 07 riêng TẮT':verified?'Telegram 07 riêng SẴN SÀNG':'Telegram 07 đã bật · chờ kiểm tra máy chủ'","enabled:(kind='trade')=>valid()&&(kind==='sos'?sos:kind==='any'?on||sos:on),status:()=>!valid()?'Telegram 07 thiếu Relay Key riêng':(!on&&!sos)?'Telegram 07 riêng TẮT':'Telegram 07 riêng '+(verified?'SẴN SÀNG':'chờ kiểm tra máy chủ')+' · Entry '+(on?'BẬT':'TẮT')+' · SOS '+(sos?'BẬT':'TẮT')");
 one("key=next;on=false;verified=false","key=next;on=false;sos=false;verified=false");
 one("disable(){on=false;verified=false;persist();return 'Telegram 07 riêng TẮT'},","disable(kind='trade'){if(kind==='sos')sos=false;else on=false;if(!on&&!sos)verified=false;persist();return (kind==='sos'?'SOS':'Entry/TP/SL')+' TẮT'},");
 one("async enable(){if(!valid())return 'Relay Key 07 cần 64 ký tự hex';await request('status',{});on=true;verified=true;persist();return 'Telegram 07 riêng SẴN SÀNG'},","async enable(kind='trade'){if(!valid())return 'Relay Key 07 cần 64 ký tự hex';await request('status',{});if(kind==='sos')sos=true;else on=true;verified=true;persist();return (kind==='sos'?'SOS':'Entry/TP/SL')+' BẬT'},");
 one("async send(id,body){if(!on||!valid())return 'OFF';","async send(id,body){if(!valid()||(/^bot07:sos:/.test(id)?!sos:/^bot07:test:/.test(id)?!on&&!sos:!on))return 'OFF';");
 one('<button type="button" data-enable07r5>BẬT TELEGRAM 07</button><button type="button" data-disable07r44>TẮT TELEGRAM 07</button>','<div class="r45switch"><span>ENTRY / TP / SL</span><button type="button" data-enable07r5>BẬT</button><button type="button" data-disable07r44>TẮT</button><span>SOS</span><button type="button" data-sos-on45>BẬT</button><button type="button" data-sos-off45>TẮT</button></div>');
 // Per-symbol normal selection remains a normal-alert preference; SOS uses its own three selectors.
 one('<div data-tg18></div><label>','<div data-tg18></div><div data-sos45></div><label>');
 one("if(st.p.symbol.value===sym)st.alerts18.clear()};l.append(ck,document.createTextNode(' Telegram '+sym.replace('USDT','')));d.querySelector('[data-tg18]').append(l)","if(st.p.symbol.value===sym)for(const [id,a] of st.alerts18)if(a.kind!=='sos')st.alerts18.delete(id)};l.append(ck,document.createTextNode(' Entry '+sym.replace('USDT','')));d.querySelector('[data-tg18]').append(l);const sl=document.createElement('label'),sc=document.createElement('input');sc.type='checkbox';sc.dataset.sym=sym;sc.checked=ck.checked;try{const saved=localStorage.getItem('b07sos45:'+sym);if(saved!==null)sc.checked=saved==='on'}catch{}sc.onchange=()=>{try{localStorage.setItem('b07sos45:'+sym,sc.checked?'on':'off')}catch{}if(!sc.checked)for(const st of states)if(st.p.symbol.value===sym)for(const [id,a] of st.alerts18)if(a.kind==='sos')st.alerts18.delete(id)};sl.append(sc,document.createTextNode(' SOS '+sym.replace('USDT','')));d.querySelector('[data-sos45]').append(sl)");
 const bs=html.indexOf("const disable07=outside18.querySelector('[data-disable07r44]');"),be=html.indexOf(" const test07=",bs);if(bs<0||be<0)throw Error('R45 buttons');
 html=html.slice(0,bs)+String.raw`const disable07=outside18.querySelector('[data-disable07r44]'),sosOn07=outside18.querySelector('[data-sos-on45]'),sosOff07=outside18.querySelector('[data-sos-off45]');
 const button07=()=>{for(const [kind,onBtn,offBtn] of [['trade',enable07,disable07],['sos',sosOn07,sosOff07]]){const on=privateRelay07R4.enabled(kind);for(const [b,selected,color] of [[onBtn,on,'#166534'],[offBtn,!on,'#991b1b']]){b.disabled=switchBusy07||selected;if(b.dataset.selected!==String(selected)){b.dataset.selected=String(selected);b.setAttribute('aria-pressed',String(selected));b.style.background=selected?color:'#25313c';b.style.color=selected?'#fff':'#cbd5e1';b.style.borderColor=selected?color:'#64748b';b.style.opacity='1';b.textContent=b===onBtn?'BẬT':'TẮT'}}}};
 outside18.querySelector('[data-save07r4]').onclick=()=>{relayStatus07=privateRelay07R4.save(key07.value);status07()};
 async function change07(kind,on){if(switchBusy07)return;switchBusy07=true;button07();try{relayStatus07=on?await privateRelay07R4.enable(kind):privateRelay07R4.disable(kind);if(!on)for(const st of states)for(const [id,a] of st.alerts18)if((a.kind==='sos')===(kind==='sos'))st.alerts18.delete(id)}catch(e){relayStatus07='Lỗi: '+e.message}finally{switchBusy07=false;status07()}}
 enable07.onclick=()=>change07('trade',true);disable07.onclick=()=>change07('trade',false);sosOn07.onclick=()=>change07('sos',true);sosOff07.onclick=()=>change07('sos',false);button07();
`+html.slice(be);
 one("function tgSelected07(st){const sym=st.p.symbol.value,ck=[...outside18.querySelectorAll('[data-tg18] input')].find(e=>e.dataset.sym===sym);return !!ck?.checked}function tgOn18(st){return tgSelected07(st)&&!!privateRelay07R4?.enabled()}","function tgSelected07(st,kind='trade'){const sym=st.p.symbol.value,ck=[...outside18.querySelectorAll(kind==='sos'?'[data-sos45] input':'[data-tg18] input')].find(e=>e.dataset.sym===sym);return !!ck?.checked&&privateRelay07R4.enabled(kind)}function tgOn18(st){return tgSelected07(st)||tgSelected07(st,'sos')}");
 one("if(!tgSelected07(st)||st.alerts18.has(id)","if(!tgSelected07(st,kind==='sos'?'sos':'trade')||st.alerts18.has(id)");
 one("if(!tgSelected07(st)||!sosMonitorR123(st)","if(!tgOn18(st)||!sosMonitorR123(st)");
 one("if(now-a.at>120000){st.alerts18.delete(id);continue}","if(now-a.at>120000||!tgSelected07(st,a.kind==='sos'?'sos':'trade')){st.alerts18.delete(id);continue}");
 one("if(!tgSelected07(st)){st.alerts18.clear();return}","if(!tgOn18(st)){st.alerts18.clear();return}for(const [id,a] of st.alerts18)if(!tgSelected07(st,a.kind==='sos'?'sos':'trade'))st.alerts18.delete(id);");
 one("if(!privateRelay07R4?.enabled()){st.tgStatus18=","if(!privateRelay07R4?.enabled('any')){st.tgStatus18=");
 one("why=!tgSelected07(st)?'Telegram mã TẮT':!privateRelay07R4?.enabled()?'Telegram 07 riêng TẮT / thiếu cấu hình':","why=!tgOn18(st)?'Entry/SOS mã TẮT hoặc thiếu cấu hình':");
 one("return sym+' · '+why+' · chờ '+st.alerts18.size","return sym+' · Entry '+(tgSelected07(st)?'BẬT':'TẮT')+' · SOS '+(tgSelected07(st,'sos')?'BẬT':'TẮT')+' · '+why+' · chờ '+st.alerts18.size");
 one("st.tgStatus18=tgSelected07(st)?(window.bot07Relay18?.enabled()?'SOS · chờ gửi':'SOS · Telegram tổng tắt / thiếu cấu hình'):'SOS · Telegram mã đang tắt';","st.tgStatus18=tgSelected07(st,'sos')?'SOS · chờ gửi Telegram riêng':'SOS · gửi tin đang TẮT';");
 // MAIN + five auxiliaries keep shared transport, independent content gates.
 one("function offerAlert(z,type,title,detail){","function mainTradeGateR45(){try{return localStorage.getItem('mainGroupTradeR45')!=='0'}catch{return true}}\nfunction offerAlert(z,type,title,detail){");
 one("if(q('vr234tg').checked&&!wasSent237(id)&&!pending.has(id))","if(q('vr234tg').checked&&mainTradeGateR45()&&!wasSent237(id)&&!pending.has(id))");
 one("async function flushAlerts(){if(!active||","async function flushAlerts(){if(!mainTradeGateR45()){pending.clear();return}if(!active||");
 one("function tgStatusR3(){if(!ui?.querySelector('[data-tg]')?.checked)return 'TELEGRAM BOT CHÍNH TẮT';return window.bot07Relay18?.status?.()||'Chưa có Relay'}","function mainKindR45(kind){return !!ui?.querySelector(kind==='sos'?'[data-main-sos45]':'[data-tg]')?.checked}\nfunction tgStatusR3(){if(!mainKindR45('trade')&&!mainKindR45('sos'))return 'TELEGRAM NHÓM TẮT';return (window.bot07Relay18?.status?.()||'Chưa có Relay')+' · Entry '+(mainKindR45('trade')?'BẬT':'TẮT')+' · SOS '+(mainKindR45('sos')?'BẬT':'TẮT')}");
 one('<label><input type="checkbox" data-tg> Telegram BOT chính (Entry xác nhận / SOS)</label>','<div class="r45switch"><span>NHÓM BOT 01–06 · TÍN HIỆU</span><button type="button" data-main-trade-on45>BẬT</button><button type="button" data-main-trade-off45>TẮT</button><span>SOS BOT CHÍNH</span><button type="button" data-main-sos-on45>BẬT</button><button type="button" data-main-sos-off45>TẮT</button></div><input type="checkbox" data-tg hidden><input type="checkbox" data-main-sos45 hidden>');
 one("try{tg.checked=localStorage.getItem('main07R1telegram')==='1'}catch{}tg.onchange=()=>{try{localStorage.setItem('main07R1telegram',tg.checked?'1':'0')}catch{}if(tg.checked)tgLastR3=window.bot07Relay18?.enable?.()||'Chưa có Relay';paint()};","try{const saved=localStorage.getItem('mainGroupTradeR45');tg.checked=saved===null?(localStorage.getItem('main07R1telegram')==='1'||!!document.getElementById('vr234tg')?.checked):saved==='1'}catch{}const sos45=ui.querySelector('[data-main-sos45]');try{const saved=localStorage.getItem('mainGroupSOSR45');sos45.checked=saved===null?localStorage.getItem('main07R1telegram')==='1':saved==='1'}catch{}const update45=(kind,el,key)=>{try{localStorage.setItem(key,el.checked?'1':'0');if(kind==='trade')localStorage.setItem('main07R1telegram',el.checked?'1':'0')}catch{}if(el.checked)tgLastR3=window.bot07Relay18?.enable?.()||'Chưa có Relay';else for(const st of slots)for(const [k,a] of st.alerts)if((a.kind==='sos')===(kind==='sos'))st.alerts.delete(k);paint()};tg.onchange=()=>update45('trade',tg,'mainGroupTradeR45');sos45.onchange=()=>update45('sos',sos45,'mainGroupSOSR45');for(const [el,on,off] of [[tg,'[data-main-trade-on45]','[data-main-trade-off45]'],[sos45,'[data-main-sos-on45]','[data-main-sos-off45]']]){ui.querySelector(on).onclick=()=>{el.checked=true;el.onchange()};ui.querySelector(off).onclick=()=>{el.checked=false;el.onchange()}}");
 one("if(!tg.checked||!window.bot07Relay18?.enabled())throw Error(tgStatusR3());","if((!tg.checked&&!sos45.checked)||!window.bot07Relay18?.enabled())throw Error(tgStatusR3());");
 one("function paint(){const p=panel();if(!p)return;const q=p.querySelector('[data-state]')","function paint(){const p=panel();if(!p)return;for(const [kind,on,off] of [['trade','[data-main-trade-on45]','[data-main-trade-off45]'],['sos','[data-main-sos-on45]','[data-main-sos-off45]']]){const value=mainKindR45(kind);for(const [sel,selected] of [[on,value],[off,!value]]){const b=p.querySelector(sel);if(b.getAttribute('aria-pressed')!==String(selected))b.setAttribute('aria-pressed',String(selected));b.disabled=selected}}const q=p.querySelector('[data-state]')");
 one("function offer(st,id,body,kind,now){if(!ui?.querySelector('[data-tg]')?.checked||","function offer(st,id,body,kind,now){if(!mainKindR45(kind)||");
 one("if(!ui?.querySelector('[data-tg]')?.checked){st.alerts.clear();return}for(const [k,a] of st.alerts)if(!alertValidR4(k,a,valid,now))","if(!mainKindR45('trade')&&!mainKindR45('sos')){st.alerts.clear();return}for(const [k,a] of st.alerts)if(!mainKindR45(a.kind)||!alertValidR4(k,a,valid,now))");
 one("if(!ui?.querySelector('[data-tg]')?.checked||now-a.at>120000","if(!mainKindR45(a.kind)||now-a.at>120000");
 // Save/restore non-secret settings. Existing old configs retain their migration behavior.
 one("main:flag('#main07R1Results [data-tg]'),mainPlan:","main:flag('#main07R1Results [data-tg]'),mainSOS:flag('#main07R1Results [data-main-sos45]'),mainPlan:");
 one("set('#main07R1Results [data-tg]',v.tg.main);","set('#main07R1Results [data-tg]',v.tg.main);if(typeof v.tg.mainSOS==='boolean')set('#main07R1Results [data-main-sos45]',v.tg.mainSOS);");
 // Keep shared master as connection switch, not a content switch. Auxiliary gate follows visible group switch once configured.
 one("function mainTradeGateR45(){try{return localStorage.getItem('mainGroupTradeR45')!=='0'}catch{return true}}","function mainTradeGateR45(){const el=document.querySelector('#main07R1Results [data-tg]');if(el)return el.checked;try{return localStorage.getItem('mainGroupTradeR45')!=='0'}catch{return true}}");
 return html+'<style id="r45switchStyle">.r45switch{display:grid;grid-template-columns:minmax(0,1fr) 58px 58px;gap:4px;align-items:center;margin:5px 0}.r45switch span{font-size:11px;font-weight:700;overflow-wrap:anywhere}.r45switch button{min-height:32px;padding:4px!important;font-size:11px!important;opacity:1!important}.r45switch button[aria-pressed=true]:nth-of-type(odd){background:#166534!important;color:white!important;border-color:#22c55e!important}.r45switch button[aria-pressed=true]:nth-of-type(even){background:#991b1b!important;color:white!important;border-color:#ef4444!important}#bot07Outside18 [data-sos45]{display:flex;flex-wrap:wrap;gap:8px;font-size:11px}</style>';
}

function applySideFramesR44(html){for(const [a,b,n] of [["function dirBit267(side)","function normalizeSideFramesR44(ids,all,old,raw){return Object.fromEntries(ids.filter(id=>id!=='main').map(id=>[id,Object.fromEntries(['long','short'].map(k=>[k,scanFrames264(Array.isArray(raw?.[id]?.[k])?raw[id][k]:old[id]||[],supportedBotFrames273(id,all))]))]))}\nfunction unionSideFramesR44(ids,all,old,cfg,dirs){return Object.fromEntries(ids.map(id=>[id,id==='main'?old[id]||[]:supportedBotFrames273(id,all).filter(tf=>((dirs[id]&1)&&cfg[id]?.long.includes(tf))||((dirs[id]&2)&&cfg[id]?.short.includes(tf)))]))}\nfunction sideFrameAllowedR44(id,side,tf,cfg,dirs){return !!((dirs[id]||0)&dirBit267(side))&&(id==='main'||!!cfg[id]?.[side===1?'long':'short']?.includes(tf))}\nfunction dirTFAllowedR44(id,side,tf){return sideFrameAllowedR44(id,side,tf,activeSideFramesR44,botDirs267)}\nfunction dirBit267(side)",1],["const frameButtons273=new Map(),frameSummaries273=new Map();","let chosenSideFramesR44=normalizeSideFramesR44(botIDs249,frames,chosenBotFrames273,legacy277('vrSideFramesR44')),activeSideFramesR44=normalizeSideFramesR44(botIDs249,frames,chosenBotFrames273,chosenSideFramesR44);\nfunction syncUnionR44(){chosenBotFrames273=unionSideFramesR44(botIDs249,frames,chosenBotFrames273,chosenSideFramesR44,chosenDirs267)}\nsyncUnionR44();botFrames273=normalizeFrames273(botIDs249,frames,chosenBotFrames273);\nconst sideButtonsR44=new Map(),sideSummariesR44=new Map();const frameButtons273=new Map(),frameSummaries273=new Map();",1],["cell.append(detail);controls249.querySelector('.vr249grid').append(cell)}","if(id!=='main'){\n grid273.style.display='none';clear.style.display='none';\n for(const [side,k,title] of [[1,'long','LONG'],[-1,'short','SHORT']]){\n  const cap=document.createElement('div');cap.style.cssText='font-weight:700;margin:6px 0;color:'+(side===1?'#4de1a7':'#ff858c');detail.append(cap);sideSummariesR44.set(id+'|'+k,cap);\n  const grid=document.createElement('div');grid.className='vr273frameGrid';\n  for(const tf of supportedBotFrames273(id)){const btn=document.createElement('button');btn.type='button';btn.textContent=labelFrame273(tf);btn.setAttribute('aria-label',name+' '+title+' '+labelFrame273(tf));btn.onclick=()=>{const old=chosenSideFramesR44[id][k];setSideFramesR44(id,k,old.includes(tf)?old.filter(v=>v!==tf):[...old,tf])};sideButtonsR44.set(id+'|'+k+'|'+tf,btn);grid.append(btn)}\n  detail.append(grid);const reset=document.createElement('button');reset.type='button';reset.textContent='Bỏ khung '+title;reset.className='vr273clear';reset.onclick=()=>setSideFramesR44(id,k,[]);detail.append(reset)\n }\n}cell.append(detail);controls249.querySelector('.vr249grid').append(cell)}",1],["function setBotFrames273(id,next){","function setSideFramesR44(id,k,next){chosenSideFramesR44=normalizeSideFramesR44(botIDs249,frames,chosenBotFrames273,{...chosenSideFramesR44,[id]:{...chosenSideFramesR44[id],[k]:next}});syncUnionR44();if(ready277)persist277([['vrSideFramesR44',chosenSideFramesR44],['vr273botFrames',chosenBotFrames273]]).catch(warn277);paint249()}\nfunction setBotFrames273(id,next){",1],["chosen249=new Set(botIDs249.filter(id=>chosenDirs267[id]));if(ready277)persist277([['vr249bots',[...chosen249]],['vr267botDirections',chosenDirs267]])","chosen249=new Set(botIDs249.filter(id=>chosenDirs267[id]));syncUnionR44();if(ready277)persist277([['vr249bots',[...chosen249]],['vr267botDirections',chosenDirs267],['vr273botFrames',chosenBotFrames273],['vrSideFramesR44',chosenSideFramesR44]])",1],["||frameChanged273(chosenBotFrames273,botFrames273));paintCommon1323()","||frameChanged273(chosenBotFrames273,botFrames273)||JSON.stringify(chosenSideFramesR44)!==JSON.stringify(activeSideFramesR44));paintCommon1323()",1],["const remain=Math.max(0,Math.ceil((next249-Date.now())/1000)),names=","for(const [id,fs] of Object.entries(chosenSideFramesR44)){for(const [side,k,title] of [[1,'long','LONG'],[-1,'short','SHORT']]){const cap=sideSummariesR44.get(id+'|'+k),label=title+' · '+(fs[k].map(labelFrame273).join(' / ')||'chưa chọn');if(cap.textContent!==label)cap.textContent=label;for(const tf of supportedBotFrames273(id)){const btn=sideButtonsR44.get(id+'|'+k+'|'+tf),pressed=String(fs[k].includes(tf)),live=String(active&&botMask249.has(id)&&dirTFAllowedR44(id,side,tf));if(btn.getAttribute('aria-pressed')!==pressed)btn.setAttribute('aria-pressed',pressed);if(btn.dataset.running!==live)btn.dataset.running=live}}}const remain=Math.max(0,Math.ceil((next249-Date.now())/1000)),names=",1],["tfChanged=frameChanged273(chosenBotFrames273,botFrames273);botMask249=next;","tfChanged=frameChanged273(chosenBotFrames273,botFrames273)||JSON.stringify(chosenSideFramesR44)!==JSON.stringify(activeSideFramesR44);activeSideFramesR44=normalizeSideFramesR44(botIDs249,frames,chosenBotFrames273,chosenSideFramesR44);botMask249=next;",1],["const keys277=['vr272customGroups'","const keys277=['vrSideFramesR44','vr272customGroups'",1],["chosenBotFrames273=normalizeFrames273(botIDs249,frames,data.vr273botFrames);botFrames273=normalizeFrames273(botIDs249,frames,chosenBotFrames273);","chosenBotFrames273=normalizeFrames273(botIDs249,frames,data.vr273botFrames);chosenSideFramesR44=normalizeSideFramesR44(botIDs249,frames,chosenBotFrames273,data.vrSideFramesR44);syncUnionR44();activeSideFramesR44=normalizeSideFramesR44(botIDs249,frames,chosenBotFrames273,chosenSideFramesR44);botFrames273=normalizeFrames273(botIDs249,frames,chosenBotFrames273);",1],["['vr271groupSelection',chosenGroups()]]);","['vr271groupSelection',chosenGroups()],['vrSideFramesR44',chosenSideFramesR44]]);",1],["dirs:chosenDirs267,frames:chosenBotFrames273,groups:","dirs:chosenDirs267,frames:chosenBotFrames273,sideFrames:chosenSideFramesR44,groups:",1],["await persist277([['vr272customGroups',groups]","const sf=normalizeSideFramesR44(botIDs249,frames,fs,v.sideFrames);await persist277([['vrSideFramesR44',sf],['vr272customGroups',groups]",1],["chosenBotFrames273=fs;botFrames273=normalizeFrames273(botIDs249,frames,fs);","chosenBotFrames273=fs;chosenSideFramesR44=sf;syncUnionR44();activeSideFramesR44=normalizeSideFramesR44(botIDs249,frames,chosenBotFrames273,chosenSideFramesR44);botFrames273=normalizeFrames273(botIDs249,frames,chosenBotFrames273);",1],["botDirs267={...chosenDirs267};botFrames273=normalizeFrames273(botIDs249,frames,chosenBotFrames273);phase249='scan'","botDirs267={...chosenDirs267};activeSideFramesR44=normalizeSideFramesR44(botIDs249,frames,chosenBotFrames273,chosenSideFramesR44);botFrames273=normalizeFrames273(botIDs249,frames,chosenBotFrames273);phase249='scan'",1],["dirAllowed267(owner,side)","dirTFAllowedR44(owner,side,tf)",1],["dirAllowed267(x,z.side)","dirTFAllowedR44(x,z.side,z.tf)",1],["dirAllowed267(id,z.side)","dirTFAllowedR44(id,z.side,z.tf)",2],["dirAllowed267('smartmacd',z.side)","dirTFAllowedR44('smartmacd',z.side,z.tf)",2],["dirAllowed267(botForType249(x.type),x.side)","dirTFAllowedR44(botForType249(x.type),x.side,x.tf)",1],["dirAllowed267(botForType249(type),z.side)","dirTFAllowedR44(botForType249(type),z.side,z.tf)",1],["dirAllowed267(botForType249(item.type),item.side)","dirTFAllowedR44(botForType249(item.type),item.side,item.tf)",1],["dirAllowed267('ema',z.side)","dirTFAllowedR44('ema',z.side,tf)",1],["dirAllowed267('boll',candidate.side)","dirTFAllowedR44('boll',candidate.side,tf)",1],["dirAllowed267(st.kind.toLowerCase(),st.side)","dirTFAllowedR44(st.kind.toLowerCase(),st.side,tf)",1],["dirAllowed267(kind.toLowerCase(),z.side)","dirTFAllowedR44(kind.toLowerCase(),z.side,tf)",1],["if(dirChanged||tfChanged){for(const [key,z] of history)","if(dirChanged||tfChanged){for(const [key,z] of locks251)if(!owner251(z,next))locks251.delete(key);for(const [key,z] of history)",1],["<button type=\"button\" data-enable07r5>BẬT TELEGRAM 07</button>","<button type=\"button\" data-enable07r5>BẬT TELEGRAM 07</button><button type=\"button\" data-disable07r44>TẮT TELEGRAM 07</button>",1],["let testBusy07=false,relayStatus07='';const status07=()=>{","let testBusy07=false,relayStatus07='',switchBusy07=false;const status07=()=>{button07();",1],["const button07=()=>{enable07.textContent=privateRelay07R4.enabled()?'TẮT TELEGRAM 07':'BẬT TELEGRAM 07'};","const disable07=outside18.querySelector('[data-disable07r44]');const button07=()=>{const on=privateRelay07R4.enabled();for(const [b,selected,color] of [[enable07,on,'#166534'],[disable07,!on,'#991b1b']]){b.disabled=switchBusy07||selected;b.setAttribute('aria-pressed',String(selected));if(b.dataset.selected!==String(selected)){b.dataset.selected=String(selected);b.style.background=selected?color:'#25313c';b.style.color=selected?'#ffffff':'#cbd5e1';b.style.borderColor=selected?color:'#64748b';b.style.opacity='1';b.style.fontWeight='700';b.textContent=b===enable07?(on?'BẬT · ĐANG BẬT':'BẬT TELEGRAM 07'):(on?'TẮT TELEGRAM 07':'TẮT · ĐANG TẮT')}}};",1],["enable07.onclick=async()=>{enable07.disabled=true;try{relayStatus07=privateRelay07R4.enabled()?privateRelay07R4.disable():await privateRelay07R4.enable()}catch(e){relayStatus07='Lỗi: '+e.message}finally{enable07.disabled=false;button07();status07()}};button07();","enable07.onclick=async()=>{if(switchBusy07||privateRelay07R4.enabled())return;switchBusy07=true;button07();try{relayStatus07=await privateRelay07R4.enable()}catch(e){relayStatus07='Lỗi: '+e.message}finally{switchBusy07=false;status07()}};disable07.onclick=()=>{if(switchBusy07)return;relayStatus07=privateRelay07R4.disable();status07()};button07();",1]]){if(html.split(a).length!==n+1)throw Error('R44 marker '+a.slice(0,100));html=html.replaceAll(a,()=>b)}return html;}
function entryDistanceR4(price,entry,atr){
 if(![price,entry,atr].every(v=>Number.isFinite(v)&&v>0))return 'CHƯA RÕ KHOẢNG CÁCH';
 const d=Math.abs(price-entry)/atr;
 return (d<=1?'ENTRY GẦN':d<=3?'ENTRY CHỜ':d<=5?'ENTRY XA':'ENTRY CHIẾN LƯỢC')+' · cách '+d.toFixed(2)+' ATR';
}
const radarSessionFmtR2=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function radarSessionR2(sym,at){
 if(sym!=='XAUUSDT')return '24/7';
 const parts=radarSessionFmtR2.formatToParts(new Date(at)),get=k=>parts.find(x=>x.type===k)?.value;
 const day=get('weekday'),minute=60*Number(get('hour'))+Number(get('minute'));
 return day==='Sat'||day==='Fri'&&minute>=1020||day==='Sun'&&minute<1080?'NGOÀI PHIÊN THAM CHIẾU':'PHIÊN THAM CHIẾU THƯỜNG';
}
function adaptiveMetricsR2(a,sec,started){
 const sum=(arr,k)=>arr.reduce((n,x)=>n+x[k],0),clamp=(v,l,h)=>Math.min(h,Math.max(l,v)),q=(arr,p)=>{const s=[...arr].sort((a,b)=>a-b);return s[Math.floor((s.length-1)*p)]};
 const windows=[];
 for(const w of [5,15,30,60]){
  if(sec-started<w+25)continue;
  const recent=a.filter(x=>x.sec>=sec-w&&x.sec<sec),old=a.filter(x=>x.sec>=sec-w-120&&x.sec<sec-w);
  const n=sum(recent,'n');if(recent.length<Math.max(3,Math.ceil(w*.4))||n<Math.max(8,w)||old.length<15)continue;
  const groups=new Map();for(const b of old){const k=Math.floor(b.sec/5);let g=groups.get(k);if(!g)groups.set(k,g=[]);g.push(b)}
  const blocks=[...groups.entries()].filter(([k,g])=>k*5>=Math.max(started,sec-w-120)&&(k+1)*5<=sec-w&&g.length>=3).map(([,g])=>({rate:(sum(g,'buy')+sum(g,'sell'))/5,move:Math.abs(100*(g.at(-1).close/g[0].open-1)),imbalance:Math.abs(100*(sum(g,'buy')-sum(g,'sell'))/Math.max(1e-12,sum(g,'buy')+sum(g,'sell')))}));
  if(blocks.length<4)continue;
  const rate=q(blocks.map(x=>x.rate),.5);if(!(rate>0))continue;
  const buy=sum(recent,'buy'),sell=sum(recent,'sell'),vol=buy+sell;if(!(vol>0))continue;
  const rvol=vol/w/rate,cvd=100*(buy-sell)/vol,pct=100*(recent.at(-1).close/recent[0].open-1);
  const rLimit=clamp(1.35*q(blocks.map(x=>x.rate),.8)/rate,1.7,4.0),cLimit=clamp(q(blocks.map(x=>x.imbalance),.8)*.85,35,75),pLimit=clamp(q(blocks.map(x=>x.move),.8)*1.6*Math.sqrt(w/5),.025*Math.sqrt(w/5),.20*Math.sqrt(w/5));
  const prev=a.filter(x=>x.sec>=sec-2*w&&x.sec<sec-w),prevVol=sum(prev,'buy')+sum(prev,'sell');
  const accel=prevVol>0?vol/prevVol:null,aligned=Math.sign(cvd)===Math.sign(pct);
  const flow=rvol>=rLimit&&Math.abs(cvd)>=cLimit,impulse=flow&&aligned&&Math.abs(pct)>=pLimit,absorption=flow&&Math.abs(pct)<=pLimit*.35;
  const urgent=impulse&&rvol>=rLimit*1.5&&Math.abs(pct)>=pLimit*1.5;
  windows.push({w,rvol,cvd,pct,vol,buy,sell,n,accel,rLimit,cLimit,pLimit,impulse,absorption,urgent,kind:urgent?'ĐỘT BIẾN MẠNH':impulse?'XUNG LỰC':absorption?'NGHI HẤP THỤ':flow?'DÒNG TIỀN BẤT THƯỜNG':'BÌNH THƯỜNG'});
 }
 return windows;
}
function moneyFlowRadarR11(st,sym,price,qty,side,at,now){
 if(!['loading','reading'].includes(st.phase)||st.p.symbol.value!==sym||![price,qty,at,now].every(Number.isFinite)||price<=0||qty<=0||!Number.isFinite(price*qty)||![1,-1].includes(side)||at>now+1000||now-at>5000)return null;
 let m=st.moneyRadarR11;
 if(m?.sym===sym&&at<m.last)return null;
 const session=radarSessionR2(sym,at);
 if(!m||m.sym!==sym||at-m.last>30000||m.session!==session)m=st.moneyRadarR11={sym,session,last:at,buckets:[],started:at,checked:-1,latched:false,quiet:0,streak:0,prevHot:'',count:0};
 m.last=at;
 let d=st.radarDiagR11;
 if(!d||d.sym!==sym)d=st.radarDiagR11={sym,trades:0,checks:0,analyses:0,wakes:0,completed:0,failed:0,first:now};
 d.trades++;d.lastReceived=now;d.lastExchange=at;
 const sec=Math.floor(at/1000),a=m.buckets;let b=a.at(-1);
 if(!b||b.sec!==sec){b={sec,open:price,close:price,buy:0,sell:0,n:0};a.push(b)}
 b.close=price;b.n++;if(side===1)b.buy+=price*qty;else b.sell+=price*qty;
 while(a.length&&a[0].sec<sec-180)a.shift();
 if(sec===m.checked)return null;const contiguous=sec===m.checked+1;m.checked=sec;d.checks++;
 const windows=adaptiveMetricsR2(a,sec,Math.floor(m.started/1000));
 if(!windows.length){m.metrics=null;m.streak=0;m.quiet=0;return null}
 const hot=windows.filter(x=>x.impulse||x.absorption).sort((a,b)=>Number(b.urgent)-Number(a.urgent)||Number(b.impulse)-Number(a.impulse)||b.rvol/b.rLimit-a.rvol/a.rLimit)[0];
 const lead=hot||windows[0];m.metrics={...lead,windows,session,at,received:now};d.analyses++;
 if(!hot){m.streak=0;m.prevHot='';m.quiet=contiguous?m.quiet+1:1;if(m.quiet>=5)m.latched=false;return null}
 m.quiet=0;const key=(hot.impulse?'impulse':'absorption')+':'+Math.sign(hot.cvd);
 m.streak=contiguous&&m.prevHot===key?m.streak+1:1;m.prevHot=key;
 if(m.latched||now-(d.lastWake??-Infinity)<15000||!hot.urgent&&m.streak<2)return null;
 m.latched=true;m.count++;d.wakes++;d.lastWake=now;
 return {at,received:now,rvol:hot.rvol,cvd:hot.cvd,pct:hot.pct,kind:hot.kind,window:hot.w,count:m.count};
}
function radarViewR11(st,now){
 const sym=st.p.symbol.value,d=st.radarDiagR11?.sym===sym?st.radarDiagR11:null,m=st.moneyRadarR11?.sym===sym?st.moneyRadarR11:null,v=m?.metrics;
 const active=['loading','reading'].includes(st.phase),enabled=st.flowEnabled16!==false;
 const age=d?Math.max(0,now-d.lastReceived):null;
 const ws=st.flow16?.radarSocketR2?.(),session=radarSessionR2(sym,now);
 const state=!active?'TẠM DỪNG':!enabled?'FLOW TẮT':ws===false?'WS MẤT KẾT NỐI':!m?(d&&age>5000?'DỮ LIỆU CŨ':'CHỜ WS'):age>5000||now-m.last>5000?(ws===true?'WS ON · ÍT GIAO DỊCH':'DỮ LIỆU CŨ'):!v||now-v.received>5000?'LẤY MẪU':'LIVE';
 return {sym,state,session,ws,age,trades:d?.trades||0,checks:d?.checks||0,analyses:d?.analyses||0,wakes:d?.wakes||0,completed:d?.completed||0,failed:d?.failed||0,last:d?.lastReceived??null,delay:d?.delay??null,compute:d?.compute??null,warm:m?Math.min(30,Math.max(0,Math.floor((m.last-m.started)/1000))):0,metrics:state==='LIVE'?v:null};
}
function fastTradeR11(st,sym,price,at,now,fresh,allowed,react,breach){
 if(!['loading','reading'].includes(st.phase)||st.p.symbol.value!==sym||!Number.isFinite(price)||price<=0||!Number.isFinite(at)||at>now+1000||now-at>5000)return null;
 const old=st.fastTradeR11;
 if(old?.sym===sym&&at<old.at)return null;
 const live={sym,price,at,source:'AGGTRADE WS'};
 // Exchange events can share a millisecond. Exact touches still count; crossings require ordered timestamps.
 const prev=old?.sym===sym?old:null;st.fastTradeR11=live;
 if(st.priceLive?.sym!==sym||at>(st.priceLive?.at||0)){
  st.prevLive12=prev&&prev.at<at?prev:(st.priceLive?.sym===sym?st.priceLive:null);st.priceLive=live;
 }
 const cache=st.fastPlansR11;if(!cache||cache.sym!==sym||now-cache.at>5000)return null;
 let best=null;
 for(const e of cache.entries){
  if(!allowed(e.side,e.tf,sym)||!st.selected.includes(e.tf))continue;
  const x=st.zones.get(e.tf),a=x?.atr,s=e.side;
  if(!(a>0)||!fresh(x,e.tf,now,sym)||x.invalidated||x.closedAt!==e.closedAt||!e.from||!(x.span12>0))continue;
  const t=Math.floor(now/x.span12)*x.span12;
  if(t!==e.bucket||!Number.isFinite(e.from.low)||!Number.isFinite(e.from.high))continue;
  const tol=Math.max(e.entry*1e-8,.02*a),inside=price>=e.from.low&&price<=e.from.high;
  const exact=Math.abs(price-e.entry)<=tol;
  const cross=prev&&at>prev.at&&at-prev.at<=15000&&s*(prev.price-e.entry)>tol&&s*(price-e.entry)<-tol&&inside;
  const hit=x.watch12?.[String(s)]?.hitAt;
  const invalid=s*(price-e.sl)<=0||s*(e.tp1-price)<=0||breach(x.anchorBand,price,t,a);
  const distance=Math.max(0,e.from.low-price,price-e.from.high);
  const phase=invalid?'INVALID':exact||cross?'ENTRY':inside?'ZONE':distance<=.25*a?'NEAR':'FAR';
  const key=e.tf+'|'+s;const states=st.fastStatesR11||(st.fastStatesR11=new Map()),prior=states.get(key);
  const changed=!prior||prior.entry!==e.entry||prior.phase!==phase;
  states.set(key,{entry:e.entry,phase});
  if(!invalid&&!hit&&(exact||cross)){
   // Use the original reaction reader to record the observed touch. It retains its own closed-candle confirmation.
   react({...e,touch:inside,near:distance<=.25*a},x,live,prev,now,true);
  }
  if(!changed||phase==='FAR')continue;
  const rank={NEAR:1,ZONE:2,ENTRY:3,INVALID:4}[phase];
  if(!best||rank>best.rank)best={tf:e.tf,side:s,phase,rank,at,received:now};
 }
 if(best){st.fastLastR11=best;return best}
 return null;
}
function fastPriorityR11(st,ev,now){
 if(st.stage!==2||ev.rank<2||!st.selected.includes(ev.tf)||ev.tf===st.target)return;
 const last=st.fastPriorityAtR11||{};
 if(now-(last[ev.tf]||0)<15000)return;
 if(!st.fastPriorityR11||ev.rank>=st.fastPriorityR11.rank)st.fastPriorityR11={...ev,queued:now};
}
function fastNextR11(st,now){
 const resume=st.fastResumeR11;
 if(Number.isInteger(resume)){st.idx=resume;st.fastResumeR11=null;return null}
 const ev=st.fastPriorityR11;
 if(!ev||st.stage!==2)return null;
 st.fastPriorityR11=null;
 if(now-ev.queued>10000||!st.selected.includes(ev.tf)||ev.tf===st.selected[st.idx]||ev.tf===st.target)return null;
 st.fastResumeR11=st.idx;(st.fastPriorityAtR11||(st.fastPriorityAtR11={}))[ev.tf]=now;
 return ev.tf;
}
export function applyFastR11(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('FAST R11 marker '+a.slice(0,130));html=html.replace(a,()=>b)};
 one("function bot07PlanR115(q,side,atr,price,x){","function entryDistanceR4(price,entry,atr){\n if(![price,entry,atr].every(v=>Number.isFinite(v)&&v>0))return 'CHƯA RÕ KHOẢNG CÁCH';\n const d=Math.abs(price-entry)/atr;\n return (d<=1?'ENTRY GẦN':d<=3?'ENTRY CHỜ':d<=5?'ENTRY XA':'ENTRY CHIẾN LƯỢC')+' · cách '+d.toFixed(2)+' ATR';\n}\nfunction bot07PlanR115(q,side,atr,price,x){");
 one(" if(Math.abs(price-from.level)>3*atr)return {plan:null,why:'VÙNG XA > 3 ATR · THEO DÕI, KHÔNG PHÁT ENTRY'};"," if(![price,from?.level,atr].every(v=>Number.isFinite(v)&&v>0))return {plan:null,why:'THIẾU DỮ LIỆU GIÁ / ATR'};");
 one("  if(Math.abs(price-from.level)>3*a){notes.push(label+': xa '+(Math.abs(price-from.level)/a).toFixed(1)+' ATR');continue}","  if(![price,from?.level,a].every(v=>Number.isFinite(v)&&v>0)){notes.push(label+': thiếu dữ liệu giá / ATR');continue}");
 one("bot07SourceR116(result.plan.from)+' → '+bot07SourceR116(result.plan.to)+(notes.length?","bot07SourceR116(result.plan.from)+' → '+bot07SourceR116(result.plan.to)+' · '+entryDistanceR4(price,result.plan.entry,a)+(notes.length?");
 {const start=html.indexOf('function bot07MsgR119('),end=html.indexOf('function bot07StepR119(',start);if(start<0||end<0)throw Error('ENTRY R4 message scope');let part=html.slice(start,end);const marker='+bot07CvdR119(x?.ind18)';if(part.split(marker).length!==2)throw Error('ENTRY R4 message marker');part=part.replace(marker,()=>"+bot07CvdR119(x?.ind18)+'\\n'+entryDistanceR4(price,e.entry,x?.atr)+' · khoảng cách, không xác nhận khớp lệnh'");html=html.slice(0,start)+part+html.slice(end);}
 one('function bot07Flow16(sym){','function bot07Flow16(sym,onTradeR11){');
 one('v.at=now;v.first||=now;v.lastPrice=p;','v.at=now;v.first||=now;v.lastPrice=p;if(v.name===\'Binance Futures\'&&onTradeR11)try{onTradeR11(scope,p,t,now,q,side)}catch(e){console.warn(\'BOT07 FAST tick\',e?.message)}');
 one("const j={ws:null,retry:0,ping:0};jobs.push(j);","const j={ws:null,retry:0,ping:0};jobs.push(j);if(v.name==='Binance Futures'&&role==='trade')v.radarTradeJobR2=j;");
 one('return {sym:scope,read,stop(){','return {sym:scope,read,radarSocketR2:()=>venues.find(v=>v.name===\'Binance Futures\')?.radarTradeJobR2?.ws?.readyState===1,stop(){');
 one('function ensureFlow16(st){','const radarSessionFmtR2=new Intl.DateTimeFormat(\'en-US\',{timeZone:\'America/New_York\',weekday:\'short\',hour:\'2-digit\',minute:\'2-digit\',hourCycle:\'h23\'});\n'+[radarSessionR2,adaptiveMetricsR2,moneyFlowRadarR11,radarViewR11,fastTradeR11,fastPriorityR11,fastNextR11].map(f=>f.toString()).join('\n')+`
 function scheduleFastR11(st,ev){
  if(!alive()||!['loading','reading'].includes(st.phase))return;
  if(ev)fastPriorityR11(st,ev,Date.now());
  if(st.fastTimerR11!=null)return;
  const sym=st.p.symbol.value,wait=Math.max(0,250-(Date.now()-(st.fastCalcAtR11||0)));
  st.fastTimerR11=setTimeout(()=>{st.fastTimerR11=null;if(!alive()||st.p.symbol.value!==sym||!['loading','reading'].includes(st.phase))return;
   const now=Date.now();st.fastCalcAtR11=now;st.lastZonePaint=now;
   const pending=st.radarPendingR11;st.radarPendingR11=null;
   const begin=performance.now();
   try{zone10(st,now);if(pending&&pending.diag===st.radarDiagR11&&now-pending.received<=5000){const end=performance.now();pending.diag.completed++;pending.diag.delay=Math.max(0,begin-pending.mono);pending.diag.compute=Math.max(0,end-begin)}dispatchR124()}catch(e){if(pending&&pending.diag===st.radarDiagR11)pending.diag.failed++;st.lastError='FAST · '+String(e?.message||e)}
  },wait)
 }
 function ensureFlow16(st){`);
 one('st.flow16=bot07Flow16(sym);','st.flow16=bot07Flow16(sym,(code,p,t,n,q,side)=>{const radar=moneyFlowRadarR11(st,code,p,q,side,t,n);const ev=fastTradeR11(st,code,p,t,n,bot07Fresh13,(side,tf,sym)=>window.b07Allowed1320?.(side,tf,sym),bot07React12,bot07Breach11);if(radar)st.radarPendingR11={diag:st.radarDiagR11,received:n,mono:performance.now()};if(ev||radar)scheduleFastR11(st,ev)});');
 one('summary13(st,activeEntriesR119,fmt,projections,flow,frameStates);outsidePaint18','st.fastPlansR11={sym:st.p.symbol.value,at:now,entries:activeEntriesR119.map(e=>{const x=st.zones.get(e.tf);return {...e,closedAt:x?.closedAt,bucket:x?.span12>0?Math.floor(now/x.span12)*x.span12:null}})};summary13(st,activeEntriesR119,fmt,projections,flow,frameStates);outsidePaint18');
 // Immediately evaluate a newly saved chart snapshot, without reducing the original independent-read dwell.
 one("st.idx++;next(st,now)}}\n  else if(now-st.since>18000)","scheduleFastR11(st,null);st.idx++;next(st,now)}}\n  else if(now-st.since>18000)");
 one('switchTo(st,st.selected[st.idx],now);','const urgent=fastNextR11(st,now);switchTo(st,urgent||st.selected[st.idx],now);');
 // Reset extra-read cursor before original rescan/start. A normal pass is guaranteed between extra reads.
 one("if(st.rescan18){st.rescan18=false;st.urgent18=false;start(st,now);return}","if(st.rescan18){st.fastResumeR11=null;st.fastPriorityR11=null;st.rescan18=false;st.urgent18=false;start(st,now);return}");
 one("if(st.urgent18){st.urgent18=false;st.idx=0;st.focusRound++;}","if(st.urgent18){st.fastResumeR11=null;st.fastPriorityR11=null;st.urgent18=false;st.idx=0;st.focusRound++;}");
 one("function start(st,now){if(!st.selected.length)return;","function start(st,now){if(!st.selected.length)return;st.fastResumeR11=null;st.fastPriorityR11=null;st.fastPlansR11=null;st.fastTradeR11=null;st.fastStatesR11=new Map();if(st.moneyRadarR11?.sym!==st.p.symbol.value)st.moneyRadarR11=null;");
 one("function pause(st,phase){st.phase=phase;","function pause(st,phase){if(st.fastTimerR11!=null)clearTimeout(st.fastTimerR11);st.fastTimerR11=null;st.fastPriorityR11=null;st.fastResumeR11=null;st.fastPlansR11=null;st.fastTradeR11=null;st.fastStatesR11=new Map();st.moneyRadarR11=null;st.radarPendingR11=null;st.phase=phase;");
 one("st.alerts18.clear();st.flow16?.stop();st.p.bot07Overlay14=null;st.box.remove()","st.alerts18.clear();if(st.fastTimerR11!=null)clearTimeout(st.fastTimerR11);st.fastTimerR11=null;st.flow16?.stop();st.p.bot07Overlay14=null;st.box.remove()");
 one("const lines=[sym+' · '+(active?'AUTO':st.phase==='inspect14'?'ĐANG XEM / giữ khung':'TẠM DỪNG')","const lines=[sym+' · '+(active?'AUTO FAST':st.phase==='inspect14'?'ĐANG XEM / giữ khung':'TẠM DỪNG')");
 {const start=html.indexOf('function outsidePaint18('),end=html.indexOf('function sampleSOS18(',start);if(start<0||end<0)throw Error('FAST UI scope');let part=html.slice(start,end);const one=(a,b)=>{if(part.split(a).length!==2)throw Error('FAST UI marker');part=part.replace(a,()=>b)};one("if(st.sos18&&now-st.sos18.at<900000)lines.push","if(st.moneyRadarR11?.sym===st.p.symbol.value){const m=st.moneyRadarR11,v=m.metrics;lines.push('M1 MONEY FLOW RADAR · '+(now-m.last>5000?'DỮ LIỆU CŨ':!v||now-v.received>5000?'ĐANG LẤY MẪU':'LIVE · RVOL '+v.rvol.toFixed(2)+'x · CVD '+v.cvd.toFixed(1)+'% · Δ giá '+v.pct.toFixed(3)+'%')+' · kích hoạt '+m.count)}if(st.fastLastR11&&now-st.fastLastR11.received<60000)lines.push('FAST WS · '+st.fastLastR11.tf.toUpperCase()+' '+(st.fastLastR11.side===1?'LONG':'SHORT')+' · '+({NEAR:'Gần vùng',ZONE:'Chạm vùng',ENTRY:'Quan sát tới Entry',INVALID:'Vượt mốc tham chiếu'}[st.fastLastR11.phase])+' · '+new Date(st.fastLastR11.received).toLocaleTimeString());if(st.sos18&&now-st.sos18.at<900000)lines.push");html=html.slice(0,start)+part+html.slice(end);}
 one('const outside18=dock18();',`const outside18=dock18();
 const radarPanelR11=document.createElement('section');radarPanelR11.id='b07RadarMonitorR11';
 radarPanelR11.style.cssText='margin:8px 0;padding:9px;border:1px solid #42665f;border-radius:8px;background:#121e26;color:#e0ebe8;font:12px/1.45 system-ui';
 const radarTitleR11=document.createElement('b');radarTitleR11.textContent='M1 MONEY FLOW RADAR V4 · ADAPTIVE (V2 CORE)';radarTitleR11.style.color='#a8e4c5';radarPanelR11.append(radarTitleR11);
 const radarHintR11=document.createElement('small');radarHintR11.textContent='Binance Futures aggTrade · 5/15/30/60s · ngưỡng thích nghi';radarHintR11.style.display='block';radarPanelR11.append(radarHintR11);
 const radarRowsR11=new Map();outside18.insertBefore(radarPanelR11,outside18.querySelector('small')||null);
 let lastRadarPaintR4=0;
 function paintRadarR11(now){
  if(!radarPanelR11.isConnected||document.hidden||now-lastRadarPaintR4<1000)return;lastRadarPaintR4=now;
  for(const sym of ['BTCUSDT','ETHUSDT','XAUUSDT']){
   let r=radarRowsR11.get(sym);if(!r){const el=document.createElement('div');el.style.cssText='border-top:1px solid #34444a;padding:7px 0;overflow-wrap:anywhere';const h=document.createElement('div'),dot=document.createElement('span'),label=document.createElement('b'),body=document.createElement('div');dot.style.cssText='display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;background:#77838a';h.append(dot,label);body.style.whiteSpace='pre-line';el.append(h,body);radarPanelR11.append(el);r={dot,label,body,trades:0};radarRowsR11.set(sym,r)}
   const st=states.find(x=>x.p.symbol.value===sym),v=st?radarViewR11(st,now):null,fmt=(x,n=1)=>Number.isFinite(x)?x.toFixed(n):'—';
   const state=v?.state||'CHƯA CHỌN',fresh=v&&['LIVE','LẤY MẪU'].includes(state);
   r.dot.style.background=fresh?'#36d68c':['DỮ LIỆU CŨ','WS MẤT KẾT NỐI','WS ON · ÍT GIAO DỊCH'].includes(state)?'#ef9c55':'#77838a';
   // Static status dot.
   r.trades=v?.trades||0;const title=sym.replace('USDT','')+' · '+state;if(r.label.textContent!==title)r.label.textContent=title;
   const text=v?((v.sym==='XAUUSDT'?v.session+' · Futures 24/7 (lịch tuần)\\n':'')+'Giao dịch: '+v.trades.toLocaleString()+' | Phân tích: '+v.analyses+' | Kích hoạt: '+v.wakes+'\\nKiểm tra: '+v.checks+' | Bộ não xử lý: '+v.completed+' | Lỗi: '+v.failed+'\\n'+(v.metrics?v.metrics.kind+' · '+v.metrics.w+'s\\n'+v.metrics.windows.map(w=>w.w+'s · RVOL '+fmt(w.rvol,2)+'/'+fmt(w.rLimit,2)+'x · CVD '+fmt(w.cvd)+'% · Δ '+fmt(w.pct,3)+'% · gia tốc '+fmt(w.accel,2)+'x').join('\\n'):'Lấy mẫu '+v.warm+'/30s · chờ đủ dữ liệu')+'\\nCập nhật: '+(v.last===null?'—':new Date(v.last).toLocaleTimeString())+' · tuổi '+(v.age===null?'—':fmt(v.age/1000)+'s')+'\\nĐợi xử lý: '+fmt(v.delay)+' ms · Tính lại: '+fmt(v.compute)+' ms'):'Chưa có bot cho mã này';
   if(r.body.textContent!==text)r.body.textContent=text;
  }
 }
 paintRadarR11(Date.now());`);
 one('const id=setInterval(()=>{try{tick()}finally{dispatchR124()}},500);','const id=setInterval(()=>{try{tick()}finally{dispatchR124();paintRadarR11(Date.now())}},500);');
 one('BOT 07 · PILOT R11 TELEGRAM FIX · KỊCH BẢN LIVE / TELEGRAM','BOT 07 · PILOT R11 SUPER FAST REACTION V4 · ENTRY KHÔNG GIỚI HẠN ATR');
 // Separate BOT07 Telegram client; leave shared relay and MAIN07 intact.
 {const start=html.indexOf(' function dock18(){'),end=html.indexOf(' function sampleSOS18(',start);if(start<0||end<0)throw Error('Telegram 07 scope');let p=html.slice(start,end);
 const edit=(a,b)=>{if(p.split(a).length!==2)throw Error('Telegram 07 marker '+a.slice(0,100));p=p.replace(a,()=>b)};
 p=p;p=p.replaceAll('window.bot07Relay18','privateRelay07R4');
 edit(' function dock18(){',"function makePrivateRelay07(){\n const storageKey='vrPrivateRelay07.v4',flagKey='vrPrivateRelay07.enabled.v4';\n let key='',on=false,busy=false,after=0,verified=false;\n try{key=localStorage.getItem(storageKey)||'';on=localStorage.getItem(flagKey)==='1'}catch{}\n const valid=()=>/^[a-f0-9]{64}$/i.test(key);\n const persist=()=>{try{localStorage.setItem(storageKey,key);localStorage.setItem(flagKey,on?'1':'0');return true}catch{return false}};\n async function request(path,data){\n  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),16000);\n  try{const r=await fetch('/relay07/'+path,{method:'POST',headers:{'Content-Type':'application/json','X-Relay-Key':key},body:JSON.stringify(data),signal:ctl.signal,credentials:'same-origin',redirect:'error',cache:'no-store'});let x;try{x=await r.json()}catch{throw Error('Telegram 07 không trả JSON')};if(!r.ok||!x.ok){if([401,403,503].includes(r.status)){verified=false;on=false;persist()}throw Error(x.error||'HTTP '+r.status)}return x}finally{clearTimeout(timer)}\n }\n return {key:()=>key,enabled:()=>on&&valid(),status:()=>!valid()?'Telegram 07 thiếu Relay Key riêng':!on?'Telegram 07 riêng TẮT':verified?'Telegram 07 riêng SẴN SÀNG':'Telegram 07 đã bật · chờ kiểm tra máy chủ',\n  save(value){const next=String(value||'').trim();if(next!==key){key=next;on=false;verified=false}const saved=persist();return valid()?(saved?'Đã lưu Relay Key 07':'Relay Key 07 chỉ lưu trong phiên này'):'Relay Key 07 cần 64 ký tự hex'},\n  disable(){on=false;verified=false;persist();return 'Telegram 07 riêng TẮT'},\n  async enable(){if(!valid())return 'Relay Key 07 cần 64 ký tự hex';await request('status',{});on=true;verified=true;persist();return 'Telegram 07 riêng SẴN SÀNG'},\n  async send(id,body){if(!on||!valid())return 'OFF';if(!/^bot07:/.test(id))throw Error('Sai đường gửi BOT 07');if(busy||Date.now()<after)return 'BUSY';busy=true;try{const signal=/^bot07:(plan|entry|sos):/.test(id),parts=id.split(':'),sym=signal?parts[2]:'BTCUSDT';let msg=signal?'R12.1 · '+body:body;if(msg.startsWith('R12.1 · '+sym+' · '))msg=sym+'\\nR12.1 · '+msg.slice(('R12.1 · '+sym+' · ').length);else if(!msg.startsWith(sym+'\\n'))msg=sym+'\\n'+msg;const result=await request('alert',{id,text:msg.slice(0,3500)});verified=true;return result.duplicate?'DUP':'SENT'}catch(e){after=Date.now()+15000;throw e}finally{busy=false;after=Math.max(after,Date.now()+1500)}}\n }\n}\n const privateRelay07R4=makePrivateRelay07();\n function dock18(){");
 edit('<div data-tg18></div>',"<div><label>Relay Key Telegram 07 riêng <input type=\"password\" data-key07r4 autocomplete=\"off\" maxlength=\"64\" placeholder=\"64 ký tự hex\"></label><button type=\"button\" data-save07r4>LƯU KEY 07</button></div><div data-tg18></div>");
 edit('Telegram riêng từng mã · gửi kịch bản chờ Entry đủ RR, xác nhận hoặc SOS.','Telegram 07 RIÊNG · không dùng Telegram tổng · BTC / ETH / XAU');
 edit("outside18.querySelector('[data-enable07r5]').onclick=()=>{relayStatus07=privateRelay07R4?.enable?.()||'Chưa có Relay';if(!privateRelay07R4?.enabled()){const p=document.getElementById('vr234alerts');if(p){p.open=true;p.scrollIntoView({block:'nearest'})}}status07()};","const key07=outside18.querySelector('[data-key07r4]'),enable07=outside18.querySelector('[data-enable07r5]');key07.value=privateRelay07R4.key();const button07=()=>{enable07.textContent=privateRelay07R4.enabled()?'TẮT TELEGRAM 07':'BẬT TELEGRAM 07'};outside18.querySelector('[data-save07r4]').onclick=()=>{relayStatus07=privateRelay07R4.save(key07.value);button07();status07()};enable07.onclick=async()=>{enable07.disabled=true;try{relayStatus07=privateRelay07R4.enabled()?privateRelay07R4.disable():await privateRelay07R4.enable()}catch(e){relayStatus07='Lỗi: '+e.message}finally{enable07.disabled=false;button07();status07()}};button07();");
 p=p.replaceAll('Telegram tổng TẮT / thiếu cấu hình','Telegram 07 riêng TẮT / thiếu cấu hình');
 html=html.slice(0,start)+p+html.slice(end);
 }
 return radarVisibleR4910(uiFrontR499(uiOnlyR498(verifiedGroupsR497(scopeFixR496(recoveryR495(applyMainTelegramR481(keepRelayAndTimeR495(applyRowsR46(applySOSR45(applySideFramesR44(html)))))))))));
}
export {entryDistanceR4,moneyFlowRadarR11,radarViewR11,radarSessionR2,adaptiveMetricsR2,fastTradeR11,fastPriorityR11,fastNextR11};
