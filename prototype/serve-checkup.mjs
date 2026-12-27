import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const docs=path.join(root,'docs'), prototype=path.join(root,'prototype','checkup');
const mime={'.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml'};
const entry='<aside style="margin:1rem 0"><a href="/checkup/">どこまで分かるか確かめる（ローカル試作）</a></aside>';
function fileAt(root,name){
  const file=path.resolve(root,name);
  return file.startsWith(path.resolve(root)+path.sep)?file:null;
}

export function previewServer(topicBase=docs,artifact) {
  return createServer(async (req,res)=>{
    try{
      if(req.method!=='GET'){res.writeHead(405).end();return;}
      const url=new URL(req.url,'http://127.0.0.1');
      const name=decodeURIComponent(url.pathname);
      if(artifact){
        const prefix='/trial-preview/';
        if(!name.startsWith(prefix)){res.writeHead(404).end();return;}
        const relative=name.slice(prefix.length);
        const file=fileAt(artifact,!relative||relative.endsWith('/')?relative+'index.html':relative);
        if(!file){res.writeHead(404).end();return;}
        const contents=await readFile(file);
        res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream','cache-control':'no-store'});
        res.end(contents);
        return;
      }
      if(name==='/checkup'){res.writeHead(302,{location:'/checkup/'}).end();return;}
      const check=name.startsWith('/checkup/');
      const relative=(check?name.slice('/checkup/'.length):name.slice(1))||'index.html';
      let file=fileAt(check?prototype:docs,relative);
      if(!check&&relative.startsWith('topics/')&&file&&!(await stat(file).catch(()=>null)))file=fileAt(topicBase,relative);
      if(!file){res.writeHead(404).end();return;}
      let contents=await readFile(file);
      if(!check&&relative==='index.html') contents=contents.toString('utf8').replace('<main>','<main>'+entry)
        .replace(/<script type="module" data-edu-feedback-loader[^>]*><\/script>/,'');
      res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream','cache-control':'no-store'});
      res.end(contents);
    }catch{res.writeHead(404).end();}
  });
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const server=previewServer(process.env.QA_TOPIC_ROOT||docs);
  const port=Number(process.env.CHECKUP_PORT||8414);
  server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'));
}
