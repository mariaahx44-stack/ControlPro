<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\RecordController;
// Session authentication + CSRF protect same-origin JSON requests.
Route::middleware(['web','auth'])->group(function(){
 Route::get('/{module}',[RecordController::class,'index'])->where('module','clientes|vehiculos|reservas|seguimientos|alquileres|pagos|mantenimiento');
 Route::post('/{module}',[RecordController::class,'store'])->where('module','clientes|vehiculos|reservas|seguimientos|alquileres|pagos|mantenimiento');
 Route::get('/{module}/{id}',[RecordController::class,'show'])->whereUuid('id');
 Route::put('/{module}/{id}',[RecordController::class,'update'])->whereUuid('id');
 Route::delete('/{module}/{id}',[RecordController::class,'destroy'])->whereUuid('id');
 Route::post('/reservas/{id}/convertir',[RecordController::class,'convert'])->whereUuid('id');
});
