// Additive BOT07 price alerts. Read the existing locked plans; never modify a bot,
// its plan, order state, Telegram switches, or the existing volatility SOS.
export function entrySOS07Plan(sym, row, now) {
  if (!row || row.state !== 'ĐANG ĐƯỢC BỘ LỌC XÁC NHẬN' ||
      !/^[A-Z0-9_]{2,30}USDT$/.test(sym) || !/^\d+[mhd]$/.test(row.tf || '') ||
      !/^[0-9]+-[0-9]+$/.test(String(row.lifeR18 || '')) || ![1, -1].includes(row.side) ||
      ![row.entry, row.tp1, row.sl, row.atr].every(v => Number.isFinite(v) && v > 0) ||
      row.side * (row.tp1 - row.entry) <= 0 || row.side * (row.entry - row.sl) <= 0) return null;
  const span = Number(row.tf.slice(0, -1)) * ({m: 60000, h: 3600000, d: 86400000}[row.tf.slice(-1)] || 0);
  const confirmed = row.confirmedAtR1473 || row.firstAt;
  if (!(span > 0) || !Number.isFinite(confirmed) || confirmed > now + 1000 || now - confirmed >= 5 * span) return null;
  return {sym, tf: row.tf, side: row.side, life: String(row.lifeR18), entry: row.entry,
    tp1: row.tp1, sl: row.sl, tolerance: Math.max(row.entry * 1e-8, .02 * row.atr)};
}

export function entrySOS07Event(plan, live, now) {
  if (!plan || !live || live.sym !== plan.sym || !Number.isFinite(live.price) || live.price <= 0 ||
      !Number.isFinite(live.at) || live.at > now + 1000 || now - live.at > 5000) return null;
  const distance = plan.side * (live.price - plan.entry);
  // Match BOT07's existing Entry zone tolerance; do not change that calculation.
  return distance < -plan.tolerance ? 'BREAK' : Math.abs(distance) <= plan.tolerance ? 'TOUCH' : null;
}

export function entrySOS07Id(plan, event) {
  // The existing SOS relay deduplicates the fourth and fifth ID fields together.
  // Put the complete scenario and event identity in those fields, not in a suffix
  // the relay would ignore. This leaves the Worker and all existing IDs unchanged.
  return ['bot07', 'sos', plan.sym, 'entry_' + plan.tf + '_' + plan.side + '_' + event,
    [plan.life, plan.entry, plan.tp1, plan.sl].join('_')].join(':');
}

export function entrySOS07Message(plan, event, live) {
  const fmt = n => Number(n.toPrecision(10)).toString();
  return plan.sym + '\nR12.1 · BOT 07 · 🚨 SOS ENTRY · ' + (event === 'BREAK' ? 'XUYÊN ENTRY' : 'CHẠM ENTRY') +
    '\n' + plan.tf.toUpperCase() + ' · ' + (plan.side === 1 ? '🟢 LONG' : '🔴 SHORT') +
    '\nENTRY: 🟡 ' + fmt(plan.entry) + '\nGIÁ GHI NHẬN: ' + fmt(live.price) +
    '\nTP1: 🟢 ' + fmt(plan.tp1) + '\nSL: 🔴 ' + fmt(plan.sl) +
    '\nGiờ giá: ' + new Date(live.at).toISOString() +
    '\nCảnh báo giá của kịch bản BOT 07; không xác nhận đã khớp lệnh.';
}

