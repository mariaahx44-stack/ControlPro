<?php
namespace App\Http\Controllers;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{DB,Gate,Hash};
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\Rule;
class SettingsController extends Controller {
 public function update(Request $request){
  $user=$request->user();
  $data=$request->validate(['name'=>['required','string','max:100'],'username'=>['required','regex:/^[a-zA-Z0-9_.-]{3,60}$/',Rule::unique('users')->ignore($user->id)],'email'=>['required','email','max:150',Rule::unique('users')->ignore($user->id)],'current_password'=>['required','current_password'],'password'=>['nullable','confirmed',Password::min(10)]]);
  $user->fill(collect($data)->only(['name','username','email'])->all());
  if(!empty($data['password'])){$user->password=Hash::make($data['password']);DB::table('sessions')->where('user_id',$user->id)->where('id','!=',$request->session()->getId())->delete();}
  $user->save();$request->session()->regenerate();return back()->with('success','Cuenta actualizada.');
 }
 public function backup(){Gate::authorize('manage-records');$data=['application'=>'ControlPro','version'=>1,'generated_at'=>now()->toIso8601String(),'scope'=>'Laravel SQL; no incluye cuentas ni contraseñas','records'=>[]];foreach(\App\Support\Modules::all() as $key=>$definition)$data['records'][$key]=$definition['model']::all()->toArray();return response()->streamDownload(fn()=>print(json_encode($data,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE)),'ControlPro_respaldo_'.now()->format('Ymd_His').'.json',['Content-Type'=>'application/json','Cache-Control'=>'no-store']);}
}
