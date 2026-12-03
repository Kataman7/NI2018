import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {Client} from 'pg';
import request from 'supertest';

test('isolated field and emergency workflows',async t=>{
 const original=process.env.DATABASE_URL!,name='explorer_test_'+randomUUID().replaceAll('-','');
 const admin=new Client({connectionString:original});await admin.connect();await admin.query(`CREATE DATABASE "${name}"`);
 const url=new URL(original);url.pathname='/'+name;process.env.DATABASE_URL=url.toString();
 let app:Awaited<ReturnType<typeof import('../dist/bootstrap.js')['createApp']>>['app']|undefined;
 try{
  const m=spawnSync(process.execPath,['node_modules/prisma/build/index.js','migrate','deploy'],{cwd:process.cwd(),env:process.env,encoding:'utf8'});assert.equal(m.status,0,m.stderr);
  const {createApp}=await import('../dist/bootstrap.js'),{PrismaService}=await import('../dist/prisma.service.js');
  app=(await createApp()).app;await app.listen(0,'127.0.0.1');const api=request(await app.getUrl()),db=app.get(PrismaService);
  const signup=async(email:string)=>{const r=await api.post('/api/v1/auth/register').set('Origin',process.env.FRONTEND_URL!).send({email,password:'Isolated-test-only-123!',firstName:'SIMULATED',lastName:'Test'});assert.equal(r.status,201);return r.body.data;};
  const a=await signup('a@field.invalid'),b=await signup('b@field.invalid'),operator=await signup('op@field.invalid'),root=await signup('admin@field.invalid');
  await db.user.update({where:{id:operator.user.id},data:{role:'COMMAND_CENTER'}});
  await db.user.update({where:{id:root.user.id},data:{role:'ADMIN'}});
  const token=(u:typeof a)=>'Bearer '+u.accessToken;
  const aId=a.user.explorerId;
  const now=()=>new Date(Date.now()-1000).toISOString();
  await t.test('dated locations, scope, validation and itinerary ownership',async()=>{
   assert.equal((await api.get('/api/v1/locations/current').set('Authorization',token(a))).body.data.freshness,'MISSING');
   const fix={latitude:36.8,longitude:10.2,accuracy:20,source:'SIMULATED',recordedAt:now()};
   const created=await api.post('/api/v1/locations').set('Authorization',token(a)).send(fix);assert.equal(created.status,201);
   assert.equal((await api.post('/api/v1/locations').set('Authorization',token(a)).send({...fix,latitude:91})).status,400);
   assert.equal((await api.post('/api/v1/locations').set('Authorization',token(a)).send({...fix,recordedAt:new Date(Date.now()+60000).toISOString()})).status,400);
   assert.equal((await api.get('/api/v1/locations/current?explorerId='+aId).set('Authorization',token(b))).status,403);
   assert.equal((await api.get('/api/v1/locations/current?explorerId='+aId).set('Authorization',token(operator))).status,403);
   await db.explorerAssignment.create({data:{operatorId:operator.user.id,explorerId:aId}});
   assert.equal((await api.get('/api/v1/locations/current?explorerId='+aId).set('Authorization',token(operator))).body.data.location.id,created.body.data.id);
   const dest=await api.post('/api/v1/destinations').set('Authorization',token(a)).send({name:'Test camp',kind:'CAMP',latitude:36.9,longitude:10.3,order:0,source:'SIMULATED'});assert.equal(dest.status,201);
   assert.equal((await api.patch('/api/v1/destinations/'+dest.body.data.id).set('Authorization',token(b)).send({name:'stolen'})).status,404);
   assert.equal((await api.patch('/api/v1/destinations/'+dest.body.data.id).set('Authorization',token(a)).send({name:'   '})).status,400);
   assert.equal((await api.patch('/api/v1/destinations/'+dest.body.data.id).set('Authorization',token(a)).send({order:1})).status,200);
   assert.equal((await api.delete('/api/v1/destinations/'+dest.body.data.id).set('Authorization',token(a))).status,200);
   const history=await api.get('/api/v1/locations/history?limit=1').set('Authorization',token(a));assert.equal(history.body.data.items.length,1);
  });
  await t.test('optional health validation, histories and scoped manual hazards',async()=>{
   const value={recordedAt:now(),source:'SIMULATED',fatigueLevel:3,hydrationLevel:7,heartRate:70};
   assert.equal((await api.post('/api/v1/health/records').set('Authorization',token(a)).send({...value,heartRate:301})).status,400);
   assert.equal((await api.post('/api/v1/health/records').set('Authorization',token(a)).send({...value,units:{heartRate:'Hz'}})).status,400);
   assert.equal((await api.post('/api/v1/health/records').set('Authorization',token(a)).send({recordedAt:now(),source:'MANUAL'})).status,400);
   assert.equal((await api.post('/api/v1/health/records').set('Authorization',token(a)).send(value)).status,201);
   assert.equal((await api.post('/api/v1/activity').set('Authorization',token(a)).send({recordedAt:now(),source:'SIMULATED',activityType:'RESTING'})).status,201);
   assert.equal((await api.get('/api/v1/health/records?explorerId='+aId).set('Authorization',token(b))).status,403);
   assert.equal((await api.get('/api/v1/health/records').set('Authorization',token(a))).body.data.items[0].units.heartRate,'beats/min');
   const event=await api.post('/api/v1/environmental/events').set('Authorization',token(a)).send({type:'OTHER',severity:'WARNING',description:'Synthetic test report',source:'SIMULATED',observedAt:now()});assert.equal(event.status,201);
   assert.equal(await db.notification.count({where:{entityId:event.body.data.id}}),2);
   assert.equal((await api.patch('/api/v1/environmental/events/'+event.body.data.id).set('Authorization',token(b)).send({status:'RESOLVED'})).status,403);
   assert.equal((await api.patch('/api/v1/environmental/events/'+event.body.data.id).set('Authorization',token(operator)).send({status:'RESOLVED'})).status,200);
  });
  await t.test('weather cache, concurrent refresh, provider errors and forecast provenance',async()=>{
   const {WeatherProvider,WeatherFailure}=await import('../dist/field/weather.service.js');const provider=app!.get(WeatherProvider);
   let calls=0;const stamp=Math.floor(Date.now()/1000)-60,units={temperature_2m:'°C',relative_humidity_2m:'%',wind_speed_10m:'km/h',precipitation:'mm'};
   provider.fetch=async()=>{calls++;return {current:{time:stamp,temperature_2m:41,relative_humidity_2m:50,wind_speed_10m:10,precipitation:0},current_units:units,hourly_units:units,hourly:{time:Array.from({length:24},(_,i)=>stamp+(i+1)*3600),temperature_2m:Array(24).fill(30),relative_humidity_2m:Array(24).fill(50),wind_speed_10m:Array(24).fill(10),precipitation:Array(24).fill(0)}};};
   const responses=await Promise.all([1,2].map(()=>api.post('/api/v1/weather/refresh').set('Authorization',token(a)).send({})));assert.equal(calls,1);assert.ok(responses.every(r=>r.status===201));
   const success=(await api.get('/api/v1/weather/current').set('Authorization',token(a))).body.data;assert.equal(success.status,'SUCCESS');assert.equal(success.current.temperature,41);assert.equal(success.forecast.length,24);assert.equal(success.current.source,'EXTERNAL');
   assert.equal(await db.environmentalEvent.count({where:{explorerId:aId,type:'EXTREME_HEAT',source:'DERIVED'}}),1);
   for(const outcome of ['TIMEOUT','RATE_LIMITED','FAILED'] as const){
    await db.weatherFetchState.update({where:{explorerId:aId},data:{nextAttemptAt:new Date(0)}});
    provider.fetch=async()=>{throw new WeatherFailure(outcome);};
    const r=await api.post('/api/v1/weather/refresh').set('Authorization',token(a)).send({});assert.equal(r.status,201);assert.equal(r.body.data.status,outcome);assert.equal(r.body.data.current.id,success.current.id);assert.equal(r.body.data.forecast.length,24);
   }
   assert.equal((await api.post('/api/v1/weather/refresh').set('Authorization',token(b)).send({})).body.data.status,'NO_LOCATION');
  });
  await t.test('risk snapshot follows writes, inputs age, and bands are stable',async()=>{
   const {evaluateRisk,category,RISK_CONFIG}=await import('../dist/field/risk-engine.js');
   assert.deepEqual([0,24,25,49,50,74,75,100].map(category),['LOW','LOW','MODERATE','MODERATE','HIGH','HIGH','CRITICAL','CRITICAL']);
   const at=new Date('2026-01-01T12:00:00Z');
   const sample={weather:{id:'w',source:'EXTERNAL',temperature:60,humidity:50,windSpeed:100,observedAt:at},health:{id:'h',source:'MANUAL',fatigueLevel:5,hydrationLevel:5,recordedAt:at},activity:{id:'a',source:'MANUAL',recordedAt:at},hazards:[]};
   const first=evaluateRisk(sample,at);
   assert.equal(first.overallScore,53);
   assert.deepEqual(first,evaluateRisk(sample,at));
   assert.equal(evaluateRisk(sample,new Date(at.getTime()+3600001)).dataQuality.weather,'STALE');
   assert.equal(evaluateRisk(sample,new Date(at.getTime()-1)).overallScore,null);
   assert.equal(evaluateRisk({...sample,health:null},at).overallScore,null);
   assert.equal(evaluateRisk(sample,at,{...RISK_CONFIG,version:'test-v2'}).configVersion,'test-v2');
   const report=await api.get('/api/v1/dashboard/overview').set('Authorization',token(a));assert.equal(report.status,200);assert.equal(report.body.data.risk.configVersion,'demo-v1');assert.ok(report.body.data.risk.overallScore>=0);
   assert.equal((await api.get('/api/v1/risk/current').set('Authorization',token(b))).body.data.overallScore,null);
   const results=await Promise.all([2,8].map(fatigueLevel=>api.post('/api/v1/health/records').set('Authorization',token(a)).send({recordedAt:now(),source:'MANUAL',fatigueLevel,hydrationLevel:7})));
   assert.ok(results.every(r=>r.status===201));
   const latest=await db.healthRecord.findFirst({where:{explorerId:aId},orderBy:[{recordedAt:'desc'},{id:'desc'}]});
   const risk=(await api.get('/api/v1/risk/current').set('Authorization',token(a))).body.data;
   assert.equal(risk.inputReferences.healthId,latest?.id);
  });
  await t.test('SOS persistence, retries, scoped transitions and scheduled escalation',async()=>{
   const payload={key:randomUUID(),message:'SIMULATED no GPS'};
   const submit=(u:typeof a,body:typeof payload)=>api.post('/api/v1/emergencies').set('Authorization',token(u)).send(body);
   const [first,retry]=await Promise.all([submit(b,payload),submit(b,payload)]);
   assert.equal(first.status,201);assert.equal(retry.body.data.id,first.body.data.id);
   assert.equal(first.body.data.context.position,null);
   assert.equal((await submit(b,{...payload,message:'different'})).status,409);
   assert.equal((await api.get('/api/v1/emergencies/by-key/'+payload.key).set('Authorization',token(b))).body.data.id,first.body.data.id);
   assert.equal((await api.get('/api/v1/emergencies/by-key/'+payload.key).set('Authorization',token(a))).status,404);
   const id=first.body.data.id;
   const change=(u:typeof a,action:string)=>api.patch('/api/v1/emergencies/'+id+'/'+action).set('Authorization',token(u)).send(action==='acknowledge'?{}:{reason:'SIMULATED test'});
   assert.equal((await change(b,'acknowledge')).status,403);
   assert.equal((await change(operator,'acknowledge')).status,404);
   assert.equal((await change(root,'resolve')).status,409);
   const {EmergencyService}=await import('../dist/emergency/emergency.service.js');
   const incidents=app!.get(EmergencyService);
   const due=new Date(Date.now()+121000);
   await Promise.all([incidents.escalate(due),incidents.escalate(due)]);
   assert.equal(await db.notification.count({where:{entityId:id,type:'emergency.escalated'}}),1);
   assert.equal((await db.emergency.findUniqueOrThrow({where:{id}})).escalationAttempts,1);
   await db.explorerAssignment.create({data:{operatorId:operator.user.id,explorerId:b.user.explorerId}});
   assert.equal((await change(operator,'acknowledge')).body.data.status,'ACKNOWLEDGED');
   assert.equal((await change(b,'cancel')).status,409);
   assert.equal((await change(operator,'resolve')).body.data.status,'RESOLVED');
   await incidents.escalate(new Date(Date.now()+900000));
   assert.equal(await db.emergencyTransition.count({where:{emergencyId:id}}),3);
   assert.equal(await db.notification.count({where:{entityId:id,type:'emergency.escalated'}}),1);
  });
 }finally{
  if(app)await app.close();
  await admin.query(`DROP DATABASE "${name}" WITH (FORCE)`);await admin.end();process.env.DATABASE_URL=original;
 }
});
