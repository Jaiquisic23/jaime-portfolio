const $=id=>document.getElementById(id)
const local=location.hostname==='127.0.0.1'
if(local){$('env').textContent='Solo en este equipo';$('website').href='http://127.0.0.1:4381/en/'}
const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'})
const time=new Intl.DateTimeFormat('es-ES',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Rome'})
const fmt=n=>n.toLocaleString('es-ES')
const pct=(n,total)=>total?(100*n/total).toLocaleString('es-ES',{maximumFractionDigits:1})+' %':'—'
const contact={email_click:'Clics en correo',email_copy:'Copias del correo',linkedin_click:'Clics en LinkedIn',cv_request_click:'Clics para solicitar el CV'}
const label={...contact,work_click:'Clic en Mi trabajo',contact_click:'Clic en Contacto',directa:'Directa o desconocida',google:'Google',linkedin:'LinkedIn',interna:'Interna',otra:'Otra','sin-campana':'Sin campaña','/':'Inicio','/en/experience/':'Mi trabajo','/en/contact/':'Contacto','/en/about/':'Sobre mí','/en/articles/':'Artículos','/en/work/search-panel/':'Panel de búsqueda','/en/articles/how-well-do-we-explain-what-we-fix/':'How Well Do We Explain What We Fix?','/en/articles/i-broke-production-trying-to-fix-it/':'I broke production trying to fix it','/en/articles/it-works-today-six-months-from-now/':'It Works Today. What Happens Six Months from Now?','/en/articles/sensemaking-in-production/':'Sensemaking in Production: Understanding the Problem'}
const title=x=>Object.hasOwn(label,x)?label[x]:x
const unique=(rows,key)=>new Set(rows.map(r=>r[key])).size
function group(rows,key){const groups=new Map();for(const r of rows){const v=r[key];if(!groups.has(v))groups.set(v,[]);groups.get(v).push(r)}return [...groups.values()]}
const conversion=e=>Object.hasOwn(contact,e.name)
const isArticle=e=>e.page.startsWith('/en/articles/')&&e.page!=='/en/articles/'
const viewed=e=>e.name==='page_view'
const work=e=>viewed(e)&&(e.page==='/en/experience/'||e.page.startsWith('/en/work/'))
const empty=(a,b='')=>'<div class="empty"><div><strong>'+a+'</strong><p>'+b+'</p></div></div>'
const box=(heading,body,sub='')=>'<section class="box"><h2>'+heading+'</h2><p>'+sub+'</p>'+body+'</section>'
const row=(text,n,total)=>'<div class="row"><span>'+text+'</span><strong>'+fmt(n)+(total?' · '+pct(n,total):'')+'</strong></div><progress aria-label="'+text+'" max="'+(total||1)+'" value="'+n+'"></progress>'
const table=(heads,rows)=>rows.length?'<div class="scroll"><table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':empty('Sin actividad en este periodo')
let all=[], tab=0, metric='visitor'
function plot(data,days){
 const values=days.map(d=>{const r=data.filter(x=>x.day===d);return metric==='views'?r.filter(viewed).length:unique(r,metric)})
 const max=Math.max(1,...values), points=values.map((n,i)=>[days.length===1?300:6+i*588/(days.length-1),162-n*150/max])
 const grid=[12,62,112,162].map(y=>'<path stroke="#e1e9e3" stroke-dasharray="4 4" d="M0 '+y+'h600"/>').join('')
 const line=data.length?'<polyline points="'+points.join(' ')+'" fill="none" stroke="#1b835e" stroke-width="2.5"/>'+points.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="3" fill="#116044"><title>'+days[i]+': '+values[i]+'</title></circle>').join(''):''
 const options=[['visitor','Visitantes únicos'],['sid','Sesiones'],['views','Páginas vistas']].map(([k,v])=>'<option value="'+k+'" '+(k===metric?'selected':'')+'>'+v+'</option>').join('')
 const dates=days.filter((_,i)=>!i||i===days.length-1||i===Math.floor(days.length/2)).map(d=>'<span>'+d.slice(8)+'/'+d.slice(5,7)+'</span>').join('')
 return '<section class="box"><div class="top"><h2>Actividad diaria</h2><select id="metric" aria-label="Métrica del gráfico">'+options+'</select></div><div class="plot"><svg viewBox="0 0 600 175" preserveAspectRatio="none">'+grid+line+'</svg>'+(!data.length?empty('Sin visitas registradas',all.length?'Prueba con otros filtros.':'La primera visita con permiso de medición aparecerá aquí.'):'')+'</div><div class="axis">'+dates+'</div></section>'
}
function funnel(sessions){
 const tests=[x=>viewed(x)&&isArticle(x),x=>x.name==='article_depth'&&x.value===75,work,conversion]
 const counts=[0,0,0,0]
 for(const events of sessions){
  let step=0
  for(const e of events) if(step<4&&tests[step](e))counts[step++]++
 }
 return box('Del artículo al contacto',['Visitan un artículo','Alcanzan el 75 %','Visitan Mi trabajo','Realizan una acción de contacto'].map((x,i)=>row(x,counts[i],counts[0])).join(''),'Sesiones que completan los pasos en orden')
}
function render(){
 const today=date.format(Date.now()), days=Array.from({length:+$('range').value},(_,i)=>new Date(Date.parse(today)-i*86400000).toISOString().slice(0,10)).reverse()
 const data=all.filter(e=>e.day>=days[0]&&e.day<=today&&['source','campaign'].every(k=>!$(k).value||$(k).value===e[k]))
 const sessions=group(data,'sid'), views=data.filter(viewed), converted=sessions.filter(s=>s.some(conversion)).length
 $('cards').innerHTML=[['Visitantes únicos',fmt(unique(data,'visitor'))],['Sesiones',fmt(sessions.length)],['Páginas vistas',fmt(views.length)],['Conversión a contacto',pct(converted,sessions.length)]].map(([k,v])=>'<div class="box"><small>'+k+'</small><b>'+v+'</b></div>').join('')
 const top=(key)=>group(data,key).map(r=>[title(r[0][key]),unique(r,'visitor'),unique(r,'sid'),r.filter(viewed).length,unique(r.filter(conversion),'sid')]).sort((a,b)=>b[3]-a[3])
 const source=top('source')
 let html=''
 if(tab===0){
   html='<div class="grid">'+plot(data,days)+box('Origen de las sesiones',source.map(r=>row(r[0],r[2],sessions.length)).join('')||empty('Sin fuentes registradas','Aquí verás cómo llegan los lectores.'))+'</div><div class="grid">'+box('Páginas más vistas',table(['Página','Visitantes','Sesiones','Vistas'],top('page').map(r=>r.slice(0,4))))+funnel(sessions)+'</div>'+box('Campañas',table(['Campaña','Visitantes','Sesiones','Vistas','Sesiones con contacto'],top('campaign')))
 }else if(tab===1){
   const articles=group(data.filter(isArticle),'page').map(r=>[title(r[0].page),unique(r,'visitor'),r.filter(viewed).length,...[25,50,75,100].map(n=>r.filter(x=>x.name==='article_depth'&&x.value===n).length),r.filter(x=>x.name==='work_click').length])
   html=box('Lectura por artículo',table(['Artículo','Visitantes','Vistas','25 %','50 %','75 %','100 %','Clics a Mi trabajo'],articles),'Vistas que alcanzaron cada tramo de la página.')+box('Tiempo visible por artículo',table(['Artículo','30 s','1 min','2 min','5 min'],group(data.filter(isArticle),'page').map(r=>[title(r[0].page),...[30,60,120,300].map(n=>r.filter(e=>e.name==='article_visible'&&e.value===n).length)])))
 }else if(tab===2){
   const paths=sessions.sort((a,b)=>b.at(-1).ts-a.at(-1).ts).slice(0,100).map(s=>'<div class="path"><span>'+time.format(s[0].ts)+'</span>'+title(s[0].source)+' · '+title(s[0].campaign)+'<div>'+s.map(e=>viewed(e)?title(e.page):e.name==='article_depth'?e.value+' %':e.name==='article_visible'?e.value+' s visibles':title(e.name)).join(' → ')+'</div></div>')
   html=funnel(sessions)+box('Últimos recorridos',paths.join('')||empty('Sin sesiones registradas'),'Hasta 100 sesiones, sin mostrar identificadores.')
 }else{
   html='<div class="grid">'+box('Acciones de contacto',table(['Acción','Total','Sesiones'],Object.entries(contact).map(([k,v])=>{const r=data.filter(x=>x.name===k);return [v,r.length,unique(r,'sid')]})))+box('Sesiones con contacto',row('Al menos una acción',converted,sessions.length))+'</div>'+box('Conversión por fuente',table(['Fuente','Sesiones','Con contacto','Conversión'],source.map(r=>[r[0],r[2],r[4],pct(r[4],r[2])])))
 }
 $('content').innerHTML=html
 if($('metric')) $('metric').onchange=e=>{metric=e.target.value;render()}
}
async function load(){
 $('reload').disabled=true
 try{
  const result=[]
  let url='/datos'
  while(url){
   const res=await fetch(url,{cache:'no-store'})
   if(!res.ok) throw Error()
   const rows=await res.json()
   for(const e of rows)result.push({...e,day:date.format(e.ts)})
   url=rows.length===1000?'/datos?after='+rows.at(-1).ts+'&id='+rows.at(-1).id:null
  }
  all=result
  for(const k of ['source','campaign']){
   const select=$(k),value=select.value
   select.length=1
   for(const x of new Set(all.map(e=>e[k])))select.add(new Option(title(x),x,false,x===value))
  }
  render()
  $('status').className=''
  $('status').textContent=(local?'Medición local':'Datos del portfolio')+' · Actualizado a las '+new Date().toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})
 }catch{$('status').className='red';$('status').textContent='No se pudieron actualizar los datos. Vuelve a intentarlo.'}
 finally{$('reload').disabled=false}
}
$('reload').onclick=load
for(const k of ['range','source','campaign'])$(k).onchange=render
const tabs=document.querySelectorAll('nav button')
tabs.forEach((button,i)=>button.onclick=()=>{tab=i;tabs.forEach(b=>b.classList.toggle('on',b===button));render()})
load()
