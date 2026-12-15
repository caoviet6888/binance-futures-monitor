// R148.1: second V190 renderer, independent closure, sockets, timers and storage.
function one(s,a,b){if(s.split(a).length!==2)throw Error('V190 marker '+a.slice(0,90));return s.replace(a,()=>b)}
function viewerRuntime(create){
 const originalRedraw=window.pcRedraw58,originalPanes=window.panes176;
 let host=null,viewer=null,resize=null;
 function hide(){if(!viewer)return;const old=viewer;viewer=null;resize?.disconnect();resize=null;old.close();if(host?.open)host.close();host?.remove();host=null;document.documentElement.classList.remove('r148ViewerOpen')}
 function show(raw,tf,split=false){
  const sym=String(raw||'BTCUSDT').trim().toUpperCase().replace(/[\s/-]/g,'');if(!/^[A-Z0-9_]{2,26}(?:USDT)?$/.test(sym))return;
  const symbol=sym.endsWith('USDT')?sym:sym+'USDT';
  try{if(!host){host=document.createElement('dialog');host.id='r148IndependentChart';host.setAttribute('aria-label','Biểu đồ độc lập V190');host.addEventListener('cancel',e=>{e.preventDefault();hide()});document.body.append(host);host.showModal();document.documentElement.classList.add('r148ViewerOpen');viewer=create(host,hide);if(typeof ResizeObserver==='function'){resize=new ResizeObserver(()=>viewer?.redraw());resize.observe(host)}}
  viewer.show(symbol,tf,split);requestAnimationFrame(()=>viewer?.redraw());return true;}catch(e){window.audit176?.('R148.2 viewer',String(e.message||e));if(viewer)hide();else{host?.remove();host=null;document.documentElement.classList.remove('r148ViewerOpen')}const button=document.getElementById('r148ChartOpen');if(button){button.textContent='LỖI MỞ V190 · '+String(e.message||e);button.title=String(e.message||e)}return false;}
 }
 // Native result links and search button go directly to this renderer, not the BOT07 closure.
 window.canvas85Main=(s,t)=>show(s,t);window.canvas85Split=()=>show(document.getElementById('vr200symbol')?.value,'15m',true);
 window.openRadarChart233=(s,t)=>show(s,t);window.openRadarChart233.canvas85=true;
 window.r148IndependentViewer={open:show,close:hide,panes:()=>viewer?.panes()||[]};
 // Global UI drawing helpers remain accessible; the original pane accessor is untouched.
 window.pcRedraw58=()=>{originalRedraw?.();viewer?.redraw()};
 window.panes176=()=>[...(viewer?.panes()||[]),...(originalPanes?.()||[])];
 window.addEventListener('resize',()=>viewer?.redraw());
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&viewer&&!document.querySelector('dialog[open]:not(#r148IndependentChart)')){e.preventDefault();e.stopImmediatePropagation();hide()}},true);
 function mount(){const root=document.getElementById('vr200chartbar')||document.getElementById('vr249controls');if(!root||document.getElementById('r148ChartOpen'))return;const button=document.createElement('button');button.id='r148ChartOpen';button.type='button';button.textContent='BIỂU ĐỒ ĐỘC LẬP · V190';button.onclick=()=>show(document.getElementById('vr200symbol')?.value,document.getElementById('vrtf')?.value||'15m');root.append(button)}
 mount();const obs=new MutationObserver(()=>{if(!document.getElementById('r148ChartOpen'))mount()});obs.observe(document.body,{childList:true,subtree:true});
}
export function applyIndependentChartR1481(html){
 const marker='<script id="mc36js">',start=html.indexOf(marker),end=html.indexOf("document.addEventListener('click',e=>{const b=e.target.closest?.('.mc36launch')",start);
 if(start<0||end<start||html.indexOf('</script>',start)<end)throw Error('V190 renderer boundary');
 let code=html.slice(start+marker.length,end).trim();
 if(!code.startsWith("(()=>{'use strict';"))throw Error('V190 scope');
 code=code.slice("(()=>{".length);
 code=one(code,'window.pcRedraw58=','const redraw=');
 code=one(code,'window.panes176=()=>panes;','');
 code=code.replaceAll("'mc54'","'r148IndependentV190'").replaceAll("'mc42'","'r148IndependentV190'");
 code=code.replaceAll("document.querySelector('#chartInput219')","null"); // no write to scanner controls
 code=one(code,"(null?.value||'BTCUSDT').trim().toUpperCase()","mainSymbol");
 code=one(code,"dl.id='mc43symbols'+i","dl.id='r148ViewerSymbols'+i");
 code=one(code,"tr=bot07TrendReadR7(p,a,Date.now());","tr=bot07TrendReadR7(p,a,Date.now(),'R148VIEW|'+(p.active43||p.symbol.value)+'|'+p.tf.value);");
 code=one(code,"mode=bot07Host?3:embedded?1:([2,3,4].includes(saved42.mode)?saved42.mode:4);","mode=[1,2,3,4].includes(saved42.mode)?saved42.mode:1;");
 code=one(code,"document.querySelector('#radarChartHost20').append(root)}else document.body.append(root)","host.append(root)}else host.append(root)");
 code=one(code,"close();open(true)};root.querySelectorAll('[data-mode]')","hide();};root.querySelectorAll('[data-mode]')");
 // Expose viewer controls, never call bot07Charts or bot07Close.
 const factory="function createR148Viewer(host,hide){"+code+"\nreturn {close,redraw,panes:()=>panes,show(sym,tf,split){mainSymbol=sym;mainTf=frames.includes(tf)?tf:'15m';if(root?.isConnected){const p=panes[0];if(!p)return;const target=split?2:mode;if(target!==mode){mode=target;saved42.mode=target; saved42.panes=[{symbol:sym,tf:mainTf},...panes.slice(1).map(z=>({symbol:z.symbol.value,tf:z.tf.value}))];build();return;}for(const z of (root.querySelector('[data-sync42]').checked?panes:[p])){if(z.symbol.value===sym&&z.tf.value===(z===p?mainTf:z.tf.value))continue;z.symbol.value=sym;z.request114=sym;if(z===p&&z.tf.value!==mainTf){z.tf.value=mainTf;z.tf.dispatchEvent(new Event('change',{bubbles:true}))}else z.reload42()}return}saved42.mode=split?2:1;saved42.sync=false;syncSymbol114='';saved42.panes=[{symbol:sym,tf:mainTf,flags:{DOC:true,TREND:true}}];open(false)}}}";
 // Legacy direct launch and Escape must not close/reuse BOT07 when the independent viewer is present.
 html=one(html,"e.stopImmediatePropagation();open()}},true);let pending=false;function mount(){pending=false;for(const bar of document.querySelectorAll('.pcChart5 .ind219,.hd173full .ind219'))","e.stopImmediatePropagation();if(window.r148IndependentViewer)window.canvas85Split();else open()}},true);let pending=false;function mount(){pending=false;for(const bar of document.querySelectorAll('.pcChart5 .ind219,.hd173full .ind219'))");
 html=one(html,"if(e.key==='Escape'&&root&&!e.defaultPrevented&&!document.querySelector('dialog[open]')){if(bot07Host)","if(e.key==='Escape'&&root&&!document.getElementById('r148IndependentChart')&&!e.defaultPrevented&&!document.querySelector('dialog[open]')){if(bot07Host)");
 const js=factory+'\n('+viewerRuntime.toString()+')(createR148Viewer);';new Function(js);
 const css='#r148ChartOpen{min-height:38px;color:#ffe29b;background:#293b4d;border:1px solid #6786a5}html body #r148IndependentChart[open]{position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;max-width:none!important;max-height:none!important;margin:0!important;border:0!important;color:#dce3ec!important;visibility:visible!important;z-index:2147481900!important;background:#171d26!important;display:flex!important;overflow:hidden!important;padding:env(safe-area-inset-top,0px) 2px env(safe-area-inset-bottom,0px)!important;box-sizing:border-box!important}html body #r148IndependentChart>.mc36{position:relative!important;inset:auto!important;display:flex!important;flex-direction:column!important;width:100%!important;height:100%!important;max-height:100%!important;margin:0!important;padding:0!important;min-width:0!important;overflow:hidden!important;background:#202630!important}html body #r148IndependentChart .mc36top,html body #r148IndependentChart .mc36bar,html body #r148IndependentChart .mc38tools{display:flex!important;flex:0 0 auto!important;overflow:auto hidden!important;white-space:nowrap!important;gap:3px!important}#r148IndependentChart .mc36top>*,#r148IndependentChart .mc36bar>*{flex-shrink:0}html body #r148IndependentChart .mc36grid{display:grid!important;flex:1 1 0!important;min-height:0!important;height:auto!important;overflow:hidden!important}html body #r148IndependentChart .mc36pane{display:flex!important;flex-direction:column!important;min-width:0!important;min-height:0!important;height:100%!important;overflow:hidden!important}html body #r148IndependentChart .mc36pane>canvas:not(.of201volume):not(.of202panel){height:0!important;min-height:0!important;flex:1 1 0!important;max-height:none!important}#r148IndependentChart .mc39read{max-height:75px;overflow:auto;flex-shrink:0}#r148IndependentChart .vr227chartframes{display:flex!important;flex:0 0 auto;overflow-x:auto;flex-wrap:nowrap!important}#r148IndependentChart .mc36top button,#r148IndependentChart .mc36bar button{font-size:11px!important;padding:5px!important;min-height:28px!important}#r148IndependentChart [data-close]{order:-2;position:sticky;left:0;background:#75363d!important;color:white!important;z-index:2}html body #r148IndependentChart::backdrop{background:#171d26}html.vrPasswordModalR6 #r148IndependentChart{visibility:hidden!important;pointer-events:none!important}';
 return html+'<style id="r148IndependentChartStyle">'+css+'</style><script id="r148IndependentChartScript">'+js+'</script>';
}
