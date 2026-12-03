import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {io} from 'socket.io-client';

const origin=process.env.STAGING_URL;
assert.ok(origin&&new URL(origin).protocol==='https:','Set an HTTPS staging origin and trust its CA explicitly.');
const get=path=>fetch(origin+path);
const ready=await get('/api/v1/ready');
assert.ok(ready.ok);
assert.equal((await ready.json()).data.status,'ready');
const deepLink=await get('/departure');
assert.ok(deepLink.ok);
assert.match(await deepLink.text(),/<div id="root"/);
assert.equal((await get('/api/docs')).status,404);
const account={email:'staging-'+randomUUID()+'@demo.invalid',firstName:'SIMULATED',lastName:'Staging',password:randomUUID()+'-Qa!'};
const response=await fetch(origin+'/api/v1/auth/register',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(account)});
assert.equal(response.status,201);
const cookie=response.headers.get('set-cookie')??'';
assert.match(cookie,/HttpOnly/i);
assert.match(cookie,/Secure/i);
const {data}=await response.json();
assert.equal(data.user.role,'EXPLORER');
const ws=io(origin,{auth:{token:data.accessToken},transports:['websocket'],reconnection:false});
try{
 await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(new Error('Socket ready timed out')),8000);
  ws.once('session.ready',state=>{clearTimeout(timer);resolve(state);});
  ws.once('connect_error',error=>{clearTimeout(timer);reject(error);});
 }).then(state=>assert.equal(state.userId,data.user.id));
 const overview=await fetch(origin+'/api/v1/work/overview',{headers:{Authorization:'Bearer '+data.accessToken}});
 assert.ok(overview.ok);
 assert.equal((await overview.json()).data.activeIncidents,0);
 console.log('HTTPS staging: SPA deep link, private docs, database readiness, secure session cookie, scoped API, authenticated Socket.IO passed.');
}finally{ws.disconnect();}
