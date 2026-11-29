<?php
namespace App\Console\Commands;
use App\Models\User;
use Illuminate\Console\Command;
class InitializeAdministrator extends Command {
 protected $signature='controlpro:inicializar';
 protected $description='Inicializar una sola cuenta desde variables privadas, sin cambiar cuentas existentes';
 public function handle():int {
  if(User::where('role','admin')->exists()){$this->info('La cuenta administrativa existente se conserva.');return self::SUCCESS;}
  $username=(string)getenv('INITIAL_ADMIN_USERNAME');$email=(string)getenv('INITIAL_ADMIN_EMAIL');$hash=(string)getenv('INITIAL_ADMIN_HASH');
  if(!preg_match('/^[a-zA-Z0-9_.-]{3,60}$/',$username)||!filter_var($email,FILTER_VALIDATE_EMAIL)||!in_array(password_get_info($hash)['algoName'],['bcrypt','argon2id'],true)){$this->error('Falta una configuración privada válida para la cuenta inicial.');return self::FAILURE;}
  if(User::where('username',$username)->orWhere('email',$email)->exists()){$this->error('La cuenta inicial entra en conflicto con una cuenta existente.');return self::FAILURE;}
  User::create(['name'=>'Administradora','username'=>$username,'email'=>$email,'role'=>'admin','password'=>$hash]);
  if(getenv('INITIAL_DEMO_DATA')==='true')$this->call('db:seed',['--force'=>true]);
  $this->info('Cuenta administrativa inicial creada.');return self::SUCCESS;
 }
}
