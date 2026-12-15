// R140 visibility repair only; no scan, execution, credentials or Telegram changes.
export function brainDockBrowser(){
 let dock=null,shortcut=null;
 function make(){
  const d=document.createElement('section');d.id='vietBrainDockR140';d.setAttribute('aria-label','SUPER BRAIN');d.innerHTML='<header><strong>VIET ROBOT R148 · BOT10 DIVERGENCE PILOT · BOT10 R1.6.1 STABILITY + TRADE PAPER</strong><small data-brain-state role="status">Đang kiểm tra bộ não...</small></header><div data-brain-controls><button type="button" data-open-brain="vietSuperBrainR138">PHÂN TÍCH AI</button><button type="button" data-open-brain="vietOrderFlowR139">ORDER FLOW / HEATMAP</button></div><div data-brain-panels></div>';
  for(const b of d.querySelectorAll('[data-open-brain]'))b.onclick=()=>open(b.dataset.openBrain,false);
  return d;
 }
 function open(id,jump){mount();const el=document.getElementById(id);if(!el)return;el.open=!el.open||jump;const button=dock.querySelector('[data-open-brain="'+id+'"]');if(button)button.setAttribute('aria-expanded',String(el.open));if(jump)try{dock.scrollIntoView({block:'start',behavior:'auto'})}catch{}}
 function mount(){
  const root=document.getElementById('vrPcDrawerR18')||document.getElementById('vr1'),trade=document.getElementById('autoTradeR1'),host=root||trade?.parentElement||document.body;if(!host)return;
  if(!dock)dock=make();
  if(trade?.parentNode===host){if(dock.nextElementSibling!==trade)trade.before(dock);}else if(dock.parentNode!==host)host.prepend(dock);
  const panels=dock.querySelector('[data-brain-panels]');
  let count=0;
  for(const id of ['vietSuperBrainR138','vietOrderFlowR139']){
   const p=document.getElementById(id),b=dock.querySelector('[data-open-brain="'+id+'"]');
   if(p){count++;if(p.parentNode!==panels)panels.append(p);b.disabled=false;b.setAttribute('aria-expanded',String(p.open));}else b.disabled=true;
  }
  const t=count===2&&window.vietSuperBrainR138&&window.vietOrderFlowR139?'2/2 bộ phân tích đã nạp · chỉ nhận kịch bản · Worker tự tải dữ liệu':'Đang nạp '+count+'/2 bộ phân tích';
  const status=dock.querySelector('[data-brain-state]');if(status.textContent!==t)status.textContent=t;
  if(trade&&(!shortcut||shortcut.parentNode!==trade)){
   if(!shortcut){shortcut=document.createElement('div');shortcut.id='vietBrainShortcutR140';shortcut.innerHTML='<button type="button" data-short-brain>MỞ SUPER BRAIN · R147.2</button><button type="button" data-short-flow>HEATMAP / OFI</button>';shortcut.querySelector('[data-short-brain]').onclick=()=>open('vietSuperBrainR138',true);shortcut.querySelector('[data-short-flow]').onclick=()=>open('vietOrderFlowR139',true);}
   const h=trade.querySelector('h3');if(h)h.after(shortcut);else trade.prepend(shortcut);
  }
 }
 function init(){mount();setInterval(mount,2000);}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
}
export function applyBrainDockR140(html){
 for(const marker of ['id="vietSuperBrainR138Script"','id="vietOrderFlowR139Script"'])if(!html.includes(marker))throw Error('R140 missing '+marker);
 const js='('+brainDockBrowser.toString()+')();';new Function(js);
 return html+'<style id="vietBrainDockStyleR140">html body #vietBrainDockR140{display:block!important;visibility:visible!important;position:relative!important;grid-column:1/-1!important;box-sizing:border-box;max-width:100%;min-width:0;margin:8px 0;padding:9px;border:1px solid #4fb6a1;border-radius:9px;background:#162a30;color:#d5f8ee;font:13px system-ui}#vietBrainDockR140 header{display:grid;gap:4px}#vietBrainDockR140 header strong{font-size:14px;color:#c1f8e3}#vietBrainDockR140 header small{font-size:11px;line-height:1.4;color:#a7c9c6}#vietBrainDockR140 [data-brain-controls],#vietBrainShortcutR140{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin:6px 0}#vietBrainDockR140 button,#vietBrainShortcutR140 button{min-width:0;min-height:36px;border:1px solid #5aa99c;border-radius:5px;background:#24463f;color:#def9f0;font-size:11px;white-space:normal;overflow-wrap:anywhere;touch-action:manipulation}#vietBrainDockR140 button:disabled{opacity:.5}#vietBrainDockR140 details{margin-top:5px;background:#17232d;color:#e2eaf0}#vietBrainDockR140 details>summary{cursor:pointer;min-height:24px;color:#c5e9df}#vietBrainDockR140 details:not([open])>:not(summary){display:none!important}</style><script id="vietBrainDockR140Script">'+js+'</script>';
}
