// V235 Telegram relay. Deploy as a Cloudflare Worker (module syntax).
// Set TELEGRAM_BOT_TOKEN, RELAY_KEY (64 hex characters), TELEGRAM_CHAT_ID as secrets.
// Send /start privately to your bot before using /chat-id.
const ORIGIN = 'https://caoviet6888.github.io';
const cors = {'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, X-Relay-Key','Vary':'Origin','Cache-Control':'no-store'};
const json = (data,status=200) => new Response(JSON.stringify(data),{status,headers:{...cors,'Content-Type':'application/json; charset=utf-8'}});
async function equalKey(a,b) {
  if(!/^[a-f0-9]{64}$/i.test(a||'') || !/^[a-f0-9]{64}$/i.test(b||'')) return false;
  const enc=new TextEncoder();
  const aa=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(a)));
  const bb=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(b)));
  let d=0;for(let i=0;i<aa.length;i++)d|=aa[i]^bb[i];return d===0;
}
async function telegram(env,method,data) {
  if(!/^\d+:[A-Za-z0-9_-]+$/.test(env.TELEGRAM_BOT_TOKEN||''))return {error:'Chưa cấu hình TELEGRAM_BOT_TOKEN',status:503};
  try{
    const res=await fetch('https://api.telegram.org/bot'+env.TELEGRAM_BOT_TOKEN+'/'+method,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),redirect:'manual',signal:AbortSignal.timeout(12000)});
    if(res.status>=300&&res.status<400)return {error:'Telegram trả về chuyển hướng HTTP '+res.status,status:502};
    let out;try{out=await res.json()}catch{return {error:'Telegram trả phản hồi không phải JSON (HTTP '+res.status+')',status:502}};
    if(!res.ok||!out.ok)return {error:'Telegram HTTP '+res.status+(res.status===409?' · kiểm tra webhook/getUpdates':res.status===403?' · mở bot và gửi /start':''),status:res.status===429?429:502};
    return {result:out.result};
  }catch(e){return {error:(e?.name==='TimeoutError'||e?.name==='AbortError')?'Telegram quá thời gian phản hồi':'Không kết nối được Telegram (lỗi mạng hoặc runtime)',status:502}}
}
export default {async fetch(req,env){
  const path=new URL(req.url).pathname;
  if(req.headers.get('Origin')!==ORIGIN)return json({ok:false,error:'Origin không được phép'},403);
  if(path!=='/alert'&&path!=='/chat-id')return json({ok:false,error:'Sai endpoint'},404);
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
  if(req.method!=='POST')return json({ok:false,error:'Chỉ hỗ trợ POST'},405);
  if(!await equalKey(req.headers.get('X-Relay-Key'),env.RELAY_KEY))return json({ok:false,error:'Relay Key không đúng hoặc chưa cấu hình'},401);
  if(path==='/chat-id'){
    const r=await telegram(env,'getUpdates',{limit:100,timeout:0,allowed_updates:['message']});
    if(r.error)return json({ok:false,error:r.error},r.status);
    const ids=[...new Set((r.result||[]).filter(x=>x.message?.chat?.type==='private').map(x=>String(x.message.chat.id)))];
    return json({ok:true,chat_ids:ids});
  }
  if(!/^-?\d+$/.test(env.TELEGRAM_CHAT_ID||''))return json({ok:false,error:'Chưa cấu hình TELEGRAM_CHAT_ID'},503);
  if(!req.headers.get('Content-Type')?.startsWith('application/json'))return json({ok:false,error:'Sai content type'},415);
  let data;
  try{const raw=await req.text();if(raw.length>16000)return json({ok:false,error:'Tin quá dài'},413);data=JSON.parse(raw)}catch{return json({ok:false,error:'JSON không hợp lệ'},400)}
  if(typeof data?.id!=='string'||!data.id||data.id.length>250||typeof data.text!=='string'||!data.text.trim()||data.text.length>3500)return json({ok:false,error:'Dữ liệu không hợp lệ'},400);
  const r=await telegram(env,'sendMessage',{chat_id:env.TELEGRAM_CHAT_ID,text:data.text,link_preview_options:{is_disabled:true}});
  if(r.error)return json({ok:false,error:r.error},r.status);
  return json({ok:true,message_id:r.result.message_id});
}};
