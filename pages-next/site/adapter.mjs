// Integration adaptor for the existing *private* Site.
// Call it only inside the worker after trusted platform identity is verified.
const TOKEN=/^[a-f0-9]{64}$/;
const game=new Map([['/api/save','GET'],['/api/weather','GET'],['/api/action','POST'],['/mcp','POST']]);
const json=(x,status=200)=>new Response(JSON.stringify(x),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}});
export function createSiteAdapter(fetcher=fetch){
 return async function handle(request,env,verifiedOwner){
  const path=new URL(request.url).pathname;
  // No incoming header can grant authority here. verifiedOwner must come
  // exclusively from trusted Sites authentication at the parent worker.
  if(!env.HOOT_SITE_OWNER_ID||verifiedOwner!==env.HOOT_SITE_OWNER_ID)return json({error:'Owner only.'},403);
  if(!TOKEN.test(env.HOOT_ADAPTER_SECRET||''))return json({error:'Backend not configured.'},503);
  let backend,pages;
  try{backend=new URL(env.HOOT_BACKEND_ORIGIN);pages=new URL(env.HOOT_PAGES_URL);if(backend.protocol!=='https:'||backend.origin!==env.HOOT_BACKEND_ORIGIN||pages.protocol!=='https:'||pages.hash||pages.search||backend.username||backend.password||pages.username||pages.password)throw Error()}catch{return json({error:'Backend not configured.'},503)}
  if(request.method==='POST'&&path!=='/mcp'){
   if(request.headers.get('origin')!==new URL(request.url).origin||!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'Same-origin JSON only.'},403);
  }
  let target;
  if(path==='/api/pages/authorize'&&request.method==='POST')target='/adapter/pair';
  else if(path==='/api/pages/revoke'&&request.method==='POST')target='/adapter/revoke';
  else if(path==='/api/pages/devices'&&request.method==='GET')target='/adapter/devices';
  else if(game.get(path)===request.method)target='/adapter'+path;
  else return null; // Parent worker handles safe static assets/discovery only.
  const headers={'x-hoot-service':env.HOOT_ADAPTER_SECRET};
  let body;if(request.method==='POST'){headers['content-type']='application/json';body=target==='/adapter/pair'?'{}':await request.text();if(body.length>65_536)return json({error:'Request too large.'},413)}
  let r;try{r=await fetcher(new URL(target,backend),{method:request.method,headers,body,redirect:'error',signal:AbortSignal.timeout(10_000)});}catch{return json({error:'Private backend unavailable.'},503)}
  if(target==='/adapter/pair'&&r.ok){const pair=await r.json();if(!TOKEN.test(pair.code||'')||!Number.isFinite(pair.expiresAt))return json({error:'Pairing unavailable.'},502);pages.hash='code='+pair.code;return json({launchUrl:pages.href,expiresAt:pair.expiresAt})}
  // Keep Sites error responses generic; avoid caching or forwarding sensitive headers.
  if(!r.ok)return json({error:'Private backend rejected the request.'},r.status);
  return new Response(r.body,{status:r.status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}});
 };
}
