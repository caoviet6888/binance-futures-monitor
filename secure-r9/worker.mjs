// R9 protected application host. No production secrets are in this file.
const enc=new TextEncoder(), COOKIE='__Host-vr9', TTL=7*86400;
const base={'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
const res=(s,status=200,headers={})=>new Response(s,{status,headers:{...base,...headers}});
const json=(x,status=200,headers={})=>res(JSON.stringify(x),status,{'Content-Type':'application/json; charset=utf-8',...headers});
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
async function eq(a,b){const [x,y]=await Promise.all([crypto.subtle.digest('SHA-256',enc.encode(String(a))),crypto.subtle.digest('SHA-256',enc.encode(String(b)))]);let d=0;for(let i=0;i<32;i++)d|=new Uint8Array(x)[i]^new Uint8Array(y)[i];return d===0}
function configured(env){return typeof env.APP_PASSWORD==='string'&&env.APP_PASSWORD.length>=12&&/^[a-f0-9]{64}$/i.test(env.APP_SESSION_KEY||'')&&env.AUTH_LIMIT&&env.ASSETS}
async function mac(env,s){const k=await crypto.subtle.importKey('raw',enc.encode(env.APP_SESSION_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign']);return hex(await crypto.subtle.sign('HMAC',k,enc.encode(s)))}
async function token(env){const exp=Math.floor(Date.now()/1000)+TTL,nonce=hex(crypto.getRandomValues(new Uint8Array(16))),value=exp+'.'+nonce;return value+'.'+await mac(env,value)}
async function session(req,env){const v=(req.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='))?.slice(COOKIE.length+1)||'';if(!/^\d{10}\.[a-f0-9]{32}\.[a-f0-9]{64}$/.test(v))return false;const [exp,nonce,sig]=v.split('.'),now=Math.floor(Date.now()/1000);return +exp>now&&+exp<=now+TTL+60&&await eq(sig,await mac(env,exp+'.'+nonce))}
const cookie=v=>COOKIE+'='+v+'; Path=/; Max-Age='+TTL+'; HttpOnly; Secure; SameSite=Strict';
const login=(msg='',status=200)=>{const nonce=hex(crypto.getRandomValues(new Uint8Array(32)));return res('<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>VIET ROBOT · R9</title><style>body{background:#111820;color:#e6edf5;font:16px system-ui;margin:0;display:grid;place-items:center;min-height:100vh}form{width:min(86vw,400px);box-sizing:border-box;padding:28px;border:1px solid #46596b;border-radius:16px;background:#19232d}h1{font-size:23px;color:#f5ce74}input,button{box-sizing:border-box;width:100%;font-size:16px;padding:13px;border-radius:8px;margin-top:12px}button{background:#e5c36c;color:#15202a;font-weight:700}p{line-height:1.5}</style><form method="post" action="/login"><input type="hidden" name="csrf" value="'+nonce+'"><h1>🔒 VIET ROBOT · R9</h1><p>Nhập mật khẩu hệ thống để truy cập 7 bot.</p><label>Mật khẩu<input type="password" name="password" autocomplete="current-password" maxlength="256" required autofocus></label><button>ĐĂNG NHẬP</button><p role="alert">'+msg+'</p></form></html>',status,{'Content-Type':'text/html; charset=utf-8','Referrer-Policy':'same-origin','Set-Cookie':'__Host-vr9csrf='+nonce+'; Path=/; Max-Age=600; HttpOnly; Secure; SameSite=Strict','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"})};
async function limited(req,env){const key=req.headers.get('CF-Connecting-IP')||'unknown';return !(await env.AUTH_LIMIT.limit({key})).success}
function postOK(req,url){return req.method==='POST'&&req.headers.get('Origin')===url.origin}
async function readBody(req){const len=Number(req.headers.get('Content-Length')||0);if(len>8192)throw Error('large');const body=await req.text();if(body.length>8192)throw Error('large');return body}

export function signalIdentity(data){
 const rawId=String(data?.id||'');
 if(rawId.startsWith('bot07:research164:')){
  const m=/^bot07:research164:([A-Z0-9_]{2,30}USDT):(1m|3m|5m|15m|30m|1h|2h|4h|6h|8h|12h|1d):(-?1):(WATCH|NEW|NEAR|TOUCH|CONFIRMED|CANCEL|SOS):([a-f0-9]{8})$/.exec(rawId);
  const body=String(data?.text||'');
  if(!m||!body.startsWith(m[1]+'\nR16.4 · '+m[2].toUpperCase()+' · '+(m[3]==='1'?'🟢 LONG':'🔴 SHORT')+' · '+m[4]+'\n')||!body.includes('🟡 Entry ')||!body.includes('🔴 SL ')||!body.includes('Mã '+m[5]+'\n')||!body.includes('Cảnh báo nghiên cứu · không xác nhận khớp lệnh.')||(['WATCH','NEW','NEAR','TOUCH'].includes(m[4])&&!body.includes('CHƯA XÁC NHẬN ENTRY')))return {error:'Cảnh báo R16.4 sai định dạng'};
  return {kind:'plan',key:'research164|'+rawId};
 }
 if(rawId.startsWith('bot07:regime164:')){
  const m=/^bot07:regime164:([A-Z0-9_]{2,30}USDT):(1m|3m|5m|15m|30m|1h|2h|4h|6h|8h|12h|1d):(NARROW|EXPANSION|BREAKOUT|RETEST|FALSE_BREAK):(-?1|0):([0-9]{1,13})$/.exec(rawId);
  const body=String(data?.text||'');
  if(!m||!body.startsWith(m[1]+'\nR16.4 · '+m[3]+' · '+m[2].toUpperCase()+' · ')||!body.includes('Cảnh báo trạng thái · không phải tín hiệu Entry.'))return {error:'Cảnh báo trạng thái R16.4 sai định dạng'};
  return {kind:'plan',key:'regime164|'+rawId};
 }
 if(rawId.startsWith('bot07:research163:')){
  const m=/^bot07:research163:([A-Z0-9_]{2,30}USDT):(1m|3m|5m|15m|30m|1h|2h|4h|6h|8h|12h|1d):(-?1):(SCALP|SWING):(WATCH|CONFIRMED|UPDATE|SOS|CANCEL):([0-9]{1,13})$/.exec(rawId);
  const body=String(data?.text||'');
  if(!m||!body.startsWith(m[1]+'\nR16.3 · '+m[2].toUpperCase()+' · '+(m[3]==='1'?'🟢 LONG':'🔴 SHORT')+' · '+m[4]+' · '+m[5])||!body.includes('🟡 Entry ')||!body.includes('🔴 SL ')||!body.includes('Cảnh báo nghiên cứu · không xác nhận khớp lệnh.'))return {error:'Cảnh báo R16.3 sai định dạng'};
  return {kind:'plan',key:'research163|'+rawId};
 }
 if(rawId.startsWith('bot07:regime163:')){
  const m=/^bot07:regime163:([A-Z0-9_]{2,30}USDT):(1m|3m|5m|15m|30m|1h|2h|4h|6h|8h|12h|1d):(NARROW|EXPANSION|BREAKOUT|RETEST|FALSE_BREAK):(-?1|0):([0-9]{1,13})$/.exec(rawId);
  const body=String(data?.text||'');
  if(!m||!body.startsWith(m[1]+'\nR16.3 · '+m[3]+' · '+m[2].toUpperCase()+' · ')||!body.includes('Cảnh báo trạng thái · không phải tín hiệu Entry.'))return {error:'Cảnh báo trạng thái R16.3 sai định dạng'};
  return {kind:'plan',key:'regime163|'+rawId};
 }
 if(rawId.startsWith('bot07:research162:')){
  const m=/^bot07:research162:([A-Z0-9_]{2,30}USDT):(1m|3m|5m|15m|30m|1h|2h|4h|6h|8h|12h|1d):(-?1):(SCALP|SWING):(WATCH|CONFIRMED|UPDATE|SOS|CANCEL):([0-9]{1,13})$/.exec(rawId);
  const body=String(data?.text||'');
  if(!m||!body.startsWith(m[1]+'\nR16.2 · '+m[2].toUpperCase()+' · '+(m[3]==='1'?'🟢 LONG':'🔴 SHORT')+' · '+m[4]+' · '+m[5])||!body.includes('🟡 Entry ')||!body.includes('🔴 SL ')||!body.includes('Cảnh báo nghiên cứu · không xác nhận khớp lệnh.'))return {error:'Cảnh báo R16.2 sai định dạng'};
  return {kind:'plan',key:'research162|'+rawId};
 }
 if(rawId.startsWith('bot07:regime162:')){
  const m=/^bot07:regime162:([A-Z0-9_]{2,30}USDT):(1m|3m|5m|15m|30m|1h|2h|4h|6h|8h|12h|1d):(NARROW|EXPANSION|BREAKOUT|RETEST|FALSE_BREAK):(-?1|0):([0-9]{1,13})$/.exec(rawId);
  const body=String(data?.text||'');
  if(!m||!body.startsWith(m[1]+'\nR16.2 · '+m[3]+' · '+m[2].toUpperCase()+' · ')||!body.includes('Cảnh báo trạng thái · không phải tín hiệu Entry.'))return {error:'Cảnh báo trạng thái R16.2 sai định dạng'};
  return {kind:'plan',key:'regime162|'+rawId};
 }
 if(rawId.startsWith('bot07:research161:')){
  const m=/^bot07:research161:([A-Z0-9_]{2,30}USDT):(1m|3m|5m|15m|30m|1h|2h|4h|6h|8h|12h|1d):(-?1):(SCALP|SWING):(WATCH|CONFIRMED|UPDATE|SOS|CANCEL):([0-9]{1,13})$/.exec(rawId);
  const body=String(data?.text||'');
  if(!m||!body.startsWith(m[1]+'\nR16.1 · '+m[2].toUpperCase()+' · '+(m[3]==='1'?'🟢 LONG':'🔴 SHORT')+' · '+m[4]+' · '+m[5])||!body.includes('🟡 Entry ')||!body.includes('🔴 SL ')||!body.includes('Cảnh báo nghiên cứu · không xác nhận khớp lệnh.'))return {error:'Cảnh báo R16.1 sai định dạng'};
  return {kind:'plan',key:'research161|'+rawId};
 }
 if(rawId.startsWith('bot07:regime161:')){
  const m=/^bot07:regime161:([A-Z0-9_]{2,30}USDT):(1m|3m|5m|15m|30m|1h|2h|4h|6h|8h|12h|1d):(NARROW|EXPANSION|BREAKOUT|RETEST|FALSE_BREAK):(-?1|0):([0-9]{1,13})$/.exec(rawId);
  const body=String(data?.text||'');
  if(!m||!body.startsWith(m[1]+'\nR16.1 · '+m[3]+' · '+m[2].toUpperCase()+' · ')||!body.includes('Cảnh báo trạng thái · không phải tín hiệu Entry.'))return {error:'Cảnh báo trạng thái R16.1 sai định dạng'};
  return {kind:'plan',key:'regime161|'+rawId};
 }
 if(rawId.startsWith('bot07:research160:')){
  const m=/^bot07:research160:([A-Z0-9_]{2,30}USDT):(1m|3m|5m|15m|30m|1h|2h|4h|6h|8h|12h|1d):(-?1):(SCALP|SWING):(WATCH|CONFIRMED|UPDATE|SOS|CANCEL):([0-9]{1,13})$/.exec(rawId);
  const body=String(data?.text||'');
  if(!m||!body.startsWith(m[1]+'\nR16.0 · '+m[2].toUpperCase()+' · '+(m[3]==='1'?'🟢 LONG':'🔴 SHORT')+' · '+m[4]+' · '+m[5])||!body.includes('🟡 Entry ')||!body.includes('🔴 SL ')||!body.includes('Cảnh báo nghiên cứu · không xác nhận khớp lệnh.'))return {error:'Cảnh báo R16.0 sai định dạng'};
  return {kind:'plan',key:'research160|'+rawId};
 }
 if(rawId.startsWith('bot07:regime160:')){
  const m=/^bot07:regime160:([A-Z0-9_]{2,30}USDT):(1m|3m|5m|15m|30m|1h|2h|4h|6h|8h|12h|1d):(NARROW|EXPANSION|BREAKOUT|RETEST|FALSE_BREAK):(-?1|0):([0-9]{1,13})$/.exec(rawId);
  const body=String(data?.text||'');
  if(!m||!body.startsWith(m[1]+'\nR16.0 · '+m[3]+' · '+m[2].toUpperCase()+' · ')||!body.includes('Cảnh báo trạng thái · không phải tín hiệu Entry.'))return {error:'Cảnh báo trạng thái R16.0 sai định dạng'};
  return {kind:'plan',key:'regime160|'+rawId};
 }
 if(rawId.startsWith('bot07:regime151:')){
  const m=/^bot07:regime151:([A-Z0-9_]{2,30}USDT):(NARROW|EXPANSION|BREAKOUT|RETEST|FALSE_BREAK):(-?1|0):([0-9]{1,13})$/.exec(rawId);
  const body=String(data?.text||'');
  if(!m||!body.startsWith(m[1]+'\nR15.1 · '+m[2]+' · ')||!body.includes('Cảnh báo trạng thái · không phải tín hiệu Entry.'))return {error:'Cảnh báo trạng thái R15.1 sai định dạng'};
  return {kind:'plan',key:'regime151|'+rawId};
 }
 if(rawId.startsWith('bot07:research151:')){
  const m=/^bot07:research151:([A-Z0-9_]{2,30}USDT):(SCALP|SWING):(-?1):(WATCH|CONFIRMED|UPDATE|SOS|CANCEL):([0-9]{1,13})$/.exec(rawId);
  const body=String(data?.text||'');
  if(!m||!body.startsWith(m[1]+'\nR15.1 · '+m[2]+' · '+m[4]+' · ')||!body.includes(m[3]==='1'?'🟢 LONG':'🔴 SHORT')||!body.includes('🟡 Entry ')||!body.includes('🔴 SL ')||!body.includes('Cảnh báo nghiên cứu · không xác nhận khớp lệnh.'))return {error:'Cảnh báo nghiên cứu R15.1 sai định dạng'};
  return {kind:'plan',key:'research151|'+rawId};
 }
 if(rawId.startsWith('bot07:research150:')){
  const m=/^bot07:research150:([A-Z0-9_]{2,30}USDT):(SCALP|SWING):(-?1):(WATCH|CONFIRMED|UPDATE|SOS|CANCEL):([0-9]{1,13})$/.exec(rawId);
  const body=String(data?.text||'');
  if(!m||!body.startsWith(m[1]+'\nR15.0 · '+m[2]+' · '+m[4]+' · ')||!body.includes(m[3]==='1'?'🟢 LONG':'🔴 SHORT')||!body.includes('🟡 Entry ')||!body.includes('🔴 SL ')||!body.includes('Cảnh báo nghiên cứu · không xác nhận khớp lệnh.'))return {error:'Cảnh báo nghiên cứu R15.0 sai định dạng'};
  return {kind:'plan',key:'research150|'+rawId};
 }
 if(rawId.startsWith('bot07:research144:')){
  const m=/^bot07:research144:([A-Z0-9_]{2,30}USDT):(SCALP|SWING):(-?1):(WATCH|CONFIRMED|UPDATE|SOS|CANCEL):([0-9]{1,13})$/.exec(rawId);
  const body=String(data?.text||'');
  if(!m||!body.startsWith(m[1]+'\nR14.4 · '+m[2]+' · '+m[4]+' · ')||!body.includes(m[3]==='1'?'🟢 LONG':'🔴 SHORT')||!body.includes('🟡 Entry ')||!body.includes('🔴 SL ')||!body.includes('Cảnh báo nghiên cứu · không xác nhận khớp lệnh.'))return {error:'Cảnh báo nghiên cứu R14.4 sai định dạng'};
  return {kind:'plan',key:'research144|'+rawId};
 }
 if(rawId.startsWith('bot07:research143:')){
  const m=/^bot07:research143:([A-Z0-9_]{2,30}USDT):(SCALP|SWING):(-?1):(WATCH|CONFIRMED|UPDATE|SOS|CANCEL):([0-9]{1,13})$/.exec(rawId);
  const body=String(data?.text||'');
  if(!m||!body.startsWith(m[1]+'\nR14.3 · '+m[2]+' · '+m[4]+' · ')||!body.includes(m[3]==='1'?'🟢 LONG':'🔴 SHORT')||!body.includes('🟡 Entry ')||!body.includes('🔴 SL ')||!body.includes('Cảnh báo nghiên cứu · không xác nhận khớp lệnh.'))return {error:'Cảnh báo nghiên cứu R14.3 sai định dạng'};
  return {kind:'plan',key:'research143|'+rawId};
 }
 if(rawId.startsWith('bot07:research142:')){
  const m=/^bot07:research142:([A-Z0-9_]{2,30}USDT):(SCALP|SWING):(-?1):(WATCH|CONFIRMED|UPDATE|SOS|CANCEL):([0-9]{1,13})$/.exec(rawId);
  const body=String(data?.text||'');
  if(!m||!body.startsWith(m[1]+'\nR14.2 · '+m[2]+' · '+m[4]+' · ')||!body.includes(m[3]==='1'?'🟢 LONG':'🔴 SHORT')||!body.includes('🟡 Entry ')||!body.includes('🔴 SL ')||!body.includes('Cảnh báo nghiên cứu · không xác nhận khớp lệnh.'))return {error:'Cảnh báo nghiên cứu R14.2 sai định dạng'};
  return {kind:'plan',key:'research142|'+rawId};
 }
 if(rawId.startsWith('bot07:research141:')){
  const m=/^bot07:research141:([A-Z0-9_]{2,30}USDT):(1m|3m|5m|15m|30m|1h|2h|4h|6h|8h|12h|1d):(-?1):(notice|update|sos):([0-9]{1,13})$/.exec(rawId);
  const body=String(data?.text||'');
  if(!m||!body.startsWith(m[1]+'\nR14.1 · ')||!body.includes(m[2].toUpperCase()+' · '+({notice:'CẢNH BÁO',update:'UPDATE',sos:'SOS'}[m[4]]))||!body.includes(m[3]==='1'?'🟢 LONG':'🔴 SHORT')||!body.includes('🟡 Entry ')||!body.includes('🔴 SL ')||!body.includes(m[4]==='sos'?'Kịch bản nghiên cứu mất hiệu lực.':'Cảnh báo nghiên cứu có điều kiện; không xác nhận khớp lệnh.'))return {error:'Cảnh báo nghiên cứu R14.1 sai định dạng'};
  return {kind:'plan',key:'research141|'+rawId};
 }

 const m=/^(bot07|main07):(plan|entry|sos):([A-Z0-9_]{2,30}USDT):([^:]+):([^:]+):?.*$/.exec(String(data?.id||''));
 if(!m)return null;
 const [,scope,kind,sym,tf,side]=m,text=String(data?.text||'');
 if(!text.includes('R12.1 · '))return {error:'Phiên robot cũ · mở lại R12.1 để nhận tin Telegram đúng định dạng'};
 if(kind==='sos')return {kind,key:'sos|'+sym+'|'+tf+'|'+side};
 if(!/^\d+[mhd]$/.test(tf)||!/^(-?1)$/.test(side))return {error:'Khung hoặc chiều tín hiệu không hợp lệ'};
 const n=text.match(/^ENTRY:\s*🟡\s*([0-9][0-9.eE+-]*)[ \t]*$/m),entry=Number(n?.[1]);
 if(!(Number.isFinite(entry)&&entry>0)||!/^HT /m.test(text)||!/^KC /m.test(text)||!/^CVD20 /m.test(text)||/^MACD |^RSI /m.test(text))return {error:'Tin tín hiệu thiếu Entry / HT / KC / CVD hoặc sai định dạng R12.1'};
 return {kind,key:[sym,tf,side,String(entry)].join('|')};
}

async function forwardRelay(env,key,path,body){
  try{const u='https://viet-robot-alert.trump6888.workers.dev'+path.slice(6),request=new Request(u,{method:'POST',headers:{'Content-Type':'application/json','X-Relay-Key':key,'Origin':'https://caoviet6888.github.io'},body,redirect:'manual',signal:AbortSignal.timeout(16000)}),r=await env.TELEGRAM_RELAY.fetch(request);if(r.status>=300&&r.status<400)return json({ok:false,error:'Relay chuyển hướng HTTP '+r.status},502);const raw=await r.text();try{JSON.parse(raw)}catch{return json({ok:false,error:'Relay trả dữ liệu không hợp lệ · HTTP '+r.status},502)}return res(raw,r.status,{'Content-Type':'application/json; charset=utf-8'})}catch(e){const kind=e?.name==='TypeError'?'TYPE':e?.name==='TimeoutError'||e?.name==='AbortError'?'TIMEOUT':'RUNTIME';return json({ok:false,code:'RELAY_'+kind,error:'Kết nối nội bộ Telegram Relay lỗi '+kind},502)}
}


export class SignalGuardR121{
 constructor(ctx,env){this.ctx=ctx;this.env=env}
 async fetch(req){
  const body=await req.text(),data=JSON.parse(body),sig=signalIdentity(data),key=req.headers.get('X-Relay-Key')||'';
  if(!sig||sig.error)return json({ok:false,error:'Invalid signal guard request'},400);
  const now=Date.now(),ttl=86400000,storage=this.ctx.storage,kind=sig.kind;
  const decision=await storage.transaction(async tx=>{
   const old=await tx.get('state')||{},state={};
   for(const k of ['plan','entry','sos'])if(old[k]?.until>now)state[k]=old[k];
   const check=state[kind]||(kind==='plan'?state.entry:null);
   if(check)return check.status==='sent'?'DUP':check.status==='pending'?'BUSY':'UNKNOWN';
   if(Object.values(state).some(r=>r.status==='pending'))return 'BUSY';
   state[kind]={status:'pending',until:now+ttl};await tx.put('state',state);return 'SEND';
  });
  if(decision==='DUP')return json({ok:true,duplicate:true});
  if(decision==='BUSY')return json({ok:false,error:'Telegram đang xử lý cùng Entry · không gửi trùng'},409);
  if(decision==='UNKNOWN')return json({ok:false,error:'Kết quả gửi trước chưa xác định · tạm khóa Entry để tránh tin trùng'},409);
  await storage.setAlarm(now+ttl);
  const response=await forwardRelay(this.env,key,'/relay/alert',body);
  let payload;try{payload=await response.clone().json()}catch{}
  await storage.transaction(async tx=>{
   const state=await tx.get('state')||{};
   if(response.ok&&payload?.ok===true)state[kind]={status:'sent',until:now+ttl};
   else if([400,401,403,404,405,413,415,429].includes(response.status))delete state[kind];
   else state[kind]={status:'unknown',until:now+ttl};
   await tx.put('state',state);
  });
  return response;
 }
 async alarm(){
  const storage=this.ctx.storage,now=Date.now();await storage.transaction(async tx=>{const state=await tx.get('state')||{};for(const k of Object.keys(state))if(state[k].until<=now)delete state[k];if(Object.keys(state).length)await tx.put('state',state);else await tx.delete('state')});
  const state=await storage.get('state')||{},times=Object.values(state).map(r=>r.until);if(times.length)await storage.setAlarm(Math.max(Date.now()+1000,Math.min(...times)));
 }
}

export default {async fetch(req,env){
 const url=new URL(req.url),path=url.pathname;
 if(!configured(env))return res('Hệ thống chưa cấu hình mật khẩu. Truy cập bị khóa.',503);
 if(path==='/login'){
  if(req.method==='GET')return login();
  if(req.method!=='POST')return res('Method not allowed',405);
  const origin=req.headers.get('Origin');if(origin&&origin!=='null'&&origin!==url.origin)return login('Yêu cầu không hợp lệ. Mở lại trang đăng nhập.',403);
  if(await limited(req,env))return login('Quá nhiều lần thử. Thử lại sau.',429);
  let form,pass;try{form=new URLSearchParams(await readBody(req));pass=form.get('password')}catch{return login('Dữ liệu không hợp lệ.',400)}
  if(origin!==url.origin){const nonce=form.get('csrf')||'',stored=(req.headers.get('Cookie')||'').split(';').map(v=>v.trim()).find(v=>v.startsWith('__Host-vr9csrf='))?.slice('__Host-vr9csrf='.length)||'';if(!/^[a-f0-9]{64}$/.test(nonce)||!/^[a-f0-9]{64}$/.test(stored)||!await eq(nonce,stored))return login('Phiên đăng nhập chưa hợp lệ. Nhập lại mật khẩu trong biểu mẫu này.',403)}
  if(!pass||pass.length>256||!await eq(pass,env.APP_PASSWORD))return login('Mật khẩu không đúng.',401);
  return res('',303,{'Location':'/','Set-Cookie':cookie(await token(env))});
 }
 if(path==='/session/renew'){
  if(!postOK(req,url))return json({ok:false,error:'Yêu cầu xác thực không hợp lệ. Mở trang trong Safari.'},403);
  if(await limited(req,env))return json({ok:false,error:'Quá nhiều lần thử đăng nhập'},429);
  let p;try{p=JSON.parse(await readBody(req)).password}catch{return json({ok:false,error:'Dữ liệu không hợp lệ'},400)}
  if(typeof p!=='string'||!p||p.length>256||!await eq(p,env.APP_PASSWORD))return json({ok:false,error:'Mật khẩu không đúng'},401);
  return json({ok:true},200,{'Set-Cookie':cookie(await token(env))});
 }
 if(path==='/session/status'){
  if(req.method!=='GET')return json({ok:false,error:'Method not allowed'},405);
  return await session(req,env)?json({ok:true}):json({ok:false,code:'APP_SESSION_REQUIRED',error:'Phiên VIET ROBOT không hợp lệ'},401);
 }
 if(!await session(req,env)){
  if(req.method==='GET'&&(path==='/'||path==='/index.html'))return login();
  return json({ok:false,code:'APP_SESSION_REQUIRED',error:'Yêu cầu đăng nhập lại VIET ROBOT'},401);
 }
 if(path==='/verify'){
  if(!postOK(req,url))return json({ok:false,error:'Forbidden'},403);
  if(await limited(req,env))return json({ok:false,error:'Quá nhiều lần thử'},429);
  let p;try{p=JSON.parse(await readBody(req)).password}catch{return json({ok:false,error:'Dữ liệu không hợp lệ'},400)}
  return typeof p==='string'&&p.length<=256&&await eq(p,env.APP_PASSWORD)?json({ok:true}):json({ok:false,error:'Mật khẩu không đúng'},403);
 }
 if(path==='/relay/alert'||path==='/relay/chat-id'){
  if(!postOK(req,url))return json({ok:false,error:'Forbidden'},403);
  const key=req.headers.get('X-Relay-Key')||'';if(!/^[a-f0-9]{64}$/i.test(key))return json({ok:false,error:'Relay Key không đúng định dạng'},401);
  let body;try{body=await readBody(req);JSON.parse(body)}catch{return json({ok:false,error:'Dữ liệu không hợp lệ'},400)}
  if(!env.TELEGRAM_RELAY?.fetch)return json({ok:false,error:'Thiếu kết nối nội bộ Telegram Relay'},503);
  if(path==='/relay/alert'){
   const data=JSON.parse(body),sig=signalIdentity(data);
   if(sig?.error)return json({ok:false,code:'SIGNAL_FORMAT_R121',error:sig.error},409);
   if(sig){
    if(!env.SIGNAL_GUARD)return json({ok:false,error:'Chưa có kho chống trùng Telegram R12.1'},503);
    const name=hex(await crypto.subtle.digest('SHA-256',enc.encode(key+'|'+sig.key)));
    const guard=env.SIGNAL_GUARD.get(env.SIGNAL_GUARD.idFromName(name));
    return guard.fetch(new Request('https://signal-guard.internal/alert',{method:'POST',headers:{'X-Relay-Key':key,'Content-Type':'application/json'},body}));
   }
  }
  return forwardRelay(env,key,path,body);
 }
 if(req.method!=='GET'&&req.method!=='HEAD')return json({ok:false,error:'Method not allowed'},405);
 if(!['/','/index.html','/top10-v2.0.29-price-cursor.js'].includes(path))return json({ok:false,error:'Not found'},404);
 const asset=await env.ASSETS.fetch(req);const headers=new Headers(asset.headers);for(const [k,v] of Object.entries(base))headers.set(k,v);headers.set('Referrer-Policy','same-origin');return new Response(asset.body,{status:asset.status,headers});
}};
