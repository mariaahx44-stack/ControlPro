export const collections=['clients','vehicles','reservations','followups','rentals','payments','maintenance'];
export const METHODS=['Efectivo','Transferencia','Cheque'];
export const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export const money=n=>new Intl.NumberFormat('es-DO',{style:'currency',currency:'DOP',maximumFractionDigits:2}).format((n||0)/100);
export const folded=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const cents=n=>{const v=Number(n);if(!Number.isFinite(v)||v<0||v>1e9)throw Error('El monto debe ser un número entre 0 y 1,000,000,000.');return Math.round(v*100)};
export function validDate(s){return typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s}
export function days(a,b){if(!validDate(a)||!validDate(b)||b<=a)throw Error('La devolución debe ser posterior a la entrega (mínimo un día).');return Math.round((Date.parse(b)-Date.parse(a))/86400000)}
export const overlap=(a,b,c,d)=>a<d&&c<b;
export const blank=()=>({format:'controlpro-rental-v2',revision:0,clients:[],vehicles:[],reservations:[],followups:[],rentals:[],payments:[],maintenance:[],account:null,company:{name:'mariah.x44',phone:'',address:''}});
const required=(r,key,label)=>{if(typeof r[key]!=='string'||!r[key].trim()||r[key].length>2000)throw Error('Completa correctamente '+label+'.');r[key]=r[key].trim()};
const item=(s,k,id,label)=>{const x=s[k].find(x=>x.id===id);if(!x)throw Error(label+' no encontrado.');return x};
export const linkedPayments=(s,r)=>s.payments.filter(p=>p.rentalId===r.id||(r.reservationId&&p.reservationId===r.reservationId));
export const paid=(s,r)=>linkedPayments(s,r).filter(p=>p.concept==='Alquiler'&&p.status==='Registrado').reduce((n,p)=>n+p.amount,0);
export const balance=(s,r)=>Math.max(0,r.total-paid(s,r));
export function available(s,vehicleId,start,end,{reservationId=null,rentalId=null,maintenanceId=null}={}){
 if(!s.vehicles.some(v=>v.id===vehicleId&&v.active!==false))return false;
 if(s.rentals.some(x=>x.id!==rentalId&&x.vehicleId===vehicleId&&x.status==='Activo'&&(overlap(start,end,x.start,x.end)||(x.end<today()&&start<=today()))))return false;
 if(s.reservations.some(x=>x.id!==reservationId&&x.vehicleId===vehicleId&&['Pendiente','Confirmada'].includes(x.status)&&overlap(start,end,x.start,x.end)))return false;
 return !s.maintenance.some(x=>x.id!==maintenanceId&&x.vehicleId===vehicleId&&x.status!=='Finalizado'&&overlap(start,end,x.start,x.end));
}
export function vehicleStatus(s,v,day=today()){
 if(s.rentals.some(r=>r.vehicleId===v.id&&r.status==='Activo'&&r.start<=day))return 'Alquilado';
 if(s.maintenance.some(r=>r.vehicleId===v.id&&r.status!=='Finalizado'&&r.start<=day&&r.end>day))return 'En mantenimiento';
 if(s.reservations.some(r=>r.vehicleId===v.id&&['Pendiente','Confirmada'].includes(r.status)&&r.start<=day&&r.end>day))return 'Reservado';
 return v.active===false?'Inactivo':'Disponible';
}
export function saveRecord(s,key,input,id=null){
 if(!collections.includes(key))throw Error('Módulo incorrecto.');
 const old=id?item(s,key,id,'Registro'):null;
 const r={...old,...input,id:id||crypto.randomUUID(),created:old?.created||new Date().toISOString(),updated:new Date().toISOString()};
 if(key==='clients'){
  required(r,'name','el nombre');required(r,'phone','el teléfono');
  if(!/^[+()\d\s.-]{7,25}$/.test(r.phone))throw Error('Escribe un teléfono válido.');
  if(r.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email))throw Error('Correo electrónico inválido.');
  if(r.document&&s.clients.some(x=>x.id!==id&&folded(x.document)===folded(r.document)))throw Error('Ya existe un cliente con ese documento.');
 }
 if(key==='vehicles'){
  for(const [k,l]of [['brand','la marca'],['model','el modelo'],['plate','la placa'],['type','el tipo']])required(r,k,l);
  r.plate=r.plate.toUpperCase();if(s.vehicles.some(x=>x.id!==id&&x.plate===r.plate))throw Error('Ya existe un vehículo con esa placa.');
  if(!Number.isInteger(r.year)||r.year<1980||r.year>new Date().getFullYear()+2)throw Error('Año de vehículo inválido.');
  if(!Number.isSafeInteger(r.rate)||r.rate<=0)throw Error('La tarifa diaria debe ser mayor que cero.');
  if(!Number.isFinite(r.mileage)||r.mileage<0)throw Error('Kilometraje inválido.');
  if(r.photo&&!/^data:image\/(png|jpeg|webp);base64,/.test(r.photo))throw Error('Foto no válida.');
  if(r.photo?.length>2000000)throw Error('Reduce el tamaño de la foto.');
 }
 if(['reservations','rentals'].includes(key)){
  item(s,'clients',r.clientId,'Cliente');const v=item(s,'vehicles',r.vehicleId,'Vehículo');r.days=days(r.start,r.end);
  if(!Number.isSafeInteger(r.rate)||r.rate<=0)throw Error('La tarifa debe ser mayor que cero.');
  r.total=r.days*r.rate;if(!Number.isSafeInteger(r.total))throw Error('Monto excesivo.');
  r.code=old?.code||`${key==='rentals'?'ALQ':'RES'}-${r.id.slice(0,8).toUpperCase()}`;
  if(key==='reservations'){
   if(!['Pendiente','Confirmada','Cancelada','Convertida'].includes(r.status))throw Error('Estado de reserva inválido.');
   if(r.status==='Convertida'&&!s.rentals.some(x=>x.reservationId===r.id))throw Error('Convierte la reserva desde su botón.');
   if(s.rentals.some(x=>x.reservationId===r.id))throw Error('La reserva ya tiene un alquiler; edita el alquiler.');
   const received=s.payments.filter(p=>p.reservationId===id&&p.concept==='Alquiler').reduce((n,p)=>n+p.amount,0);if(received>r.total)throw Error('El total no puede ser menor que los pagos registrados.');
  }else{
   if(!['Activo','Devuelto'].includes(r.status))throw Error('Estado de alquiler inválido.');
   if(old?.status==='Devuelto')throw Error('Un alquiler devuelto conserva su historial.');
   if(r.status==='Devuelto')throw Error('Usa Registrar devolución para finalizar.');
   if(r.reservationId){const res=item(s,'reservations',r.reservationId,'Reserva');if(res.status==='Cancelada'||s.rentals.some(x=>x.id!==id&&x.reservationId===res.id))throw Error('Reserva no disponible para convertir.');if(r.clientId!==res.clientId||r.vehicleId!==res.vehicleId)throw Error('La reserva no coincide con el cliente o vehículo.');}
   if(linkedPayments(s,r).filter(p=>p.concept==='Alquiler').reduce((n,p)=>n+p.amount,0)>r.total)throw Error('El total no puede ser menor que los pagos registrados.');
   if(!Number.isFinite(r.startMileage)||r.startMileage<v.mileage)throw Error('El kilometraje de salida no puede ser menor que el del vehículo.');
  }
  const blocking=key==='rentals'||['Pendiente','Confirmada'].includes(r.status);
  if(blocking&&!available(s,r.vehicleId,r.start,r.end,{reservationId:key==='reservations'?id:r.reservationId,rentalId:key==='rentals'?id:null}))throw Error('El vehículo tiene una reserva, alquiler o mantenimiento en esas fechas.');
 }
 if(key==='followups'){
  item(s,'clients',r.clientId,'Cliente');if(r.vehicleId)item(s,'vehicles',r.vehicleId,'Vehículo');required(r,'note','el acuerdo o nota');
  if(!validDate(r.nextDate))throw Error('Fecha de próximo contacto inválida.');
  if(!['Interesado','En negociación','Pendiente de pago','Próxima visita','En espera','Convertido','Cerrado'].includes(r.status))throw Error('Estado inválido.');
  if(!Number.isSafeInteger(r.agreed)||r.agreed<0||!Number.isSafeInteger(r.deposit)||r.deposit<0)throw Error('Importes inválidos.');
  r.history=old?.history?[...old.history]:[];r.history.push({date:new Date().toISOString(),note:r.note,status:r.status});
 }
 if(key==='payments'){
  if(!METHODS.includes(r.method))throw Error('Solo se acepta efectivo, transferencia y cheque.');
  if(!['Alquiler','Depósito de garantía','Devolución de garantía'].includes(r.concept))throw Error('Concepto inválido.');
  if(!Number.isSafeInteger(r.amount)||r.amount<=0)throw Error('El monto debe ser mayor que cero.');
  if(!validDate(r.date))throw Error('Fecha inválida.');
  if(!['Registrado','Pendiente de cobro'].includes(r.status))throw Error('Estado de pago inválido.');
  if(r.method!=='Cheque'&&r.status==='Pendiente de cobro')throw Error('Solo un cheque puede quedar pendiente de cobro.');
  if(r.method!=='Efectivo')required(r,'reference','la referencia o número de cheque');
  if(Boolean(r.rentalId)===Boolean(r.reservationId))throw Error('Selecciona una reserva o un alquiler.');
  const target=r.rentalId?item(s,'rentals',r.rentalId,'Alquiler'):item(s,'reservations',r.reservationId,'Reserva');
  if(!r.rentalId&&['Convertida','Cancelada'].includes(target.status))throw Error('Selecciona el alquiler vinculado o una reserva vigente.');
  const other=s.payments.filter(p=>p.id!==id&&(p.rentalId===target.id||p.reservationId===target.id||(target.reservationId&&p.reservationId===target.reservationId)));
  if(r.concept==='Alquiler'&&other.filter(p=>p.concept==='Alquiler').reduce((n,p)=>n+p.amount,0)+r.amount>target.total)throw Error('El pago supera el saldo del alquiler o reserva.');
  const guarantee=other.reduce((n,p)=>n+(p.concept==='Depósito de garantía'?p.amount:p.concept==='Devolución de garantía'?-p.amount:0),0);
  if(r.concept==='Devolución de garantía'&&r.amount>guarantee)throw Error('La devolución supera la garantía registrada.');
 }
 if(key==='maintenance'){
  item(s,'vehicles',r.vehicleId,'Vehículo');required(r,'service','el servicio');days(r.start,r.end);
  if(!['Programado','En servicio','Finalizado'].includes(r.status))throw Error('Estado inválido.');
  if(!Number.isSafeInteger(r.cost)||r.cost<0)throw Error('Costo inválido.');
  if(r.status!=='Finalizado'&&!available(s,r.vehicleId,r.start,r.end,{maintenanceId:id}))throw Error('El vehículo está ocupado durante ese mantenimiento.');
 }
 if(old)s[key][s[key].findIndex(x=>x.id===id)]=r;else s[key].push(r);
 if(key==='rentals'&&r.reservationId){const res=s.reservations.find(x=>x.id===r.reservationId);res.status='Convertida';}
 return r;
}
export function returnRental(s,id,{date,mileage,fuel,note}){
 const r=item(s,'rentals',id,'Alquiler');if(r.status!=='Activo')throw Error('Este alquiler ya fue devuelto.');
 if(!validDate(date)||date<r.start||date>today())throw Error('La devolución debe estar entre la salida y hoy.');
 if(!Number.isFinite(mileage)||mileage<r.startMileage)throw Error('El kilometraje final no puede ser menor que el inicial.');
 if(!['Vacío','1/4','1/2','3/4','Lleno'].includes(fuel))throw Error('Selecciona el combustible.');
 Object.assign(r,{status:'Devuelto',returnDate:date,endMileage:mileage,returnFuel:fuel,returnNote:note||'',updated:new Date().toISOString()});item(s,'vehicles',r.vehicleId,'Vehículo').mileage=mileage;return r;
}
export function removeRecord(s,key,id){
 item(s,key,id,'Registro');if(key==='clients'&&(s.clientAccounts||[]).some(a=>a.clientId===id))throw Error('El cliente tiene una cuenta de acceso. Puedes marcarlo Inactivo.');
 const used=(k,f)=>s[k].some(x=>x[f]===id);
 if(key==='clients'&&['reservations','rentals','followups'].some(k=>used(k,'clientId')))throw Error('El cliente tiene historial vinculado.');
 if(key==='vehicles'&&['reservations','rentals','followups','maintenance'].some(k=>used(k,'vehicleId')))throw Error('El vehículo tiene historial vinculado.');
 if(key==='reservations'&&(used('rentals','reservationId')||used('payments','reservationId')))throw Error('La reserva tiene alquileres o pagos.');
 if(key==='rentals'&&(used('payments','rentalId')||s.rentals.find(r=>r.id===id).reservationId))throw Error('El alquiler está vinculado a una reserva o pagos.');
 if(key==='payments'){
  const p=s.payments.find(p=>p.id===id);if(p.concept==='Depósito de garantía'&&s.payments.some(x=>x.concept==='Devolución de garantía'&&(p.rentalId&&x.rentalId===p.rentalId||p.reservationId&&x.reservationId===p.reservationId)))throw Error('La garantía ya tiene una devolución registrada.');
 }
 s[key]=s[key].filter(x=>x.id!==id);
}
export function report(s,month=today().slice(0,7)){
 const rentals=s.rentals.filter(r=>r.start.startsWith(month)),payments=s.payments.filter(p=>p.date.startsWith(month)&&p.status==='Registrado');
 const income=payments.filter(p=>p.concept==='Alquiler').reduce((n,p)=>n+p.amount,0),cost=s.maintenance.filter(m=>m.start.startsWith(month)&&m.status==='Finalizado').reduce((n,m)=>n+m.cost,0);
 return {rentals,contracts:rentals.reduce((n,r)=>n+r.total,0),income,cost,net:income-cost,guarantee:payments.reduce((n,p)=>n+(p.concept==='Depósito de garantía'?p.amount:p.concept==='Devolución de garantía'?-p.amount:0),0),pending:s.rentals.reduce((n,r)=>n+balance(s,r),0),payments};
}
export function validateBackup(value){
 const s=value?.data;if(value?.format!=='controlpro-backup-v2'||s?.format!=='controlpro-rental-v2'||!s.account?.hash||!s.account?.salt||!s.account?.username)throw Error('El archivo no es un respaldo válido de mariah.x44.');
 if(!/^[a-f0-9]{64}$/.test(s.account.hash)||typeof s.account.salt!=='string'||!Number.isInteger(s.account.iterations)||s.account.iterations<100000||s.account.iterations>1000000)throw Error('Cuenta de respaldo inválida.');
 for(const k of collections){if(!Array.isArray(s[k])||s[k].length>50000)throw Error('Colección de respaldo inválida.');const ids=new Set();for(const r of s[k]){if(!r||typeof r.id!=='string'||ids.has(r.id))throw Error('Identificadores inválidos.');ids.add(r.id);}}
 const plates=new Set();for(const v of s.vehicles){if(typeof v.plate!=='string'||plates.has(v.plate.toUpperCase())||!Number.isSafeInteger(v.rate)||v.rate<=0||!Number.isFinite(v.mileage)||v.mileage<0)throw Error('Vehículos inválidos.');plates.add(v.plate.toUpperCase());if(v.photo&&(!/^data:image\/(png|jpeg|webp);base64,/.test(v.photo)||v.photo.length>2000000))throw Error('Foto inválida.');}
 for(const k of ['reservations','rentals','followups'])for(const r of s[k]){item(s,'clients',r.clientId,'Cliente del respaldo');if(r.vehicleId)item(s,'vehicles',r.vehicleId,'Vehículo del respaldo');if(k!=='followups'){days(r.start,r.end);if(!Number.isSafeInteger(r.total)||r.total<0||r.total!==r.rate*days(r.start,r.end))throw Error('Importes de respaldo inválidos.');}}
 for(const r of s.rentals)if(r.reservationId)item(s,'reservations',r.reservationId,'Reserva del respaldo');
 for(const r of s.maintenance){item(s,'vehicles',r.vehicleId,'Vehículo del respaldo');days(r.start,r.end);if(!Number.isSafeInteger(r.cost)||r.cost<0)throw Error('Costo inválido.');}
 for(const r of s.payments){if(!METHODS.includes(r.method)||!Number.isSafeInteger(r.amount)||r.amount<=0||!validDate(r.date))throw Error('Pago inválido.');if(Boolean(r.rentalId)===Boolean(r.reservationId))throw Error('Relación de pago inválida.');item(s,r.rentalId?'rentals':'reservations',r.rentalId||r.reservationId,'Destino del pago');}
 if(s.clientAccounts!==undefined){if(!Array.isArray(s.clientAccounts)||s.clientAccounts.length>50000)throw Error('Cuentas de clientes inválidas.');const usernames=new Set([s.account.username.trim().toLowerCase()]),ids=new Set(),clientIds=new Set();for(const a of s.clientAccounts){if(!a||a.role!=='client'||typeof a.id!=='string'||ids.has(a.id)||typeof a.username!=='string'||!a.username.trim()||a.username.length>60||usernames.has(a.username.trim().toLowerCase())||clientIds.has(a.clientId)||!s.clients.some(c=>c.id===a.clientId)||!/^([a-f0-9]{64})$/.test(a.hash)||typeof a.salt!=='string'||!a.salt||!Number.isInteger(a.iterations)||a.iterations<100000||a.iterations>1000000)throw Error('Cuenta de cliente inválida.');ids.add(a.id);clientIds.add(a.clientId);usernames.add(a.username.trim().toLowerCase())}}
 return s;
}
