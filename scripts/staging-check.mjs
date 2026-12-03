import assert from 'node:assert/strict';
import {spawn,spawnSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {existsSync,mkdtempSync,mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {parseEnv} from 'node:util';
import path from 'node:path';

const root=fileURLToPath(new URL('../',import.meta.url));
const backend=path.join(root,'backend');
const require=createRequire(path.join(backend,'package.json'));
const {Client}=require('pg');
const binary=process.env.EXPLORER_CADDY_BIN;
assert.ok(binary,'Set EXPLORER_CADDY_BIN to a verified portable Caddy executable.');
const frontend=path.join(root,'frontend','dist').replaceAll('\\','/');
assert.ok(existsSync(path.join(frontend,'index.html')),'Build the frontend first.');
const origin='https://127.0.0.1:8443';
const hostConfig=parseEnv(readFileSync(path.join(backend,'.env'),'utf8'));
const base=process.env.DATABASE_URL??hostConfig.DATABASE_URL;
const db=new Client({connectionString:base});
const name='explorer_staging_'+randomUUID().replaceAll('-','');
const dbUrl=new URL(base);dbUrl.pathname='/'+name;
const env={...process.env,NODE_ENV:'production',PORT:'3100',FRONTEND_URL:origin,DATABASE_URL:dbUrl.toString(),JWT_ACCESS_SECRET:randomUUID()+randomUUID()};

const scratchBase=path.resolve(root,'.qa');
mkdirSync(scratchBase,{recursive:true});
const scratch=mkdtempSync(path.join(scratchBase,'stage-'));
const storage=path.join(scratch,'data').replaceAll('\\','/');
const file=path.join(scratch,'Caddyfile');
const ca=path.join(storage,'pki','authorities','local','root.crt');
const template=readFileSync(path.join(root,'ops','Caddyfile.example'),'utf8');
writeFileSync(file,`{
 admin off
 local_certs
 skip_install_trust
 auto_https disable_redirects
 storage file_system {
  root "${storage}"
 }
}
`+template.replace('{$EXPLORER_HOST} {',origin+' {\n  bind 127.0.0.1').replace('127.0.0.1:3000','127.0.0.1:3100').replace('/srv/explorer-assist/current/frontend/dist','"'+frontend+'"'));
const node=process.execPath;
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let app,proxy,created=false;
function check(exe,args,settings={}){
 const result=spawnSync(exe,args,{encoding:'utf8',windowsHide:true,...settings});
 if(result.status!==0)throw new Error(result.stderr||result.error?.message||'Staging command failed');
 return result.stdout;
}
function start(){
 return spawn(node,['dist/main.js'],{cwd:backend,env,stdio:'ignore',windowsHide:true});
}
async function stop(child){
 if(child&&child.pid&&child.exitCode===null)await new Promise(resolve=>{child.once('exit',resolve);child.kill();});
}
async function ready(){
 for(let attempt=0;attempt<40;attempt++){
  try{if((await fetch('http://127.0.0.1:3100/api/v1/ready',{signal:AbortSignal.timeout(500)})).ok)return;}
  catch{/* Listener may still be starting. */}
  await delay(250);
 }
 throw new Error('Staging backend did not become ready.');
}
function smoke(){
 console.log(check(node,['test/staging-smoke.mjs'],{cwd:backend,env:{...process.env,STAGING_URL:origin,NODE_EXTRA_CA_CERTS:ca},timeout:20000}).trim());
}
try{
 check(binary,['validate','--config',file,'--adapter','caddyfile']);
 await db.connect();
 await db.query('CREATE DATABASE "'+name+'"');created=true;
 check(node,['node_modules/prisma/build/index.js','migrate','deploy'],{cwd:backend,env});
 app=start();await ready();
 proxy=spawn(binary,['run','--config',file,'--adapter','caddyfile'],{stdio:'ignore',windowsHide:true});
 for(let i=0;i<40&&!existsSync(ca);i++)await delay(250);
 smoke();await stop(app);app=start();await ready();smoke();
 console.log('Staging smoke passed before and after a backend restart.');
}finally{
 await stop(app);await stop(proxy);
 try{if(created)await db.query('DROP DATABASE "'+name+'" WITH (FORCE)');}
 finally{await db.end();}
 assert.equal(path.dirname(path.resolve(scratch)),scratchBase);
 assert.ok(path.basename(scratch).startsWith('stage-'));
 rmSync(scratch,{recursive:true,force:true});
}
