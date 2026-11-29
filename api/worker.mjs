const states=['disponible','alquilado','mantenimiento'];
export function validate(v){
 if(!v||typeof v!=='object'||Array.isArray(v))throw new Error('Se requiere un objeto JSON.');
 const out={};
 for(const [k,max] of [['marca',60],['modelo',80],['matricula',30]]){
  if(typeof v[k]!=='string'||!v[k].trim()||v[k].trim().length>max)throw new Error('Campo inválido: '+k);
  out[k]=v[k].trim();
 }
 out.matricula=out.matricula.toUpperCase();
 if(!Number.isInteger(v.anio)||v.anio<1900||v.anio>new Date().getFullYear()+1)throw new Error('Año inválido.');
 if(typeof v.tarifa_diaria!=='number'||!Number.isFinite(v.tarifa_diaria)||v.tarifa_diaria<=0||v.tarifa_diaria>1000000||Math.abs(v.tarifa_diaria*100-Math.round(v.tarifa_diaria*100))>0.00001)throw new Error('Tarifa inválida; usa un número positivo con hasta dos decimales.');
 if(!states.includes(v.estado))throw new Error('Estado inválido.');
 return {...out,anio:v.anio,tarifa_centavos:Math.round(v.tarifa_diaria*100),estado:v.estado};
}
const publicRow=r=>r?{id:r.id,marca:r.marca,modelo:r.modelo,matricula:r.matricula,anio:r.anio,tarifa_diaria:r.tarifa_centavos/100,moneda:'DOP',estado:r.estado,creado:r.creado,actualizado:r.actualizado}:null;
export default {async fetch(request,env){
 const url=new URL(request.url),origin=request.headers.get('Origin');
 const allowed=origin===url.origin||origin===env.ALLOWED_ORIGIN;
 const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'};
 if(origin&&allowed)headers['Access-Control-Allow-Origin']=origin;
 const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
 if(!url.pathname.startsWith('/api/'))return env.ASSETS?env.ASSETS.fetch(request):new Response('ControlPro API. Consulta /api/health');
 if(origin&&!allowed)return json({error:'Origen no autorizado.'},403);
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Methods':'GET,POST,PUT,DELETE,OPTIONS','Access-Control-Allow-Headers':'Authorization,Content-Type'}});
 if(url.pathname==='/api/health'&&request.method==='GET')return json({servicio:'ControlPro API',estado:'activo'});
 if(!env.ADMIN_TOKEN||env.ADMIN_TOKEN.length<32||!env.DB)return json({error:'Falta configurar DB y ADMIN_TOKEN (mínimo 32 caracteres).'},503);
 const auth=request.headers.get('Authorization');
 const admin=auth==='Bearer '+env.ADMIN_TOKEN;
 const operator=env.OPERATOR_TOKEN&&env.OPERATOR_TOKEN.length>=32&&auth==='Bearer '+env.OPERATOR_TOKEN;
 if(!admin&&!operator)return json({error:'Acceso no autorizado.'},401);
 if(!['GET','POST','PUT','DELETE'].includes(request.method))return json({error:'Método no permitido.'},405);
 const match=url.pathname.match(/^\/api\/vehiculos(?:\/([a-f0-9-]{36}))?$/);
 if(!match)return json({error:'Ruta no encontrada.'},404);
 const id=match[1];
 if(request.method!=='GET'&&!admin)return json({error:'Solo el administrador puede modificar vehículos.'},403);
 try{
  if(request.method==='GET'){
   if(id){const r=await env.DB.prepare('SELECT * FROM vehiculos WHERE id=?1').bind(id).first();return r?json({data:publicRow(r)}):json({error:'Vehículo no encontrado.'},404);}
   const estado=url.searchParams.get('estado');if(estado&&!states.includes(estado))return json({error:'Filtro de estado inválido.'},400);
   const q=estado?env.DB.prepare('SELECT * FROM vehiculos WHERE estado=?1 ORDER BY creado DESC LIMIT 500').bind(estado):env.DB.prepare('SELECT * FROM vehiculos ORDER BY creado DESC LIMIT 500');
   const r=await q.all();return json({data:r.results.map(publicRow),limite:500});
  }
  if(request.method==='DELETE'){
   if(!id)return json({error:'Indica el ID del vehículo.'},400);
   const r=await env.DB.prepare('DELETE FROM vehiculos WHERE id=?1').bind(id).run();return r.meta.changes?json({eliminado:true,id}):json({error:'Vehículo no encontrado.'},404);
  }
  if((request.method==='POST'&&id)||(request.method==='PUT'&&!id))return json({error:'Ruta incorrecta para esta operación.'},405);
  if(!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))return json({error:'Usa Content-Type: application/json.'},415);
  if(Number(request.headers.get('Content-Length'))>16384)return json({error:'Cuerpo demasiado grande.'},413);
  const body=await request.text();if(new TextEncoder().encode(body).length>16384)return json({error:'Cuerpo demasiado grande.'},413);
  let v;try{v=validate(JSON.parse(body));}catch(e){return json({error:e instanceof SyntaxError?'JSON inválido.':e.message},400);}
  const now=new Date().toISOString(),key=id||crypto.randomUUID();
  if(request.method==='POST')await env.DB.prepare('INSERT INTO vehiculos(id,marca,modelo,matricula,anio,tarifa_centavos,estado,creado,actualizado) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9)').bind(key,v.marca,v.modelo,v.matricula,v.anio,v.tarifa_centavos,v.estado,now,now).run();
  else {const r=await env.DB.prepare('UPDATE vehiculos SET marca=?1,modelo=?2,matricula=?3,anio=?4,tarifa_centavos=?5,estado=?6,actualizado=?7 WHERE id=?8').bind(v.marca,v.modelo,v.matricula,v.anio,v.tarifa_centavos,v.estado,now,key).run();if(!r.meta.changes)return json({error:'Vehículo no encontrado.'},404);}
  return json({data:publicRow(await env.DB.prepare('SELECT * FROM vehiculos WHERE id=?1').bind(key).first())},request.method==='POST'?201:200);
 }catch(e){if(/unique/i.test(e.message))return json({error:'Ya existe un vehículo con esa matrícula.'},409);console.error('ControlPro: error de base de datos');return json({error:'No se pudo completar la operación.'},500);}
}};
