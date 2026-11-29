<?php
namespace App\Http\Controllers;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
class AuthController extends Controller {
 public function create(){return view('auth.login');}
 public function store(Request $r){$credentials=$r->validate(['username'=>['required','string','max:60'],'password'=>['required','string','max:128']]);if(!Auth::attempt($credentials))throw ValidationException::withMessages(['username'=>'Usuario o contraseña incorrectos.']);$r->session()->regenerate();return redirect()->intended(route('dashboard'));}
 public function destroy(Request $r){Auth::logout();$r->session()->invalidate();$r->session()->regenerateToken();return redirect()->route('login');}
}
