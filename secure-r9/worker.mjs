import {bot10Relay,Bot10Guard} from './bot10-relay-r148.mjs';
export {Bot10Guard};
import {history09,mapped09} from './tradfi52-source-r2.mjs';
// R9 protected application host. No production secrets are in this file.
const enc=new TextEncoder(), COOKIE='__Host-vr9', TTL=7*86400;
const base={'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
const res=(s,status=200,headers={})=>new Response(s,{status,headers:{...base,...headers}});
const json=(x,status=200,headers={})=>res(JSON.stringify(x),status,{'Content-Type':'application/json; charset=utf-8',...headers});
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
async function eq(a,b){const [x,y]=await Promise.all([crypto.subtle.digest('SHA-256',enc.encode(String(a))),crypto.subtle.digest('SHA-256',enc.encode(String(b)))]);let d=0;for(let i=0;i<32;i++)d|=new Uint8Array(x)[i]^new Uint8Array(y)[i];return d===0}
function authConfigIssues(env){
 const issues=[];
 if(typeof env.APP_PASSWORD!=='string'||!env.APP_PASSWORD)issues.push('APP_PASSWORD: chưa có hoặc sai tên');
 else if(env.APP_PASSWORD.length<12)issues.push('APP_PASSWORD: cần tối thiểu 12 ký tự');
 else if(env.APP_PASSWORD.length>256)issues.push('APP_PASSWORD: tối đa 256 ký tự');
 if(typeof env.APP_SESSION_KEY!=='string'||!env.APP_SESSION_KEY)issues.push('APP_SESSION_KEY: chưa có hoặc sai tên');
 else if(env.APP_SESSION_KEY.length!==64||!/^[a-f0-9]{64}$/i.test(env.APP_SESSION_KEY))issues.push('APP_SESSION_KEY: cần đúng 64 ký tự HEX (0-9, a-f), không khoảng trắng');
 if(!env.AUTH_LIMIT)issues.push('AUTH_LIMIT: thiếu binding');
 if(!env.ASSETS)issues.push('ASSETS: thiếu binding');
 return issues;
}
function configured(env){return authConfigIssues(env).length===0}
async function mac(env,s){const k=await crypto.subtle.importKey('raw',enc.encode(env.APP_SESSION_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign']);return hex(await crypto.subtle.sign('HMAC',k,enc.encode(s)))}
async function token(env){const exp=Math.floor(Date.now()/1000)+TTL,nonce=hex(crypto.getRandomValues(new Uint8Array(16))),value=exp+'.'+nonce;return value+'.'+await mac(env,value)}
async function session(req,env){const v=(req.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='))?.slice(COOKIE.length+1)||'';if(!/^\d{10}\.[a-f0-9]{32}\.[a-f0-9]{64}$/.test(v))return false;const [exp,nonce,sig]=v.split('.'),now=Math.floor(Date.now()/1000);return +exp>now&&+exp<=now+TTL+60&&await eq(sig,await mac(env,exp+'.'+nonce))}
const cookie=v=>COOKIE+'='+v+'; Path=/; Max-Age='+TTL+'; HttpOnly; Secure; SameSite=Strict';
const login=(msg='',status=200)=>{const nonce=hex(crypto.getRandomValues(new Uint8Array(32)));return res('<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>VIET ROBOT · R9</title><style>body{background:#111820;color:#e6edf5;font:16px system-ui;margin:0;display:grid;place-items:center;min-height:100vh}form{width:min(86vw,400px);box-sizing:border-box;padding:28px;border:1px solid #46596b;border-radius:16px;background:#19232d}h1{font-size:23px;color:#f5ce74}input,button{box-sizing:border-box;width:100%;font-size:16px;padding:13px;border-radius:8px;margin-top:12px}button{background:#e5c36c;color:#15202a;font-weight:700}p{line-height:1.5}</style><form method="post" action="/login"><input type="hidden" name="csrf" value="'+nonce+'"><h1>🔒 VIET ROBOT · R9</h1><p>Nhập mật khẩu hệ thống để truy cập 7 bot.</p><label>Mật khẩu<input type="password" name="password" autocomplete="current-password" maxlength="256" required autofocus></label><button>ĐĂNG NHẬP</button><p role="alert">'+msg+'</p></form></html>',status,{'Content-Type':'text/html; charset=utf-8','Referrer-Policy':'same-origin','Set-Cookie':'__Host-vr9csrf='+nonce+'; Path=/; Max-Age=600; HttpOnly; Secure; SameSite=Strict','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"})};
export function rateKey(req,scope='auth'){return scope+':'+(req.headers.get('CF-Connecting-IP')||'unknown')}
async function limited(req,env,scope='auth'){return !(await env.AUTH_LIMIT.limit({key:rateKey(req,scope)})).success}
function postOK(req,url){return req.method==='POST'&&req.headers.get('Origin')===url.origin}
async function readBody(req){const len=Number(req.headers.get('Content-Length')||0);if(len>8192)throw Error('large');const body=await req.text();if(body.length>8192)throw Error('large');return body}

export function tradeIdentityR14(data){
 const m=/^trade:(open|close):([a-f0-9]{32}):([A-Z0-9_]{2,30}USDT):([0-9]+):([0-9]+)$/.exec(String(data?.id||''));
 if(!m)return null;const text=String(data?.text||''),tag=m[1]==='open'?'🟢 ĐÃ MỞ LỆNH':'🏁 ĐÃ ĐÓNG LỆNH';
 if(!text.startsWith(m[3]+'\nAUTO TRADE · PAPER · '+tag+'\n')||!text.includes('Mô phỏng · không phải giao dịch tiền thật.'))return null;
 return {kind:'entry',key:String(data.id)};
}
export function radarIdentity09(data){
 const session=/^bot09:([A-Z0-9_]{2,30}USDT):SESSION_(UP|DOWN):(\d{13}):(5|10|15|20|30|50)$/.exec(String(data?.id||'')),st=String(data?.text||'');if(session){const day=Number(session[3]),dir=session[2]==='UP'?'🟢 TĂNG':'🔴 GIẢM';return day%86400000===0&&st.length<=1500&&st.startsWith(session[1]+' · BOT 09 · BIẾN ĐỘNG PHIÊN\n'+dir+' ')?{kind:'entry',key:session[0]}:null;}
 const id=String(data?.id||''),m=/^bot09(?:stock)?:([A-Z0-9_]{2,30}USDT):((?:NEAR|TOUCH|BREAK|REJECT|FALSE_BREAK|RECOVER)_(?:HIGH|LOW)):([0-9][0-9.eE+-]*)(?::(LONG|SHORT))?$/.exec(id),text=String(data?.text||'');
 if(!m||!Number.isFinite(Number(m[3]))||Number(m[3])<=0||!['ATH/ATL','TRADFI 52W'].some(title=>text.startsWith(m[1]+' · BOT 09 · '+title+'\n'+m[2].replaceAll('_',' ')+'\n'))||text.length>1500||id.startsWith('bot09stock:')&&!text.includes('\nCỔ PHIẾU Binance: '))return null;
 if(m[4]&&(id.startsWith('bot09stock:')||!text.includes('\nKỊCH BẢN: '+(m[4]==='LONG'?'🟢 LONG':'🔴 SHORT')+'\n')))return null;
 return {kind:'entry',key:id};
}
export function signalIdentity(data){
 const m=/^(bot07|main07):(plan|entry|sos):([A-Z0-9_]{2,30}USDT):([^:]+):([^:]+):?.*$/.exec(String(data?.id||''));
 if(!m)return null;
 const [,scope,kind,sym,tf,side]=m,text=String(data?.text||'');
 if(!text.includes('R12.1 · '))return {error:'Phiên robot cũ · mở lại R12.1 để nhận tin Telegram đúng định dạng'};
 if(kind==='sos')return {kind,key:'sos|'+sym+'|'+tf+'|'+side};
 if(!/^\d+[mhd]$/.test(tf)||!/^(-?1)$/.test(side))return {error:'Khung hoặc chiều tín hiệu không hợp lệ'};
 const n=text.match(/^ENTRY:\s*🟡\s*([0-9][0-9.eE+-]*)[ \t]*$/m),entry=Number(n?.[1]);
 if(!(Number.isFinite(entry)&&entry>0)||!/^HT /m.test(text)||!/^KC /m.test(text)||!/^CVD20 /m.test(text)||/^MACD |^RSI /m.test(text))return {error:'Tin tín hiệu thiếu Entry / HT / KC / CVD hoặc sai định dạng R12.1'};
 const readLevel=label=>{const line=text.split('\n').find(s=>s.startsWith(label));const v=Number(line?.match(/[0-9][0-9.eE+-]*/g)?.at(label.startsWith('TP')?1:0));return Number.isFinite(v)&&v>0?v:null;};
 const tp1=readLevel('TP1:'),tp2=readLevel('TP2:'),tp3=readLevel('TP3:'),sl=readLevel('SL:');
 if(!tp1||!sl||Number(side)*(tp1-entry)<=0||Number(side)*(entry-sl)<=0)return {error:'Tin tín hiệu thiếu TP1/SL hợp lệ'};
 return {kind,key:[sym,tf,side,entry,tp1,tp2??'-',tp3??'-',sl].join('|')};
}

async function forwardRelay(env,key,path,body){
  try{const u='https://viet-robot-alert.trump6888.workers.dev'+path.slice(6),request=new Request(u,{method:'POST',headers:{'Content-Type':'application/json','X-Relay-Key':key,'Origin':'https://caoviet6888.github.io'},body,redirect:'manual',signal:AbortSignal.timeout(16000)}),r=await env.TELEGRAM_RELAY.fetch(request);if(r.status>=300&&r.status<400)return json({ok:false,error:'Relay chuyển hướng HTTP '+r.status},502);const raw=await r.text();try{JSON.parse(raw)}catch{return json({ok:false,error:'Relay trả dữ liệu không hợp lệ · HTTP '+r.status},502)}return res(raw,r.status,{'Content-Type':'application/json; charset=utf-8'})}catch(e){const kind=e?.name==='TypeError'?'TYPE':e?.name==='TimeoutError'||e?.name==='AbortError'?'TIMEOUT':'RUNTIME';return json({ok:false,code:'RELAY_'+kind,error:'Kết nối nội bộ Telegram Relay lỗi '+kind},502)}
}


// R182.2: trim only surrounding whitespace; preserve key case and strict HEX validation.
const trimRelayKeyR182=value=>typeof value==='string'?value.trim():'';
function configIssues07(env){
 const checks=[['BOT07_TELEGRAM_TOKEN',/^[0-9]{5,20}:[A-Za-z0-9_-]{20,100}$/],['BOT07_TELEGRAM_CHAT_ID',/^-?[0-9]{1,20}$/],['BOT07_RELAY_KEY',/^[a-f0-9]{64}$/i]];
 return checks.flatMap(([name,pattern])=>{
  const v=name==='BOT07_RELAY_KEY'?trimRelayKeyR182(env[name]):env[name];
  if(typeof v!=='string'||!v.trim())return [name+': thiếu hoặc rỗng'];
  if(v!==v.trim())return [name+': thừa khoảng trắng đầu/cuối'];
  if(!pattern.test(v))return [name+': sai định dạng'];
  return [];
 });
}
function configured07(env){return configIssues07(env).length===0}
async function privateRelay07(env,key,body){
 if(!configured07(env))return json({ok:false,error:'Telegram 07 chưa có cấu hình Cloudflare'},503);
 if(!await eq(trimRelayKeyR182(key),trimRelayKeyR182(env.BOT07_RELAY_KEY)))return json({ok:false,error:'Relay Key 07 không đúng'},401);
 const data=JSON.parse(body);
 try{
  const r=await fetch('https://api.telegram.org/bot'+env.BOT07_TELEGRAM_TOKEN+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:env.BOT07_TELEGRAM_CHAT_ID,text:data.text}),redirect:'manual',signal:AbortSignal.timeout(12000)});
  if(r.status>=300&&r.status<400)return json({ok:false,code:'TG07_REDIRECT',error:'Telegram 07 trả chuyển hướng HTTP '+r.status+' · đã chặn chuyển hướng để bảo vệ Token'},502);
  let x;try{x=await r.json()}catch{}
  if(r.ok&&x?.ok===true)return json({ok:true,message_id:x.result?.message_id??null});
  const status=[400,401,403,429].includes(r.status)?r.status:502;
  return json({ok:false,error:'Telegram 07 từ chối / chưa xác định kết quả · HTTP '+r.status},status);
 }catch(e){const kind=e?.name==='TypeError'?'TYPE':e?.name==='TimeoutError'||e?.name==='AbortError'?'TIMEOUT':'RUNTIME';return json({ok:false,code:'TG07_'+kind,error:'Telegram 07 lỗi kết nối '+kind+' · chưa xác định kết quả'},502)}
}

export function normalizeRelay09(value){return typeof value==='string'?value.trim().toLowerCase():''}
export function configIssues09(env){
 const checks=[['BOT09_TELEGRAM_TOKEN',/^[0-9]{5,20}:[A-Za-z0-9_-]{20,100}$/],['BOT09_TELEGRAM_CHAT_ID',/^-?[0-9]{1,20}$/],['BOT09_RELAY_KEY',/^[a-f0-9]{64}$/i]];
 return checks.flatMap(([name,pattern])=>{
  const v=name==='BOT09_RELAY_KEY'?normalizeRelay09(env[name]):env[name];
  if(typeof v!=='string'||!v.trim())return [name+': thiếu hoặc rỗng'];
  if(v!==v.trim())return [name+': thừa khoảng trắng đầu/cuối'];
  if(!pattern.test(v))return [name+': sai định dạng'];
  return [];
 });
}
function configured09(env){return configIssues09(env).length===0}
function valid09(data){return String(data?.id||'').startsWith('bot09:')&&!!radarIdentity09(data)}
async function privateRelay09(env,key,body){
 if(!configured09(env))return json({ok:false,error:'Telegram 09 chưa có cấu hình Cloudflare'},503);
 if(!await eq(normalizeRelay09(key),normalizeRelay09(env.BOT09_RELAY_KEY)))return json({ok:false,error:'Relay Key 09 không đúng'},401);
 const data=JSON.parse(body);
 try{
  const r=await fetch('https://api.telegram.org/bot'+env.BOT09_TELEGRAM_TOKEN+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:env.BOT09_TELEGRAM_CHAT_ID,text:data.text}),redirect:'manual',signal:AbortSignal.timeout(12000)});
  if(r.status>=300&&r.status<400)return json({ok:false,code:'TG09_REDIRECT',error:'Telegram 09 trả chuyển hướng HTTP '+r.status+' · đã chặn chuyển hướng để bảo vệ Token'},502);
  let x;try{x=await r.json()}catch{}
  if(r.ok&&x?.ok===true)return json({ok:true,message_id:x.result?.message_id??null});
  const status=[400,401,403,429].includes(r.status)?r.status:502;
  return json({ok:false,error:'Telegram 09 từ chối / chưa xác định kết quả · HTTP '+r.status},status);
 }catch(e){const kind=e?.name==='TypeError'?'TYPE':e?.name==='TimeoutError'||e?.name==='AbortError'?'TIMEOUT':'RUNTIME';return json({ok:false,code:'TG09_'+kind,error:'Telegram 09 lỗi kết nối '+kind+' · chưa xác định kết quả'},502)}
}


function configuredBrain(env){return /^[a-f0-9]{64}$/i.test(trimRelayKeyR182(env.BRAIN_RELAY_KEY))&&/^[0-9]{5,20}:[A-Za-z0-9_-]{20,100}$/.test(env.BRAIN_TELEGRAM_TOKEN||'')&&/^-?[0-9]{1,20}$/.test(env.BRAIN_TELEGRAM_CHAT_ID||'')}
export function brainIdentity(data){
 const text=data?.text;if(!/^brain:[a-f0-9]{64}$/.test(data?.id||'')||typeof text!=='string'||!/^VIET SUPER BRAIN (?:R14[1234567](?:\.[12])?|R149\.2|R150\.1|R151) · PHẢN BIỆN\n/.test(text)||text.length>3500)return null;
 const lines=text.split('\n'),head=/^([A-Z0-9_]{2,30}USDT) · ([A-Z0-9]+) · (BOT0[1-9]|BOT10) · (?:🟢 |🔴 )?(LONG|SHORT)$/.exec(lines[1]||''),status=lines.find(x=>x.startsWith('KẾT LUẬN: '));
 if(head&&status){
  const val=(prefix)=>{const l=lines.find(x=>x.startsWith(prefix));const x=Number(l?.slice(prefix.length).trim().split(/\s/)[0]);return Number.isFinite(x)&&x>0?Number(x.toPrecision(7)):null;};
  const e=val('🟡 ENTRY:'),sl=val('🔴 SL:'),tp=[1,2,3].map(i=>val('🟢 TP'+i+':')).filter(x=>x!==null),g=lines.find(x=>x.startsWith('Entry gốc '))||lines.find(x=>x.includes('Entry gốc ')),g0=g?Number(g.split('Entry gốc ')[1]?.split(/\s/)[0]):null;
  if(e&&sl&&tp.length)return {kind:'entry',key:JSON.stringify(['BRAIN2',head[3],head[1],head[2],head[4],status,e,sl,tp,Number.isFinite(g0)&&g0>0?Number(g0.toPrecision(7)):null,...(lines[0].includes('R151')?lines.filter(l=>/^(AI|PB) (LONG|SHORT) · CHỜ ENTRY /.test(l)).map(l=>l.split(' · ').slice(0,4).join(' · ')):[])])};
 }
 return {kind:'entry',key:data.id};
}
async function privateBrain(env,key,body){
 if(!configuredBrain(env)||!await eq(trimRelayKeyR182(key).toLowerCase(),trimRelayKeyR182(env.BRAIN_RELAY_KEY).toLowerCase()))return json({ok:false,error:'Telegram SUPER BRAIN chưa xác thực'},403);
 try{const r=await fetch('https://api.telegram.org/bot'+env.BRAIN_TELEGRAM_TOKEN+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:env.BRAIN_TELEGRAM_CHAT_ID,text:JSON.parse(body).text}),redirect:'manual',signal:AbortSignal.timeout(12000)});let x;try{x=await r.json()}catch{}if(r.ok&&x?.ok===true)return json({ok:true,message_id:x.result?.message_id??null});return json({ok:false,error:'Telegram SUPER BRAIN HTTP '+r.status},[400,401,403,429].includes(r.status)?r.status:502);}catch{return json({ok:false,error:'Telegram SUPER BRAIN lỗi kết nối; kết quả chưa xác định'},502);}
}

