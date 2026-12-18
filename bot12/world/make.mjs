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
const output='dist/server/index.js'
const v5=read(output).replace('export default {async fetch(req,env){',()=>read('brief-server.js')+'\nconst aiRunner='+JSON.stringify(read('research.mjs'))+'\nconst guide='+JSON.stringify(read('RUN.md'))+'\nexport default {async fetch(req,env){')
.replace(" if(p==='/collect.mjs')",` if(p==='/brief'){try{return await handleBrief(req,env)}catch{return reply({error:'Chưa đọc hoặc lưu được bản tin'},500)}}
 if(p==='/research.mjs'||p==='/guide')return new Response(p==='/guide'?guide:aiRunner,{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}})
 if(p==='/collect.mjs')`)
.replace('FREE · V4 GLOBAL','FREE · V5 AI')
.replace('</style>\n<header>',()=>read('brief.css')+'</style>\n<header>')
.replace('<div class="row tools">',()=>read('brief.html')+'<div class="row tools">')
.replace('function refresh(){market();loadNews();loadContext();loadLog()}',()=>read('brief-client.js')+'\nfunction refresh(){market();loadNews();loadContext();loadLog();readBrief()}')
.replace("$('refresh').onclick=refresh", "$('aiSelect').onchange=()=>{briefIndex=Number($('aiSelect').value);showBrief()}\n$('refresh').onclick=refresh")
.replace("if(!document.hidden&&$('auto').checked)loadLog()", "if(!document.hidden&&$('auto').checked){loadLog();readBrief()}")
.replace("document.addEventListener('visibilitychange',sync)","document.addEventListener('visibilitychange',()=>{sync();if(!document.hidden&&$('auto').checked)readBrief()})")
fs.writeFileSync(output,v5)