export function createEntrySOS07(host, deps) {
  const flag = 'vrBot07EntrySOS.v1', sentKey = flag + '.sent';
  const pending = new Map(), sent = new Map();
  let wanted = false, verifiedKey = '', observedKey = deps.key(), checking = false;
  let closed = false, busy = false, revision = 0, after = 0, verifyCtl = null, sendCtl = null;
  let detail = '', lastError = '';
  const button = document.createElement('button'), status = document.createElement('small');
  button.type = 'button'; button.dataset.entrySos07 = '1';
  button.title = 'Báo chạm/xuyên Entry của kịch bản hiện hành khi AUTO BOT 07 đang chạy';
  status.dataset.entrySosStatus07 = '1'; status.setAttribute('role', 'status');
  status.style.cssText = 'display:block;flex-basis:100%;white-space:normal;overflow-wrap:anywhere';
  const controls = host.querySelector('.r45switch'); controls.append(button, status);
  const get = key => {try {return localStorage.getItem(key)} catch {return null}};
  const put = (key, value) => {try {localStorage.setItem(key, value)} catch {}};
  function loadSent() {
    try {for (const [id, at] of JSON.parse(get(sentKey) || '[]'))
      if (typeof id === 'string' && id.startsWith('bot07:sos:') && Number.isFinite(at) && Date.now() - at < 30 * 86400000) sent.set(id, at);
    } catch {}
  }
  function saveSent() {
    const cutoff = Date.now() - 30 * 86400000;
    for (const [id, at] of sent) if (at < cutoff) sent.delete(id);
    while (sent.size > 1200) sent.delete(sent.keys().next().value);
    put(sentKey, JSON.stringify([...sent]));
  }
  function paint() {
    const on = wanted && !!verifiedKey && verifiedKey === deps.key();
    button.textContent = '🚨 SOS ENTRY: ' + (checking ? 'ĐANG KIỂM TRA' : on ? 'BẬT' : wanted ? 'LỖI · BẤM TẮT' : 'TẮT');
    button.setAttribute('aria-pressed', String(wanted));
    button.style.background = on ? '#166534' : wanted ? '#92400e' : '#991b1b';
    button.style.color = '#fff';
    status.textContent = lastError || (checking ? 'Đang kiểm tra cấu hình Telegram 07…' :
      !wanted ? 'SOS Entry tắt' : detail || 'Theo dõi Entry · cần AUTO BOT 07 và giá LIVE');
  }
  function disable(persist = true) {
    wanted = false; checking = false; verifiedKey = ''; revision++; pending.clear();
    verifyCtl?.abort(); sendCtl?.abort(); detail = ''; lastError = '';
    if (persist) put(flag, '0'); paint();
  }
  async function request(path, body, key, ctl) {
    const timer = setTimeout(() => ctl.abort(), 16000);
    try {
      const response = await fetch('/relay07/' + path, {method: 'POST', credentials: 'same-origin',
        redirect: 'error', cache: 'no-store', headers: {'Content-Type': 'application/json', 'X-Relay-Key': key},
        body: JSON.stringify(body), signal: ctl.signal});
      let data; try {data = await response.json()} catch {throw Error('Telegram 07 không trả JSON')}
      if (!response.ok || data?.ok !== true) {
        const error = Error(data?.error || 'Telegram 07 HTTP ' + response.status);
        error.status = response.status; error.retry = Number(response.headers.get('Retry-After')) || 15; throw error;
      }
      return data;
    } finally {clearTimeout(timer)}
  }
  async function enable(persist = true) {
    if (closed) return;
    const key = deps.key(), epoch = ++revision;
    wanted = true; checking = true; verifiedKey = ''; lastError = ''; pending.clear(); observedKey = key;
    if (persist) put(flag, '1'); paint();
    verifyCtl?.abort(); const ctl = verifyCtl = new AbortController();
    try {
      if (!/^[a-f0-9]{64}$/i.test(key)) throw Error('Nhập và lưu Relay Key 07 trước khi bật SOS Entry');
      await request('status', {}, key, ctl);
      if (closed || epoch !== revision || !wanted || key !== deps.key()) return;
      verifiedKey = key; detail = 'SOS Entry sẵn sàng · chạm/xuyên chỉ báo một lần mỗi kịch bản';
    } catch (error) {
      if (epoch === revision && !closed) lastError = 'SOS Entry: ' + String(error.message || error);
    } finally {if (epoch === revision) {checking = false; paint()}}
  }
  function plans(st, now) {
    if (!deps.active(st)) return [];
    const sym = st.p.symbol.value;
    if (!deps.selected(sym)) return [];
    const rows = [];
    for (const [key, row] of st.stableR117 || []) {
      if (key !== sym + '|' + row.tf + '|' + row.side || !st.selected.includes(row.tf) || !deps.allowed(row.side, row.tf, sym)) continue;
      const plan = entrySOS07Plan(sym, row, now); if (plan) rows.push(plan);
    }
    return rows;
  }
  function current(item, now) {
    return deps.states().some(st => {
      const plan = item.plan, live = st.priceLive;
      if (st.p.symbol.value !== plan.sym || !deps.active(st) || !deps.selected(plan.sym) ||
          !st.selected.includes(plan.tf) || !deps.allowed(plan.side, plan.tf, plan.sym) ||
          live?.sym !== plan.sym || !Number.isFinite(live.at) || live.at > now + 1000 || now - live.at > 5000 ||
          !Number.isFinite(live.price) || live.price <= 0) return false;
      if (plans(st, now).some(p => entrySOS07Id(p, item.event) === item.id)) return true;
      // A single quote can cross both Entry and SL. Keep the already-observed
      // BREAK warning if that very quote retired the same plan before dispatch.
      const row = st.stableR117?.get(plan.sym + '|' + plan.tf + '|' + plan.side);
      return item.event === 'BREAK' && row?.state === 'HẾT HIỆU LỰC' && row.lifeR18 === plan.life &&
        row.entry === plan.entry && row.tp1 === plan.tp1 && row.sl === plan.sl &&
        Number.isFinite(row.invalidAtR18) && row.invalidAtR18 >= item.at && row.invalidAtR18 <= now &&
        plan.side * (live.price - plan.sl) <= 0;
    });
  }
  function observe(st, now) {
    if (closed) return;
    if (deps.key() !== observedKey) {observedKey = deps.key(); disable(); return}
    if (!wanted || !verifiedKey || checking) return;
    for (const plan of plans(st, now)) {
      const event = entrySOS07Event(plan, st.priceLive, now); if (!event) continue;
      const id = entrySOS07Id(plan, event), breakId = entrySOS07Id(plan, 'BREAK');
      if (id.length > 250 || sent.has(id) || pending.has(id) || event === 'TOUCH' && (sent.has(breakId) || pending.has(breakId))) continue;
      if (event === 'BREAK') pending.delete(entrySOS07Id(plan, 'TOUCH'));
      pending.set(id, {id, plan, event, at: now, text: entrySOS07Message(plan, event, st.priceLive)});
      while (pending.size > 144) pending.delete(pending.keys().next().value);
    }
  }
  async function flush(now) {
    if (closed || !wanted || checking || !verifiedKey || verifiedKey !== deps.key() || busy || now < after) return;
    loadSent();
    for (const [id, item] of pending) if (sent.has(id) || now - item.at > 30000 || !current(item, now)) pending.delete(id);
    const item = pending.values().next().value; if (!item) return;
    const epoch = revision, key = verifiedKey, ctl = sendCtl = new AbortController(); busy = true;
    try {
      const ack = await request('alert', {id: item.id, text: item.text}, key, ctl);
      if (closed || epoch !== revision) return;
      sent.set(item.id, Date.now());
      if (item.event === 'BREAK') sent.set(entrySOS07Id(item.plan, 'TOUCH'), Date.now());
      saveSent(); pending.delete(item.id); lastError = '';
      detail = (ack.duplicate ? 'Đã báo trước đó: ' : 'Đã gửi: ') + item.plan.sym + ' ' + item.plan.tf.toUpperCase() +
        ' ' + (item.plan.side === 1 ? 'LONG' : 'SHORT') + ' · ' + (item.event === 'BREAK' ? 'XUYÊN ENTRY' : 'CHẠM ENTRY');
      deps.log(detail);
    } catch (error) {
      if (closed || epoch !== revision) return;
      lastError = 'SOS Entry: ' + String(error.message || error);
      after = Date.now() + Math.max(15000, Math.min(120000, (error.retry || 15) * 1000));
      if ([400, 401, 403, 503].includes(error.status)) {verifiedKey = ''; pending.clear()}
    } finally {busy = false; after = Math.max(after, Date.now() + 1500); if (!closed) paint()}
  }
  button.onclick = () => wanted ? disable() : void enable();
  const storageChanged = event => {
    if (event.key === flag) {if (event.newValue === '1' && !wanted) void enable(false); else if (event.newValue !== '1') disable(false)}
    else if (event.key === sentKey) loadSent();
  };
  window.addEventListener('storage', storageChanged);
  loadSent(); paint(); if (get(flag) === '1') void enable(false);
  return {observe, flush, stop() {closed = true; revision++; pending.clear(); verifyCtl?.abort(); sendCtl?.abort();
    window.removeEventListener('storage', storageChanged); button.disabled = true; status.textContent = 'BOT 07 đã đóng · SOS Entry dừng';}};
}

