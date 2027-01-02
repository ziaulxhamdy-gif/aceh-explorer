<?php

namespace App\Http\Controllers;

use App\Models\Destination;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class AssistantController extends Controller
{
    public function chat(Request $request)
    {
        $request->validate([
            'message' => 'required|string|max:1000',
            'history' => 'nullable|array',
        ]);

        $apiKey = config('services.gemini.key');

        if (!$apiKey) {
            return response()->json([
                'reply' => 'Maaf, API Key Gemini belum dikonfigurasi di server.',
            ], 500);
        }

        // Ambil daftar destinasi dari database sebagai konteks untuk AI
        $destinations = Destination::all();
        $destinationList = $destinations->map(function ($dest) {
            $nama = $dest->nama ?? $dest->name ?? 'Tanpa Nama';
            $kategori = $dest->kategori ?? $dest->category ?? '-';
            $wilayah = $dest->wilayah ?? '-';
            $alamat = $dest->alamat ?? $dest->location ?? '-';
            $deskripsi = $dest->deskripsi ?? $dest->description ?? '-';

            return "- {$nama} | Kategori: {$kategori} | Wilayah: {$wilayah} | Alamat: {$alamat} | Deskripsi: {$deskripsi}";
        })->implode("\n");

        $systemPrompt = "Kamu adalah Aceh Explorer Assistant, asisten wisata untuk platform Aceh Explorer.\n"
            . "ATURAN GAYA JAWABAN:\n"
            . "- Jawab SINGKAT, PADAT, dan LANGSUNG ke inti (maksimal 3-5 kalimat atau poin singkat).\n"
            . "- Jika diminta rencana perjalanan/itinerary, gunakan format poin per waktu yang ringkas (contoh: Pagi: ... - alasan singkat).\n"
            . "- Jangan gunakan format markdown bintang (** atau *), tulis teks biasa yang rapi saja.\n"
            . "- Utamakan destinasi dari daftar database Aceh Explorer berikut:\n"
            . ($destinationList ?: "Belum ada data destinasi di database.") . "\n\n"
            . "Jika pertanyaan user berada di luar topik wisata Aceh, arahkan kembali dengan sopan ke seputar wisata Aceh.";

        // Susun riwayat percakapan (maksimal 10 pesan terakhir agar tetap ringan & cepat)
        $contents = [];
        $history = array_slice($request->input('history', []), -10);

        foreach ($history as $item) {
            $role = ($item['role'] ?? 'user') === 'model' ? 'model' : 'user';
            $text = trim($item['text'] ?? '');
            if ($text !== '') {
                $contents[] = [
                    'role' => $role,
                    'parts' => [['text' => $text]],
                ];
            }
        }

        // Tambahkan pesan terbaru dari user
        $contents[] = [
            'role' => 'user',
            'parts' => [
                ['text' => $request->input('message')],
            ],
        ];

        $models = [
            'gemini-3.5-flash-lite',
            'gemini-3.7-flash',
            'gemini-3.5-flash',
            'gemini-3.1-flash-lite',
            'gemini-3.8-flash',
        ];

        foreach ($models as $model) {
            try {
                $response = Http::timeout(15)
                    ->withOptions(['force_ip_resolve' => 'v4'])
                    ->post(
                        "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$apiKey}",
                        [
                            'system_instruction' => [
                                'parts' => [
                                    ['text' => $systemPrompt],
                                ],
                            ],
                            'contents' => $contents,
                            'generationConfig' => [
                                'maxOutputTokens' => 250,
                                'temperature' => 0.6,
                            ],
                        ]
                    );

                if ($response->successful()) {
                    $reply = $response->json('candidates.0.content.parts.0.text')
                        ?? 'Maaf, saya belum bisa memberikan jawaban saat ini.';

                    return response()->json([
                        'reply' => $reply,
                    ]);
                }

                $status = $response->status();
                if (!in_array($status, [404, 429, 503])) {
                    break;
                }
            } catch (\Exception $e) {
                // lanjut ke model cadangan
            }
        }

        return response()->json([
            'reply' => 'Maaf, server AI sedang sibuk. Silakan coba beberapa saat lagi.',
        ], 500);
    }
}
