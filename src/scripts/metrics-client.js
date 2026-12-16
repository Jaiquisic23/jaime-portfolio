const endpoint = document.querySelector('meta[name="portfolio-metrics"]')?.content
const local = location.origin === 'http://127.0.0.1:4381' && endpoint === 'http://127.0.0.1:4380/eventos'
const production = location.origin === 'https://jaimequinterosicre.com' &&
  /^https:\/\/[\w-]+\.[\w-]+\.workers\.dev\/eventos$/.test(endpoint)
const pref = 'jq.analytics.choice', key = 'jq.analytics.state'
const queue = []
let timer
const day = 86400000
function choice(){
  try {
    const saved=JSON.parse(localStorage.getItem(pref))
    if(saved?.expires>Date.now()) return saved.allow
    localStorage.removeItem(key)
    localStorage.removeItem(pref)
  } catch {return false}
}
function flush(){
  clearTimeout(timer)
  if(choice()!==true) queue.length=0
  if(!queue.length) return
  const body=JSON.stringify(queue.splice(0))
  fetch(endpoint,{method:'POST',keepalive:true,body,credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{})
}
let started=false, view
export function record(detail){
  if(!started || choice()!==true) return
  const ts=Date.now()
  try {
    const old=JSON.parse(localStorage.getItem(key))
    const visitor=old?.visitor||crypto.randomUUID()
    const continuing=old && ts-old.last<1800000
    const state=continuing?old:{
      visitor,sid:crypto.randomUUID(),source:detail.utm_source||'directa',
      campaign:detail.utm_campaign||'sin-campana',medium:detail.utm_medium||'sin-medio'
    }
    state.last=ts
    localStorage.setItem(key,JSON.stringify(state))
    const event={...state,id:crypto.randomUUID(),ts:Math.max(ts,(view||0)+1),page:detail.page,
      name:detail.name,value:detail.percent||detail.seconds||0}
    view=event.ts
    queue.push(event)
    if(queue.length===1) timer=setTimeout(flush,1500)
    if(queue.length>=12) flush()
  } catch {return}
}
export function init(start){
  if(!(local||production) || !crypto.randomUUID) return
  if(navigator.globalPrivacyControl || navigator.doNotTrack==='1'){
    try{localStorage.removeItem(key)}catch{}
    return
  }
  window.addEventListener('pagehide',flush)
  document.addEventListener('visibilitychange',()=>{if(document.hidden) flush()})
  const settings=document.createElement('button')
  settings.type='button'
  settings.className='metric-settings'
  settings.textContent='Analytics preferences'
  document.querySelector('.footer-links')?.append(settings)
  const notice=document.createElement('aside')
  notice.className='metric-notice'
  notice.setAttribute('aria-label','Optional analytics')
  notice.innerHTML='<strong>Can I measure how you use this site?</strong><p>With your permission, I use a random browser ID for 90 days to link page views, reading progress and clicks across visits. I store these events for up to 92 days. You can change your choice in the footer.</p><button class="btn btn-secondary" type="button">Decline</button> <button class="btn btn-secondary" type="button">Accept</button>'
  document.body.append(notice)
  settings.onclick=()=>{notice.hidden=false;notice.querySelector('button').focus()}
  function enable(){ if(!started){ started=true; start() }}
  notice.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
    try {
      localStorage.setItem(pref,JSON.stringify({allow:!!i,expires:Date.now()+90*day}))
      if(i) enable()
      else {queue.length=0;localStorage.removeItem(key); if(started) location.reload()}
    }catch{queue.length=0}
    notice.hidden=true
  })
  const saved=choice()
  notice.hidden=saved!==undefined
  if(saved) enable()
}
