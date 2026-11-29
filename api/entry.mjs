import vehicleApi from './worker.mjs';
const encode=new TextEncoder();
async function digest(value){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encode.encode(value))),b=>b.toString(16).padStart(2,'0')).join('')}
async function verifier(password,salt){const key=await crypto.subtle.importKey('raw',encode.encode(password),'PBKDF2',false,['deriveBits']);return Array.from(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:encode.encode(salt),iterations:100000,hash:'SHA-256'},key,256)),b=>b.toString(16).padStart(2,'0')).join('')}
export default {async fetch(request,env){
 const u=new URL(request.url),origin=request.headers.get('Origin'),allowed=!origin||origin===u.origin||origin===env.ALLOWED_ORIGIN||origin==='http://127.0.0.1:8799'||origin==='http://localhost:8799';
 const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin',...(origin&&allowed?{'Access-Control-Allow-Origin':origin}:{})};
 const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers});
 if(!allowed)return json({error:'Origen no autorizado.'},403);
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Methods':'GET,POST,PUT,DELETE,OPTIONS','Access-Control-Allow-Headers':'Authorization,Content-Type'}});
 if(u.pathname==='/api/health'&&request.method==='GET'){try{await env.DB.prepare('SELECT COUNT(*) AS total FROM vehiculos').first();return json({servicio:'ControlPro API',estado:'activo',base_datos:'conectada'})}catch{return json({error:'Base de datos no disponible.'},503)}}
 if(u.pathname==='/api/login'&&request.method==='POST'){
  if(!env.DB||!env.ADMIN_USERNAME||!env.ADMIN_HASH||!env.ADMIN_SALT||!env.ADMIN_TOKEN)return json({error:'Acceso API sin configurar.'},503);
  if(!request.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'Usa JSON.'},415);
  const body=await request.text();if(encode.encode(body).length>2048)return json({error:'Solicitud demasiado grande.'},413);
  let f;try{f=JSON.parse(body)}catch{return json({error:'JSON inválido.'},400)}
  if(typeof f.username!=='string'||typeof f.password!=='string'||f.password.length>128)return json({error:'Credenciales no válidas.'},401);
  try{
   const ip=await digest(request.headers.get('cf-connecting-ip')||'unknown'),now=Date.now(),reset=now+900000;
   const a=await env.DB.prepare('INSERT INTO api_attempts(ip,attempts,resets) VALUES(?1,1,?2) ON CONFLICT(ip) DO UPDATE SET attempts=CASE WHEN resets<?3 THEN 1 ELSE attempts+1 END, resets=CASE WHEN resets<?3 THEN ?2 ELSE resets END RETURNING attempts').bind(ip,reset,now).first();
   if(a.attempts>5)return json({error:'Demasiados intentos. Espera 15 minutos.'},429);
   const actual=await verifier(f.password,env.ADMIN_SALT);let different=actual.length!==env.ADMIN_HASH.length?1:0;for(let i=0;i<actual.length;i++)different|=actual.charCodeAt(i)^env.ADMIN_HASH.charCodeAt(i);
   if(different||f.username.trim().toLowerCase()!==env.ADMIN_USERNAME.toLowerCase())return json({error:'Usuario o contraseña de API incorrectos.'},401);
   await env.DB.prepare('DELETE FROM api_attempts WHERE ip=?1').bind(ip).run();
   return json({token:env.ADMIN_TOKEN,role:'admin'});
  }catch{return json({error:'No se pudo validar el acceso.'},503)}
 }
 return vehicleApi.fetch(request,{...env,ALLOWED_ORIGIN:origin||env.ALLOWED_ORIGIN});
}};
