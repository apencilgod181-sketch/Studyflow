import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import worker from './cloudflare/worker.mjs';
const sqlite=new DatabaseSync(':memory:');sqlite.exec(readFileSync('schema.sql','utf8'));
const DB={prepare(sql){const statement=sqlite.prepare(sql);let values=[];return {bind(...args){values=args;return this;},async first(){return statement.get(...values)||null;},async run(){return statement.run(...values);}};},async batch(statements){return Promise.all(statements.map(s=>s.run()));}};
const env={DB};
async function api(path,data,cookie='',id=''){
 return worker.fetch(new Request('https://studyflow.test/api/'+path,{method:'POST',headers:{Origin:'https://studyflow.test','Content-Type':'application/json',Cookie:cookie,'X-StudyFlow-Account':id},body:JSON.stringify(data)}),env);
}
const signup=await api('signup',{name:'MCP Test',email:'mcp@example.com',password:'Synthetic-test-password-123!'});
const user=(await signup.json()).user;
const cookie=signup.headers.get('Set-Cookie').split(';')[0];
let token=(await (await api('mcp-token',{},cookie,user.id)).json()).token;
async function call(method,params,access=token){
 const response=await worker.fetch(new Request('https://studyflow.test/mcp',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+access},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})}),env);
 return {status:response.status,body:await response.json()};
}
assert.equal((await call('initialize',{protocolVersion:'2025-11-25'})).body.result.protocolVersion,'2025-11-25');
assert.ok((await call('tools/list')).body.result.tools.every(t=>t.annotations.readOnlyHint));
assert.equal((await call('tools/call',{name:'archive_assignment',arguments:{revision:0,id:'x'}})).body.error.code,-32602);
const old=token;
token=(await (await api('mcp-token',{write:true},cookie,user.id)).json()).token;
assert.equal((await call('ping',{},old)).status,401);
const assignment={id:'synthetic',name:'Review',subject:'Math',due:'2026-12-10',minutes:30,type:'Assignment',priority:'normal',completed:false};
assert.equal((await call('tools/call',{name:'save_assignment',arguments:{revision:0,assignment}})).body.result.isError,false);
assert.equal((await call('tools/call',{name:'archive_assignment',arguments:{revision:0,id:'synthetic'}})).body.result.isError,true);
assert.equal((await call('tools/call',{name:'get_weekly_plan',arguments:{start:'2026-12-07'}})).body.result.isError,false);
await api('mcp-token',{revoke:true},cookie,user.id);
assert.equal((await call('ping')).status,401);
console.log('Passed MCP initialization, read-only scopes, token rotation/revocation, assignment save, and stale-write rejection.');
