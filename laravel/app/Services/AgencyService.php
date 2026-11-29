<?php
namespace App\Services;
use App\Models\{Client,Vehicle,Reservation,Rental,Payment,Maintenance};
use App\Support\Modules;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\{Rule,ValidationException};
class AgencyService {
 private function fail(string $key,string $message):never{throw ValidationException::withMessages([$key=>$message]);}
 public function save(string $module,Request $request,?string $id=null){
  $d=Modules::get($module);$old=$id?$d['model']::findOrFail($id):null;$input=[];$rules=[];
  foreach($d['fields'] as $key=>$field){$required=$field[3]??true;$value=$request->input($key);if(is_string($value))$value=trim($value);if($value==='')$value=null;
   $r=[$required?'required':'nullable'];
   if($field[1]==='money'){if($value!==null&&!preg_match('/^\d+(\.\d{1,2})?$/',(string)$value))$this->fail($key,'Usa un monto positivo con hasta dos decimales.');$value=$value===null?null:(int)round((float)$value*100);$r=[...$r,'integer','min:'.($key==='cost'?'0':'1'),'max:100000000000'];}
   elseif($field[1]==='relation')$r=[...$r,'uuid',Rule::exists($field[2],'id')];
   elseif($field[1]==='select')$r=[...$r,Rule::in($field[2])];
   elseif($field[1]==='date')$r=[...$r,'date_format:Y-m-d'];
   elseif($field[1]==='number')$r=[...$r,'integer','min:0','max:1000000000'];
   elseif($field[1]==='email')$r=[...$r,'email','max:150'];
   else $r=[...$r,'string','max:'.($field[1]==='textarea'?2000:150)];
   $input[$key]=$value;$rules[$key]=$r;
  }
  if($module==='clientes'){$rules['phone']=['required','regex:/^[+()\d\s.\-]{7,25}$/'];$rules['document']=['nullable','string','max:60',Rule::unique('clients')->ignore($old?->id)];}
  if($module==='vehiculos'){$input['plate']=mb_strtoupper($input['plate']??'');$rules['plate']=['required','string','max:30',Rule::unique('vehicles')->ignore($old?->id)];$rules['brand'][]='max:60';$rules['model'][]='max:80';$rules['year']=['required','integer','between:1980,'.(now()->year+2)];}
  $v=validator($input,$rules)->validate();
  return DB::transaction(function()use($module,$d,$v,$old){
   if(in_array($module,['reservas','alquileres','mantenimiento'])){
    if($v['end']<=$v['start'])$this->fail('end','La devolución debe ser posterior a la entrega.');
    $vehicle=Vehicle::whereKey($v['vehicle_id'])->lockForUpdate()->firstOrFail();
    if($vehicle->status==='Inactivo')$this->fail('vehicle_id','El vehículo está inactivo.');
    $blocks=($module==='alquileres'&&$v['status']==='Activo')||($module==='reservas'&&in_array($v['status'],['Pendiente','Confirmada']))||($module==='mantenimiento'&&$v['status']!=='Finalizado');
    if($blocks)$this->availability($vehicle->id,$v['start'],$v['end'],$module,$old?->id,$old?->reservation_id);
   }
   if(in_array($module,['reservas','alquileres'])){
    if(Client::findOrFail($v['client_id'])->status==='Inactivo')$this->fail('client_id','El cliente está inactivo.');
    $v['days']=(int)Carbon::parse($v['start'])->diffInDays(Carbon::parse($v['end']));$v['total']=$v['days']*$v['rate'];
    if(!$old)$v['code']=($module==='reservas'?'RES-':'ALQ-').strtoupper(substr((string)\Illuminate\Support\Str::uuid(),0,8));
    if($old){$payments=Payment::where('concept','Alquiler')->where(function($q)use($old,$module){$q->where($module==='reservas'?'reservation_id':'rental_id',$old->id);if($module==='alquileres'&&$old->reservation_id)$q->orWhere('reservation_id',$old->reservation_id);});if($payments->sum('amount')>$v['total'])$this->fail('rate','El total no puede ser menor que los pagos registrados.');}
   }
   if($module==='reservas'&&$old?->status==='Convertida')$this->fail('status','La reserva ya fue convertida; modifica el alquiler.');
   if($module==='alquileres'){
    if($old?->status==='Devuelto')$this->fail('status','Un alquiler devuelto conserva su historial.');
    if(!$old&&$v['status']==='Devuelto')$this->fail('status','Crea primero el alquiler como Activo.');
    if($v['start_mileage']<($old?->start_mileage??$vehicle->mileage))$this->fail('start_mileage','El kilometraje inicial no puede disminuir.');
    if($v['status']==='Devuelto'){if($v['end_mileage']===null||$v['end_mileage']<$v['start_mileage'])$this->fail('end_mileage','Completa un kilometraje final válido.');if(!$v['return_date']||$v['return_date']<$v['start']||$v['return_date']>today()->toDateString())$this->fail('return_date','Indica la fecha real de devolución, entre la entrega y hoy.');$vehicle->update(['mileage'=>max($vehicle->mileage,$v['end_mileage'])]);}
   }
   if($module==='pagos'){
    if((bool)$v['rental_id']===(bool)$v['reservation_id'])$this->fail('rental_id','Selecciona un alquiler o una reserva, solamente uno.');
    if($v['status']==='Pendiente de cobro'&&$v['method']!=='Cheque')$this->fail('status','Solo un cheque puede quedar pendiente de cobro.');
    $target=$v['rental_id']?Rental::whereKey($v['rental_id'])->lockForUpdate()->firstOrFail():Reservation::whereKey($v['reservation_id'])->lockForUpdate()->firstOrFail();
    if($target instanceof Reservation&&$target->status==='Cancelada')$this->fail('reservation_id','La reserva está cancelada.');
    if($v['concept']==='Alquiler'){$rental=$target instanceof Rental?$target:Rental::where('reservation_id',$target->id)->first();$resId=$rental?->reservation_id??($target instanceof Reservation?$target->id:null);$sum=Payment::where('concept','Alquiler')->when($old,fn($q)=>$q->where('id','!=',$old->id))->where(function($q)use($rental,$resId){$q->whereRaw('1=0');if($rental)$q->orWhere('rental_id',$rental->id);if($resId)$q->orWhere('reservation_id',$resId);})->sum('amount');if($sum+$v['amount']>$target->total)$this->fail('amount','El pago supera el saldo del contrato.');}
   }
   if($module==='seguimientos'){$history=$old?->history??[];if(!$old||$old->note!==$v['note']||$old->status!==$v['status'])$history[]=['date'=>now()->toIso8601String(),'note'=>$v['note'],'status'=>$v['status']];$v['history']=$history;}
   if($old){$old->update($v);return $old->fresh();}return $d['model']::create($v);
  },3);
 }
 private function availability(string $vehicle,string $start,string $end,string $module,?string $ignore,?string $reservation=null):void {
  foreach([[Reservation::class,'reservas',['Pendiente','Confirmada']],[Rental::class,'alquileres',['Activo']],[Maintenance::class,'mantenimiento',['Programado','En servicio']]] as [$model,$name,$statuses]){
   $q=$model::where('vehicle_id',$vehicle)->whereIn('status',$statuses)->where('start','<',$end)->where('end','>',$start);
   if($module===$name&&$ignore)$q->where('id','!=',$ignore);if($name==='reservas'&&$reservation)$q->where('id','!=',$reservation);
   if($q->exists())$this->fail('vehicle_id','El vehículo tiene fechas ocupadas en '.$name.'.');
  }
  if(Rental::where('vehicle_id',$vehicle)->where('status','Activo')->where('end','<=',today()->toDateString())->when($module==='alquileres'&&$ignore,fn($q)=>$q->where('id','!=',$ignore))->exists())$this->fail('vehicle_id','Hay un alquiler vencido sin devolución registrada.');
 }
 public function convert(string $id){return DB::transaction(function()use($id){$r=Reservation::whereKey($id)->lockForUpdate()->firstOrFail();if(!in_array($r->status,['Pendiente','Confirmada']))$this->fail('status','La reserva no se puede convertir.');$vehicle=Vehicle::whereKey($r->vehicle_id)->lockForUpdate()->firstOrFail();$this->availability($vehicle->id,$r->start,$r->end,'reservas',$r->id);$rental=Rental::create(['client_id'=>$r->client_id,'vehicle_id'=>$r->vehicle_id,'reservation_id'=>$r->id,'code'=>'ALQ-'.strtoupper(substr((string)\Illuminate\Support\Str::uuid(),0,8)),'start'=>$r->start,'end'=>$r->end,'days'=>$r->days,'rate'=>$r->rate,'total'=>$r->total,'status'=>'Activo','start_mileage'=>$vehicle->mileage,'note'=>$r->note]);$r->update(['status'=>'Convertida']);return $rental;},3);}
}
