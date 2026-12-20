import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
const source=await readFile('dist/_worker.js');
const worker=(await import('data:text/javascript;base64,'+source.toString('base64'))).default;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.jpg':'image/jpeg','.woff2':'font/woff2','.txt':'text/plain'};
const ASSETS={async fetch(req){
  const name=new URL(req.url).pathname.slice(1)||'index.html';
  if(!/^[a-z0-9.-]+$/.test(name)||!types[extname(name)])return new Response(null,{status:404});
  return new Response(await readFile('dist/'+name),{headers:{'Content-Type':types[extname(name)]}});
}};
http.createServer(async(req,res)=>{
  try{
    const host=req.headers.host;
    if(!/^(127\.0\.0\.1:4178|[a-z0-9-]+\.trycloudflare\.com)$/.test(host)||!req.url.startsWith('/'))return res.writeHead(403).end();
    const url=(host.includes(':')?'http://':'https://')+host+req.url;
    const init={method:req.method,headers:req.headers};
    if(req.method==='POST'){
      if(!(+req.headers['content-length']<=2048))return res.writeHead(413).end();
      const chunks=[];
      for await(const chunk of req)chunks.push(chunk);
      init.body=Buffer.concat(chunks);
    }
    const response=await worker.fetch(new Request(url,init),{ASSETS});
    res.writeHead(response.status,Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  }catch{res.writeHead(500).end()}
}).listen(4178,'127.0.0.1');
