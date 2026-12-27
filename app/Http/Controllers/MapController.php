<?php

namespace App\Http\Controllers;

use App\Models\Destination;

class MapController extends Controller
{
    public function index()
    {
        $destinations = Destination::with(['reviews.user'])
            ->get()
            ->map(function ($d) {
                $jamBuka = substr($d->jam_buka, 0, 5);
                $jamTutup = substr($d->jam_tutup, 0, 5);

                return [
                    'id' => $d->id,
                    'nama' => $d->nama,
                    'kategori' => $d->kategori,
                    'wilayah' => $d->wilayah,
                    'lat' => (float) $d->lat,
                    'lng' => (float) $d->lng,
                    'alamat' => $d->alamat,
                    'jam' => "{$jamBuka} - {$jamTutup} WIB",
                    'jam_buka' => $jamBuka,
                    'jam_tutup' => $jamTutup,
                    'deskripsi' => $d->deskripsi,
                    'gambar' => $d->gambar,
                    'ulasan' => $d->reviews->map(function ($r) {
                        return [
                            'id' => $r->id,
                            'nama' => $r->user->name ?? 'Anonim',
                            'rating' => (int) $r->rating,
                            'komentar' => $r->komentar,
                        ];
                    })->values(),
                ];
            });

        return view('peta', compact('destinations'));
    }
}