export function installEntrySOS07(html) {
  const one = (a, b) => {
    if (html.split(a).length !== 2) throw Error('BOT07 SOS Entry anchor: ' + a.slice(0,100));
    html = html.replace(a, () => b);
  };
  const functions = [entrySOS07Plan, entrySOS07Event, entrySOS07Id, entrySOS07Message, createEntrySOS07].map(fn => fn.toString()).join('\n');
  one(' const outside18=dock18();', ' const outside18=dock18();\n' + functions + `
 const entrySOS07=createEntrySOS07(outside18,{
  key:()=>privateRelay07R4.key(),states:()=>states,active:sosMonitorR123,
  selected:sym=>!![...outside18.querySelectorAll('[data-sos45] input')].find(el=>el.dataset.sym===sym)?.checked,
  allowed:(side,tf,sym)=>!window.b07Allowed1320||window.b07Allowed1320(side,tf,sym),
  log:message=>log18(message)
 });
`);
  one('  if(sosMonitorR123(st)){try{sampleSOS18', "  try{entrySOS07.observe(st,now)}catch(e){console.warn('BOT07 SOS Entry',e)}\n  if(sosMonitorR123(st)){try{sampleSOS18");
  one('  if(!alive()||testBusy07)return;\n  void fairDispatchR124', "  if(!alive()||testBusy07)return;\n  void entrySOS07.flush(Date.now()).catch(e=>console.warn('BOT07 SOS Entry',e));\n  void fairDispatchR124");
  one('stop(){clearInterval(id);clearInterval(relativeTimer);control.remove();', 'stop(){entrySOS07.stop();clearInterval(id);clearInterval(relativeTimer);control.remove();');
  return html;
}
