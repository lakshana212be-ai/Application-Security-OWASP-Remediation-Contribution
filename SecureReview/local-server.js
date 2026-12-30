import http from 'node:http';
import {readFile} from 'node:fs/promises';
import handler from './api/assessment.js';
const config=JSON.parse(await readFile(new URL('./vercel.json',import.meta.url),'utf8'));
const files={'/':['index.html','text/html; charset=utf-8'],'/style.css':['style.css','text/css; charset=utf-8'],'/app.js':['app.js','text/javascript; charset=utf-8']};
const server=http.createServer(async(req,res)=>{
  for(const {key,value} of config.headers[0].headers)res.setHeader(key,value);
  res.status=code=>{res.statusCode=code;return res;};
  res.json=data=>{res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(data));};
  try{
    const path=new URL(req.url,'http://localhost').pathname;
    if(path==='/api/assessment'){
      let size=0;const chunks=[];
      for await(const chunk of req){
        size+=chunk.length;
        if(size<=16384)chunks.push(chunk);
      }
      if(size>16384){res.setHeader('Cache-Control','no-store');return res.status(413).json({error:'Request too large.'});}
      req.body=Buffer.concat(chunks).toString('utf8');return await handler(req,res);
    }
    if(!['GET','HEAD'].includes(req.method))return res.status(405).json({error:'Method not allowed.'});
    if(!Object.hasOwn(files,path))return res.status(404).json({error:'Not found.'});
    const [name,type]=files[path];const content=await readFile(new URL('./public/'+name,import.meta.url));
    res.setHeader('Content-Type',type);res.end(req.method==='HEAD'?undefined:content);
  }catch{if(!res.headersSent)res.status(500).json({error:'Unable to process request.'});else res.end();}
});
const port=Number(process.env.PORT || 3000);
server.listen(port,'127.0.0.1',()=>console.log('SecureReview at http://localhost:'+port));
