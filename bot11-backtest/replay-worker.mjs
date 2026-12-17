import {runBatch} from './batch.mjs';
import {runHistory} from './history.mjs';
import {archiveLoader,archiveCutoff} from './archive.mjs';
const progress=message=>self.postMessage({progress:message});
// Keep this single browser job below the server's 60 requests/minute.
let nextRequest=0,downloaded=0;
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function request(path,q,binary=false){
 const url=path+'?'+new URLSearchParams(q);
 const name=q.symbol+' '+(q.interval||'')+(q.date?' · '+q.date:'');
 for(let attempt=0;attempt<3;attempt++){
  const delay=Math.max(0,nextRequest-Date.now());if(delay)await sleep(delay);
  nextRequest=Date.now()+1350;
  const r=await fetch(url,{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(40000)});
  if(binary&&r.status===404)return null;
  if(!r.ok){
   let data;try{data=await r.json()}catch{}
   if(r.status===429&&attempt<2){
    const raw=r.headers.get('Retry-After'),seconds=raw&&/^\d+$/.test(raw)?Number(raw):raw?Math.ceil((Date.parse(raw)-Date.now())/1000):60;
    const wait=Math.max(1,Number.isFinite(seconds)?seconds:60)+1;
    if(wait>300)throw Error('Nguồn dữ liệu yêu cầu tạm nghỉ '+wait+' giây. Dừng lượt này để tuân thủ giới hạn.');
    const until=Date.now()+wait*1000;
    while(Date.now()<until){progress('Giới hạn tải '+(data?.code||'HTTP 429')+' · '+name+' · đã tải '+downloaded+' tệp/trang · tiếp tục sau '+Math.ceil((until-Date.now())/1000)+' giây');await sleep(Math.min(1000,Math.max(0,until-Date.now())))}
    continue;
   }
   throw Error(name+' · '+(data?.error||'HTTP '+r.status)+(data?.code?' ['+data.code+']':''));
  }
  const result=binary?await r.arrayBuffer():await r.json();downloaded++;
  progress('Đã tải '+downloaded+' tệp/trang · '+name);
  return result;
 }
 throw Error('Giới hạn tải dữ liệu');
}
self.onmessage=async e=>{try{
 const {data,cfg,bot,history}=e.data;let report;
 if(!history)report=runBatch(data,cfg,bot);
 else{
  const useArchive=history.source!=='REST',opts={...history,now:useArchive?archiveCutoff(history.now):history.now};
  const loader=useArchive?archiveLoader(q=>request('/bot11/archive',q,true),progress):q=>request('/bot11/history',q);
  report=await runHistory(opts,cfg,loader,progress);
  report.source=useArchive?'BINANCE_PUBLIC_ARCHIVE':'BINANCE_REST';
  report.actualEndUTC=new Date(opts.now).toISOString();
 }
 self.postMessage({ok:true,report})
}catch(err){self.postMessage({ok:false,error:String(err.message||err)})}};
