import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join,extname,normalize} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url)),port=process.env.PORT||8080;
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.wav':'audio/wav','.gif':'image/gif'};
createServer(async(q,r)=>{
  try{const p=normalize(decodeURIComponent(q.url.split('?')[0])),file=join(root,p==='/'?'index.html':p);
    const data=await readFile(file);r.writeHead(200,{'content-type':type[extname(file)]||'application/octet-stream'});r.end(data)}
  catch{r.writeHead(404);r.end('not found')}
}).listen(port,()=>console.log(`Crimson Samurais: http://localhost:${port}`));