export class SignalGuardR121{
 constructor(ctx,env){this.ctx=ctx;this.env=env}
 async fetch(req){
  if(new URL(req.url).pathname==='/bot09-history')return history09(req,this.env,this.ctx.storage);
  const body=await req.text(),data=JSON.parse(body),route=req.headers.get('X-Route-07'),sig=route==='4'?brainIdentity(data):route==='3'?radarIdentity09(data):route==='2'?tradeIdentityR14(data):signalIdentity(data),key=trimRelayKeyR182(req.headers.get('X-Relay-Key'));
  if(!sig||sig.error)return json({ok:false,error:'Invalid signal guard request'},400);
  const separate=route==='1'||route==='2'||route==='3'||route==='4';if(route==='4'){if(!configuredBrain(this.env)||!await eq(trimRelayKeyR182(key).toLowerCase(),trimRelayKeyR182(this.env.BRAIN_RELAY_KEY).toLowerCase()))return json({ok:false,error:'Invalid SUPER BRAIN guard request'},403)}else if(route==='3'){if(!valid09(data)||!configured09(this.env)||!await eq(normalizeRelay09(key),normalizeRelay09(this.env.BOT09_RELAY_KEY)))return json({ok:false,error:'Invalid Telegram 09 guard request'},403)}else if(separate&&((route==='1'&&!String(data.id).startsWith('bot07:'))||!configured07(this.env)||!await eq(trimRelayKeyR182(key),trimRelayKeyR182(this.env.BOT07_RELAY_KEY))))return json({ok:false,error:'Invalid Telegram 07 guard request'},403);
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
  if(decision==='UNKNOWN')return json({ok:false,...(route==='2'?{code:'TRADE_UNKNOWN'}:{}),error:'Kết quả gửi trước chưa xác định · tạm khóa Entry để tránh tin trùng'},409);
  await storage.setAlarm(now+ttl);
  const response=route==='4'?await privateBrain(this.env,key,body):route==='3'?await privateRelay09(this.env,key,body):separate?await privateRelay07(this.env,key,body):await forwardRelay(this.env,key,'/relay/alert',body);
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

// R184.2: manual redirects are supported with our older compatibility date.
// No credentials or incoming request headers forwarded; callers reject every 3xx.
export async function publicCandleFetchR1842(url,timeout,fetcher=globalThis.fetch){
 const u=new URL(url);
 if(u.protocol!=='https:'||u.username||u.password||u.port||!((u.hostname==='fapi.binance.com'&&u.pathname==='/fapi/v1/klines')||(u.hostname==='data.binance.vision'&&u.pathname.startsWith('/data/futures/um/'))))throw Error('Invalid public Binance endpoint');
 return fetcher(u.toString(),{method:'GET',redirect:'manual',signal:AbortSignal.timeout(timeout)});
}
export default {async fetch(req,env){
 const url=new URL(req.url),path=url.pathname;
 if(!configured(env)){const entry=req.method==='GET'&&['/','/index.html','/login'].includes(path);return res('Hệ thống chưa cấu hình mật khẩu. Truy cập bị khóa.'+(entry?'\n\nR112 BOT09 · Chẩn đoán cấu hình:\n'+authConfigIssues(env).map(x=>'• '+x).join('\n')+'\n\nChỉ hiển thị tên và yêu cầu; không hiển thị giá trị bí mật.':'') ,503,{'Content-Type':'text/plain; charset=utf-8'});}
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
 // R184.1: public historical ZIP files, separate from exchange REST, authenticated.
 if(path==='/bot11/archive'){
  if(req.method!=='GET')return json({ok:false,error:'Method not allowed'},405);
  const p=url.searchParams,symbol=p.get('symbol')||'',interval=p.get('interval')||'',kind=p.get('kind')||'',date=p.get('date')||'';
  const frames=['1m','3m','5m','15m','30m','1h','2h','4h','6h','8h','12h','1d'];
  if(!/^[A-Z0-9_]{2,30}USDT$/.test(symbol)||!frames.includes(interval)||!['daily','monthly'].includes(kind)||!(kind==='daily'?/^\d{4}-\d{2}-\d{2}$/:/^\d{4}-\d{2}$/).test(date)||!Number.isFinite(Date.parse(date))||date<'2019-01'||date>=new Date().toISOString().slice(0,kind==='daily'?10:7))return json({ok:false,error:'Archive query invalid'},400);
  if(!env.HISTORY_LIMIT?.limit)return json({ok:false,code:'HISTORY_BINDING_MISSING',error:'Worker chưa có binding HISTORY_LIMIT'},503);
  if(!(await env.HISTORY_LIMIT.limit({key:rateKey(req,'bot11-archive')})).success)return json({ok:false,code:'HISTORY_RATE_LIMIT',error:'BOT11 giới hạn tải dữ liệu Cloudflare'},429,{'Retry-After':'60'});
  const upstream='https://data.binance.vision/data/futures/um/'+kind+'/klines/'+symbol+'/'+interval+'/'+symbol+'-'+interval+'-'+date+'.zip';
  try{
   const r=await publicCandleFetchR1842(upstream,20000);
   if(r.status>=300&&r.status<400)return json({ok:false,error:'Kho Binance chuyển hướng HTTP '+r.status+' (đã chặn)'},502);
   if(r.status===404)return json({ok:false,error:'Tệp chưa có'},404);
   if(!r.ok)return json({ok:false,code:'ARCHIVE_UPSTREAM_HTTP',error:'Kho Binance HTTP '+r.status},r.status===429?429:502,r.status===429?{'Retry-After':r.headers.get('Retry-After')||'60'}:{});
   const size=Number(r.headers.get('Content-Length'));if(size>16777216)return json({ok:false,error:'ZIP quá lớn'},502);
   const body=await r.arrayBuffer();if(body.byteLength>16777216)return json({ok:false,error:'ZIP quá lớn'},502);
   return res(body,200,{'Content-Type':'application/zip'});
  }catch(e){return json({ok:false,error:'Kho Binance: '+(e?.name||'Error')+' · không tải được ZIP'},502)}
 }
 // R184: authenticated, bounded read-only Binance public candles; no keys forwarded.
 if(path==='/bot11/history'){
  if(req.method!=='GET')return json({ok:false,error:'Method not allowed'},405);
  const p=url.searchParams,symbol=p.get('symbol')||'',interval=p.get('interval')||'',start=Number(p.get('startTime')),end=Number(p.get('endTime')),limit=Number(p.get('limit'));
  const spans={'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':3600000,'2h':7200000,'4h':14400000,'6h':21600000,'8h':28800000,'12h':43200000,'1d':86400000},span=Object.hasOwn(spans,interval)?spans[interval]:0;
  if(!/^[A-Z0-9_]{2,30}USDT$/.test(symbol)||!span||![start,end,limit].every(Number.isSafeInteger)||limit<1||limit>1000||start<0||start%span||end!==start+limit*span-1||end>=Date.now())return json({ok:false,error:'Invalid candle query'},400);
  if(!env.HISTORY_LIMIT?.limit)return json({ok:false,code:'HISTORY_BINDING_MISSING',error:'Worker chưa có binding HISTORY_LIMIT'},503);
  if(!(await env.HISTORY_LIMIT.limit({key:rateKey(req,'bot11-history')})).success)return json({ok:false,code:'HISTORY_RATE_LIMIT',error:'BOT11 giới hạn tải dữ liệu Cloudflare'},429,{'Retry-After':'60'});
  const upstream=new URL('https://fapi.binance.com/fapi/v1/klines');upstream.search=new URLSearchParams({symbol,interval,startTime:String(start),endTime:String(end),limit:String(limit)}).toString();
  try{
   const r=await publicCandleFetchR1842(upstream.toString(),15000);
   if(r.status>=300&&r.status<400)return json({ok:false,error:'Binance REST chuyển hướng HTTP '+r.status+' (đã chặn)'},502);
   if(!r.ok)return json({ok:false,code:'REST_UPSTREAM_HTTP',error:'Binance HTTP '+r.status},r.status===429?429:502,r.status===429?{'Retry-After':r.headers.get('Retry-After')||'60'}:{});
   const data=await r.json();if(!Array.isArray(data)||data.length>limit)return json({ok:false,error:'Binance response invalid'},502);
   return json(data);
  }catch(e){return json({ok:false,error:'Binance REST: '+(e?.name||'Error')+' · lỗi mạng hoặc chuyển hướng'},502)}
 }
 // R183: authenticated isolated offline BOT11 assets; no market/exchange/Telegram access.
 if(['/bot11','/bot11/','/bot11/index.html','/bot11/ui.mjs','/bot11/replay-worker.mjs','/bot11/batch.mjs','/bot11/replay.mjs','/bot11/history.mjs','/bot11/archive.mjs'].includes(path)){
  if(!['GET','HEAD'].includes(req.method))return json({ok:false,error:'Method not allowed'},405);
  if(path==='/bot11'||path==='/bot11/index.html')return res('',307,{'Location':'/bot11/'+url.search});
  const asset=await env.ASSETS.fetch(req),headers=new Headers(asset.headers);
  for(const [k,v] of Object.entries(base))headers.set(k,v);
  headers.set('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; script-src 'self'; worker-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'");
  return new Response(asset.body,{status:asset.status,headers});
 }
 // R183 lab must not send production alerts, even if a copied browser setting is present.
 if(/^\/relay(?:\/|07\/|09\/|10\/|brain\/|trade\/)/.test(path))return json({ok:false,error:'R183 LAB: Telegram disabled until separate configuration and review'},503);
 if(path==='/relay10/status'||path==='/relay10/alert'||path==='/relay10/test'){
  if(!postOK(req,url))return json({ok:false,error:'Forbidden'},403);
  if(await limited(req,env,'bot10-relay'))return json({ok:false,error:'BOT10 relay rate limit'},429);
  return bot10Relay.fetch(req,env);
 }
 if(['/bot10','/bot10/','/bot10/index.html','/bot10/app.mjs','/bot10/scanner.mjs','/bot10/engine.mjs','/bot10/footprint-r1483.mjs','/bot10/telegram-queue-r1491.mjs','/bot10/live-footprint-r150.mjs'].includes(path)){
  if(!['GET','HEAD'].includes(req.method))return json({ok:false,error:'Method not allowed'},405);
  // Cloudflare auto-trailing-slash redirects index.html to the directory URL.
  // Never rewrite the canonical directory back to index.html (redirect loop).
  if(path==='/bot10/index.html'||path==='/bot10')return res('',307,{'Location':'/bot10/'+url.search,'X-Frame-Options':'SAMEORIGIN'});
  const asset=await env.ASSETS.fetch(req),headers=new Headers(asset.headers);
  headers.set('Cache-Control','no-store, private');headers.set('X-Content-Type-Options','nosniff');headers.set('X-Frame-Options','SAMEORIGIN');headers.set('Referrer-Policy','same-origin');
  headers.set('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; worker-src 'self'; connect-src 'self' https://fapi.binance.com wss://fstream.binance.com; frame-ancestors 'self'; base-uri 'none'");
  return new Response(asset.body,{status:asset.status,headers});
 }
 if(path==='/bot09/history/status'){
  if(req.method!=='GET')return json({ok:false},405);
  return json({ok:true,configured:typeof env.TWELVE_DATA_API_KEY==='string'&&!!env.TWELVE_DATA_API_KEY,mapped:mapped09()});
 }
 if(path==='/bot09/history'){
  if(req.method!=='GET')return json({ok:false},405);
  const sym=url.searchParams.get('symbol')||'';
  if(!mapped09().includes(sym))return json({ok:false,reason:'Chưa ánh xạ tài sản gốc'},404);
  if(!env.SIGNAL_GUARD)return json({ok:false,reason:'Thiếu kho lịch sử'},503);
  try{return await env.SIGNAL_GUARD.get(env.SIGNAL_GUARD.idFromName('bot09-history-r2')).fetch(new Request('https://signal-guard.internal/bot09-history?symbol='+encodeURIComponent(sym)))}catch{return json({ok:false,code:'HISTORY_STORAGE',reason:'Không truy cập được kho lịch sử BOT09'},502)}
 }
 if(path==='/verify'){
  if(!postOK(req,url))return json({ok:false,error:'Forbidden'},403);
  if(await limited(req,env))return json({ok:false,error:'Quá nhiều lần thử'},429);
  let p;try{p=JSON.parse(await readBody(req)).password}catch{return json({ok:false,error:'Dữ liệu không hợp lệ'},400)}
  return typeof p==='string'&&p.length<=256&&await eq(p,env.APP_PASSWORD)?json({ok:true}):json({ok:false,error:'Mật khẩu không đúng'},403);
 }

 if(['/relaybrain/status','/relaybrain/test','/relaybrain/alert'].includes(path)){
  if(!postOK(req,url))return json({ok:false,error:'Forbidden'},403);
  if(!configuredBrain(env))return json({ok:false,error:'Thiếu Secret BRAIN_RELAY_KEY / BRAIN_TELEGRAM_TOKEN / BRAIN_TELEGRAM_CHAT_ID'},503);
  const key=trimRelayKeyR182(req.headers.get('X-Relay-Key'));
  if(!/^[a-f0-9]{64}$/i.test(key)||!await eq(trimRelayKeyR182(key).toLowerCase(),trimRelayKeyR182(env.BRAIN_RELAY_KEY).toLowerCase())){if(await limited(req,env,'brain-auth'))return json({ok:false,error:'Quá nhiều lần thử'},429);return json({ok:false,error:'Relay Key SUPER BRAIN không đúng'},401);}
  if(path==='/relaybrain/status')return json({ok:true,route:'BRAIN_PRIVATE'});
  if(path==='/relaybrain/test'){if(await limited(req,env,'brain-test'))return json({ok:false,error:'Quá nhiều tin thử'},429);return privateBrain(env,key,JSON.stringify({text:'✅ VIET SUPER BRAIN R147.2 · Telegram riêng đã kết nối. Tin thử, không phải tín hiệu.'}));}
  let body,data;try{body=await readBody(req);data=JSON.parse(body)}catch{return json({ok:false,error:'Dữ liệu không hợp lệ'},400);}
  const sig=brainIdentity(data);if(!sig)return json({ok:false,error:'Tin phản biện không hợp lệ'},400);
  if(!env.SIGNAL_GUARD)return json({ok:false,error:'Thiếu kho chống trùng SUPER BRAIN'},503);
  const name=hex(await crypto.subtle.digest('SHA-256',enc.encode('brain-r141|'+sig.key)));
  return env.SIGNAL_GUARD.get(env.SIGNAL_GUARD.idFromName(name)).fetch(new Request('https://signal-guard.internal/alert',{method:'POST',headers:{'X-Relay-Key':key,'X-Route-07':'4','Content-Type':'application/json'},body}));
 }

 if(path==='/relaytrade/status'||path==='/relaytrade/alert'){
  if(!postOK(req,url))return json({ok:false,error:'Forbidden'},403);
  const key=trimRelayKeyR182(req.headers.get('X-Relay-Key'));
  if(!configured07(env))return json({ok:false,error:'Telegram Trade thiếu cấu hình BOT07'},503);
  if(!/^[a-f0-9]{64}$/i.test(key)||!await eq(trimRelayKeyR182(key),trimRelayKeyR182(env.BOT07_RELAY_KEY))){if(await limited(req,env,'trade-auth'))return json({ok:false,error:'Quá nhiều lần thử'},429);return json({ok:false,error:'Relay Key 07 không đúng'},401)}
  if(path==='/relaytrade/status')return json({ok:true,route:'TRADE_PRIVATE'});
  let body,data;try{body=await readBody(req);data=JSON.parse(body)}catch{return json({ok:false,error:'Dữ liệu không hợp lệ'},400)}
  if(typeof data?.id!=='string'||data.id.length>250||typeof data.text!=='string'||!data.text.trim()||data.text.length>3500)return json({ok:false,error:'Tin Trade không hợp lệ'},400);
  const sig=tradeIdentityR14(data);if(!sig)return json({ok:false,error:'Chỉ nhận sự kiện PAPER mở/đóng'},400);
  if(!env.SIGNAL_GUARD)return json({ok:false,error:'Thiếu kho chống trùng Trade'},503);
  const name=hex(await crypto.subtle.digest('SHA-256',enc.encode('trade14|'+key+'|'+sig.key)));
  return env.SIGNAL_GUARD.get(env.SIGNAL_GUARD.idFromName(name)).fetch(new Request('https://signal-guard.internal/alert',{method:'POST',headers:{'X-Relay-Key':key,'X-Route-07':'2','Content-Type':'application/json'},body}));
 }
  if(['/relay09/status','/relay09/test','/relay09/alert'].includes(path)){
  if(!postOK(req,url))return json({ok:false,error:'Forbidden'},403);
  const key=trimRelayKeyR182(req.headers.get('X-Relay-Key')),issues=configIssues09(env);
  if(issues.length)return json({ok:false,code:'TG09_CONFIG',error:'Kiểm tra Secret: '+issues.join(' · ')},503);
  if(!/^[a-f0-9]{64}$/i.test(key)||!await eq(normalizeRelay09(key),normalizeRelay09(env.BOT09_RELAY_KEY))){if(await limited(req,env,'bot09-auth'))return json({ok:false,error:'Quá nhiều lần thử'},429);return json({ok:false,error:'Relay Key 09 không đúng'},401)}
  if(path==='/relay09/status')return json({ok:true,route:'BOT09_PRIVATE'});
  if(path==='/relay09/test'){
   if(await limited(req,env,'bot09-test'))return json({ok:false,error:'Quá nhiều tin thử'},429,{'Retry-After':'60'});
   return privateRelay09(env,key,JSON.stringify({text:'✅ VIET ROBOT · BOT 09 ATH/ATL\nTin kiểm tra kết nối Telegram riêng. Không phải tín hiệu giao dịch.'}));
  }
  if(!env.SIGNAL_GUARD)return json({ok:false,error:'Thiếu kho chống trùng BOT09'},503);
  let body,data;try{body=await readBody(req);data=JSON.parse(body)}catch{return json({ok:false,error:'Dữ liệu không hợp lệ'},400)}
  if(!valid09(data))return json({ok:false,error:'Chỉ nhận tín hiệu Futures BOT09 hợp lệ'},400);
  const sig=radarIdentity09(data),name=hex(await crypto.subtle.digest('SHA-256',enc.encode('private09-v2|'+sig.key)));
  return env.SIGNAL_GUARD.get(env.SIGNAL_GUARD.idFromName(name)).fetch(new Request('https://signal-guard.internal/alert',{method:'POST',headers:{'X-Relay-Key':key,'X-Route-07':'3','Content-Type':'application/json'},body}));
 }
 if(path==='/relay07/status'||path==='/relay07/alert'){
  if(!postOK(req,url))return json({ok:false,error:'Forbidden'},403);
  const key=trimRelayKeyR182(req.headers.get('X-Relay-Key'));
  const issues07=configIssues07(env);if(issues07.length)return json({ok:false,code:'TG07_CONFIG',error:'Kiểm tra Secret: '+issues07.join(' · ')},503);
  if(!/^[a-f0-9]{64}$/i.test(key)||!await eq(trimRelayKeyR182(key),trimRelayKeyR182(env.BOT07_RELAY_KEY))){if(await limited(req,env,'bot07-auth'))return json({ok:false,error:'Quá nhiều lần thử'},429);return json({ok:false,error:'Relay Key 07 không đúng'},401)}
  if(path==='/relay07/status')return json({ok:true,route:'BOT07_PRIVATE'});
  let body,data;try{body=await readBody(req);data=JSON.parse(body)}catch{return json({ok:false,error:'Dữ liệu không hợp lệ'},400)}
  if(typeof data?.id!=='string'||data.id.length>250||typeof data.text!=='string'||!data.text.trim()||data.text.length>3500)return json({ok:false,error:'Tin Telegram 07 không hợp lệ'},400);
  if(/^bot07:test:[0-9]+$/.test(data.id)){if(await limited(req,env,'bot07-test'))return json({ok:false,error:'Quá nhiều tin thử'},429,{'Retry-After':'60'});return privateRelay07(env,key,body)}
  const sig=signalIdentity(data);if(!data.id.startsWith('bot07:')||!sig||sig.error)return json({ok:false,error:sig?.error||'Chỉ nhận tín hiệu BOT 07'},400);
  if(!env.SIGNAL_GUARD)return json({ok:false,error:'Thiếu kho chống trùng Telegram 07'},503);
  const name=hex(await crypto.subtle.digest('SHA-256',enc.encode('private07|'+key+'|'+sig.key)));
  const guard=env.SIGNAL_GUARD.get(env.SIGNAL_GUARD.idFromName(name));
  return guard.fetch(new Request('https://signal-guard.internal/alert',{method:'POST',headers:{'X-Relay-Key':key,'X-Route-07':'1','Content-Type':'application/json'},body}));
 }
 if(path==='/relay/alert'||path==='/relay/chat-id'){
  if(!postOK(req,url))return json({ok:false,error:'Forbidden'},403);
  const key=trimRelayKeyR182(req.headers.get('X-Relay-Key'));if(!/^[a-f0-9]{64}$/i.test(key))return json({ok:false,error:'Relay Key không đúng định dạng'},401);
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
