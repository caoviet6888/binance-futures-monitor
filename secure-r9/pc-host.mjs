// The existing service owns passwords, CSRF checks, sessions and relay deduplication.
export default {
 async fetch(req,env){
  const url=new URL(req.url);
  if(req.method!=='GET'||!['/','/index.html'].includes(url.pathname))return env.MONITOR.fetch(req);
  const check=await env.MONITOR.fetch(new Request(new URL('/session/status',url),{
   headers:{Cookie:req.headers.get('Cookie')||''},redirect:'manual'
  }));
  if(check.status===401)return env.MONITOR.fetch(new Request(new URL('/login',url),req));
  if(check.status!==200||(await check.json()).ok!==true)return new Response('Session unavailable',{status:503});
  const asset=await env.ASSETS.fetch(new Request(new URL('/',url)));
  const headers=new Headers(asset.headers);
  headers.set('Cache-Control','no-store, private');
  headers.set('X-Content-Type-Options','nosniff');
  headers.set('X-Frame-Options','DENY');
  headers.set('Referrer-Policy','same-origin');
  return new Response(asset.body,{status:asset.status,headers});
 }
};
