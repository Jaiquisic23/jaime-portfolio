import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync,mkdirSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve,sep,extname} from 'node:path'
import {collect,stats} from './worker.mjs'
const dir=fileURLToPath(new URL('.',import.meta.url))
const web=resolve(dir,'web'), site=resolve(dir,'.local/site')
mkdirSync(resolve(dir,'.local'),{recursive:true})
const sql=new DatabaseSync(resolve(dir,'.local/metricas.sqlite'))
sql.exec(readFileSync(resolve(dir,'schema.sql'),'utf8'))
function clean(){sql.prepare('DELETE FROM events WHERE ts < ?').run(Date.now()-91*86400000)}
clean()
setInterval(clean,86400000).unref()
const db={
  prepare(text){return {bind(...values){
    const stmt=sql.prepare(text)
    return {all:()=>({results:stmt.all(...values)}),run:()=>stmt.run(...values)}
  }}},
  batch(queries){ sql.exec('BEGIN');try{queries.forEach(q=>q.run());sql.exec('COMMIT')}catch(e){sql.exec('ROLLBACK');throw e} }
}
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.xml':'application/xml','.txt':'text/plain'}
for (const [port,root] of [[4380,web],[4381,site]]) {
  const host='127.0.0.1:'+port
  createServer(async(req,res)=>{
    const finish=(status,data)=>{res.statusCode=status;res.end(data)}
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Frame-Options','DENY')
    if(req.headers.host!==host) return finish(403)
    try{
      const url=new URL(req.url,'http://'+host)
      let response
      if(port===4380 && url.pathname==='/eventos' && req.method==='POST'){
        const chunks=[]
        let n=0
        for await(const part of req){n+=part.length;if(n>12000)return finish(413);chunks.push(part)}
        response=await collect(new Request(url,{method:'POST',headers:req.headers,body:Buffer.concat(chunks)}),db,'http://127.0.0.1:4381')
      }else if(req.method!=='GET')return finish(405)
      else if(port===4380 && url.pathname==='/datos')response=await stats(url,db)
      if(response){
        response.headers.forEach((v,k)=>res.setHeader(k,v))
        return finish(response.status,await response.text())
      }
      let file=resolve(root,'.'+decodeURIComponent(url.pathname))
      if(!extname(file)) file=resolve(file,'index.html')
      if(!file.startsWith(root+sep)||!types[extname(file)]||!existsSync(file))return finish(404)
      res.setHeader('Content-Type',types[extname(file)])
      let body=readFileSync(file)
      if(port===4381 && file.endsWith('.html'))body=body.toString().replace('<head>','<head><meta name="portfolio-metrics" content="http://127.0.0.1:4380/eventos">')
      finish(200,body)
    }catch{finish(500)}
  }).listen(port,'127.0.0.1',()=>console.log('http://'+host))
}
