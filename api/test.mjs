import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import worker from './worker.mjs';import {database} from './db-local.mjs';
const dir=mkdtempSync(join(tmpdir(),'controlpro-api-')),path=join(dir,'test.sqlite');let DB=database(path);
const env={DB,ADMIN_TOKEN:'a'.repeat(40),OPERATOR_TOKEN:'b'.repeat(40),ALLOWED_ORIGIN:'https://example.com'};
async function call(method='GET',path='/api/vehiculos',data,token=env.ADMIN_TOKEN,origin){return worker.fetch(new Request('https://api.example.com'+path,{method,headers:{Authorization:'Bearer '+token,...(data!==undefined?{'Content-Type':'application/json'}:{}),...(origin?{Origin:origin}:{})},...(data!==undefined?{body:JSON.stringify(data)}:{})}),env)}
try{
 assert.equal((await call('GET','/api/vehiculos',undefined,'incorrect')).status,401);
 const v={marca:'Toyota',modelo:'Corolla',matricula:'DEMO-123',anio:2024,tarifa_diaria:2500.50,estado:'disponible'};
 assert.equal((await call('POST','/api/vehiculos',{...v,tarifa_diaria:-1})).status,400);
 assert.equal((await call('POST','/api/vehiculos',v,env.OPERATOR_TOKEN)).status,403);
 assert.equal((await call('POST','/api/vehiculos',v,env.ADMIN_TOKEN,'https://evil.example')).status,403);
 let r=await call('POST','/api/vehiculos',v);assert.equal(r.status,201);const id=(await r.json()).data.id;
 assert.equal((await call('POST','/api/vehiculos',{...v,matricula:'demo-123'})).status,409);
 DB.close();DB=database(path);env.DB=DB;
 assert.equal((await (await call()).json()).data.length,1);
 r=await call('PUT','/api/vehiculos/'+id,{...v,estado:'alquilado'});assert.equal((await r.json()).data.estado,'alquilado');
 assert.equal((await (await call('GET','/api/vehiculos?estado=disponible')).json()).data.length,0);
 assert.equal((await call('GET','/api/vehiculos',undefined,env.OPERATOR_TOKEN)).status,200);
 assert.equal((await call('DELETE','/api/vehiculos/'+id,undefined,env.OPERATOR_TOKEN)).status,403);
 assert.equal((await call('DELETE','/api/vehiculos/'+id)).status,200);
 assert.equal((await call('GET','/api/vehiculos/'+id)).status,404);
 console.log('PASS: CRUD con SQLite real, persistencia tras reapertura, validaciones, matrícula única, roles y origen.');
}finally{DB.close();rmSync(dir,{recursive:true,force:true})}
