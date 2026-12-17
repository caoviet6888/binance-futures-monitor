// Official Binance USD-M public archive. No fabricated candles, no exchange keys.
const DAY=86400000,MAX=16*1024*1024;
export async function unzipCsv(buffer,expected){
 const a=new Uint8Array(buffer),v=new DataView(buffer);if(a.length<22||a.length>MAX)throw Error('ZIP kích thước không hợp lệ');
 let e=a.length-22;while(e>=Math.max(0,a.length-65557)&&v.getUint32(e,true)!==0x06054b50)e--;
 if(e<Math.max(0,a.length-65557)||v.getUint16(e+10,true)!==1)throw Error('ZIP không có đúng một CSV');
 const c=v.getUint32(e+16,true);if(c+46>a.length||v.getUint32(c,true)!==0x02014b50)throw Error('ZIP directory lỗi');
 const method=v.getUint16(c+10,true),flags=v.getUint16(c+8,true),crc=v.getUint32(c+16,true),size=v.getUint32(c+20,true),plain=v.getUint32(c+24,true),n=v.getUint16(c+28,true),local=v.getUint32(c+42,true);
 if(flags&1||size>MAX||plain>MAX||c+46+n>a.length||local+30>a.length||v.getUint32(local,true)!==0x04034b50)throw Error('ZIP không hỗ trợ');
 if(new TextDecoder().decode(a.slice(c+46,c+46+n))!==expected)throw Error('Tên CSV không khớp');
 const pos=local+30+v.getUint16(local+26,true)+v.getUint16(local+28,true);if(pos+size>c)throw Error('ZIP payload lỗi');
 let data;if(method===0)data=a.slice(pos,pos+size);else if(method===8){
  const reader=new Blob([a.slice(pos,pos+size)]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();const chunks=[];let total=0;
  try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>plain||total>MAX)throw Error('ZIP vượt giới hạn');chunks.push(value)}}finally{await reader.cancel().catch(()=>{});}
  data=new Uint8Array(total);let at=0;for(const chunk of chunks){data.set(chunk,at);at+=chunk.length}
 }else throw Error('ZIP phương thức nén không hỗ trợ');
 let sum=0xffffffff;for(const b of data){sum^=b;for(let k=0;k<8;k++)sum=(sum>>>1)^((sum&1)?0xedb88320:0)}
 if(data.length!==plain||((sum^0xffffffff)>>>0)!==crc)throw Error('ZIP CRC sai');
 return new TextDecoder('utf-8',{fatal:true}).decode(data);
}
export function csvRows(csv){
 const rows=[];for(const line of csv.trim().split(/\r?\n/)){const r=line.split(',');if(!rows.length&&/^(open_time|open time|timestamp)$/i.test(r[0].replace(/^\uFEFF/,'')))continue;if(r.length!==12||!/^\d{13}$/.test(r[0])||!/^\d{13}$/.test(r[6]))throw Error('CSV Binance sai định dạng');rows.push(r)}return rows;
}
export function archiveCutoff(now){return Math.floor(now/DAY)*DAY-DAY}
export function archiveLoader(fetchFile,progress=()=>{}){
 let cachedKey='',cachedRows=[],missingMonths=new Set();
 async function load(symbol,interval,kind,date){
  const key=[symbol,interval,kind,date].join('/');
  if(key===cachedKey)return cachedRows;
  progress('Kho Binance '+symbol+' '+interval+' · '+date);
  const file=await fetchFile({symbol,interval,kind,date});
  if(file===null)return null;
  const rows=csvRows(await unzipCsv(file,symbol+'-'+interval+'-'+date+'.csv'));
  cachedKey=key;cachedRows=rows;return rows;
 }
 return async q=>{
  const {symbol,interval,startTime,endTime,limit}=q;const collected=[];
  let cursor=startTime;
  while(cursor<=endTime){
   const d=new Date(cursor),day=d.toISOString().slice(0,10),month=day.slice(0,7),key=[symbol,interval,month].join('/');
   let rows=null;
   if(month<new Date().toISOString().slice(0,7)&&!missingMonths.has(key)){
    rows=await load(symbol,interval,'monthly',month);if(rows===null)missingMonths.add(key);
   }
   let until=Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1);
   if(rows===null){rows=await load(symbol,interval,'daily',day);until=Math.floor(cursor/DAY)*DAY+DAY;}
   if(rows===null)throw Error('Kho Binance chưa có '+symbol+' '+interval+' '+day+'; chọn kỳ dữ liệu cũ hơn hoặc thử lại.');
   for(const r of rows){const t=Number(r[0]);if(t>=cursor&&t<until&&t<=endTime)collected.push(r);}
   cursor=until;
  }
  if(collected.length!==limit)throw Error('Kho Binance thiếu nến: '+symbol+' '+interval+' ('+collected.length+'/'+limit+'). Không tự điền.');
  return collected;
 };
}
export function archiveTests(){
 if(archiveCutoff(Date.UTC(2026,11,18,5))!==Date.UTC(2026,11,17))throw Error('cutoff');
 if(csvRows('open_time,open,high,low,close,volume,close_time,quote_volume,count,taker_buy_volume,taker_buy_quote_volume,ignore\n1700000000000,1,2,1,2,1,1700000059999,2,1,0.5,1,0').length!==1)throw Error('header');
 let rejected=false;try{csvRows('1,2,3')}catch{rejected=true}if(!rejected)throw Error('bad CSV');
 return '3 archive checks passed';
}
