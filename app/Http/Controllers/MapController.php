<?php

namespace App\Http\Controllers;

use App\Models\Destination;
use Illuminate\Http\Request;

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
                            'avatar' => $r->user && $r->user->avatar
                                ? asset('storage/' . $r->user->avatar)
                                : null,
                        ];
                    })->values(),
                ];
            });

        return view('peta', compact('destinations'));
    }

    public function storeReview(Request $request, Destination $destination)
    {
        $validated = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'komentar' => ['required', 'string', 'max:1000'],
        ]);

        $review = $destination->reviews()->create([
            'user_id' => $request->user()->id,
            'rating' => $validated['rating'],
            'komentar' => $validated['komentar'],
        ]);

        return response()->json([
            'status' => 'success',
            'review' => [
                'id' => $review->id,
                'nama' => $request->user()->name,
                'rating' => (int) $review->rating,
                'komentar' => $review->komentar,
                'avatar' => $request->user()->avatar
                    ? asset('storage/' . $request->user()->avatar)
                    : null,
            ],
        ], 201);
    }
}
