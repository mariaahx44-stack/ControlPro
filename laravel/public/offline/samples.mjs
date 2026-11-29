import {saveRecord,returnRental,today} from './core.mjs';
export function addSamples(s){
 if(s.samplesVersion===1)return s;
 const d=today(),day=n=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10),tag=crypto.randomUUID().slice(0,6).toUpperCase();
 const add=(key,values)=>{const r=saveRecord(s,key,values);r.sample=true;return r};
 const names=['Valeria Santos','Camila Rodríguez','Daniela Méndez','Isabella Torres'];
 const clients=names.map((name,i)=>add('clients',{name,phone:'1809555020'+i,document:`EJ-${tag}-${i}`,email:['valeria','camila','daniela','isabella'][i]+'@example.com',address:['Santo Domingo','Santiago','La Romana','Punta Cana'][i],status:'Activo',note:'Registro ficticio para explorar ControlPro. No corresponde a una cliente real.'}));
 const models=[['Toyota','RAV4','SUV / Jeepeta',350000],['Hyundai','Creta','SUV / Jeepeta',320000],['Kia','K5','Sedán',280000],['Honda','CR-V','SUV / Jeepeta',400000]];
 const vehicles=models.map(([brand,model,type,rate],i)=>add('vehicles',{brand,model,type,rate,plate:`EJ-${tag}-${i+1}`,year:2024-i%2,mileage:24000+i*4000,active:true,note:'Vehículo ficticio de ejemplo.'}));
 const intervals=[[-4,-3],[-2,2],[-10,-7],[-6,-4]];
 const rentals=vehicles.map((v,i)=>{const [a,b]=intervals[i];const r=add('rentals',{clientId:clients[i].id,vehicleId:v.id,start:day(a),end:day(b),rate:v.rate,startMileage:v.mileage,status:'Activo',fuel:'Lleno',note:'Alquiler de ejemplo. Condiciones acordadas con la cliente.'});if(i!==1)returnRental(s,r.id,{date:day(b),mileage:v.mileage+180,fuel:'3/4',note:'Devolución ficticia registrada sin novedades.'});return r});
 vehicles.forEach((v,i)=>add('reservations',{clientId:clients[i].id,vehicleId:v.id,start:day(5+i),end:day(7+i),rate:v.rate,status:i===2?'Pendiente':'Confirmada',note:'Reserva de ejemplo para una próxima visita.'}));
 const notes=['Regresa mañana para completar el depósito. Se mantiene el precio conversado.','Confirmar hora de entrega y traer la documentación.','Interesada en alquilar por tres días. Llamar para confirmar.','Solicita revisar opciones para su próximo viaje.'];
 clients.forEach((c,i)=>add('followups',{clientId:c.id,vehicleId:vehicles[i].id,note:notes[i],nextDate:day(i+1),status:['Pendiente de pago','Próxima visita','En negociación','Interesado'][i],agreed:vehicles[i].rate*3,deposit:100000}));
 rentals.forEach((r,i)=>add('payments',{rentalId:r.id,reservationId:null,concept:i===3?'Depósito de garantía':'Alquiler',amount:i===3?100000:Math.min(r.total,300000),method:['Efectivo','Transferencia','Cheque','Efectivo'][i],date:day(-i),status:i===2?'Pendiente de cobro':'Registrado',reference:i===1?'EJ-TRANSFERENCIA-01':i===2?'EJ-CHEQUE-01':'',note:'Pago ficticio de demostración.'}));
 vehicles.forEach((v,i)=>add('maintenance',{vehicleId:v.id,service:['Cambio de aceite','Revisión general','Rotación de llantas','Filtros'][i],start:day([-1,20,-20,1][i]),end:day([1,21,-19,2][i]),cost:[350000,500000,200000,250000][i],status:['En servicio','Programado','Finalizado','Programado'][i],note:'Mantenimiento ficticio para mostrar la agenda de servicios.'}));
 s.samplesVersion=1;return s;
}
