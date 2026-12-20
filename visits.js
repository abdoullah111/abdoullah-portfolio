import {readFileSync,writeFileSync,mkdirSync,renameSync} from 'node:fs'
import {resolve} from 'node:path'

export function visits(req,res,next){
  if(req.url!=='/api/visits')return next()
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Type','application/json')
  if(req.method!=='POST'||req.headers['x-portfolio']!=='visit'){
    res.writeHead(405).end('{}')
    return
  }
  const dir=resolve('.visits')
  const file=resolve(dir,'total')
  try{
    mkdirSync(dir,{recursive:true})
    let count=0
    try{count=Number(readFileSync(file,'utf8'))}catch(err){if(err.code!=='ENOENT')throw err}
    if(!Number.isSafeInteger(count))throw Error('Invalid counter')
    if(!/(^|;\s*)ab_visit=1(;|$)/.test(req.headers.cookie||'')){
      writeFileSync(file+'.tmp',String(++count))
      renameSync(file+'.tmp',file)
      res.setHeader('Set-Cookie','ab_visit=1; Max-Age=1800; HttpOnly; SameSite=Lax; Path=/api')
    }
    res.end(JSON.stringify({count}))
  }catch{res.writeHead(503).end('{}')}
}
