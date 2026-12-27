<?php

namespace App\Http\Controllers;

use App\Models\Destination;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AdminController extends Controller
{
    public function index()
    {
        $destinations = Destination::withCount('reviews')
            ->latest()
            ->get();

        return view('admin.dashboard', compact('destinations'));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama' => 'required|string|max:255',
            'kategori' => 'required|string|max:100',
            'wilayah' => 'required|string|max:100',
            'alamat' => 'required|string',
            'jam_buka' => 'required',
            'jam_tutup' => 'required',
            'deskripsi' => 'required|string',
            'lat' => 'required|numeric',
            'lng' => 'required|numeric',
            'gambar' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        if ($request->hasFile('gambar')) {
            $path = $request->file('gambar')->store('destinations', 'public');
            $validated['gambar'] = '/storage/' . $path;
        } else {
            $validated['gambar'] = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80';
        }

        Destination::create($validated);

        return response()->json(['message' => 'Destinasi berhasil ditambahkan.'], 201);
    }

    public function update(Request $request, Destination $destination)
    {
        $validated = $request->validate([
            'nama' => 'required|string|max:255',
            'kategori' => 'required|string|max:100',
            'wilayah' => 'required|string|max:100',
            'alamat' => 'required|string',
            'jam_buka' => 'required',
            'jam_tutup' => 'required',
            'deskripsi' => 'required|string',
            'lat' => 'required|numeric',
            'lng' => 'required|numeric',
            'gambar' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        if ($request->hasFile('gambar')) {
            // Hapus file lama jika berasal dari storage lokal
            if ($destination->gambar && str_starts_with($destination->gambar, '/storage/')) {
                $oldPath = str_replace('/storage/', '', $destination->gambar);
                Storage::disk('public')->delete($oldPath);
            }

            $path = $request->file('gambar')->store('destinations', 'public');
            $validated['gambar'] = '/storage/' . $path;
        } else {
            unset($validated['gambar']);
        }

        $destination->update($validated);

        return response()->json(['message' => 'Destinasi berhasil diperbarui.']);
    }

    public function destroy(Destination $destination)
    {
        if ($destination->gambar && str_starts_with($destination->gambar, '/storage/')) {
            $oldPath = str_replace('/storage/', '', $destination->gambar);
            Storage::disk('public')->delete($oldPath);
        }

        $destination->delete();

        return response()->json(['message' => 'Destinasi berhasil dihapus.']);
    }
}
