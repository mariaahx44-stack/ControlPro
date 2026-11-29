<?php
namespace Tests\Feature;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
class SettingsTest extends TestCase {
 use RefreshDatabase;
 public function test_account_requires_current_password_and_cannot_change_role():void{
  $u=User::factory()->create(['username'=>'consulta-test','role'=>'consulta']);$this->actingAs($u);
  $data=['name'=>'Nueva cuenta','username'=>'consulta-test','email'=>$u->email,'current_password'=>'incorrecta','role'=>'admin'];
  $this->putJson('/configuracion/cuenta',$data)->assertUnprocessable();$data['current_password']='password';
  $this->put('/configuracion/cuenta',$data)->assertRedirect();$this->assertDatabaseHas('users',['id'=>$u->id,'name'=>'Nueva cuenta','role'=>'consulta']);
 }
 public function test_backup_requires_administrator_and_excludes_accounts():void{
  $u=User::factory()->create(['role'=>'consulta']);$this->actingAs($u)->get('/configuracion/respaldo')->assertForbidden();$u->update(['role'=>'admin']);
  $r=$this->actingAs($u->fresh())->get('/configuracion/respaldo')->assertOk()->assertDownload();$body=$r->streamedContent();$this->assertStringNotContainsString($u->email,$body);$this->assertStringNotContainsString('password',$body);$this->assertArrayHasKey('clientes',json_decode($body,true)['records']);
 }
}
