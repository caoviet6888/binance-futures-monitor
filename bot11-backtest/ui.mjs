const $=id=>document.getElementById(id);
let worker=null,report=null,source='IMPORTED',activeStatus='status';
const num=n=>Number.isFinite(n)?n.toLocaleString('en-US',{maximumFractionDigits:4}):'—';
function rows(id,values){const body=$(id);body.replaceChildren();for(const row of values){const tr=document.createElement('tr');for(const v of row){const td=document.createElement('td');td.textContent=String(v??'—');tr.append(td)}body.append(tr)}}
function reset(){report=null;$('save').disabled=true;rows('groups',[]);rows('results',[])}
function busy(on){for(const id of ['run','historyRun','demo','file','data'])$(id).disabled=on;for(const id of ['stop','historyStop'])$(id).disabled=!on;}
function finish(msg){worker?.terminate();worker=null;busy(false);$(activeStatus).textContent=msg}
function config(){const cfg={};for(const key of ['notional','feeBps','slipBps','latencyMs']){const f=$(key);if(!f.value||!f.checkValidity())throw Error('Cấu hình không hợp lệ: '+key);cfg[key]=Number(f.value)}return cfg}
function launch(payload,label,status){
 if(worker)return;activeStatus=status;reset();try{const cfg=config();worker=new Worker('/bot11/replay-worker.mjs',{type:'module'});busy(true);$(status).textContent='Đang chạy…';worker.onmessage=e=>{
 if(e.data.progress){$(status).textContent=e.data.progress;return}if(!e.data.ok){finish(e.data.error);return}
 report={...e.data.report,source:e.data.report.source??label,config:cfg,history:payload.history??null};
 rows('groups',Object.entries(report.groups).map(([k,g])=>[k,g.signals,g.closed,g.winRate===null?'—':num(g.winRate*100),num(g.netPnl),num(g.profitFactor),num(g.expectancy)]));
 rows('results',report.results.slice(0,500).map(r=>[r.id,r.bot,r.symbol,r.side,r.status+(r.reason?' / '+r.reason:''),num(r.entryPrice),num(r.exitPrice),num(r.fees),num(r.netPnl)]));$('save').disabled=false;
 finish('Hoàn thành · '+report.signals+' tín hiệu · '+report.observations+' mẫu/nến · '+label+(report.results.length>500?' · hiển thị 500 lệnh, báo cáo có đầy đủ':''));
 };worker.onerror=()=>finish('Lỗi Web Worker hoặc phiên đăng nhập.');worker.postMessage({...payload,cfg})}catch(e){finish(e.message)}}
$('demo').onclick=()=>{const t=1700000000000;source='SYNTHETIC_DEMO';$('data').value=JSON.stringify({signals:[{id:'demo-1',bot:'04',symbol:'BTCUSDT',side:'LONG',time:t,entry:100,stop:95,target:105},{id:'demo-2',bot:'07',symbol:'ETHUSDT',side:'SHORT',time:t,entry:50,stop:53,target:47}],prices:{BTCUSDT:[{time:t+1000,price:100},{time:t+2000,price:106}],ETHUSDT:[{time:t+1000,price:50},{time:t+2000,price:54}]}},null,2);reset();$('status').textContent='Đã nạp mẫu giả lập, chưa chạy.'};
$('data').oninput=()=>{source='IMPORTED';reset()};
$('file').onchange=async()=>{const f=$('file').files[0];if(!f)return;if(f.size>16000000){$('status').textContent='Tệp vượt 16 MB';return}try{$('data').value=await f.text();source='IMPORTED';reset();$('status').textContent='Đã nạp tệp, chưa chạy.'}catch(e){$('status').textContent=e.message}};
$('run').onclick=()=>{if(worker)return;try{if($('data').value.length>16000000)throw Error('Dữ liệu vượt giới hạn');launch({data:JSON.parse($('data').value),bot:$('bot').value},source,'status')}catch(e){$('status').textContent=e.message}};
$('historyRun').onclick=()=>{if(worker)return;const rr=$('rr');if(!rr.value||!rr.checkValidity()){$('historyStatus').textContent='RR không hợp lệ';return}
 const selected=id=>Array.from($(id).querySelectorAll('input:checked'),x=>x.value);
 launch({history:{symbols:$('symbols').value.toUpperCase().split(/[\s,;]+/).filter(Boolean),frames:selected('frames'),days:Number($('days').value),source:$('historySource').value,bots:selected('refs'),rr:Number(rr.value),now:Date.now()}},'BINANCE_CLOSED_BAR_REFERENCE','historyStatus')};
$('stop').onclick=$('historyStop').onclick=()=>finish('Đã dừng.');
$('save').onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='BOT11-R184.1-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
