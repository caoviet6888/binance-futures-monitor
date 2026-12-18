(() => {
  'use strict';
  const by = id => document.getElementById(id);
  function install() {
    if (by('v182Menu')) return;
    const list = [
      ['all','Tất cả','vr1'], ['config','Cấu hình chung','vrConfigSaveR6'],
      ['01','Bot chính'], ['02','MACD Cross'], ['03','EMA Cross'],
      ['04','MACD giao cắt'], ['05','EMA giao cắt'], ['06','Bollinger'],
      ['07','Đọc biểu đồ','bot07LaunchDock'], ['08','Trade Paper','autoTradeR1'],
      ['09','TradFi','vrBot09TradFi52'], ['10','RSI phân kỳ','vietBot10R148'],
      ['ai','AI / Super Brain','vietBrainDockR140'], ['radar','Radar','main07R1Results'],
      ['chart','Biểu đồ V190','vr200chartbar']
    ];
    const menu = document.createElement('aside');
    menu.id='v182Menu';
    const ui=menu.attachShadow({mode:'open'});
    ui.innerHTML=`<style>
      *{box-sizing:border-box}section{background:#101923;border-right:1px solid #2a3946;height:100%;overflow:auto;scrollbar-width:thin;scrollbar-color:#364856 transparent;padding:12px 9px;font:14px 'Segoe UI',Arial,sans-serif;color:#dbe8f4}
      header{padding:7px 8px 16px;font-weight:800;letter-spacing:.6px}header span{color:#55dbb8}
      small{display:block;color:#91a7bc;letter-spacing:1.3px;margin-top:5px;font-size:11px}
      button{appearance:none;display:flex;align-items:center;gap:10px;padding:8px 10px;min-height:clamp(33px,4.6vh,45px);margin:2px 0;color:inherit;width:100%;border:0;border-radius:6px;font:600 13px 'Segoe UI',Arial,sans-serif;text-align:left;background:transparent;cursor:pointer}
      button:hover{background:#203043}button[aria-pressed=true]{background:#163933;box-shadow:inset 3px 0 #54e4b9;color:#77efce}
      button:focus-visible{outline:2px solid #7ee6ce}b{font:600 12px monospace;color:#96b0cc}
      hr{margin:9px;border:0;border-top:1px solid #2a3946}output{font-size:12px;color:#ffcf89}
      :host([compact]) section{padding:6px}:host([compact]) section>*:not(#fold){display:none}
    </style><section><header>VIET <span>MONITOR</span><small>R182.2 · PC</small></header></section>`;
    const pane=ui.querySelector('section'), status=document.createElement('output');
    function select(key,target) {
      const bot=/^\d{2}$/.test(key);
      const node=target ? by(target) : document.querySelector('#vr249controls .vr267botCell[data-bot-r46="'+key+'"]');
      if (!node){status.textContent='Bảng chưa tải xong';return}
      status.textContent='';
      const group=by('vr249controls');
      if(group) {
        if(bot && !['08'].includes(key)) group.dataset.pick182=key;
        else delete group.dataset.pick182;
      }
      ui.querySelectorAll('[data-key]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===key)));
      if (key==='09')node.open=true;
      if (key==='08'&&node.querySelector('[data-trade-panel-r182]')?.hidden)node.querySelector('[data-trade-toggle-r182]')?.click();
      if (key==='chart'){
        const open=by('r148ChartOpen');
        if(open){open.click();return}
      }
      if (bot && +key<=6) {
        const config=node.querySelector('details.vr1321config');
        if(config)config.open=true;
        const frames=node.querySelector('details.vr273frames:not(.vr274groupPicker)');
        if(frames && key!=='01')frames.open=true;
      }
      if(key==='all'){window.scrollTo(0,0);return}
      requestAnimationFrame(()=>node.scrollIntoView({block:'start',behavior:'instant'}));
    }
    for(const [key,label,id] of list){
      if(['01','ai'].includes(key))pane.append(document.createElement('hr'));
      const button=document.createElement('button');
      button.type='button';button.dataset.key=key;
      button.setAttribute('aria-pressed',String(key==='all'));
      if(/^\d/.test(key)){const n=document.createElement('b');n.textContent=key;button.append(n)}
      button.append(label);button.onclick=()=>select(key,id);pane.append(button);
    }
    const fold=document.createElement('button');fold.type='button';fold.id='fold';fold.textContent='‹  Thu gọn';
    fold.onclick=()=>{const compact=menu.toggleAttribute('compact');fold.textContent=compact?'☰':'‹  Thu gọn';fold.setAttribute('aria-label',compact?'Mở danh sách bot':'Thu gọn')};
    pane.append(status,fold);document.body.append(menu);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();
