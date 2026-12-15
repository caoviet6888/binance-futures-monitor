// The LAB phone document is never edited. Keep the bot controllers mounted once.
// The PC work area contains the regular V190 viewer, independent of Bot 07's three feeds.
export const pcDesktopCss = `
html[data-vr-pc="1"],html[data-vr-pc="1"] body.radarOnly20{
  width:100%!important;height:100%!important;margin:0!important;padding:0!important;
  overflow:hidden!important;background:#191c24!important;overscroll-behavior:none
}
html[data-vr-pc] body #vrGlobalLockDialogR6:not([open]){display:none!important}
html[data-vr-pc] body #vrGlobalLockDialogR6[open]{display:block!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;position:fixed!important;inset:0!important;margin:auto!important}
html[data-vr-pc] body #vrGlobalLockDialogR6[open]::backdrop{background:#111820}
html[data-vr-pc] body #radarStandalone20#radarStandalone20{
  display:block!important;position:fixed!important;inset:0!important;margin:0!important;
  padding:0!important;width:100%!important;max-width:none!important;height:100dvh!important;
  max-height:none!important;overflow:hidden!important;box-sizing:border-box
}
html[data-vr-pc] body #radarStandalone20#radarStandalone20>:not(#vr1),
html[data-vr-pc] body #autoTradeLaunchR11{display:none!important}
html[data-vr-pc] body #radarStandalone20>#vr1[data-pc-view]{
  --edge:clamp(6px,1.65vw,32px);--rail:max(216px,var(--pc-width,12%));
  --gold:#f6cd79;--ink:#202630;--rim:#414650;--mint:#5bd6ab;
  display:grid!important;grid-template-columns:var(--rail) minmax(0,1fr) max-content!important;
  grid-template-rows:34px minmax(0,1fr)!important;grid-auto-rows:0!important;
  column-gap:8px!important;row-gap:5px!important;align-items:stretch!important;
  visibility:visible!important;opacity:1!important;content-visibility:visible!important;
  pointer-events:auto!important;transform:none!important;border:0!important;
  box-sizing:border-box!important;width:100%!important;max-width:none!important;
  margin:0!important;padding:12px var(--edge) 18px!important;height:100dvh!important;
  min-height:0!important;max-height:100dvh!important;overflow:hidden!important;
  background:linear-gradient(90deg,#191c24,#202630 28%)!important;color:#dce3ec;
  font:12px/1.4 Arial,system-ui,sans-serif;scrollbar-color:#717880 #1d222b;scrollbar-width:thin
}
html[data-vr-pc] body #radarStandalone20>#vr1[data-pc-left="0"]{
  grid-template-columns:0 minmax(0,1fr) max-content!important;column-gap:0!important
}
html[data-vr-pc] body #radarStandalone20>#vr1[data-pc-view]>:not(#vrPcToolbarR112,#vr295botStatus,#vrPcLeftR18,#vrPcV190){display:none!important}
html[data-vr-pc] body #vr1[data-pc-left="0"]>#vrPcLeftR18{display:none!important}
html[data-vr-pc] body #vr1 #vrPcToolbarR112{
  display:flex!important;grid-area:1/1/2/3!important;gap:5px;align-items:center;
  min-width:0;overflow:auto hidden;white-space:nowrap;scrollbar-width:thin;color:var(--gold)
}
html[data-vr-pc] body #vr1 #vrPcToolbarR112>h1{display:block!important;flex:none;margin:0!important;font:bold 14px/1.2 Arial,sans-serif!important;letter-spacing:.3px;color:var(--gold)}
html[data-vr-pc] body #vr1 #vrPcToolbarR112>h1::after{content:none!important}
#vrPcToolbarR112>.pcVersion{font:11px Arial;color:#aebdcc;margin-right:4px}
#vrPcToolbarR112>label{display:flex;align-items:center;gap:5px;font-size:11px}
#vrPcToolbarR112 input[type="range"]{max-width:82px;width:6vw;height:15px;margin:0;padding:0;accent-color:#ffcf72}
#vrPcToolbarR112 output{min-width:24px;font-variant-numeric:tabular-nums}
#vrPcToolbarR112 small{font-size:10px;color:#a9b7cb;margin-left:3px}
html[data-vr-pc] body #vr1 :is(#vrPcToolbarR112,#vrPcChartPickerR17,#vrPcTabsR18) :is(button,a){
  background:#202226!important;color:#e3e7ec!important;border:1px solid #464951!important;
  font:11px/1.25 Arial,sans-serif!important;cursor:pointer;white-space:nowrap!important;
  border-radius:5px!important;padding:4px 7px!important;margin:0!important;
  min-height:24px!important;height:auto!important;width:auto!important;flex:0 0 auto!important;text-decoration:none
}
html[data-vr-pc] body #vr1 :is(#vrPcToolbarR112,#vrPcChartPickerR17,#vrPcTabsR18) button[aria-pressed="true"]{
  color:#b9fce1!important;background:#104834!important;border-color:#499c79!important
}
html[data-vr-pc] body #vr1[data-pc-view] :is(button,a,input,select):focus-visible{outline:2px solid #ffca68!important;outline-offset:-2px}
html[data-vr-pc] body #vr1[data-pc-view] button:hover{filter:brightness(1.25)}
html[data-vr-pc] body #vr1[data-pc-view]>#vr295botStatus{
  grid-area:1/3/2/4!important;align-self:center;display:flex!important;
  margin:0!important;padding:0!important;border:0!important;background:none!important;
  width:auto!important;min-height:0!important;max-height:32px!important
}
html[data-vr-pc] body #vr1 #vr295botStatus> :not(#vrGlobalLockBarR6),
html[data-vr-pc] body #vr1 #vrGlobalLockBarR6 small{display:none!important}
html[data-vr-pc] body #vr1 #vr295botStatus #vrGlobalLockBarR6:not([data-fallback]){
  display:flex!important;min-height:0!important;max-height:30px!important;
  background:none!important;margin:0!important;padding:0!important;border:0!important
}
html[data-vr-pc] body #vr1 #vr295botStatus #vrGlobalLockBarR6 button{
  min-height:0!important;height:25px!important;font:bold 10px Arial!important;
  color:#f5cc77!important;background:#2b2821!important;border:1px solid #795f31!important;
  white-space:nowrap!important;margin:0!important;padding:3px 8px!important
}
/* Own the left column's scrolling. Nothing here participates in chart sizing. */
html[data-vr-pc] body #vr1>#vrPcLeftR18{
  grid-area:2/1/3/2!important;display:flex!important;flex-direction:column;
  gap:7px;min-width:0;min-height:0;padding:2px 8px 0 2px;box-sizing:border-box;
  background:transparent;border-right:1px solid #3b4049;overflow:hidden;overflow-anchor:none
}
#vrPcBotNavR14{display:grid;grid-template-columns:minmax(0,1fr);gap:5px;flex:0 0 auto;padding:0 2px}
html[data-vr-pc] body #vr1 #vrPcBotNavR14 [data-pc-bot]{
  display:grid!important;grid-template-columns:20px minmax(0,1fr) 45px;align-items:center;
  width:100%!important;box-sizing:border-box;cursor:pointer;margin:0!important;
  padding:4px 7px!important;height:30px!important;min-height:30px!important;max-height:30px!important;
  background:#202022!important;color:var(--gold)!important;font:12px Arial,sans-serif!important;
  border:1px solid #47494e!important;border-radius:7px!important;white-space:nowrap!important
}
#vrPcBotNavR14 button span:first-child{text-align:left;font-size:10px;color:#aeb5c0}
#vrPcBotNavR14 button span:nth-child(2){overflow:hidden;text-overflow:ellipsis;text-align:center}
#vrPcBotNavR14 button small{font:10px Arial;color:#a4aeb9;text-align:right}
html[data-vr-pc] body #vr1 #vrPcBotNavR14 button[aria-expanded="true"]{background:#17392f!important;border-color:#4fba90!important;color:#adf8d6!important}
#vrPcBotNavR14 :is([data-phase="live"],[data-phase="scan"]) small{color:#5ceaab}
#vrPcBotNavR14 [data-phase="error"] small{color:#ff8389}
#vrPcTabsR18{display:flex;gap:4px;flex-wrap:wrap;flex:0 0 auto}
html[data-vr-pc] body #vr1 #vrPcTabsR18 button[hidden]{display:none!important}
#vrPcDrawerR18{min-height:0;min-width:0;overflow:auto;overscroll-behavior:contain;
  scrollbar-gutter:stable;overflow-anchor:none;flex:1 1 auto;padding-right:2px;scrollbar-width:thin}
html[data-vr-pc] body #vr1 #vrPcDrawerR18>[data-pc-drawer-hidden="1"],
html[data-vr-pc] body #vr1 #vrPcDrawerR18>:not([data-pc-drawer-hidden="0"],#master07entry),
html[data-vr-pc] body #vr1 #vrPcDrawerR18 #vr249controls :is(.vr267botCell,#bot07LaunchDock,#vrBot09TradFi52,#vietBot10R148):not([data-pc-card-visible="1"]),
html[data-vr-pc] body #vr1 #vrPcDrawerR18 #vr249controls .vr249top{display:none!important}
html[data-vr-pc] body #vr1 #vrPcDrawerR18 #vr249controls :is(.vr249grid,.vr267botCell,#bot07LaunchDock){
  grid-template-columns:minmax(0,1fr)!important;min-width:0!important;gap:5px!important
}
html[data-vr-pc] body #vr1 #vrPcDrawerR18 #vr249controls :is(.vr267botCell,#bot07LaunchDock)>*{
  grid-column:1/-1!important;grid-row:auto!important;min-width:0!important;max-width:100%;box-sizing:border-box
}
html[data-vr-pc] body #vr1 #vrPcDrawerR18 :is(#vr249controls,#autoTradeR1,#main07R1Results,#vr32results,#bot07Outside18,#vrPcSettingsR17){
  width:100%!important;max-width:100%!important;min-width:0!important;max-height:none!important;
  height:auto!important;box-sizing:border-box;position:relative!important;overflow:visible!important;
  margin:0!important;padding:4px!important;font-size:12px!important;overflow-wrap:anywhere
}
html[data-vr-pc] body #vr1 #vrPcDrawerR18 #vr249controls #bot07LaunchDock>.b1320pick{grid-template-columns:minmax(0,1fr)!important}
html[data-vr-pc] body #vr1 #vrPcDrawerR18 #autoTradeR1 [data-frame-grid]{grid-template-columns:repeat(4,minmax(0,1fr))!important}
html[data-vr-pc] body #vr1 #vrPcDrawerR18 #autoTradeR1 [data-trade-frame]{white-space:nowrap!important;font-size:11px!important;padding:4px 1px!important}
html[data-vr-pc] body #vr1 #vrPcDrawerR18 #vr32results [data-pc-filtered="1"],
html[data-vr-pc] body #vr1 #vrPcDrawerR18 #vr32results #vr229watch{display:none!important}
html[data-vr-pc] body #vr1 #vrPcDrawerR18 #vr32results[data-pc-no-results="1"]:before{content:"Chưa có kết quả quét.";display:block;padding:8px;color:#bfcbda}
#vrPcDrawerR18 :is(input,select,button,details,summary){max-width:100%;box-sizing:border-box;overflow-wrap:anywhere}
#vrPcDrawerR18 .r45switch{flex-wrap:wrap!important;grid-template-columns:minmax(0,1fr) auto auto!important}
#vrPcDrawerR18 #vrPcSettingsR17>details{border:1px solid var(--rim);border-radius:5px;padding:7px;margin-bottom:6px}
#vrPcDrawerR18 #vrPcSettingsR17 summary{color:var(--gold);cursor:pointer}
#vrPcDrawerR18 #master07entry .mc36grid:not(.focused42){grid-template-columns:minmax(0,1fr)!important}
#vrPcDrawerR18 #master07entry:not(.b07hidden19) .mc36pane>canvas{max-height:280px!important}
#vrPcDrawerR18 #master07entry .mc36top{max-height:80px;overflow:auto}
#vrPcDrawerR18 #master07entry [data-of191]{display:none!important}
html[data-vr-pc] body #vrPcDrawerR18 #vr249controls :is(#vrBot09TradFi52,#vietBot10R148):not([data-pc-card-visible="1"]){display:none!important}
html[data-vr-pc] body #vrPcDrawerR18 #vietBot10R148 iframe{height:65vh!important;min-height:450px!important}
html[data-vr-pc] body #vrPcDrawerR18 #vietBrainDockR140[data-pc-drawer-hidden="1"]{display:none!important}
html[data-vr-pc] body #vrPcDrawerR18 #vietBrainDockR140{min-width:0!important;max-width:100%!important}
#vrPcBotNavR14{max-height:40dvh;overflow:auto;scrollbar-width:thin}
/* Native chart toolbar, canvas and exchange sidebar share one fixed viewport. */
html[data-vr-pc] body #vr1 #vrPcV190{grid-area:2/2/3/-1!important;min-height:0;min-width:0;display:flex!important;
  flex-direction:column;overflow:hidden;background:var(--ink);position:relative;isolation:isolate}
html[data-vr-pc] body #vr1 #vrPcV190>.mc36{
  position:relative!important;inset:auto!important;display:flex!important;flex-direction:column!important;
  flex:1 1 0!important;min-height:0!important;min-width:0!important;margin:0!important;padding:0!important;
  height:100%!important;max-height:100%!important;width:100%!important;box-sizing:border-box!important;
  background:var(--ink)!important;z-index:auto!important;overflow:hidden!important
}
html[data-vr-pc] body #vr1 #vrPcV190 .mc36top,html[data-vr-pc] body #vr1 #vrPcV190 .mc36bar{
  display:flex!important;align-items:center!important;flex:0 0 auto!important;min-width:0!important;
  flex-wrap:nowrap!important;white-space:nowrap!important;gap:3px!important;overflow:auto hidden!important;
  padding:3px 2px!important;scrollbar-width:thin;box-sizing:border-box!important;
  background:var(--ink)!important;max-width:100%!important;height:auto!important
}
#vrPcV190 .mc36top>* ,#vrPcV190 .mc36bar>*{flex-shrink:0!important}
#vrPcV190 .mc36top b{color:var(--gold);font:bold 10px Arial}
#vrPcV190 .mc36top small,#vrPcV190 .vr227chartframes,#vrPcV190 [data-close]{display:none!important}
#vrPcChartPickerR17{display:flex;gap:3px;align-items:center}
html[data-vr-pc] body #vr1 #vrPcV190 :is(.mc36top,.mc36bar) button{
  font:10px/1.1 Arial,sans-serif!important;padding:3px 4px!important;min-height:20px!important;
  height:auto!important;white-space:nowrap!important;margin:0!important;width:auto!important;
  border-radius:3px!important;cursor:pointer
}
html[data-vr-pc] body #vr1 #vrPcV190 .mc36top button[aria-pressed="true"],
html[data-vr-pc] body #vr1 #vrPcV190 .mc36bar button[aria-pressed="true"]{
  color:#b2fada!important;background:#095039!important;border:1px solid #429e75!important
}
#vrPcV190 .mc36top+div:not(.mc36grid){max-height:62px;overflow:auto}
html[data-vr-pc] body #vr1 #vrPcV190 .mc36grid{
  flex:1 1 0!important;min-width:0!important;min-height:0!important;height:auto!important;
  gap:4px!important;overflow:hidden!important;grid-auto-rows:minmax(0,1fr)!important
}
html[data-vr-pc] body #vr1 #vrPcV190 .mc36pane:not(:fullscreen){
  min-height:0!important;min-width:0!important;height:100%!important;box-sizing:border-box!important;
  position:relative!important;overflow:hidden!important;border:1px solid var(--rim)!important
}
html[data-vr-pc] body #vr1 #vrPcV190 .mc36pane>canvas:not(.of201volume):not(.of202panel){
  flex:1 1 0!important;height:0!important;min-height:0!important;max-height:none!important;
  aspect-ratio:auto!important;order:1;align-self:flex-start!important;width:100%!important
}
html[data-vr-pc] body #vr1 #vrPcV190 .mc36pane.of200enabled>canvas:not(.of201volume):not(.of202panel){
  width:calc(100% - var(--of200width))!important
}
html[data-vr-pc] body #vr1 #vrPcV190 .mc36pane>.mc39read{
  display:block!important;flex:0 0 37px!important;box-sizing:border-box!important;
  min-height:0!important;max-height:37px!important;overflow:auto!important;
  padding:3px 6px;font:11px/15px Arial!important;color:#e9d7ac
}
#vrPcV190 .mc39read[hidden]{visibility:hidden!important}
#vrPcV190 .mc36bar>span{font-variant-numeric:tabular-nums}
#vrPcV190 .mc36pane.of200enabled .pc90handle{right:calc(76px + var(--of200width))!important}
#vrPcV190 .of200side{z-index:9}
#vrPcV190 .of200side{overscroll-behavior:contain;overflow-anchor:none;scrollbar-width:thin}
#vrPcV190 .of200side[hidden]{display:none!important}
#vrPcV190 .mc36pane>.fx71{max-height:min(240px,75%)!important}
@media(min-width:1180px){
 html[data-vr-pc] body #radarStandalone20>#vr1[data-pc-view][data-pc-open="1"]{--rail:max(310px,var(--pc-width,12%))}
}
@media(max-width:1179px){
 html[data-vr-pc] body #radarStandalone20>#vr1[data-pc-view]{--edge:6px;--rail:max(204px,var(--pc-width,12%));padding:4px 6px!important}
 html[data-vr-pc] body #radarStandalone20>#vr1[data-pc-view][data-pc-open="1"]{--rail:max(265px,var(--pc-width,12%))}
}
@media(max-height:670px){
 #vrPcBotNavR14{gap:2px;max-height:39dvh;overflow:auto}
 html[data-vr-pc] body #vr1 #vrPcBotNavR14 [data-pc-bot]{min-height:24px!important;height:24px!important}
}
@media(max-width:720px){
 html[data-vr-pc] body #radarStandalone20>#vr1[data-pc-view]{--rail:0px!important}
 html[data-vr-pc] body #vr1>#vrPcLeftR18{position:absolute;left:0;top:40px;bottom:0;
  background:#191c24!important;z-index:5;width:min(340px,95vw);padding:8px!important}
}
`;

