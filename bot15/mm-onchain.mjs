// BOT15 V0.5: BTC address monitoring; explicit verified registry required.
export function validateRegistry(entries){
 if(!Array.isArray(entries))throw Error('Registry must be an array');
 const seen=new Set();
 return entries.map(e=>{
 if(e.chain!=='BTC'||typeof e.address!=='string'||!e.address.trim()||!e.organization||!e.source||!Number.isFinite(Date.parse(e.verifiedAt)))throw Error('Missing address provenance');
 const u=new URL(e.source);if(u.protocol!=='https:')throw Error('HTTPS provenance required');
 if(seen.has(e.address))throw Error('Duplicate address');seen.add(e.address);
 return {...e,address:e.address.trim()};
 });
}
export function summarizeAddress(address,transactions){
 const rows=[];
 for(const tx of transactions){
 if(!tx.status?.confirmed)continue;
 const received=(tx.vout||[]).filter(v=>v.scriptpubkey_address===address).reduce((a,v)=>a+Number(v.value),0);
 const spent=(tx.vin||[]).filter(v=>v.prevout?.scriptpubkey_address===address).reduce((a,v)=>a+Number(v.prevout.value),0);
 if(received||spent)rows.push({txid:tx.txid,time:tx.status.block_time,receivedBTC:received/1e8,spentBTC:spent/1e8,netBTC:(received-spent)/1e8});
 }
 return rows;
}
export async function scanWallets(registry=[],{signal,limit=10}={}){
 const entries=validateRegistry(registry);
 if(!entries.length)return {status:'no_verified_addresses',wallets:[]};
 const wallets=[];
 for(const e of entries.slice(0,Math.max(1,Math.min(10,limit)))){
 try{
 const r=await fetch('https://mempool.space/api/address/'+encodeURIComponent(e.address)+'/txs/chain',{signal,cache:'no-store'});
 if(!r.ok)throw Error('HTTP '+r.status);
 const tx=await r.json();if(!Array.isArray(tx))throw Error('Invalid response');
 wallets.push({...e,status:'observed',transactions:summarizeAddress(e.address,tx),coverage:'latest confirmed page only'});
 }catch(err){if(signal?.aborted)throw err;wallets.push({...e,status:'unavailable',error:String(err.message)});}
 }
 return {status:'partial_address_observation',observedAt:Date.now(),wallets,warning:'Address labels require independent verification; transfers are not trades and do not establish organization-wide positions.'};
}
