import assert from 'node:assert/strict'
import app from './dist/server/index.js'
const get=path=>app.fetch(new Request('http://local/'+path))
assert.equal((await get('market?symbol=OTHER&interval=1h')).status,400)
const js=(await (await get('')).text()).split('<script>')[1].split('</script>')[0]
const {calc,classify}=new Function(js.split("$('pair').onchange")[0]+';return {calc,classify}')()
const rows=Array.from({length:80},(_,i)=>[0,0,0,0,1+i,0,Date.now()-(79-i)*60000-5000])
assert.equal(calc(rows,0).dir,1)
assert.equal(calc(rows.slice(0,60),0),null)
assert.equal(calc(rows.filter((_,i)=>i!==30),0),null)
assert.equal(calc([...rows,[0,0,0,0,1,0,Date.now()+5000]],0).last,80)
assert.equal(calc(rows.map(r=>r.map((p,i)=>i===4?100-p:p)),0).dir,-1)
assert.equal(classify({title:'BTC ETF approved'}).dir,1)
assert.equal(classify({title:'ETH hacked'}).dir,-1)
assert.equal(classify({title:'BTC ETF not approved'}).dir,0)
global.fetch=async url=>{
 if(!url.includes('decrypt.co'))throw Error()
 const el='<item><title><![CDATA[BTC news]]></title><link>https://decrypt.co/test</link><pubDate>'+new Date().toUTCString()+'</pubDate></item>'
 return new Response(el+el+el.replace('decrypt.co','other.com').replace('BTC','ETH'))
}
const news=await (await get('news')).json()
assert.equal(news.items.length,1)
assert.equal(news.sources.filter(s=>s.ok).length,1)
console.log('PASS')