// Share the original V190 renderer at build time. Only take the chart controls,
// before the legacy page navigation or any scanner, alert or trade initialization.
function viewerSource(html){
 const marker='<script id="mc36js">';
 const start=html.indexOf(marker);
 const end=html.indexOf("document.addEventListener('click',e=>{const b=e.target.closest?.('.mc36launch')",start);
 if(start<0||end<=start||html.indexOf('</script>',start)<end)throw Error('V190 renderer boundary changed');
 let code=html.slice(start+marker.length,end).trim();
 if(!code.startsWith("(()=>{'use strict';"))throw Error('V190 scope changed');
 code=code.slice("(()=>{".length);
 code=once(code,'window.pcRedraw58=','const drawViewer=');
 code=once(code,'window.panes176=()=>panes;','');
 code=once(code,"document.querySelector('#radarChartHost20').append(root)}else document.body.append(root)","desk.append(root)}else desk.append(root)");
 code=once(code,"const el=document.createElement('div');el.className='mc36pane';","const el=document.createElement('div');el.className='mc36pane';el.dataset.pcPaneHidden='0';");
 // Use its own saved layout. Never let a viewer symbol or layout reach the 07 state.
 code=code.replaceAll("'mc54'","'pcViewer19'").replaceAll("'mc42'","'pcViewer19'");
 return 'function createPcViewer(desk){'+code+'\nreturn ('+bindViewer.toString()+')({desk,open,getRoot:()=>root,getPanes:()=>panes,drawViewer});\n}';
}
function bindViewer({desk,open,getRoot,getPanes,drawViewer}){
 const redraw07=window.pcRedraw58;
 window.panes176=getPanes;
 window.pcRedraw58=()=>{drawViewer();redraw07?.()};
 const symbols=['BTC','ETH','XAU'];
 function showSymbol(sym,tf){
  const panes=getPanes(),first=panes[0];
  if(!first)return;
  const linked=getRoot().querySelector('[data-sync42]').checked;
  for(const p of linked?panes:[first]){
   const frame=p===first&&tf?tf:p.tf.value;
   if((p.request114||p.active43||p.symbol.value)===sym&&frame===p.tf.value)continue;
   p.symbol.value=sym;
   if(frame!==p.tf.value&&[...p.tf.options].some(o=>o.value===frame)){
    p.request114=sym;p.tf.value=frame;p.tf.dispatchEvent(new Event('change',{bubbles:true}));
   }else p.reload42();
  }
  sync();window.vrPcFlowLayout?.();
 }
 const pick=document.createElement('div');pick.id='vrPcChartPickerR17';
 const indicators=document.createElement('button');indicators.type='button';indicators.dataset.pcFx='1';indicators.textContent='ƒx Chỉ báo';
 indicators.addEventListener('click',()=>getRoot().querySelector('.mc36pane.focus42 .mc38tools .ind67open, .mc36grid:not(.focused42) .mc38tools .ind67open')?.click());
 pick.append(indicators);
 for(const s of symbols){
  const b=document.createElement('button');b.type='button';b.dataset.pcChartSymbol=s;
  b.textContent=s;b.onclick=()=>showSymbol(s+'USDT');pick.append(b);
 }
 function sync(){
  const chart=getRoot();if(!chart)return;
  const top=chart.querySelector('.mc36top'),grid=chart.querySelector('.mc36grid');
  if(pick.parentNode!==top)top.prepend(pick);
  const first=getPanes()[0],sym=first?.request114||first?.active43||first?.symbol.value;
  const active=(b,on)=>{if(b.getAttribute('aria-pressed')!==String(on))b.setAttribute('aria-pressed',String(on))};
  for(const b of pick.querySelectorAll('[data-pc-chart-symbol]'))active(b,b.dataset.pcChartSymbol+'USDT'===sym);
  for(const b of top.querySelectorAll('[data-mode]'))active(b,b.dataset.mode===grid.dataset.mode);
 }
 // Keep the phone scanner's own interval independent of desktop navigation.
 open(true);
 window.canvas85Main=(symbol,tf)=>{
  const sym=String(symbol||'BTCUSDT').trim().toUpperCase();
  if(/^[A-Z0-9]{2,24}USDT$/.test(sym))showSymbol(sym,tf);
 };
 // Routes from scanner results go to the visible chart, never the old radar.
 window.openRadarChart233=(raw,tf='15m')=>{
  const sym=String(raw||'').trim().toUpperCase();
  if(sym)window.canvas85Main(sym.endsWith('USDT')?sym:sym+'USDT',tf);
 };
 window.openRadarChart233.canvas85=true;
 window.canvas85Split=()=>getRoot()?.querySelector('[data-mode="2"]')?.click();
 let frame=0;
 const resize=()=>{
  if(frame)return;
  frame=requestAnimationFrame(()=>{frame=0;sync();window.vrPcFlowLayout?.();drawViewer()});
 };
 const ro=new ResizeObserver(resize);
 const watch=()=>{
  ro.disconnect();ro.observe(desk);
  for(const p of getPanes())ro.observe(p.canvas);
  resize();
 };
 new MutationObserver(records=>{
  if(records.some(r=>r.target===desk||r.target.classList?.contains('mc36grid')))watch();
 }).observe(desk,{childList:true,subtree:true});
 desk.addEventListener('click',e=>{if(e.target.closest('[data-mode],[data-of191],[data-of196]'))resize()});
 desk.addEventListener('change',resize);
 desk.addEventListener('keydown',e=>{if(e.key==='Escape'&&getRoot()?.querySelector('.focused42')){
  const grid=getRoot().querySelector('.focused42');grid.classList.remove('focused42');
  grid.querySelector('.focus42')?.classList.remove('focus42');resize();
 }});
 window.addEventListener('resize',resize);
 sync();watch();
 return sync;
}

