import {DB} from './local.mjs'
import http from 'node:http'
import app from './dist/server/index.js'
http.createServer(async(req,res)=>{
 try{const r=await app.fetch(new Request('http://localhost'+req.url),{DB});res.writeHead(r.status,Object.fromEntries(r.headers));res.end(await r.text())}catch{res.writeHead(500);res.end()}
}).listen(Number(process.argv.includes('--port')?process.argv[process.argv.indexOf('--port')+1]:process.env.PORT||4173),'127.0.0.1')
