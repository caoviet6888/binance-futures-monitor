import {runBatch} from './batch.mjs';
self.onmessage=e=>{try{const {data,cfg,bot}=e.data;self.postMessage({ok:true,report:runBatch(data,cfg,bot)})}catch(err){self.postMessage({ok:false,error:String(err.message||err)})}};
