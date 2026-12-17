export function mountResultsR172(){
 const names={'02':['macd','MACD CROSS'],'03':['ema','EMA CROSS'],'04':['smartmacd','MACD GIAO CẮT'],'05':['smartema','EMA GIAO CẮT'],'06':['boll','BOLL 20/2.2']};
 function mount(){
  const root=document.getElementById('vr249controls');if(!root)return;
  for(const [num,[id,name]] of Object.entries(names)){
   const cell=root.querySelector('.vr267botCell[data-bot-r46="'+num+'"]');if(!cell)continue;
   if(cell.querySelector('[data-results-r171="'+id+'"]'))continue;
   // Fallback mount via public DOM only; the in-scope renderer subsequently adopts this body.
   const panel=document.createElement('section');panel.dataset.resultsR171=id;
   const button=document.createElement('button');button.type='button';
   const body=document.createElement('div');body.dataset.resultBodyR171=id;
   let open=false;try{open=localStorage.getItem('vietResultsOpenR171:'+id)==='1'}catch{}
   const paint=()=>{body.hidden=!open;body.style.display=open?'':'none';button.textContent=(open?'▼ ĐÓNG':'▶ MỞ')+' BẢNG KẾT QUẢ · '+name;button.setAttribute('aria-expanded',String(open))};
   button.onclick=e=>{e.preventDefault();e.stopPropagation();open=!open;try{localStorage.setItem('vietResultsOpenR171:'+id,open?'1':'0')}catch{}paint()};
   body.textContent='Chờ kết quả của BOT…';panel.append(button,body);cell.append(panel);paint();
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
 const observer=new MutationObserver(mount);observer.observe(document.body||document.documentElement,{childList:true,subtree:true});
}

export function applyResultMountR172(html){
 const one=(a,b)=>{if(html.split(a).length!==2)throw Error('R172 anchor '+a.slice(0,80));html=html.replace(a,()=>b)};
 // Public fallback is adopted by the original in-scope renderer, which clears placeholder once.
 one("if(panel)return panel;","if(panel){const body=panel.lastElementChild;if(body&&!body.querySelector('[data-lane-r165]')&&body.textContent==='Chờ kết quả của BOT…')body.textContent='';return panel;}");
 const css='<style id="r172resultsCSS">html body #vr249controls .vr267botCell>[data-results-r171],html body #vr249controls .vr267botCell>[data-test-r171],html body #vr249controls .vr267botCell>[data-money-r168],html body #vr249controls .vr267botCell>[data-tri-radar]{grid-column:1/-1!important;grid-row:auto!important;order:20!important;display:block!important;min-width:0!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important}html body #vr249controls [data-results-r171]>button{display:block!important;width:100%!important;min-height:44px!important;touch-action:manipulation;background:#253b4b!important;color:#e3f1ff!important;border:1px solid #7899af!important;border-radius:7px!important;font-weight:700!important;white-space:normal!important}html body #vr249controls [data-result-body-r171][hidden]{display:none!important}</style>';
 const js='('+mountResultsR172.toString()+')();';new Function(js);return html+css+'<script id="r172resultsMount">'+js+'</script>';
}