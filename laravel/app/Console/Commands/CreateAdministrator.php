<?php
namespace App\Console\Commands;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
class CreateAdministrator extends Command {
 protected $signature='controlpro:usuario {--consulta : Crear una cuenta solo de consulta}';
 protected $description='Crear una cuenta sin incluir contraseñas en el código ni los argumentos';
 public function handle():int {$name=trim((string)$this->ask('Nombre'));$username=trim((string)$this->ask('Usuario'));$email=trim((string)$this->ask('Correo'));$password=$this->secret('Contraseña (mínimo 10 caracteres)');$confirmation=$this->secret('Confirmar contraseña');if(!$name||!preg_match('/^[a-zA-Z0-9_.-]{3,60}$/',$username)||!filter_var($email,FILTER_VALIDATE_EMAIL)||strlen((string)$password)<10||$password!==$confirmation){$this->error('Datos inválidos o contraseñas diferentes.');return 1;}if(User::where('username',$username)->orWhere('email',$email)->exists()){$this->error('El usuario o correo ya existe.');return 1;}User::create(['name'=>$name,'username'=>$username,'email'=>$email,'password'=>Hash::make($password),'role'=>$this->option('consulta')?'consulta':'admin']);$this->info('Cuenta creada.');return 0;}
}
