<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
abstract class AgencyRecord extends Model {
 use HasUuids;
 protected $guarded=['id','created_at','updated_at'];
 public function client(){return $this->belongsTo(Client::class);}
 public function vehicle(){return $this->belongsTo(Vehicle::class);}
}
