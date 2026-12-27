<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('destinations', function (Blueprint $table) {
            $table->id();
            $table->string('nama');
            $table->string('kategori'); // Pantai, Alam, Sejarah, Religi, Rekreasi, Budaya
            $table->string('wilayah');  // Banda Aceh, Aceh Besar
            $table->text('alamat');
            $table->time('jam_buka');
            $table->time('jam_tutup');
            $table->text('deskripsi');
            $table->decimal('lat', 10, 7);
            $table->decimal('lng', 10, 7);
            $table->string('gambar')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('destinations');
    }
};
