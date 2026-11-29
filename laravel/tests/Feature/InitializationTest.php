<?php
namespace Tests\Feature;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;
class InitializationTest extends TestCase {
 use RefreshDatabase;
 protected function tearDown():void {foreach(['INITIAL_ADMIN_USERNAME','INITIAL_ADMIN_EMAIL','INITIAL_ADMIN_HASH'] as $key)putenv($key);parent::tearDown();}
 public function test_initialization_requires_valid_private_hash():void {$this->artisan('controlpro:inicializar')->assertExitCode(1);$this->assertDatabaseCount('users',0);}
 public function test_initialization_is_idempotent_and_preserves_changed_password():void {
  putenv('INITIAL_ADMIN_USERNAME=admin-inicial');putenv('INITIAL_ADMIN_EMAIL=inicial@example.test');putenv('INITIAL_ADMIN_HASH='.Hash::make('Clave ficticia de test'));
  $this->artisan('controlpro:inicializar')->assertExitCode(0);$u=User::firstOrFail();$this->assertTrue(Hash::check('Clave ficticia de test',$u->password));$u->update(['password'=>Hash::make('Clave ficticia cambiada')]);
  $this->artisan('controlpro:inicializar')->assertExitCode(0);$this->assertDatabaseCount('users',1);$this->assertTrue(Hash::check('Clave ficticia cambiada',$u->fresh()->password));
 }
}