function pcMount(){
 const by=id=>document.getElementById(id),root=by('vr1');
 if(!root||!by('vr249controls')||!by('vr295botStatus'))return false;
 if(by('vrPcToolbarR112'))return true;
 document.documentElement.dataset.vrPc='1';
 root.dataset.pcView='chart';root.dataset.pcLeft=matchMedia('(max-width:720px)').matches?'0':'1';
 const make=(type,id,parent)=>{
  const el=document.createElement(type);if(id)el.id=id;parent?.append(el);return el;
 };
 const bar=make('div','vrPcToolbarR112',root),left=make('aside','vrPcLeftR18',root);
 const nav=make('div','vrPcBotNavR14',left);nav.setAttribute('role','navigation');nav.setAttribute('aria-label','10 bot');
 const tabs=make('div','vrPcTabsR18',left),drawer=make('div','vrPcDrawerR18',left);
 const settings=make('div','vrPcSettingsR17',drawer);
 const desk=make('div','vrPcV190',root);desk.setAttribute('role','region');desk.setAttribute('aria-label','Biểu đồ V190');
 const attr=(el,k,v)=>{if(el&&el.getAttribute(k)!==v)el.setAttribute(k,v)};
 const btn=(parent,label,action,key,val)=>{
  const b=make('button','',parent);b.type='button';b.textContent=label;b.setAttribute('data-pc-'+key,val);
  b.addEventListener('click',action);return b;
 };
 let selected='',tab='config',viewerSync,ready=false;
 const botRows=new Map(),tabRows=new Map();
 const show=(id,view)=>{
  selected=id;tab=view;root.dataset.pcLeft='1';drawer.scrollTop=0;
  if(view==='analysis'&&by('master07entry')?.hidden)by('bot07OpenDock')?.click();
  paint();
 };
 const toggleLeft=()=>{root.dataset.pcLeft=root.dataset.pcLeft==='1'?'0':'1';paint()};
 make('h1','',bar).textContent='VIET MONITOR PRO';
 const version=make('span','',bar);version.className='pcVersion';version.textContent='PC R149 · V190';
 const leftButton=btn(bar,'10 BOT',toggleLeft,'action','left');
 const width=make('label','',bar);width.append('Bảng trái');
 const slider=make('input','',width);slider.type='range';slider.min='12';slider.max='38';slider.step='1';slider.value='12';
 slider.setAttribute('aria-label','Độ rộng cột bot');
 try{slider.value=localStorage.getItem('vrPcViewerWidth19')||'12'}catch{}
 const percent=make('output','',width);
 const changeWidth=()=>{root.style.setProperty('--pc-width',slider.value+'%');percent.value=slider.value+'%'};
 slider.oninput=changeWidth;
 slider.onchange=()=>{try{localStorage.setItem('vrPcViewerWidth19',slider.value)}catch{}};
 changeWidth();
 const focus=btn(bar,'Xem rộng',toggleLeft,'action','focus');
 btn(bar,'Vừa màn hình',()=>{slider.value='12';changeWidth();slider.onchange();show('','config')},'action','fit');
 const ai=btn(bar,'SUPER BRAIN / FLOW',()=>show('AI','config'),'action','brain');const cfg=btn(bar,'Cài đặt',()=>show('',tab==='settings'?'config':'settings'),'tab','settings');
 const mobile=make('a','',bar);mobile.href='https://viet-robot-r148-bot10.trump6888.workers.dev/';mobile.target='_blank';mobile.rel='noopener';mobile.textContent='R148 PHONE';
 const status=make('small','',bar);status.setAttribute('role','status');
 const names=['BOT CHÍNH','MACD CROSS','EMA CROSS','MACD GIAO CẮT','EMA GIAO CẮT','BOLLINGER','BTC · ETH · XAU','AUTO TRADE','TRADFI / BIẾN ĐỘNG','RSI / MACD / CVD'];
 names.forEach((name,i)=>{
  const id=String(i+1).padStart(2,'0');
  const b=btn(nav,'',()=>show(selected===id?'':id,'config'),'bot',id);
  b.setAttribute('aria-controls',drawer.id);b.title=name;
  make('span','',b).textContent=id;make('span','',b).textContent=name;
  botRows.set(id,{b,s:make('small','',b)});
 });
 for(const [id,label] of [['config','Cấu hình'],['results','Kết quả'],['analysis','Phân tích 07']]){
  tabRows.set(id,btn(tabs,label,()=>show(selected,id),'tab',id));
 }
 const ids=['vr249controls','main07R1Results','vr32results','bot07Outside18','autoTradeR1','vrConfigSaveR6','master07entry','vietBrainDockR140'];
 const core=new Set([...ids,bar.id,desk.id,left.id,'vr295botStatus']);
 // The scan engine shares one result list. Filter only its presentation.
 let resultsNode,filter;
 function filterRows(){
  if(!resultsNode||!filter)return;
  let shown=0;
  for(const card of resultsNode.querySelectorAll('.vr231symbol')){
   let matched=false;
   for(const table of card.querySelectorAll('.vr243group')){
    const frames=new Set();
    for(const row of table.querySelectorAll('tr[data-pc-owners]')){
     const ok=row.dataset.pcOwners.split(' ').includes(filter);
     attr(row,'data-pc-filtered',ok?'0':'1');
     if(ok)frames.add(row.dataset.pcTf);
    }
    attr(table,'data-pc-filtered',frames.size?'0':'1');
    if(frames.size){
     matched=true;
     const heading=table.querySelector('th'),label=(table.classList.contains('vr243long')?'LONG':'SHORT')+' · '+frames.size+' khung · '+[...frames].join(' / ');
     if(heading&&heading.textContent!==label)heading.textContent=label;
    }
   }
   attr(card,'data-pc-filtered',matched?'0':'1');if(matched)shown++;
  }
  attr(resultsNode,'data-pc-no-results',!shown&&!resultsNode.querySelector(':scope>div')?'1':'0');
 }
 const resultsWatch=new MutationObserver(records=>{
  if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1)))filterRows();
 });
 function place(){
  for(const id of ids){
   const el=by(id);if(el&&el.parentNode!==drawer)drawer.append(el);
  }
  const save=by('vrConfigSaveR6');
  if(save&&save.nextElementSibling!==settings)drawer.insertBefore(save,settings);
  if(resultsNode!==by('vr32results')){
   resultsWatch.disconnect();resultsNode=by('vr32results');
   if(resultsNode)resultsWatch.observe(resultsNode,{childList:true,subtree:true});
   filterRows();
  }
  for(const el of [...root.children]){
   if(core.has(el.id)||el.matches('h2,style,script'))continue;
   attr(el,'data-pc-advanced','1');
   if(tab==='settings'&&!['vietSuperBrainR138','vietOrderFlowR139','vietDecisionR141'].includes(el.id))settings.append(el);
  }
 }
 function updateStatus(){
  const dots=[...document.querySelectorAll('#vr295botStatus .vr1320dot')];
  let count=0;
  for(const [id,{b,s}] of botRows){
   const phase=id==='08'?(window.autoTradeR1?.enabled()?'live':'idle'):id==='09'?(by('vrBot09TradFi52')?.dataset.running==='1'?'live':'idle'):id==='10'?(by('vietBot10R148')?.dataset.running==='1'?'live':'idle'):(dots[Number(id)-1]?.dataset.phase||'wait');
   const label=({live:'● CHẠY',scan:'● QUÉT',idle:'○ TẮT',error:'! LỖI',wait:'○ CHỜ'})[phase]||'○ CHỜ';
   if(phase==='live'||phase==='scan')count++;
   if(s.textContent!==label)s.textContent=label;
   attr(b,'data-phase',phase);attr(b,'aria-expanded',String(selected===id));
  }
  const title=count+ '/10 đang chạy · PAPER';
  if(status.textContent!==title)status.textContent=title;
 }
 function paint(){
  place();
  const c=by('vr249controls');
  const target=tab==='settings'?settings.id:!selected?'':selected==='08'?'autoTradeR1':selected==='AI'?'vietBrainDockR140':selected==='09'||selected==='10'?'vr249controls':
    tab==='analysis'?'master07entry':tab==='config'?'vr249controls':
    selected==='01'?'main07R1Results':selected==='07'?'bot07Outside18':'vr32results';
  const nextFilter=target==='vr32results'?selected:'';
  if(nextFilter!==filter){filter=nextFilter;filterRows()}
  attr(root,'data-pc-open',target?'1':'0');
  attr(c,'data-pc-selected-bot',selected);
  if(target==='vr249controls'&&c?.dataset.fold1321==='1')by('vr1321fold')?.click();
  for(const card of c?.querySelectorAll('.vr267botCell,#bot07LaunchDock,#vrBot09TradFi52,#vietBot10R148')||[]){
   attr(card,'data-pc-card-visible',(card.id==='bot07LaunchDock'?'07':card.id==='vrBot09TradFi52'?'09':card.id==='vietBot10R148'?'10':card.dataset.botR46)===selected?'1':'0');
  }
  for(const id of [...ids,settings.id]){
   if(id==='master07entry')continue;
   const visible=id===target||(tab==='settings'&&id==='vrConfigSaveR6');
   attr(by(id),'data-pc-drawer-hidden',visible?'0':'1');
  }
  for(const [id,b] of tabRows){
   const hide=!selected||['08','09','10','AI'].includes(selected)||(id==='analysis'&&selected!=='07');
   if(b.hidden!==hide)b.hidden=hide;
   attr(b,'aria-pressed',String(id===tab));
  }
  if(selected==='09'&&by('vrBot09TradFi52')&&!by('vrBot09TradFi52').dataset.pcOpened){by('vrBot09TradFi52').open=true;by('vrBot09TradFi52').dataset.pcOpened='1'}
  if(target==='bot07Outside18'&&by(target)?.dataset.b1320closed==='1')by(target).querySelector('.b1320hide')?.click();
  const host=by('master07entry'),visible=target==='master07entry'&&root.dataset.pcLeft==='1';
  if(host&&!host.hidden&&host.classList.contains('b07hidden19')===visible)window.bot07Visibility19?.(visible);
  attr(cfg,'aria-pressed',String(tab==='settings'));
  attr(leftButton,'aria-pressed',String(root.dataset.pcLeft==='1'));
  attr(focus,'aria-pressed',String(root.dataset.pcLeft==='0'));
  updateStatus();viewerSync?.();
 }
 // Translate old scroll shortcuts into explicit drawer navigation.
 root.addEventListener('click',e=>{
  if(e.target.closest('[data-jump07r497]')){e.preventDefault();e.stopImmediatePropagation();show('07','results')}
  if(e.target.closest('#bot07OpenDock')&&e.isTrusted){selected='07';tab='analysis';drawer.scrollTop=0;requestAnimationFrame(paint)}
  if(e.target.closest('#bot07HideDock,#master07entry [data-close]'))show('07','config');
 },true);
 function refresh(){
  if(!ready&&by('bot07OpenDock')&&typeof window.bot07Charts==='function'&&by('master07entry')){
   ready=true;by('bot07OpenDock').click();
  }
  paint();
 }
 refresh();
 viewerSync=createPcViewer(desk);
 // Reconcile newly mounted controls only. Price ticks must never rebuild the shell.
 let scheduled=false;const observer=new MutationObserver(()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;paint()})});
 observer.observe(root,{childList:true});observer.observe(drawer,{childList:true});
 setInterval(refresh,650);
 return true;
}
function startPc(){if(pcMount())return;let n=0;const t=setInterval(()=>{if(pcMount()||++n>80)clearInterval(t)},150)}

