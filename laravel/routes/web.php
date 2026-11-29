<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\{AuthController,DashboardController,RecordController};
Route::middleware('guest')->group(function(){Route::get('/login',[AuthController::class,'create'])->name('login');Route::post('/login',[AuthController::class,'store'])->middleware('throttle:login');});
Route::middleware('auth')->group(function(){
 Route::get('/',[DashboardController::class,'index'])->name('dashboard');
 Route::post('/logout',[AuthController::class,'destroy'])->name('logout');
 Route::get('/reportes',[DashboardController::class,'reports'])->name('reports');
 Route::get('/configuracion',fn()=>view('settings'))->name('settings');
 Route::put('/configuracion/cuenta',[\App\Http\Controllers\SettingsController::class,'update'])->name('settings.account');
 Route::get('/configuracion/respaldo',[\App\Http\Controllers\SettingsController::class,'backup'])->name('settings.backup');
 Route::prefix('/gestion/{module}')->where(['module'=>'clientes|vehiculos|reservas|seguimientos|alquileres|pagos|mantenimiento'])->group(function(){
  Route::get('/',[RecordController::class,'index'])->name('records.index');Route::get('/nuevo',[RecordController::class,'create'])->name('records.create');Route::post('/',[RecordController::class,'store'])->name('records.store');Route::get('/{id}',[RecordController::class,'show'])->whereUuid('id')->name('records.show');Route::get('/{id}/editar',[RecordController::class,'edit'])->whereUuid('id')->name('records.edit');Route::put('/{id}',[RecordController::class,'update'])->whereUuid('id')->name('records.update');Route::delete('/{id}',[RecordController::class,'destroy'])->whereUuid('id')->name('records.destroy');
 });
 Route::post('/reservas/{id}/convertir',[RecordController::class,'convert'])->whereUuid('id')->name('reservations.convert');
});
