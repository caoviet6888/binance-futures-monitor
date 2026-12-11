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
  try{const u='https://viet-robot-alert.trump6888.workers.dev'+path.slice(6),request=new Request(u,{method:'POST',headers:{'Content-Type':'application/json','X-Relay-Key':key,'Origin':'https://caoviet6888.github.io'},body,redirect:'manual',signal:AbortSignal.timeout(16000)}),r=await env.TELEGRAM_RELAY.fetch(request);if(r.status>=300&&r.status<400)return json({ok:false,error:'Relay chuyển hướng HTTP '+r.status},502);const raw=await r.text();try{JSON.parse(raw)}catch{return json({ok:false,error:'Relay trả dữ liệu không hợp lệ · HTTP '+r.status},502)}return res(raw,r.status,{'Content-Type':'application/json; charset=utf-8'})}catch(e){const kind=e?.name==='TypeError'?'TYPE':e?.name==='TimeoutError'||e?.name==='AbortError'?'TIMEOUT':'RUNTIME';return json({ok:false,code:'RELAY_'+kind,error:'Kết nối nội bộ Telegram Relay lỗi '+kind},502)}
 }
 if(req.method!=='GET'&&req.method!=='HEAD')return json({ok:false,error:'Method not allowed'},405);
 if(!['/','/index.html','/top10-v2.0.29-price-cursor.js'].includes(path))return json({ok:false,error:'Not found'},404);
 const asset=await env.ASSETS.fetch(req);const headers=new Headers(asset.headers);for(const [k,v] of Object.entries(base))headers.set(k,v);headers.set('Referrer-Policy','same-origin');return new Response(asset.body,{status:asset.status,headers});
}};
