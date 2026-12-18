(() => {
  'use strict';
  const extension = !!globalThis.chrome?.runtime?.id;
  if (extension && !new URL(location.href).searchParams.has('pc')) return;
  function mount() {
    const root = document.getElementById('vr1');
    if (!root || document.getElementById('vietPC')) return;
    document.documentElement.classList.add('vietPC');
    const nav = document.createElement('nav');
    nav.id = 'vietPC';
    nav.setAttribute('aria-label','Điều hướng máy tính');
    nav.innerHTML = '<strong>VIET <span>MONITOR</span><small>PRO / PC</small></strong>';
    const links = [
      ['Tổng quan','vr1'],['Biểu đồ','vr200chartbar','r148ChartOpen'],
      ['Các bot','vr200grid','vr1'],['BOT 07','bot07Outside18','main07R1Results'],
      ['BOT 09','vrBot09TradFi52'],['BOT 10','vietBot10R148'],
      ['AI phân tích','vietBrainDockR140','vietSuperBrainR138'],
      ['BOT TRADE','autoTradeLaunchR11','autoTradeR1'],
      ['Khóa màn hình','vrGlobalLockBarR6']
    ];
    for (const [label,...ids] of links) {
      const button = document.createElement('button');
      button.type='button';
      button.textContent=label;
      button.onclick=()=>{
        const target=ids.map(id=>document.getElementById(id)).find(el=>el && el.getClientRects().length);
        if (!target) {status.textContent='Chưa hiển thị • '+label;return}
        status.textContent='';
        nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
        button.setAttribute('aria-current','location');
        target.scrollIntoView({block:'start'});
        target.animate?.([{outline:'2px solid #40dbb0'},{outline:'2px solid transparent'}],1200);
      };
      nav.append(button);
    }
    const compact=document.createElement('button');
    compact.type='button';compact.textContent='Thu gọn';
    compact.onclick=()=>{
      const mini=document.documentElement.classList.toggle('pcMini');
      compact.textContent=mini?'☰':'Thu gọn';
      compact.setAttribute('aria-label',mini?'Mở thanh điều hướng':'Thu gọn');
    };
    const status=document.createElement('output');
    nav.append(status,compact);
    root.prepend(nav);
    if (!document.title.endsWith(' · PC')) document.title+=' · PC';
  }
  mount();
  let ticks=0;
  const timer=setInterval(()=>{mount();if(++ticks>=60||document.getElementById('vietPC'))clearInterval(timer)},500);
})();
