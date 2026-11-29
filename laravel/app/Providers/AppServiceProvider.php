<?php
namespace App\Providers;
use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Gate,RateLimiter};
use Illuminate\Support\ServiceProvider;
use Illuminate\Pagination\Paginator;
class AppServiceProvider extends ServiceProvider {
 public function register():void{}
 public function boot():void {Gate::define('manage-records',fn(User $user)=>$user->role==='admin');Paginator::useBootstrapFive();RateLimiter::for('login',fn(Request $r)=>Limit::perMinute(5)->by(strtolower((string)$r->input('username')).'|'.$r->ip()));}
}
