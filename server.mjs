import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root = new URL('./dist/', import.meta.url);
http.createServer(async(req,res)=>{try{const path=new URL(req.url,'http://localhost').pathname; if(!['/','/index.html','/favicon.svg','/styles.css','/app.js','/accounts.js','/account-styles.css','/practice.js','/personalize.js','/school-sync.js','/setup.js','/language.js','/theme.css','/schedule.js','/mcp-settings.js'].includes(path)){res.writeHead(404);res.end();return;}const file=path==='/'?'index.html':path.slice(1);res.setHeader('Content-Type',file.endsWith('.svg')?'image/svg+xml':file.endsWith('.css')?'text/css':file.endsWith('.js')?'text/javascript':'text/html');res.end(await readFile(fileURLToPath(new URL(file,root))));}catch{res.writeHead(500);res.end('Unable to load StudyFlow');}}).listen(5174,'127.0.0.1',()=>console.log('StudyFlow: http://127.0.0.1:5174'));
