// Session validation, rate limiting and all bot routes stay in the existing app.
// Never make an asset available before an explicit success from the session API.
export default {
 async fetch(request,env){
  const url=new URL(request.url)
  if(!['/','/index.html'].includes(url.pathname)||!['GET','HEAD'].includes(request.method))
   return env.APP.fetch(request)
  const check=new URL('/session/status',url)
  const status=await env.APP.fetch(new Request(check,{headers:{cookie:request.headers.get('cookie')||''},redirect:'manual'}))
  if(status.status===401)return env.APP.fetch(new Request(new URL('/login',url),{headers:request.headers,redirect:'manual'}))
  if(status.status!==200||(await status.json().catch(()=>null))?.ok!==true)
   return new Response('Tạm thời không thể kiểm tra phiên đăng nhập.',{status:503,headers:{'Cache-Control':'no-store'}})
  const page=await env.ASSETS.fetch(new Request(new URL('/',url),{method:request.method}))
  const headers=new Headers(page.headers)
  headers.set('X-Frame-Options','DENY')
  headers.set('Referrer-Policy','same-origin')
  headers.set('Cache-Control','no-store, private')
  headers.set('X-Content-Type-Options','nosniff')
  return new Response(page.body,{status:page.status,headers})
 }
}
