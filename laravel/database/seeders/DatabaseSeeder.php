<?php
namespace Database\Seeders;
use Illuminate\Database\Seeder;
class DatabaseSeeder extends Seeder {
 public function run():void {
  if(\App\Models\Client::where('document','DEMO-CP-1')->exists())return;
  $names=['Valeria de prueba','Camila de prueba','Daniela de prueba','Isabella de prueba'];$brands=['Toyota','Hyundai','Kia','Honda'];$models=['RAV4','Creta','K5','CR-V'];
  for($i=0;$i<4;$i++){
   $c=\App\Models\Client::create(['name'=>$names[$i],'phone'=>'1809555020'.$i,'email'=>'demo'.($i+1).'@example.test','document'=>'DEMO-CP-'.($i+1),'address'=>'Dirección ficticia','status'=>'Activo','note'=>'Registro ficticio para demostración.']);
   $v=\App\Models\Vehicle::create(['brand'=>$brands[$i],'model'=>$models[$i],'plate'=>'DEMO-CP-'.($i+1),'year'=>2024,'type'=>$i===2?'Sedán':'SUV','mileage'=>24000+$i*4000,'rate'=>300000+$i*50000,'status'=>'Disponible']);
   \App\Models\Reservation::create(['code'=>'RES-DEMO-'.($i+1),'client_id'=>$c->id,'vehicle_id'=>$v->id,'start'=>today()->addDays(6+$i)->toDateString(),'end'=>today()->addDays(8+$i)->toDateString(),'rate'=>$v->rate,'days'=>2,'total'=>$v->rate*2,'status'=>$i===2?'Pendiente':'Confirmada','note'=>'Reserva ficticia.']);
   \App\Models\Followup::create(['client_id'=>$c->id,'vehicle_id'=>$v->id,'note'=>['Regresa mañana con el depósito.','Confirmar fecha de recogida.','Completar documentación.','Revisar disponibilidad.'][$i],'next_date'=>today()->addDays($i+1)->toDateString(),'status'=>['Pendiente de pago','Próxima visita','En negociación','Interesado'][$i],'history'=>[['date'=>now()->toIso8601String(),'note'=>'Acuerdo ficticio inicial.','status'=>'Interesado']]]);
   $active=$i===0;$a=\App\Models\Rental::create(['code'=>'ALQ-DEMO-'.($i+1),'client_id'=>$c->id,'vehicle_id'=>$v->id,'start'=>today()->subDays(4+$i)->toDateString(),'end'=>$active?today()->addDays(2)->toDateString():today()->subDays(2+$i)->toDateString(),'rate'=>$v->rate,'days'=>$active?6:2,'total'=>$v->rate*($active?6:2),'status'=>$active?'Activo':'Devuelto','start_mileage'=>$v->mileage,'end_mileage'=>$active?null:$v->mileage+120,'return_date'=>$active?null:today()->subDays(2+$i)->toDateString(),'fuel'=>'Lleno','note'=>'Alquiler ficticio.']);
   \App\Models\Payment::create(['rental_id'=>$a->id,'amount'=>$v->rate,'method'=>['Efectivo','Transferencia','Cheque','Efectivo'][$i],'concept'=>'Alquiler','date'=>today()->toDateString(),'status'=>$i===2?'Pendiente de cobro':'Registrado','reference'=>'DEMO-PAGO-'.($i+1)]);
   \App\Models\Maintenance::create(['vehicle_id'=>$v->id,'service'=>['Cambio de aceite','Rotación de llantas','Revisión general','Filtros'][$i],'start'=>today()->addDays(20+$i)->toDateString(),'end'=>today()->addDays(21+$i)->toDateString(),'cost'=>200000+$i*50000,'status'=>'Programado','note'=>'Servicio ficticio.']);
  }
 }
}
