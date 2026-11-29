<?php
namespace App\Support;
use App\Models\{Client,Vehicle,Reservation,Followup,Rental,Payment,Maintenance};
class Modules {
 public static function all():array {
  $client=['Cliente','relation','clients'];$vehicle=['Vehículo','relation','vehicles'];
  $span=['start'=>['Entrega / inicio','date'],'end'=>['Devolución / fin','date']];
  return [
   'clientes'=>['title'=>'Clientes','icon'=>'users','model'=>Client::class,'fields'=>['name'=>['Nombre','text'],'phone'=>['Teléfono','tel'],'email'=>['Correo','email',null,false],'document'=>['Cédula / pasaporte','text',null,false],'address'=>['Dirección','text',null,false],'status'=>['Estado','select',['Activo','Inactivo']],'note'=>['Notas','textarea',null,false]]],
   'vehiculos'=>['title'=>'Vehículos','icon'=>'car','model'=>Vehicle::class,'fields'=>['brand'=>['Marca','text'],'model'=>['Modelo','text'],'plate'=>['Placa','text'],'year'=>['Año','number'],'type'=>['Tipo','select',['SUV','Sedán','Pick-up','Otro']],'mileage'=>['Kilometraje','number'],'rate'=>['Tarifa diaria (RD$)','money'],'status'=>['Estado operativo','select',['Disponible','Inactivo']]]],
   'reservas'=>['title'=>'Reservas','icon'=>'calendar-check','model'=>Reservation::class,'fields'=>['client_id'=>$client,'vehicle_id'=>$vehicle,...$span,'rate'=>['Tarifa diaria (RD$)','money'],'status'=>['Estado','select',['Pendiente','Confirmada','Cancelada']],'note'=>['Notas','textarea',null,false]]],
   'seguimientos'=>['title'=>'Seguimientos','icon'=>'comments','model'=>Followup::class,'fields'=>['client_id'=>$client,'vehicle_id'=>['Vehículo de interés','relation','vehicles',false],'note'=>['Acuerdo / nota','textarea'],'next_date'=>['Próximo contacto','date'],'status'=>['Estado','select',['Interesado','En negociación','Pendiente de pago','Próxima visita','En espera','Convertido','Cerrado']]]],
   'alquileres'=>['title'=>'Alquileres','icon'=>'key','model'=>Rental::class,'fields'=>['client_id'=>$client,'vehicle_id'=>$vehicle,...$span,'rate'=>['Tarifa diaria (RD$)','money'],'start_mileage'=>['Kilometraje inicial','number'],'status'=>['Estado','select',['Activo','Devuelto']],'end_mileage'=>['Kilometraje de devolución','number',null,false],'return_date'=>['Fecha de devolución','date',null,false],'fuel'=>['Combustible','select',['Lleno','3/4','1/2','1/4','Vacío'],false],'note'=>['Notas','textarea',null,false]]],
   'pagos'=>['title'=>'Pagos','icon'=>'money-bill-transfer','model'=>Payment::class,'fields'=>['rental_id'=>['Alquiler','relation','rentals',false],'reservation_id'=>['Reserva','relation','reservations',false],'amount'=>['Monto (RD$)','money'],'method'=>['Método','select',['Efectivo','Transferencia','Cheque']],'concept'=>['Concepto','select',['Alquiler','Depósito de garantía']],'date'=>['Fecha','date'],'status'=>['Estado','select',['Registrado','Pendiente de cobro']],'reference'=>['Referencia','text',null,false]]],
   'mantenimiento'=>['title'=>'Mantenimiento','icon'=>'screwdriver-wrench','model'=>Maintenance::class,'fields'=>['vehicle_id'=>$vehicle,'service'=>['Servicio','text'],...$span,'cost'=>['Costo (RD$)','money'],'status'=>['Estado','select',['Programado','En servicio','Finalizado']],'note'=>['Notas','textarea',null,false]]],
  ];
 }
 public static function get(string $name):array {return self::all()[$name]??abort(404);}
 public static function choices(string $name):array {return match($name){'clients'=>Client::orderBy('name')->get()->mapWithKeys(fn($r)=>[$r->id=>$r->name])->all(),'vehicles'=>Vehicle::orderBy('brand')->get()->mapWithKeys(fn($r)=>[$r->id=>"{$r->brand} {$r->model} · {$r->plate}"])->all(),'rentals'=>Rental::orderByDesc('created_at')->get()->mapWithKeys(fn($r)=>[$r->id=>$r->code])->all(),'reservations'=>Reservation::orderByDesc('created_at')->get()->mapWithKeys(fn($r)=>[$r->id=>$r->code])->all(),default=>[]};}
 public static function money(int|float|null $cents):string{return 'RD$ '.number_format(($cents??0)/100,2);}
}
