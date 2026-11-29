<?php
namespace App\Http\Controllers;
use App\Services\AgencyService;
use App\Support\Modules;
use Illuminate\Http\Request;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Gate;
class RecordController extends Controller {
 public function index(Request $request,string $module){$definition=Modules::get($module);$query=$definition['model']::query();if($search=trim((string)$request->query('q'))){$keys=array_keys(array_filter($definition['fields'],fn($f)=>in_array($f[1],['text','tel','email','textarea'])));$query->where(function($q)use($keys,$search){foreach($keys as $key)$q->orWhere($key,'like','%'.$search.'%');});}$records=$query->latest()->paginate(20)->withQueryString();return $request->expectsJson()?response()->json($records):view('records.index',compact('definition','module','records'));}
 public function create(string $module){Gate::authorize('manage-records');$definition=Modules::get($module);$record=null;return view('records.form',compact('definition','module','record'));}
 public function show(Request $request,string $module,string $id){$definition=Modules::get($module);$record=$definition['model']::findOrFail($id);return $request->expectsJson()?response()->json(['data'=>$record]):view('records.show',compact('definition','module','record'));}
 public function edit(string $module,string $id){Gate::authorize('manage-records');$definition=Modules::get($module);$record=$definition['model']::findOrFail($id);return view('records.form',compact('definition','module','record'));}
 public function store(Request $r,string $module,AgencyService $service){Gate::authorize('manage-records');try{$record=$service->save($module,$r);}catch(QueryException $e){return $this->conflict($r);}return $r->expectsJson()?response()->json(['data'=>$record],201):redirect()->route('records.index',$module)->with('success','Registro creado.');}
 public function update(Request $r,string $module,string $id,AgencyService $service){Gate::authorize('manage-records');try{$record=$service->save($module,$r,$id);}catch(QueryException $e){return $this->conflict($r);}return $r->expectsJson()?response()->json(['data'=>$record]):redirect()->route('records.index',$module)->with('success','Registro actualizado.');}
 public function destroy(Request $r,string $module,string $id){Gate::authorize('manage-records');try{Modules::get($module)['model']::findOrFail($id)->delete();}catch(QueryException $e){return $this->conflict($r);}return $r->expectsJson()?response()->json(['deleted'=>true]):redirect()->route('records.index',$module)->with('success','Registro eliminado.');}
 public function convert(Request $r,string $id,AgencyService $service){Gate::authorize('manage-records');$record=$service->convert($id);return $r->expectsJson()?response()->json(['data'=>$record],201):redirect()->route('records.index','alquileres')->with('success','Reserva convertida; conserva sus pagos.');}
 private function conflict(Request $r){$message='El registro está relacionado con otros datos, ya existe o fue modificado por otra operación.';return $r->expectsJson()?response()->json(['message'=>$message],409):back()->withErrors(['registro'=>$message])->withInput();}
}
