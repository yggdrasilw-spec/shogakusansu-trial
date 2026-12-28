const http=require('node:http'), fs=require('node:fs'),path=require('node:path')
const practice=process.env.LECTURE_PRACTICE_ROOT||path.resolve(__dirname,'../../sansu-lecture-thirteen-return')
const docs=path.resolve(__dirname,'../docs')
function server(){
 return http.createServer((req,res)=>{
  let p=new URL(req.url,'http://127.0.0.1').pathname
  if(!/^\/[\w./-]*$/.test(p)||p.includes('..')||p.includes('/.'))return res.writeHead(400).end()
  if(p.endsWith('/'))p+='index.html'
  const root='/sansu-hitotsuzutsu/'
  if(p.startsWith(root)&&!/^([\w-]+\.)+(css|html|js|mjs|json|svg)$/.test(p.slice(root.length)))return res.writeHead(404).end()
  const file=p.startsWith(root)?path.join(practice,p.slice(root.length)):path.join(docs,p.replace(/^\/shogakusansu-trial\//,'/'))
  fs.readFile(file,(err,data)=>{
   if(err)return res.writeHead(404).end()
   res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',mjs:'text/javascript',json:'application/json',css:'text/css',svg:'image/svg+xml',mp3:'audio/mpeg'})[p.split('.').pop()]||'application/octet-stream')
   res.end(data)
  })
 })
}
module.exports=server
if(require.main===module)server().listen(4179,'127.0.0.1',()=>console.log('http://127.0.0.1:4179/'))
