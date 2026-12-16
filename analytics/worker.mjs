const types = new Set(['page_view','article_depth','article_visible','work_click','contact_click','email_click','email_copy','linkedin_click','cv_request_click'])
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/
const tag = /^[a-z0-9][a-z0-9_-]{0,63}$/i
const page = /^\/(?:en\/(?:[a-z0-9-]+\/){0,4})?$/
const day = 86400000
export function row(e,now) {
  if (!e || !types.has(e.name) || ![e.id,e.visitor,e.sid].every(x=>typeof x==='string' && uuid.test(x))
      || ![e.source,e.medium,e.campaign].every(x=>typeof x==='string' && tag.test(x))
      || typeof e.page!=='string' || e.page.length>180 || !page.test(e.page)
      || !Number.isSafeInteger(e.ts) || Math.abs(e.ts-now)>day) return null
  const allowed = e.name==='article_depth' ? [25,50,75,100] : e.name==='article_visible' ? [30,60,120,300] : [0]
  if (!allowed.includes(e.value)) return null
  return [e.id,e.ts,e.visitor,e.sid,e.source,e.campaign,e.medium,e.page,e.name,e.value]
}
export const insert='INSERT OR IGNORE INTO events VALUES(?,?,?,?,?,?,?,?,?,?)'
const reply=(body,status=200,extra={})=>new Response(body,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',...extra}})
export async function collect(req,db,origin) {
  if (req.headers.get('Origin')!==origin || !req.headers.get('Content-Type')?.startsWith('text/plain')) return reply(null,403)
  if (Number(req.headers.get('Content-Length'))>12000) return reply(null,413)
  let data
  try {const raw=await req.text(); if(raw.length>12000) return reply(null,413); data=JSON.parse(raw)} catch {return reply(null,400)}
  if (!Array.isArray(data)||!data.length||data.length>12) return reply(null,400)
  const now=Date.now(), rows=data.map(e=>row(e,now))
  if (rows.some(x=>!x)) return reply(null,400)
  await db.batch(rows.map(values=>db.prepare(insert).bind(...values)))
  return reply(null,204,{'Access-Control-Allow-Origin':origin})
}
export async function stats(url,db){
  const ts=Number(url.searchParams.get('after')||0), id=url.searchParams.get('id')||''
  if (!Number.isSafeInteger(ts)||(id&&!uuid.test(id))) return reply(null,400)
  const {results}=await db.prepare('SELECT * FROM events WHERE ts >= ? AND (ts,id) > (?,?) ORDER BY ts,id LIMIT 1000')
    .bind(Date.now()-91*day,ts,id).all()
  return reply(JSON.stringify(results),200,{'Content-Type':'application/json'})
}
export default {
  async scheduled(_,env){await env.DB.prepare('DELETE FROM events WHERE ts < ?').bind(Date.now()-91*day).run()},
  async fetch(req,env){
    const url=new URL(req.url)
    if(url.pathname==='/eventos' && req.method==='POST') return collect(req,env.DB,'https://jaimequinterosicre.com')
    if(!env.PANEL_PASSWORD || env.PANEL_PASSWORD.length<20) return reply(null,503)
    const enc=new TextEncoder()
    const hash=s=>crypto.subtle.digest('SHA-256',enc.encode(s))
    const [a,b]=await Promise.all([hash(req.headers.get('Authorization')||''),hash('Basic '+btoa('jaime:'+env.PANEL_PASSWORD))])
    if(!crypto.subtle.timingSafeEqual(a,b)) return reply('Acceso privado',401,{'WWW-Authenticate':'Basic realm="Panel privado"'})
    if(url.pathname==='/datos') return stats(url,env.DB)
    const result=await env.ASSETS.fetch(req)
    const copy=new Response(result.body,result)
    copy.headers.set('Cache-Control','private, no-store')
    copy.headers.set('X-Frame-Options','DENY')
    copy.headers.set('X-Robots-Tag','noindex')
    return copy
  }
}
