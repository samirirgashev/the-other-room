import http from 'http';import fs from 'fs';import path from 'path';
const root=process.argv[2];const T={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.webp':'image/webp','.css':'text/css'};
http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));
fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});r.end(d)})}).listen(+process.argv[3],'127.0.0.1');