function once(source,from,to){
 if(source.split(from).length!==2)throw Error('PC marker changed: '+from.slice(0,80));
 return source.replace(from,()=>to);
}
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
 const scan="function init219(){const ready=";
 if(html.split(auto).length!==2||html.split(scan).length!==2)throw Error('Legacy PC radar isolation marker missing');
 return html.replace(auto,'/* PC R1.3: no legacy auto-open; explicit V190 toolbar only */').replace(scan,"function init219(){if(document.documentElement.dataset.vrPc==='1')return true;const ready=");
}

export function isolatePcControls(html){
 // Set the PC title before the initial paint and prevent the 2.5s radar update from replacing it.
 html=html.replace(/<title>[^<]*<\/title>/i,'<title>VIET MONITOR PRO · PC R149 · V190</title>');
 html=once(html,"document.title='BINANCE FUTURES MONITOR V2.0.109 | Radar + Candle Scanner';",'');
 // These two original mount routines used to move their nodes back out of the
 // drawer on every refresh. Retain the same controllers and event listeners.
 html=once(html,"const root=document.getElementById('vr1');if(host){if(root&&host.parentNode!==root)",
   "const root=document.getElementById('vrPcDrawerR18')||document.getElementById('vr1');if(host){if(root&&host.parentNode!==root)");
 html=once(html,"function mount(){const grid=document.getElementById('vr249controls');if(grid?.parentNode)",
   "function mount(){if(box.closest('#vrPcDrawerR18'))return;const grid=document.getElementById('vr249controls');if(grid?.parentNode)");
 // Preserve shared signal ownership without affecting scanning or alert routing.
 html=once(html,"push({side:z.side,tf:z.tf,source,node,label,compactKey:",
   "push({side:z.side,tf:z.tf,source,node,label,pcOwners:(z.owners251||[]).map(name=>String(botIDs249.indexOf(name)+1).padStart(2,'0')).join(' '),compactKey:");
 html=once(html,'detail.dataset.signal243=id;', "tr.dataset.pcOwners=x.pcOwners;tr.dataset.pcTf=x.tf.toUpperCase();detail.dataset.signal243=id;");
 // Escape in the chart viewer must not close Bot 07.
 html=once(html,"if(bot07Host)window.bot07Close();else close()","if(!bot07Host)close()");
 // Recompute the native Exchange Flow geometry on click and resize, not just on ticks.
 html=once(html,'function mount196(){const ps=',"window.vrPcFlowLayout=mount196;function mount196(){const ps=");
 html=once(html,"if((!run||symbol!==sym)&&Date.now()>next197)","if((!run||symbol!==sym)&&(requested197!==sym||Date.now()>next197))");
 html=once(html,"b.onclick=()=>{for(const p of window.panes176?.()||[])p.of196=true;auto197=true;next197=0;mount196();window.pcRedraw58?.()}",
   "b.onclick=()=>{const ps=window.panes176?.()||[],on=!ps.some(p=>p.of196);for(const p of ps)p.of196=on;auto197=on;if(!on)clear();next197=0;mount196();window.pcRedraw58?.()}");
 html=once(html,"if(p.of196===undefined)p.of196=innerWidth>=900;mount200(p);",
   "if(p.of196===undefined)p.of196=auto197&&innerWidth>=900&&ps.length===1;mount200(p);");
 return html;
}
export function applyPcDesktopR1(html){
 if(typeof html!=='string'||!html.includes('AUTO TRADE R1.13')||!html.includes('bot07OpenDock')||!html.includes('labFixedScanLogR111'))throw Error('PC base does not match R148 LAB');
 const patched=yieldLegacyPcMounts(html);
 const isolated=isolatePcControls(isolateLegacyPcRadar(patched.html));
 const js=viewerSource(isolated)+'\n'+pcMount.toString()+'\n'+startPc.toString()+"\nif(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startPc,{once:true});else startPc();";
 new Function(js);
 return isolated+'<style id="vrPcDesktopR112">'+pcDesktopCss+'</style><script id="vrPcDesktopScriptR112">'+js+'</script>';
}
