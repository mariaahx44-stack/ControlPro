<?php
namespace App\Http\Controllers;
use Illuminate\Http\Request;
use App\Models\{Client,Vehicle,Reservation,Followup,Rental,Payment,Maintenance};
class DashboardController extends Controller {
 public function index(){return view('dashboard',['counts'=>['Clientes'=>Client::count(),'Vehículos'=>Vehicle::count(),'Reservas'=>Reservation::whereIn('status',['Pendiente','Confirmada'])->count(),'Alquileres activos'=>Rental::where('status','Activo')->count()],'followups'=>Followup::with(['client','vehicle'])->orderBy('next_date')->take(4)->get(),'rentals'=>Rental::with(['client','vehicle'])->where('status','Activo')->orderBy('end')->take(4)->get(),'chart'=>$this->chart()]);}
 public function reports(Request $r){$month=$r->validate(['month'=>['nullable','date_format:Y-m']])['month']??now()->format('Y-m');$start=$month.'-01';$end=\Carbon\Carbon::parse($start)->addMonth()->toDateString();$rentals=Rental::with(['client','vehicle'])->where('start','>=',$start)->where('start','<',$end)->get();$income=Payment::where('concept','Alquiler')->where('status','Registrado')->where('date','>=',$start)->where('date','<',$end)->sum('amount');$cost=Maintenance::where('status','Finalizado')->where('end','>=',$start)->where('end','<',$end)->sum('cost');return view('reports',compact('month','rentals','income','cost')+['chart'=>$this->chart()]);}
 private function chart():array{$labels=[];$values=[];for($i=5;$i>=0;$i--){$start=now()->startOfMonth()->subMonths($i);$end=$start->copy()->addMonth();$labels[]=$start->format('m/Y');$values[]=Payment::where('concept','Alquiler')->where('status','Registrado')->where('date','>=',$start->toDateString())->where('date','<',$end->toDateString())->sum('amount')/100;}return compact('labels','values');}
}
