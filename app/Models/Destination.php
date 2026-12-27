<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Destination extends Model
{
    protected $fillable = [
        'nama',
        'kategori',
        'wilayah',
        'alamat',
        'jam_buka',
        'jam_tutup',
        'deskripsi',
        'lat',
        'lng',
        'gambar',
    ];

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }
}
