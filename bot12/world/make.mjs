import fs from 'node:fs'
import {instruments,contract,parseDaily,parseHourly} from './sources.mjs'
const read=f=>fs.readFileSync(f,'utf8')
const snap=process.argv[2]?{}:JSON.parse(read('world/seed.json'))
if(process.argv[2])
for(const [k] of instruments){
 const body=read(process.argv[2]+'/'+k)
 snap[k]=contract(k)?parseHourly(JSON.parse(body),Date.now()):parseDaily(body)
}
if(process.argv[2])fs.writeFileSync('world/seed.json',JSON.stringify(snap))
const script=read('world/sources.mjs').replaceAll('export ','')+'\nconst seed='+JSON.stringify(snap)+';\n'+read('world/client.js')
const html=read('world/panel.html')+'<script>;(function(){'+script+'})()</script>'
fs.writeFileSync('BOT12_Global.html','<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BOT 12 • Thị trường thế giới</title><style>body{background:#08131c;color:white;margin:0;padding:14px;font:16px system-ui}</style>'+html+'</html>')
const base=read(process.argv[3]||'world/template.js').replace('<p id="challenge">','<div id="chiefGlobal" class="mute">GLOBAL · Đang lấy dữ liệu BTC</div><p id="challenge">')
const server=read('world/sources.mjs').replaceAll('export ','')+read('world/server.js')
fs.writeFileSync('dist/server/index.js',base.replace('export default {async fetch(req,env){',()=>server+'\nconst worldPanel='+JSON.stringify(html)+'\nexport default {async fetch(req,env){').replace(" if(p==='/context')"," if(p==='/global')return globalFeed(u)\n if(p==='/context')").replace('<details id="archive"',()=>'${worldPanel}\n<details id="archive"').replace('const page=String.raw`','const page=String.raw`').replace('FREE · V3','FREE · V4 GLOBAL').replace('wss://fstream.binance.com;','wss://fstream.binance.com https://fred.stlouisfed.org;'))
