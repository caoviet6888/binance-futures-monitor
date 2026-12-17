import {runBatch} from './batch.mjs';
import {runHistory} from './history.mjs';
import {archiveLoader,archiveCutoff} from './archive.mjs';
const progress=message=>self.postMessage({progress:message});
async function request(path,q,binary=false){
 const url=path+'?'+new URLSearchParams(q);
 for(let attempt=0;attempt<3;attempt++){
  const r=await fetch(url,{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(40000)});
  if(r.status===429&&attempt<2){progress('Tạm nghỉ 60 giây do giới hạn tải dữ liệu');await new Promise(resolve=>setTimeout(resolve,61000));continue}
  if(binary&&r.status===404)return null;
  if(!r.ok){let data;try{data=await r.json()}catch{}throw Error(data?.error||'HTTP '+r.status)}
  return binary?await r.arrayBuffer():await r.json();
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
