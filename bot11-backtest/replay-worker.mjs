import {runBatch} from './batch.mjs';
import {runHistory} from './history.mjs';
async function fetchPage(q){
 const url='/bot11/history?'+new URLSearchParams(q);
 for(let attempt=0;attempt<2;attempt++){
  const r=await fetch(url,{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(25000)});
  if(r.status===429&&attempt===0){self.postMessage({progress:'Tạm nghỉ 60 giây do giới hạn API'});await new Promise(resolve=>setTimeout(resolve,61000));continue}
  const data=await r.json();if(!r.ok)throw Error(data?.error||'HTTP '+r.status);return data;
 }
 throw Error('Giới hạn tải nến');
}
self.onmessage=async e=>{try{const {data,cfg,bot,history}=e.data;const report=history?await runHistory(history,cfg,fetchPage,progress=>self.postMessage({progress})):runBatch(data,cfg,bot);self.postMessage({ok:true,report})}catch(err){self.postMessage({ok:false,error:String(err.message||err)})}};
