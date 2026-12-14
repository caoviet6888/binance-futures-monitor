// PC-only layout: retain live nodes and original engines, no synthetic bots.
export const pcDesktopCss="\nhtml[data-vr-pc=\"1\"] body #vrGlobalLockDialogR6:not([open]){display:none!important}\nhtml[data-vr-pc=\"1\"] body #vrGlobalLockDialogR6[open]{display:block!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;position:fixed!important;inset:0!important;margin:auto!important}\nhtml[data-vr-pc=\"1\"] body #vrGlobalLockDialogR6[open]::backdrop{background:#111820}\nhtml[data-vr-pc=\"1\"] body #radarStandalone20>:is(.pcChart5,section:has(#radarChartHost20)):not(#vr1){display:none!important}\nhtml[data-vr-pc=\"1\"] body #radarStandalone20>#vr1{visibility:visible!important;opacity:1!important;content-visibility:visible!important;pointer-events:auto!important;transform:none!important}\nhtml[data-vr-pc=\"1\"] body #vrPcToolbarR112{display:flex!important;gap:5px;align-items:center;flex-wrap:wrap;background:#182530;padding:4px;border:1px solid #40586a;border-radius:5px;color:#e9d18d}\nhtml[data-vr-pc=\"1\"] body #vrPcToolbarR112 button,html[data-vr-pc=\"1\"] body #vrPcChartPickerR17 button,html[data-vr-pc=\"1\"] body #vrPcLeftR18 button[data-pc-tab]{background:#243744;color:#dcebf4;border:1px solid #526779;border-radius:4px;padding:5px 8px;font:600 11px system-ui;cursor:pointer;white-space:nowrap}\nhtml[data-vr-pc=\"1\"] body :is(#vrPcToolbarR112,#vrPcChartPickerR17,#vrPcLeftR18) button[aria-pressed=\"true\"]{background:#245744!important;border-color:#69c99b!important;color:#e1fff0!important}\nhtml[data-vr-pc=\"1\"] body #vrPcBotNavR14{display:grid;gap:3px;flex:0 0 auto}\nhtml[data-vr-pc=\"1\"] body #vrPcBotNavR14 [data-pc-bot]{display:grid!important;grid-template-columns:22px minmax(0,1fr) auto;align-items:center;gap:4px;width:100%!important;box-sizing:border-box;text-align:left!important;margin:0!important;padding:4px 6px!important;height:31px!important;min-height:31px!important;max-height:31px!important;background:#223340!important;color:#e0edf6!important;border:1px solid #40586a!important;border-radius:5px!important;white-space:nowrap!important}\nhtml[data-vr-pc=\"1\"] body #vrPcBotNavR14 [data-pc-bot]>span:nth-child(2){overflow:hidden;text-overflow:ellipsis}\nhtml[data-vr-pc=\"1\"] body #vrPcBotNavR14 [data-pc-bot]>small{font-size:9px;color:#9aabba}\nhtml[data-vr-pc=\"1\"] body #vrPcBotNavR14 [data-pc-bot][aria-expanded=\"true\"]{background:#28504a!important;border-color:#69c5a1!important}\nhtml[data-vr-pc=\"1\"] body #vrPcBotNavR14 :is([data-phase=\"live\"],[data-phase=\"scan\"])>small{color:#79e4af}\nhtml[data-vr-pc=\"1\"] body #vrPcBotNavR14 [data-phase=\"error\"]>small{color:#ff9ca6}\nhtml[data-vr-pc=\"1\"] body #vrPcLeftR18{display:flex;flex-direction:column;gap:5px;min-width:0;min-height:0;padding:5px;box-sizing:border-box;background:#192733;border:1px solid #40586a;border-radius:6px}\nhtml[data-vr-pc=\"1\"] body #vrPcDrawerR18{min-height:0;min-width:0;overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable;overflow-anchor:none;flex:1 1 auto}\nhtml[data-vr-pc=\"1\"] body #vrPcTabsR18{display:flex;gap:3px;flex-wrap:wrap;flex:0 0 auto}\nhtml[data-vr-pc=\"1\"] body #vrPcDrawerR18 [data-pc-drawer-hidden=\"1\"]{display:none!important}\nhtml[data-vr-pc=\"1\"] body #vrPcDrawerR18 #vr249controls .vr267botCell:not([data-pc-card-visible=\"1\"]),html[data-vr-pc=\"1\"] body #vrPcDrawerR18 #vr249controls #bot07LaunchDock:not([data-pc-card-visible=\"1\"]){display:none!important}\nhtml[data-vr-pc=\"1\"] body #vrPcDrawerR18 #vr249controls .vr249grid{grid-template-columns:minmax(0,1fr)!important}\nhtml[data-vr-pc=\"1\"] body #vrPcDrawerR18 #vr249controls .vr267botCell{grid-template-columns:minmax(0,1fr)!important;min-width:0!important}\nhtml[data-vr-pc=\"1\"] body #vrPcDrawerR18 #vr249controls .vr267botCell>*{grid-column:1/-1!important;grid-row:auto!important;min-width:0!important}\nhtml[data-vr-pc=\"1\"] body #vrPcDrawerR18 :is(#vr249controls,#autoTradeR1,#main07R1Results,#vr32results,#bot07Outside18){width:100%!important;max-width:100%!important;min-width:0!important;max-height:none!important;height:auto!important;box-sizing:border-box;position:relative!important;overflow:visible!important;margin:0!important}\nhtml[data-vr-pc=\"1\"] body #vrPcChartPickerR17{display:flex;align-items:center;gap:5px;flex-wrap:wrap;padding:4px;background:#182530;position:sticky;top:0;z-index:10}\nhtml[data-vr-pc=\"1\"] body #vrPcChartPickerR17>span{color:#e8cf8a;font-size:11px}\nhtml[data-vr-pc=\"1\"] body #master07entry .mc36pane[data-pc-pane-hidden=\"1\"]:not(:fullscreen){display:none!important}\nhtml[data-vr-pc=\"1\"] body #master07entry .mc36grid:not(.focused42){grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto!important}\nhtml[data-vr-pc=\"1\"] body #master07entry .mc36pane[data-pc-pane-hidden=\"0\"]:not(:fullscreen){display:flex!important;min-width:0!important}\nhtml[data-vr-pc=\"1\"] body #master07entry .mc36pane:not(:fullscreen)>.mc36bar{flex-wrap:wrap!important}\n@media(min-width:1180px){\nhtml[data-vr-pc=\"1\"] body #radarStandalone20>#vr1[data-pc-view]{display:grid!important;grid-template-columns:var(--pc-left,280px) minmax(0,1fr)!important;grid-template-rows:38px auto minmax(0,1fr)!important;height:calc(100dvh - 12px)!important;max-height:calc(100dvh - 12px)!important;width:100%!important;max-width:none!important;min-height:0!important;gap:4px!important;padding:4px!important;margin:0!important;box-sizing:border-box;overflow:hidden!important}\nhtml[data-vr-pc=\"1\"] body #radarStandalone20>#vr1[data-pc-view][data-pc-left=\"0\"]{grid-template-columns:0 minmax(0,1fr)!important}\nhtml[data-vr-pc=\"1\"] body #radarStandalone20>#vr1[data-pc-view][data-pc-width=\"wide\"]{--pc-left:390px}\nhtml[data-vr-pc=\"1\"] body #radarStandalone20>#vr1[data-pc-view][data-pc-width=\"chart\"]{--pc-left:225px}\nhtml[data-vr-pc=\"1\"] body #radarStandalone20>#vr1[data-pc-view]>#vrPcToolbarR112{grid-column:1/-1!important;grid-row:1!important;position:relative!important;z-index:100!important;flex-wrap:nowrap!important;overflow:auto!important}\nhtml[data-vr-pc=\"1\"] body #radarStandalone20>#vr1[data-pc-view]>#vr295botStatus{grid-column:1/-1!important;grid-row:2!important;margin:0!important;padding:3px!important}\nhtml[data-vr-pc=\"1\"] body #vr295botStatus #vrGlobalLockBarR6:not([data-fallback]){display:flex!important;align-items:center!important;justify-content:space-between!important;gap:4px!important;padding:2px 4px!important;margin:2px 0!important}\nhtml[data-vr-pc=\"1\"] body #vr295botStatus #vrGlobalLockBarR6 button{min-height:24px!important;padding:2px 6px!important;margin:0!important}\nhtml[data-vr-pc=\"1\"] body #radarStandalone20>#vr1[data-pc-view]>h2{display:none!important}\nhtml[data-vr-pc=\"1\"] body #radarStandalone20>#vr1[data-pc-view]>#vrPcLeftR18{grid-column:1!important;grid-row:3!important;overflow:hidden!important}\nhtml[data-vr-pc=\"1\"] body #radarStandalone20>#vr1[data-pc-left=\"0\"]>#vrPcLeftR18{display:none!important}\nhtml[data-vr-pc=\"1\"] body #radarStandalone20>#vr1[data-pc-view]>#master07entry:not([hidden]):not(.b07hidden19){display:block!important;grid-column:2!important;grid-row:3!important;min-width:0!important;min-height:0!important;width:auto!important;height:auto!important;max-height:none!important;margin:0!important;padding:3px!important;overflow:auto!important;scrollbar-gutter:stable;overscroll-behavior:contain;overflow-anchor:none}\nhtml[data-vr-pc=\"1\"] body #radarStandalone20>#vr1[data-pc-view]>#vrPcEmptyR113{grid-column:2!important;grid-row:3!important;display:none!important;color:#dcebf4;padding:12px}\nhtml[data-vr-pc=\"1\"] body #radarStandalone20>#vr1[data-pc-empty=\"1\"]>#vrPcEmptyR113{display:block!important}\nhtml[data-vr-pc=\"1\"] body #radarStandalone20>#vr1[data-pc-view]>[data-pc-advanced=\"1\"]{display:none!important}\nhtml[data-vr-pc=\"1\"] body #master07entry .mc36pane:not(:fullscreen)>canvas:not(.of201volume):not(.of202panel){height:clamp(300px,calc(100dvh - 275px),1000px)!important;flex:0 0 clamp(300px,calc(100dvh - 275px),1000px)!important}\nhtml[data-vr-pc=\"1\"] body #master07entry>.b07auto,html[data-vr-pc=\"1\"] body #master07entry .mc36top .b07quickStart{display:none!important}\nhtml[data-vr-pc=\"1\"] body #master07entry>[data-bot07notice]{display:none!important}\n}\n";
function pcMount(){
 document.documentElement.dataset.vrPc='1';document.title='VIET ROBOT · PC R1.8 · 8 BOT V190';
 const root=document.getElementById('vr1');if(!root)return false;
 if(document.getElementById('vrPcToolbarR112'))return true;
 root.dataset.pcView='chart';root.dataset.pcLeft='1';root.dataset.pcWidth='balanced';
 const bar=document.createElement('div');bar.id='vrPcToolbarR112';
 const left=document.createElement('aside');left.id='vrPcLeftR18';
 const nav=document.createElement('div');nav.id='vrPcBotNavR14';nav.setAttribute('role','navigation');nav.setAttribute('aria-label','8 bot');
 const tabs=document.createElement('div');tabs.id='vrPcTabsR18';
 const drawer=document.createElement('div');drawer.id='vrPcDrawerR18';
 const settings=document.createElement('div');settings.id='vrPcSettingsR17';
 const empty=document.createElement('div');empty.id='vrPcEmptyR113';empty.textContent='Đang khởi tạo V190. Bấm V190 nếu chưa mở.';
 const title=document.createElement('strong');title.textContent='PC R1.8 · V190';bar.append(title);
 const msg=document.createElement('small');msg.setAttribute('role','status');msg.textContent='PAPER TRADE';
 const btn=(parent,label,action,attr,val)=>{const e=document.createElement('button');e.type='button';e.textContent=label;if(attr)e.setAttribute(attr,val);e.addEventListener('click',()=>{try{action()}catch(err){msg.textContent='Lỗi: '+err.message}});parent.append(e);return e};
 let selected='none',tab='config',symbol='BTC',chartHost=null,chartWanted=true,initialChartPending=true,attempts=0,timer=0;
 const botRows=new Map(),tabRows=new Map();
 const attr=(el,k,v)=>{if(el&&el.getAttribute(k)!==v)el.setAttribute(k,v)};
 const redraw=()=>{if(timer)return;timer=setTimeout(()=>{timer=0;window.dispatchEvent(new Event('resize'));window.pcRedraw58?.()},80)};
 const toggleLeft=()=>{root.dataset.pcLeft=root.dataset.pcLeft==='1'?'0':'1';paint();redraw()};
 const openChart=()=>{const host=document.getElementById('master07entry'),b=document.getElementById('bot07OpenDock');if(!host||!b||typeof window.bot07Charts!=='function')return false;if(host.hidden||host.classList.contains('b07hidden19'))b.click();return !host.hidden&&!host.classList.contains('b07hidden19')};
 const openButton=btn(bar,'V190',()=>{chartWanted=true;initialChartPending=false;openChart();paint();redraw()},'data-pc-action','chart');
 const leftButton=btn(bar,'8 BOT',toggleLeft,'data-pc-action','left');
 btn(bar,'XEM RỘNG',toggleLeft,'data-pc-action','focus');
 const size=document.createElement('select');size.setAttribute('aria-label','Độ rộng cột bot');for(const [v,l] of [['chart','Cột hẹp'],['balanced','Cân bằng'],['wide','Cột rộng']]){const o=document.createElement('option');o.value=v;o.textContent=l;size.append(o)}
 try{const saved=localStorage.getItem('vrPcR18Width');if(['chart','balanced','wide'].includes(saved))root.dataset.pcWidth=saved}catch{}
 size.value=root.dataset.pcWidth;size.onchange=()=>{root.dataset.pcWidth=size.value;try{localStorage.setItem('vrPcR18Width',size.value)}catch{}redraw()};bar.append(size);
 const mobile=document.createElement('a');mobile.href='/';mobile.textContent='Điện thoại';mobile.style.color='#dcebf4';bar.append(mobile,msg);
 const names=['BOT CHÍNH','MACD CROSS','EMA CROSS','MACD GIAO CẮT','EMA GIAO CẮT','BOLLINGER','BTC · ETH · XAU','AUTO TRADE'];
 names.forEach((name,i)=>{const id=String(i+1).padStart(2,'0'),b=btn(nav,'',()=>{selected=selected===id?'none':id;tab='config';drawer.scrollTop=0;paint();redraw()},'data-pc-bot',id);const n=document.createElement('span'),l=document.createElement('span'),s=document.createElement('small');n.textContent=id;l.textContent=name;s.textContent='○ CHỜ';b.append(n,l,s);botRows.set(id,{b,s})});
 for(const [id,label] of [['config','CẤU HÌNH'],['results','KẾT QUẢ'],['settings','CÀI ĐẶT CHUNG']])tabRows.set(id,btn(tabs,label,()=>{tab=id;drawer.scrollTop=0;paint()},'data-pc-tab',id));
 left.append(nav,tabs,drawer);drawer.append(settings);root.prepend(bar);root.append(left,empty);
 const ids=['vr249controls','main07R1Results','vr32results','bot07Outside18','autoTradeR1'];
 const core=new Set([...ids,'vrPcToolbarR112','vr295botStatus','master07entry','vrPcLeftR18','vrPcEmptyR113']);
 function place(){
  for(const id of ids){const el=document.getElementById(id);if(el&&el.parentNode!==drawer)drawer.append(el)}
  for(const el of [...root.children]){if(core.has(el.id)||el.matches('h2,style,script'))continue;attr(el,'data-pc-advanced','1');if(tab==='settings')settings.append(el)}
 }
 function pickChart(){
  const host=document.getElementById('master07entry');if(!host||host.hidden)return;
  const panes=[...host.querySelectorAll('.mc36pane')];if(!panes.length)return;
  if(chartHost!==host||!host.querySelector('#vrPcChartPickerR17')){
   chartHost=host;const pick=document.createElement('div');pick.id='vrPcChartPickerR17';const label=document.createElement('span');label.textContent='MULTI CHART · V190';pick.append(label);
   for(const s of ['BTC','ETH','XAU','TẤT CẢ'])btn(pick,s,()=>{symbol=s;host.scrollTop=0;paint();redraw()},'data-pc-chart-symbol',s);
   host.prepend(pick);
  }
  for(const [i,pane] of panes.entries())attr(pane,'data-pc-pane-hidden',symbol==='TẤT CẢ'||['BTC','ETH','XAU'][i]===symbol?'0':'1');
  for(const b of host.querySelectorAll('[data-pc-chart-symbol]'))attr(b,'aria-pressed',String(b.dataset.pcChartSymbol===symbol));
 }
 function paint(){
  place();
  const c=document.getElementById('vr249controls');
  if(c){attr(c,'data-pc-selected-bot',selected);if(selected!=='none'&&selected!=='08'&&tab==='config'&&c.dataset.fold1321==='1')document.getElementById('vr1321fold')?.click();for(const el of c.querySelectorAll('.vr267botCell,#bot07LaunchDock'))attr(el,'data-pc-card-visible',(el.id==='bot07LaunchDock'?'07':el.dataset.botR46)===selected?'1':'0')}
  const target=tab==='settings'?'vrPcSettingsR17':selected==='08'?'autoTradeR1':selected==='none'?'':tab==='config'?'vr249controls':selected==='01'?'main07R1Results':selected==='07'?'bot07Outside18':'vr32results';
  for(const id of [...ids,'vrPcSettingsR17'])attr(document.getElementById(id),'data-pc-drawer-hidden',id===target?'0':'1');
  for(const [id,b] of tabRows)attr(b,'aria-pressed',String(id===tab));
  const dots=[...document.querySelectorAll('#vr295botStatus .vr1320dot')];
  for(const [id,{b,s}] of botRows){let phase=id==='08'?(document.querySelector('#autoTradeR1 [data-start]')?.getAttribute('aria-pressed')==='true'?'live':'idle'):(dots[Number(id)-1]?.dataset.phase||'wait');const label=({live:'● CHẠY',scan:'● QUÉT',idle:'○ TẮT',error:'! LỖI',wait:'○ CHỜ'})[phase]||'○ CHỜ';if(s.textContent!==label)s.textContent=label;attr(b,'data-phase',phase);attr(b,'aria-expanded',String(selected===id))}
  if(selected==='07'&&tab==='results'){const out=document.getElementById('bot07Outside18');if(out&&out.dataset.b1320closed==='1')out.querySelector('.b1320hide')?.click()}
  const host=document.getElementById('master07entry'),visible=!!(host&&!host.hidden&&!host.classList.contains('b07hidden19'));
  attr(root,'data-pc-empty',visible?'0':'1');attr(openButton,'aria-pressed',String(visible));attr(leftButton,'aria-pressed',String(root.dataset.pcLeft==='1'));pickChart();
 }
 function refresh(){if(initialChartPending&&document.getElementById('bot07OpenDock')&&typeof window.bot07Charts==='function'){initialChartPending=false;openChart();redraw()}else if(initialChartPending&&++attempts>80){initialChartPending=false;msg.textContent='Bấm V190 để khởi tạo biểu đồ'}
 const h=document.getElementById('master07entry');if(chartWanted&&h&&!h.hidden&&h.classList.contains('b07hidden19'))window.bot07Visibility19?.(true);
 paint()}
 refresh();setInterval(refresh,300);return true;
}
function startPc(){if(pcMount())return;let n=0;const t=setInterval(()=>{if(pcMount()||++n>80)clearInterval(t)},150)}
// Only legacy full-document mount observers are coalesced in the PC asset.
// They initialize/repair DOM controls, not price processing, signal evaluation or trade execution.
export function yieldLegacyPcMounts(html){
 let count=0;
 const next=html.replace(/new MutationObserver\((init|mount|fix)\)\.observe\(document\.(body|documentElement),\{childList:true,subtree:true(?:,characterData:true)?\}\)/g,(whole,cb,root)=>{
  count++;
  return 'new MutationObserver((()=>{let pending=false;return ()=>{if(pending)return;pending=true;setTimeout(()=>{pending=false;'+cb+'()},50)}})()).observe(document.'+root+',{childList:true,subtree:true'+(whole.includes('characterData:true')?',characterData:true':'')+'})';
 });
 if(count<5)throw Error('Expected legacy UI mount observers not found: '+count);
 return {html:next,count};
}
// The old desktop bootstrap auto-opens BTC M15 and its route controller can
// select the first section (which may now be #vr1). This is PC presentation only.
export function isolateLegacyPcRadar(html){
 const auto="if(matchMedia('(min-width:1000px)').matches&&!document.querySelector('#radarChartHost20 details.chart96')){try{window.openRadarChart233('BTCUSDT','15m')}catch(e){btn.title=String(e)}}";
 const scan="scan=host.querySelector('section'),flow=";
 if(html.split(auto).length!==2||html.split(scan).length!==2)throw Error('Legacy PC radar isolation marker missing');
 return html.replace(auto,'/* PC R1.3: no legacy auto-open; explicit V190 toolbar only */').replace(scan,"scan=Array.from(host.children).find(e=>e.id!=='vr1'&&e.matches('section')&&e.querySelector('#radarGo20')),flow=");
}

export function applyPcDesktopR1(html){
 if(typeof html!=='string'||!html.includes('AUTO TRADE R1.12')||!html.includes('bot07OpenDock')||!html.includes('labFixedScanLogR111'))throw Error('PC base does not match R1.12 LAB');
 const js=pcMount.toString()+'\n'+startPc.toString()+"\nif(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startPc,{once:true});else startPc();";new Function(js);
 const patched=yieldLegacyPcMounts(html),isolated=isolateLegacyPcRadar(patched.html);
 return isolated+'<style id="vrPcDesktopR112">'+pcDesktopCss+'</style><script id="vrPcDesktopScriptR112">'+js+'</script>';
}
