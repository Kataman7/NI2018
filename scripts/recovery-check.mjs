import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {isAbsolute,join} from 'node:path';
import {parseEnv} from 'node:util';
import {fileURLToPath} from 'node:url';

const docker=([
 process.env.EXPLORER_DOCKER_BIN,
 process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA,'Programs/DockerDesktop/resources/bin/docker.exe'),
 process.env.ProgramFiles && join(process.env.ProgramFiles,'Docker/Docker/resources/bin/docker.exe'),
 '/usr/bin/docker', '/usr/local/bin/docker', '/opt/homebrew/bin/docker',
]).find(candidate=>candidate&&isAbsolute(candidate)&&existsSync(candidate));
if(!docker)throw new Error('Set EXPLORER_DOCKER_BIN to the absolute path of Docker CLI.');

function run(args){
 const result=spawnSync(docker, ['compose','exec','-T','db',...args],{encoding:'utf8'});
 if(result.error||result.status!==0) throw new Error('PostgreSQL recovery check failed at '+args[0]+': '+(result.stderr||result.error?.message||'unknown error'));
 return result.stdout.trim();
}
const id=randomUUID().replaceAll('-','');
const source='explorer_restore_source_'+id, target='explorer_restore_target_'+id;
const marker=randomUUID();
const directory=run(['mktemp','-d']);
const path=directory+'/backup.dump';
let createdSource=false,createdTarget=false;
try{
 run(['createdb','-U','explorer',source]);createdSource=true;
 const backend=fileURLToPath(new URL('../backend/',import.meta.url));
 const config=parseEnv(readFileSync(new URL('../backend/.env',import.meta.url),'utf8'));
 const database=new URL(process.env.DATABASE_URL??config.DATABASE_URL);
 database.pathname='/'+source;
 const migrated=spawnSync(process.execPath,['node_modules/prisma/build/index.js','migrate','deploy'],{cwd:backend,env:{...process.env,DATABASE_URL:database.toString()},stdio:'ignore'});
 assert.equal(migrated.status,0,'Fresh recovery source must apply the application migrations.');
 run(['psql','-U','explorer','-d',source,'-v','ON_ERROR_STOP=1','-c',`CREATE TABLE recovery_marker (id UUID PRIMARY KEY); INSERT INTO recovery_marker VALUES ('${marker}');`]);
 run(['psql','-U','explorer','-d',source,'-v','ON_ERROR_STOP=1','-c',`INSERT INTO "User" (id,email,"passwordHash","firstName","lastName","updatedAt") VALUES ('${marker}','recovery-test@demo.invalid','unused-synthetic-hash','SIMULATED','Recovery',now());`]);
 run(['sh','-c','umask 077; exec pg_dump -U explorer -Fc -f "$1" "$2"','backup',path,source]);
 run(['createdb','-U','explorer',target]);createdTarget=true;
 run(['pg_restore','--exit-on-error','--single-transaction','--no-owner','-U','explorer','-d',target,path]);
 const recovered=run(['psql','-U','explorer','-d',target,'-Atc','SELECT id FROM recovery_marker']);
 assert.equal(recovered,marker);
 const restored=run(['psql','-U','explorer','-d',target,'-Atc',`SELECT email FROM "User" WHERE id = '${marker}'`]);
 assert.equal(restored,'recovery-test@demo.invalid');
 const migrations=run(['psql','-U','explorer','-d',target,'-Atc','SELECT count(*) FROM _prisma_migrations WHERE finished_at IS NOT NULL']);
 assert.ok(Number(migrations)>0);
 console.log('Restored application schema, '+migrations+' migrations and synthetic account into a fresh database.');
}finally{
 try{if(createdTarget)run(['dropdb','-U','explorer',target]);}
 finally{
  try{if(createdSource)run(['dropdb','-U','explorer',source]);}
  finally{run(['rm','-f','--',path]);run(['rmdir','--',directory]);}
 }
}
