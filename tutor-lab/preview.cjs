const http=require('node:http'), fs=require('node:fs'),path=require('node:path')
const docs=path.resolve(__dirname,'../docs')
function server(){
 return http.createServer((req,res)=>{
  let p=new URL(req.url,'http://127.0.0.1').pathname
  if(!/^\/[\w./-]*$/.test(p)||p.includes('..'))return res.writeHead(400).end()
  if(p.endsWith('/'))p+='index.html'
  const file=p==='/tutor-lab/index.html'?path.join(__dirname,'index.html'):path.join(docs,p)
  fs.readFile(file,(err,data)=>{
   if(err)return res.writeHead(404).end()
   if(p==='/index.html')data=data.toString().replace('<div class="learning-entry-options">','<div class="learning-entry-options"><a class="secondary" href="./tutor-lab/">個別レッスン（試作）</a>')
   res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',mjs:'text/javascript',json:'application/json',css:'text/css',svg:'image/svg+xml'})[p.split('.').pop()]||'application/octet-stream')
   res.end(data)
  })
 })
}
module.exports=server
if(require.main===module)server().listen(4179,'127.0.0.1',()=>console.log('http://127.0.0.1:4179/'))
